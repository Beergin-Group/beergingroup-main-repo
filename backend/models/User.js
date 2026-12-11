const db = require('../config/db');

const DEFAULT_NOTIFICATION_PREFS = {
  alarm_sound: true,
  browser_notifications: true,
  low_stock_alerts: true,
  reminder_lead_minutes: 0
};

function sanitizeUser(userRow) {
  if (!userRow) return null;
  const { password_hash, ...rest } = userRow;
  let prefs = DEFAULT_NOTIFICATION_PREFS;
  if (rest.notification_prefs && typeof rest.notification_prefs === 'object') {
    prefs = { ...DEFAULT_NOTIFICATION_PREFS, ...rest.notification_prefs };
  } else if (typeof rest.notification_prefs === 'string') {
    try {
      prefs = { ...DEFAULT_NOTIFICATION_PREFS, ...JSON.parse(rest.notification_prefs) };
    } catch (_) {
      prefs = DEFAULT_NOTIFICATION_PREFS;
    }
  }
  return {
    ...rest,
    avatar_url: rest.avatar_url || null,
    notification_prefs: prefs
  };
}

const User = {
  DEFAULT_NOTIFICATION_PREFS,

  async findByEmail(email) {
    if (db.getDriver() === 'postgres') {
      const res = await db.getPgPool().query(
        'SELECT * FROM mediremind.users WHERE LOWER(email) = LOWER($1) AND deleted_at IS NULL',
        [email]
      );
      return res.rows[0] || null;
    }
    return db.getStore().users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async findById(id) {
    if (db.getDriver() === 'postgres') {
      const res = await db.getPgPool().query(
        'SELECT id, name, email, role, phone, avatar_url, notification_prefs, created_at FROM mediremind.users WHERE id = $1 AND deleted_at IS NULL',
        [id]
      );
      return sanitizeUser(res.rows[0]);
    }
    const u = db.getStore().users.find(u => Number(u.id) === Number(id));
    return sanitizeUser(u);
  },

  async findByIdWithPassword(id) {
    if (db.getDriver() === 'postgres') {
      const res = await db.getPgPool().query(
        'SELECT * FROM mediremind.users WHERE id = $1 AND deleted_at IS NULL',
        [id]
      );
      return res.rows[0] || null;
    }
    return db.getStore().users.find(u => Number(u.id) === Number(id)) || null;
  },

  async create(user) {
    const prefs = { ...DEFAULT_NOTIFICATION_PREFS, ...(user.notification_prefs || {}) };
    if (db.getDriver() === 'postgres') {
      const res = await db.getPgPool().query(
        `INSERT INTO mediremind.users (name, email, password_hash, role, phone, avatar_url, notification_prefs)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, name, email, role, phone, avatar_url, notification_prefs, created_at`,
        [
          user.name,
          user.email,
          user.password_hash,
          user.role || 'patient',
          user.phone || '',
          user.avatar_url || null,
          JSON.stringify(prefs)
        ]
      );
      return sanitizeUser(res.rows[0]);
    }
    const store = db.getStore();
    const id = store.users.length ? Math.max(...store.users.map(u => u.id)) + 1 : 1;
    const newUser = {
      id,
      name: user.name,
      email: user.email,
      password_hash: user.password_hash,
      role: user.role || 'patient',
      phone: user.phone || '',
      avatar_url: user.avatar_url || null,
      notification_prefs: prefs,
      created_at: new Date().toISOString()
    };
    store.users.push(newUser);
    db.persistStore();
    return sanitizeUser(newUser);
  },

  async updateProfile(id, updates) {
    if (db.getDriver() === 'postgres') {
      const fields = [];
      const values = [];
      let idx = 1;

      if (updates.name !== undefined) {
        fields.push(`name = $${idx++}`);
        values.push(updates.name);
      }
      if (updates.email !== undefined) {
        fields.push(`email = $${idx++}`);
        values.push(updates.email);
      }
      if (updates.phone !== undefined) {
        fields.push(`phone = $${idx++}`);
        values.push(updates.phone);
      }
      if (updates.avatar_url !== undefined) {
        fields.push(`avatar_url = $${idx++}`);
        values.push(updates.avatar_url);
      }
      fields.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const res = await db.getPgPool().query(
        `UPDATE mediremind.users SET ${fields.join(', ')}
         WHERE id = $${idx} AND deleted_at IS NULL
         RETURNING id, name, email, role, phone, avatar_url, notification_prefs, created_at`,
        values
      );
      return sanitizeUser(res.rows[0]);
    }

    const store = db.getStore();
    const userIdx = store.users.findIndex(u => Number(u.id) === Number(id));
    if (userIdx === -1) return null;

    const current = store.users[userIdx];
    store.users[userIdx] = {
      ...current,
      ...(updates.name !== undefined ? { name: updates.name } : {}),
      ...(updates.email !== undefined ? { email: updates.email } : {}),
      ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
      ...(updates.avatar_url !== undefined ? { avatar_url: updates.avatar_url } : {}),
      updated_at: new Date().toISOString()
    };
    db.persistStore();
    return sanitizeUser(store.users[userIdx]);
  },

  async updatePassword(id, passwordHash) {
    if (db.getDriver() === 'postgres') {
      await db.getPgPool().query(
        `UPDATE mediremind.users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2 AND deleted_at IS NULL`,
        [passwordHash, id]
      );
      return true;
    }
    const store = db.getStore();
    const user = store.users.find(u => Number(u.id) === Number(id));
    if (!user) return false;
    user.password_hash = passwordHash;
    user.updated_at = new Date().toISOString();
    db.persistStore();
    return true;
  },

  async updateNotificationPrefs(id, prefs) {
    const existing = await this.findById(id);
    if (!existing) return null;

    const merged = {
      ...DEFAULT_NOTIFICATION_PREFS,
      ...(existing.notification_prefs || {}),
      ...prefs
    };

    if (db.getDriver() === 'postgres') {
      const res = await db.getPgPool().query(
        `UPDATE mediremind.users SET notification_prefs = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2 AND deleted_at IS NULL
         RETURNING id, name, email, role, phone, avatar_url, notification_prefs, created_at`,
        [JSON.stringify(merged), id]
      );
      return sanitizeUser(res.rows[0]);
    }

    const store = db.getStore();
    const userIdx = store.users.findIndex(u => Number(u.id) === Number(id));
    if (userIdx === -1) return null;
    store.users[userIdx].notification_prefs = merged;
    store.users[userIdx].updated_at = new Date().toISOString();
    db.persistStore();
    return sanitizeUser(store.users[userIdx]);
  },

  async findAll() {
    if (db.getDriver() === 'postgres') {
      const res = await db.getPgPool().query(
        'SELECT id, name, email, role, phone, avatar_url, notification_prefs, created_at FROM mediremind.users WHERE deleted_at IS NULL ORDER BY id ASC'
      );
      return res.rows.map(sanitizeUser);
    }
    return db.getStore().users.map(sanitizeUser);
  },

  async delete(id) {
    if (db.getDriver() === 'postgres') {
      const res = await db.getPgPool().query('DELETE FROM mediremind.users WHERE id = $1 RETURNING id', [id]);
      return res.rowCount > 0;
    }
    const store = db.getStore();
    const lenBefore = store.users.length;
    store.users = store.users.filter(u => Number(u.id) !== Number(id));
    store.dependents = store.dependents.filter(d => Number(d.caregiver_id) !== Number(id));
    store.medicines = store.medicines.filter(m => Number(m.user_id) !== Number(id));
    store.schedules = store.schedules.filter(s => Number(s.user_id) !== Number(id));
    store.dose_logs = store.dose_logs.filter(l => Number(l.user_id) !== Number(id));
    db.persistStore();
    return store.users.length < lenBefore;
  }
};

module.exports = User;
