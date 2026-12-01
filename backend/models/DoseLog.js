const db = require('../config/db');

const DoseLog = {
  async findToday(userId, dateStr, dependentId = null) {
    const startOfDay = `${dateStr}T00:00:00.000Z`;
    const endOfDay = `${dateStr}T23:59:59.999Z`;

    if (db.getDriver() === 'postgres') {
      let q = `
        SELECT dl.*, m.name as medicine_name, m.dosage, m.form, m.color, m.shape, m.icon, m.instructions,
               s.meal_timing, s.dose_times
        FROM dose_logs dl
        JOIN medicines m ON dl.medicine_id = m.id
        LEFT JOIN schedules s ON dl.schedule_id = s.id
        WHERE dl.user_id = $1 AND dl.scheduled_time >= $2 AND dl.scheduled_time <= $3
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
    const isTaken = String(data.status || '').toLowerCase() === 'taken';

    if (db.getDriver() === 'postgres') {
      const client = await db.getPgPool().connect();
      try {
        await client.query('BEGIN');

        const existing = await client.query(
          `SELECT id, status FROM dose_logs
           WHERE (schedule_id IS NOT DISTINCT FROM $1) AND medicine_id = $2 AND scheduled_time = $3`,
          [data.schedule_id || null, data.medicine_id, data.scheduled_time]
        );

        const wasAlreadyTaken = existing.rows.length > 0 && String(existing.rows[0].status).toLowerCase() === 'taken';
        let logRow;

        if (existing.rows.length > 0) {
          const updateRes = await client.query(
            `UPDATE dose_logs
             SET status = $1, recorded_at = $2, notes = $3
             WHERE id = $4 RETURNING *`,
            [data.status, data.recorded_at || new Date().toISOString(), data.notes || '', existing.rows[0].id]
          );
          logRow = updateRes.rows[0];
        } else {
          const res = await client.query(
            `INSERT INTO dose_logs (schedule_id, medicine_id, user_id, dependent_id, scheduled_time, status, recorded_at, notes)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [
              data.schedule_id || null,
              data.medicine_id,
              data.user_id,
              data.dependent_id || null,
              data.scheduled_time,
              data.status || 'taken',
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
              'UPDATE medicines SET stock_count = GREATEST(stock_count - 1, 0) WHERE id = $1 RETURNING stock_count',
              [data.medicine_id]
            );
            updatedStockCount = medRes.rows[0] ? medRes.rows[0].stock_count : null;
          }
        } else {
          const medRes = await client.query('SELECT stock_count FROM medicines WHERE id = $1', [data.medicine_id]);
          updatedStockCount = medRes.rows[0] ? medRes.rows[0].stock_count : null;
        }

        await client.query('COMMIT');
        return { log: logRow, stock_count: updatedStockCount };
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

    const wasAlreadyTaken = existingIdx !== -1 && String(store.dose_logs[existingIdx].status).toLowerCase() === 'taken';
    let logRow;

    if (existingIdx !== -1) {
      store.dose_logs[existingIdx].status = data.status;
      store.dose_logs[existingIdx].recorded_at = data.recorded_at || new Date().toISOString();
      if (data.notes !== undefined) store.dose_logs[existingIdx].notes = data.notes;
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
        status: data.status || 'taken',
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
    }

    db.persistStore();
    return { log: logRow, stock_count: med ? med.stock_count : null };
  },

  async getHistory(userId, { startDate, endDate, dependentId = null } = {}) {
    if (db.getDriver() === 'postgres') {
      let q = `
        SELECT dl.*, m.name as medicine_name, m.dosage, m.form, m.color, m.icon
        FROM dose_logs dl
        JOIN medicines m ON dl.medicine_id = m.id
        WHERE dl.user_id = $1
      `;
      const params = [userId];
      let pIndex = 2;

      if (startDate) {
        q += ` AND dl.scheduled_time >= $${pIndex}`;
        params.push(startDate);
        pIndex++;
      }
      if (endDate) {
        q += ` AND dl.scheduled_time <= $${pIndex}`;
        params.push(endDate);
        pIndex++;
      }
      if (dependentId !== null) {
        q += ` AND dl.dependent_id = $${pIndex}`;
        params.push(dependentId);
        pIndex++;
      } else {
        q += ` AND dl.dependent_id IS NULL`;
      }
      q += ' ORDER BY dl.scheduled_time DESC LIMIT 200';
      const res = await db.getPgPool().query(q, params);
      return res.rows;
    }

    const store = db.getStore();
    return store.dose_logs
      .filter(d => {
        if (Number(d.user_id) !== Number(userId)) return false;
        if (dependentId ? Number(d.dependent_id) !== Number(dependentId) : d.dependent_id) return false;
        const t = new Date(d.scheduled_time).toISOString();
        if (startDate && t < startDate) return false;
        if (endDate && t > endDate) return false;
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
  }
};

module.exports = DoseLog;
