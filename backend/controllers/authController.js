const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

// RFC 5322 standard compliant email regex
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, phone, avatar_url } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Invalid email address format.' });
    }

    // Password length constraints: min 8, max 15 (as mandated by Issue #53)
    if (password.length < 8 || password.length > 15) {
      return res.status(400).json({
        success: false,
        message: 'Password must be between 8 and 15 characters.'
      });
    }

    const existing = await User.findByEmail(cleanEmail);
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const password_hash = bcrypt.hashSync(password, salt);

    const newUser = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password_hash,
      role: role || 'patient',
      phone: phone ? phone.trim() : '',
      avatar_url: typeof avatar_url === 'string' && avatar_url.trim() ? avatar_url.trim() : null
    });

    const token = generateToken(newUser);
    return res.status(201).json({
      success: true,
      message: 'Account successfully registered.',
      token,
      user: newUser
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Invalid email address format.' });
    }

    if (password.length < 8 || password.length > 15) {
      return res.status(400).json({
        success: false,
        message: 'Password must be between 8 and 15 characters.'
      });
    }

    const userWithPassword = await User.findByEmail(cleanEmail);
    if (!userWithPassword) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const match = bcrypt.compareSync(password, userWithPassword.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const safeUser = await User.findById(userWithPassword.id);
    const token = generateToken(safeUser);

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: safeUser
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.json({ success: true, user });
  } catch (err) {
    console.error('Get profile error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone, avatar_url } = req.body;
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const updates = {};

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({ success: false, message: 'Full name cannot be empty.' });
      }
      updates.name = String(name).trim();
    }

    if (email !== undefined) {
      const cleanEmail = String(email).trim().toLowerCase();
      if (!EMAIL_REGEX.test(cleanEmail)) {
        return res.status(400).json({ success: false, message: 'Invalid email address format.' });
      }
      if (cleanEmail !== currentUser.email.toLowerCase()) {
        const existing = await User.findByEmail(cleanEmail);
        if (existing && Number(existing.id) !== Number(req.user.id)) {
          return res.status(409).json({ success: false, message: 'Email address is already in use.' });
        }
      }
      updates.email = cleanEmail;
    }

    if (phone !== undefined) {
      updates.phone = String(phone).trim();
    }

    if (avatar_url !== undefined) {
      if (avatar_url === null || avatar_url === '') {
        updates.avatar_url = null;
      } else if (typeof avatar_url === 'string' && (avatar_url.startsWith('data:image/') || avatar_url.startsWith('http'))) {
        updates.avatar_url = avatar_url;
      } else {
        return res.status(400).json({ success: false, message: 'Invalid profile photo format.' });
      }
    }

    const updatedUser = await User.updateProfile(req.user.id, updates);
    const token = generateToken(updatedUser);

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      token,
      user: updatedUser
    });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      return res.status(400).json({ success: false, message: 'Current password and new password are required.' });
    }

    if (new_password.length < 8 || new_password.length > 15) {
      return res.status(400).json({
        success: false,
        message: 'New password must be between 8 and 15 characters.'
      });
    }

    const userWithPassword = await User.findByIdWithPassword(req.user.id);
    if (!userWithPassword) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const match = bcrypt.compareSync(current_password, userWithPassword.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(new_password, salt);
    await User.updatePassword(req.user.id, passwordHash);

    return res.json({
      success: true,
      message: 'Password updated successfully.'
    });
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json({ success: false, message: 'Failed to change password.' });
  }
};

exports.updateNotificationPrefs = async (req, res) => {
  try {
    const { alarm_sound, browser_notifications, low_stock_alerts, reminder_lead_minutes } = req.body;
    const prefs = {};

    if (alarm_sound !== undefined) prefs.alarm_sound = Boolean(alarm_sound);
    if (browser_notifications !== undefined) prefs.browser_notifications = Boolean(browser_notifications);
    if (low_stock_alerts !== undefined) prefs.low_stock_alerts = Boolean(low_stock_alerts);
    if (reminder_lead_minutes !== undefined) {
      const mins = parseInt(reminder_lead_minutes, 10);
      prefs.reminder_lead_minutes = Number.isNaN(mins) ? 0 : Math.max(0, Math.min(60, mins));
    }

    const updatedUser = await User.updateNotificationPrefs(req.user.id, prefs);
    if (!updatedUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({
      success: true,
      message: 'Notification preferences saved.',
      user: updatedUser,
      notification_prefs: updatedUser.notification_prefs
    });
  } catch (err) {
    console.error('Update notification preferences error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update notification preferences.' });
  }
};
