const db = require('../config/db');
const Schedule = require('./Schedule');
const {
  parseWallClockMs,
  getLocalDateString,
  normalizeDateOnly,
  shiftDate,
  isScheduleActiveOnDate
} = require('../utils/dateUtils');

const OVERDUE_GRACE_MS = 4 * 60 * 60 * 1000;
const OVERDUE_LOOKBACK_DAYS = 90;
const inFlightEnsureOverdue = new Map();

function slotKey(scheduleId, medicineId, scheduledTime) {
  const ms = new Date(scheduledTime).getTime();
  return `${Number(scheduleId) || 0}|${Number(medicineId)}|${ms}`;
}

function notesForRecord(data, previousStatus, existingNotes) {
  const provided = data.notes !== undefined ? (data.notes || '') : (existingNotes || '');
  if (previousStatus === 'skipped' && data.status === 'pending' && !provided.includes('[UNDO]')) {
    return `${provided} [UNDO]`.trim();
  }
  return provided;
}

const DoseLog = {
  async autoSkipOverdue(userId = null) {
    const fourHoursAgoIso = new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString();
    if (db.getDriver() === 'postgres') {
      try {
        let q = `
          UPDATE mediremind.dose_logs
          SET status = 'skipped',
              notes = CASE 
                WHEN notes IS NULL OR notes = '' THEN '[Auto-skipped: overdue]'
                WHEN notes LIKE '%[Auto-skipped: overdue]%' THEN notes
                ELSE notes || ' [Auto-skipped: overdue]'
              END
          WHERE status = 'pending'
            AND scheduled_time < $1
            AND deleted_at IS NULL
            AND (notes IS NULL OR notes NOT LIKE '%[UNDO]%')
        `;
        const params = [fourHoursAgoIso];
        if (userId) {
          q += ' AND user_id = $2';
          params.push(userId);
        }
        await db.getPgPool().query(q, params);
      } catch (e) {
        console.warn('Auto skip overdue error:', e.message);
      }
      return;
    }

    const store = db.getStore();
    const fourHoursAgoMs = Date.now() - 4 * 60 * 60 * 1000;
    let modified = false;
    for (const log of store.dose_logs) {
      if (log.status === 'pending' && parseWallClockMs(log.scheduled_time) < fourHoursAgoMs) {
        if (!userId || Number(log.user_id) === Number(userId)) {
          if (log.notes?.includes('[UNDO]')) continue;
          log.status = 'skipped';
          if (!log.notes?.includes('[Auto-skipped: overdue]')) {
            log.notes = log.notes ? `${log.notes} [Auto-skipped: overdue]` : '[Auto-skipped: overdue]';
          }
          modified = true;
        }
      }
    }
    if (modified) db.persistStore();
  },

  async loadSlotKeys(userId, sinceIso) {
    if (db.getDriver() === 'postgres') {
      const res = await db.getPgPool().query(
        `SELECT schedule_id, medicine_id, scheduled_time
         FROM mediremind.dose_logs
         WHERE user_id = $1 AND scheduled_time >= $2`,
        [userId, sinceIso]
      );
      return new Set(res.rows.map(row => slotKey(row.schedule_id, row.medicine_id, row.scheduled_time)));
    }

    const sinceMs = new Date(sinceIso).getTime();
    return new Set(
      db.getStore().dose_logs
        .filter(log => Number(log.user_id) === Number(userId) && new Date(log.scheduled_time).getTime() >= sinceMs)
        .map(log => slotKey(log.schedule_id, log.medicine_id, log.scheduled_time))
    );
  },

  async ensureOverdueLogs(userId, dependentId = null) {
    const lockKey = `${userId}:${dependentId ?? 'self'}`;
    if (inFlightEnsureOverdue.has(lockKey)) {
      return inFlightEnsureOverdue.get(lockKey);
    }

    const task = (async () => {
      await this.autoSkipOverdue(userId);

      const schedules = await Schedule.findByUser(userId, dependentId);
      const today = getLocalDateString();
      const windowStart = shiftDate(today, -OVERDUE_LOOKBACK_DAYS);
      const known = await this.loadSlotKeys(userId, `${windowStart}T00:00:00.000Z`);
      const now = Date.now();
      const created = [];

      for (const sched of schedules) {
        if (!sched || sched.frequency_type === 'as_needed') continue;
        const times = Array.isArray(sched.dose_times) ? sched.dose_times : [];
        if (!times.length) continue;

        let cursor = windowStart;
        const start = normalizeDateOnly(sched.start_date);
        if (start && start > cursor) cursor = start;
        const end = normalizeDateOnly(sched.end_date);
        const last = end && end < today ? end : today;

        let guard = 0;
        while (cursor && last && cursor <= last && guard <= OVERDUE_LOOKBACK_DAYS + 1) {
          guard += 1;
          if (isScheduleActiveOnDate(sched, cursor)) {
            for (const timeStr of times) {
              const scheduledIso = `${cursor}T${timeStr}:00.000Z`;
              const wall = parseWallClockMs(scheduledIso);
              if (Number.isNaN(wall) || now - wall < OVERDUE_GRACE_MS) continue;

              const key = slotKey(sched.id, sched.medicine_id, scheduledIso);
              if (known.has(key)) continue;
              known.add(key);
              created.push({
                schedule_id: Number(sched.id),
                medicine_id: Number(sched.medicine_id),
                user_id: Number(userId),
                dependent_id: sched.dependent_id ? Number(sched.dependent_id) : null,
                scheduled_time: scheduledIso,
                status: 'pending', // Changed from 'skipped' to 'pending' for proper tracking
                recorded_at: new Date().toISOString(),
                notes: '[Missed dose - auto-created]'
              });
            }
          }
          cursor = shiftDate(cursor, 1);
        }
      }

      if (!created.length) return;

      if (db.getDriver() === 'postgres') {
        for (const row of created) {
          await db.getPgPool().query(
            `INSERT INTO mediremind.dose_logs
               (schedule_id, medicine_id, user_id, dependent_id, scheduled_time, status, recorded_at, notes)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
              row.schedule_id,
              row.medicine_id,
              row.user_id,
              row.dependent_id,
              row.scheduled_time,
              row.status,
              row.recorded_at,
              row.notes
            ]
          );
        }
        return;
      }

      const store = db.getStore();
      let nextId = store.dose_logs.length ? Math.max(...store.dose_logs.map(log => log.id)) + 1 : 1;
      for (const row of created) {
        store.dose_logs.push({
          id: nextId,
          ...row,
          created_at: new Date().toISOString()
        });
        nextId += 1;
      }
      db.persistStore();
    })();

    inFlightEnsureOverdue.set(lockKey, task);
    try {
      await task;
    } finally {
      inFlightEnsureOverdue.delete(lockKey);
    }
  },

  async findToday(userId, dateStr, dependentId = null) {
    await this.ensureOverdueLogs(userId, dependentId);

    const startOfDay = `${dateStr}T00:00:00.000Z`;
    const endOfDay = `${dateStr}T23:59:59.999Z`;

    if (db.getDriver() === 'postgres') {
      let q = `
        SELECT dl.*, m.name as medicine_name, m.dosage, m.form, m.color, m.shape, m.icon, m.instructions,
               s.meal_timing, s.dose_times
        FROM mediremind.dose_logs dl
        JOIN mediremind.medicines m ON dl.medicine_id = m.id
        LEFT JOIN mediremind.schedules s ON dl.schedule_id = s.id
        WHERE dl.user_id = $1 AND dl.scheduled_time >= $2 AND dl.scheduled_time <= $3
          AND dl.deleted_at IS NULL AND m.deleted_at IS NULL
      `;
      const params = [userId, startOfDay, endOfDay];
      if (dependentId !== null) {
        q += ' AND dl.dependent_id = $4';
        params.push(dependentId);
      } else {
        q += ' AND dl.dependent_id IS NULL';
      }
      q += ' ORDER BY dl.scheduled_time ASC';
      const res = await db.getPgPool().query(q, params);
      return res.rows;
    }

    const store = db.getStore();
    return store.dose_logs
      .filter(d => {
        if (Number(d.user_id) !== Number(userId)) return false;
        if (d.deleted_at) return false;
        if (dependentId ? Number(d.dependent_id) !== Number(dependentId) : d.dependent_id) return false;
        const t = new Date(d.scheduled_time).toISOString();
        return t >= startOfDay && t <= endOfDay;
      })
      .map(d => {
        const med = store.medicines.find(m => Number(m.id) === Number(d.medicine_id)) || {};
        const sched = store.schedules.find(s => Number(s.id) === Number(d.schedule_id)) || {};
        return {
          ...d,
          medicine_name: med.name,
          dosage: med.dosage,
          form: med.form,
          color: med.color,
          shape: med.shape,
          icon: med.icon,
          instructions: med.instructions,
          meal_timing: sched.meal_timing || 'no_food_relation'
        };
      })
      .sort((a, b) => new Date(a.scheduled_time) - new Date(b.scheduled_time));
  },

  async recordDose(data, onTakenDecrement = null) {
    const normStatus = String(data.status || 'taken').toLowerCase();
    const isTaken = normStatus === 'taken';

    // Time-window guard: if status is 'taken', cannot be marked excessively early (>30 mins before scheduled time)
    if (isTaken) {
      const scheduledTime = parseWallClockMs(data.scheduled_time);
      const now = Date.now();
      const earlyThresholdMs = 30 * 60 * 1000; // 30-minute early window
      if (!Number.isNaN(scheduledTime) && scheduledTime - now > earlyThresholdMs) {
        const err = new Error('EARLY_DOSE_GUARD: Cannot mark dose as taken before scheduled window.');
        err.code = 'EARLY_DOSE_GUARD';
        throw err;
      }
    }

    if (db.getDriver() === 'postgres') {
      const client = await db.getPgPool().connect();
      try {
        await client.query('BEGIN');

        const existing = await client.query(
          `SELECT id, status, notes FROM mediremind.dose_logs
           WHERE (schedule_id IS NOT DISTINCT FROM $1) AND medicine_id = $2 AND scheduled_time = $3`,
          [data.schedule_id || null, data.medicine_id, data.scheduled_time]
        );

        const previousStatus = existing.rows.length > 0 ? existing.rows[0].status : null;
        const wasAlreadyTaken = String(previousStatus || '').toLowerCase() === 'taken';
        let logRow;

        if (existing.rows.length > 0) {
          const current = existing.rows[0];
          // Status lock: if previously skipped and attempting taken without explicit reset
          if (current.status === 'skipped' && isTaken) {
            const notes = data.notes || '';
            if (!notes.includes('[RESET]')) {
              const err = new Error('STATUS_LOCKED: Doses marked as skipped are locked against accidental taken status.');
              err.code = 'STATUS_LOCKED';
              throw err;
            }
          }

          const notes = notesForRecord({ ...data, status: normStatus }, current.status, current.notes);
          const updateRes = await client.query(
            `UPDATE mediremind.dose_logs
             SET status = $1, recorded_at = $2, notes = $3
             WHERE id = $4 RETURNING *`,
            [normStatus, data.recorded_at || new Date().toISOString(), notes, current.id]
          );
          logRow = updateRes.rows[0];
        } else {
          const res = await client.query(
            `INSERT INTO mediremind.dose_logs (schedule_id, medicine_id, user_id, dependent_id, scheduled_time, status, recorded_at, notes)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [
              data.schedule_id || null,
              data.medicine_id,
              data.user_id,
              data.dependent_id || null,
              data.scheduled_time,
              normStatus,
              data.recorded_at || new Date().toISOString(),
              data.notes || ''
            ]
          );
          logRow = res.rows[0];
        }

        let updatedStockCount = null;
        if (isTaken && !wasAlreadyTaken) {
          if (onTakenDecrement) {
            const updatedMed = await onTakenDecrement(client);
            updatedStockCount = updatedMed ? updatedMed.stock_count : null;
          } else {
            const medRes = await client.query(
              'UPDATE mediremind.medicines SET stock_count = GREATEST(stock_count - 1, 0) WHERE id = $1 RETURNING stock_count',
              [data.medicine_id]
            );
            updatedStockCount = medRes.rows[0] ? medRes.rows[0].stock_count : null;
          }
        } else if (wasAlreadyTaken && !isTaken) {
          const medRes = await client.query(
            'UPDATE mediremind.medicines SET stock_count = stock_count + 1 WHERE id = $1 RETURNING stock_count',
            [data.medicine_id]
          );
          updatedStockCount = medRes.rows[0] ? medRes.rows[0].stock_count : null;
        } else {
          const medRes = await client.query('SELECT stock_count FROM mediremind.medicines WHERE id = $1', [data.medicine_id]);
          updatedStockCount = medRes.rows[0] ? medRes.rows[0].stock_count : null;
        }

        await client.query('COMMIT');
        return { log: logRow, stock_count: updatedStockCount, previous_status: previousStatus };
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    const store = db.getStore();
    const existingIdx = store.dose_logs.findIndex(
      l => (Number(l.schedule_id) === Number(data.schedule_id) || (!l.schedule_id && !data.schedule_id)) &&
           Number(l.medicine_id) === Number(data.medicine_id) &&
           new Date(l.scheduled_time).getTime() === new Date(data.scheduled_time).getTime()
    );

    const previousStatus = existingIdx !== -1 ? store.dose_logs[existingIdx].status : null;
    const wasAlreadyTaken = String(previousStatus || '').toLowerCase() === 'taken';
    let logRow;

    if (existingIdx !== -1) {
      const current = store.dose_logs[existingIdx];
      if (current.status === 'skipped' && isTaken) {
        const notes = data.notes || '';
        if (!notes.includes('[RESET]')) {
          const err = new Error('STATUS_LOCKED: Doses marked as skipped are locked against accidental taken status.');
          err.code = 'STATUS_LOCKED';
          throw err;
        }
      }

      store.dose_logs[existingIdx].status = normStatus;
      store.dose_logs[existingIdx].recorded_at = data.recorded_at || new Date().toISOString();
      store.dose_logs[existingIdx].notes = notesForRecord({ ...data, status: normStatus }, previousStatus, current.notes);
      logRow = store.dose_logs[existingIdx];
    } else {
      const id = store.dose_logs.length ? Math.max(...store.dose_logs.map(l => l.id)) + 1 : 1;
      logRow = {
        id,
        schedule_id: data.schedule_id ? Number(data.schedule_id) : null,
        medicine_id: Number(data.medicine_id),
        user_id: Number(data.user_id),
        dependent_id: data.dependent_id ? Number(data.dependent_id) : null,
        scheduled_time: new Date(data.scheduled_time).toISOString(),
        status: normStatus,
        recorded_at: data.recorded_at || new Date().toISOString(),
        notes: data.notes || '',
        created_at: new Date().toISOString()
      };
      store.dose_logs.push(logRow);
    }

    let med = store.medicines.find(m => Number(m.id) === Number(data.medicine_id));
    if (med && isTaken && !wasAlreadyTaken) {
      if (onTakenDecrement) {
        med = await onTakenDecrement(null) || med;
      } else {
        med.stock_count = Math.max(0, (med.stock_count || 0) - 1);
      }
    } else if (med && wasAlreadyTaken && !isTaken) {
      med.stock_count = (med.stock_count || 0) + 1;
    }

    db.persistStore();
    return { log: logRow, stock_count: med ? med.stock_count : null, previous_status: previousStatus };
  },

  async getHistory(userId, { startDate, endDate, dependentId = null, status = null, limit = 300 } = {}) {
    await this.ensureOverdueLogs(userId, dependentId);
    const rowLimit = limit === undefined || limit === null ? 300 : Number(limit);
    const applyLimit = Number.isFinite(rowLimit) && rowLimit > 0;

    if (db.getDriver() === 'postgres') {
      let q = `
        SELECT dl.*, m.name as medicine_name, m.dosage, m.form, m.color, m.icon
        FROM mediremind.dose_logs dl
        JOIN mediremind.medicines m ON dl.medicine_id = m.id
        WHERE dl.user_id = $1
      `;
      const params = [userId];
      let pIndex = 2;

      if (status) {
        q += ` AND dl.status = $${pIndex}`;
        params.push(status);
        pIndex++;
      }
      if (startDate) {
        // For wall-clock times, extract date part for comparison
        q += ` AND DATE(dl.scheduled_time AT TIME ZONE 'UTC') >= DATE($${pIndex})`;
        params.push(startDate.substring(0, 10)); // Extract YYYY-MM-DD
        pIndex++;
      }
      if (endDate) {
        // For wall-clock times, extract date part for comparison
        q += ` AND DATE(dl.scheduled_time AT TIME ZONE 'UTC') <= DATE($${pIndex})`;
        params.push(endDate.substring(0, 10)); // Extract YYYY-MM-DD
        pIndex++;
      }
      if (dependentId !== null) {
        q += ` AND dl.dependent_id = $${pIndex}`;
        params.push(dependentId);
        pIndex++;
      } else {
        q += ` AND dl.dependent_id IS NULL`;
      }
      q += ' AND dl.deleted_at IS NULL ORDER BY dl.scheduled_time DESC';
      if (applyLimit) {
        q += ` LIMIT $${pIndex}`;
        params.push(Math.floor(rowLimit));
      }
      const res = await db.getPgPool().query(q, params);
      return res.rows;
    }

    const store = db.getStore();
    const rows = store.dose_logs
      .filter(d => {
        if (Number(d.user_id) !== Number(userId)) return false;
        if (d.deleted_at) return false;
        if (dependentId ? Number(d.dependent_id) !== Number(dependentId) : d.dependent_id) return false;
        if (status && d.status !== status) return false;
        const t = new Date(d.scheduled_time).toISOString();
        // Extract date part for wall-clock time comparison
        const datePart = t.substring(0, 10);
        if (startDate && datePart < startDate.substring(0, 10)) return false;
        if (endDate && datePart > endDate.substring(0, 10)) return false;
        return true;
      })
      .map(d => {
        const med = store.medicines.find(m => Number(m.id) === Number(d.medicine_id)) || {};
        return {
          ...d,
          medicine_name: med.name,
          dosage: med.dosage,
          form: med.form,
          color: med.color,
          icon: med.icon
        };
      })
      .sort((a, b) => new Date(b.scheduled_time) - new Date(a.scheduled_time));

    return applyLimit ? rows.slice(0, Math.floor(rowLimit)) : rows;
  },

  async softDelete(id, userId) {
    if (db.getDriver() === 'postgres') {
      await db.getPgPool().query(
        'ALTER TABLE mediremind.dose_logs ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ NULL'
      );
      const res = await db.getPgPool().query(
        'UPDATE mediremind.dose_logs SET deleted_at = NOW() WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL RETURNING *',
        [id, userId]
      );
      return res.rows[0] || null;
    }
    const store = db.getStore();
    const log = store.dose_logs.find(d => Number(d.id) === Number(id) && Number(d.user_id) === Number(userId) && !d.deleted_at);
    if (!log) return null;
    log.deleted_at = new Date().toISOString();
    db.persistStore();
    return log;
  }
};

module.exports = DoseLog;
