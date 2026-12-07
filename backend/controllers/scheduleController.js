const Schedule = require('../models/Schedule');
const Medicine = require('../models/Medicine');

const TIME_24H_REGEX = /^([01]?\d|2[0-3]):([0-5]\d)$/;

function parsePositiveInt(val) {
  const num = Number(val);
  return Number.isInteger(num) && num > 0 ? num : null;
}

function validateAndNormalizeDoseTimes(doseTimes) {
  if (!Array.isArray(doseTimes)) return null;
  const normalized = [];
  for (const t of doseTimes) {
    const match = String(t || '').trim().match(TIME_24H_REGEX);
    if (!match) return null;
    normalized.push(`${match[1].padStart(2, '0')}:${match[2]}`);
  }
  return normalized;
}

function isValidDateStr(dateStr) {
  if (!dateStr) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr))) return false;
  return !Number.isNaN(new Date(`${dateStr}T00:00:00Z`).getTime());
}

exports.getAll = async (req, res) => {
  try {
    const dependentId = req.query.dependent_id ? parseInt(req.query.dependent_id, 10) : null;
    const schedules = await Schedule.findByUser(req.user.id, dependentId);
    return res.json({ success: true, count: schedules.length, data: schedules });
  } catch (err) {
    console.error('Get schedules error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve schedules.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'Invalid schedule ID.' });
    }
    const schedule = await Schedule.findById(id);
    if (!schedule || Number(schedule.user_id) !== Number(req.user.id)) {
      return res.status(404).json({ success: false, message: 'Schedule not found.' });
    }
    return res.json({ success: true, data: schedule });
  } catch (err) {
    console.error('Get schedule error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve schedule.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { medicine_id, frequency_type, frequency_value, dose_times, meal_timing, start_date, end_date, dependent_id } = req.body;
    const medId = parsePositiveInt(medicine_id);
    if (!medId || !dose_times || !Array.isArray(dose_times) || !dose_times.length) {
      return res.status(400).json({ success: false, message: 'Valid medicine ID and at least one dose time are required.' });
    }

    const normalizedTimes = validateAndNormalizeDoseTimes(dose_times);
    if (!normalizedTimes) {
      return res.status(400).json({ success: false, message: 'Invalid dose time format. Expected HH:mm (24-hour).' });
    }

    if (!isValidDateStr(start_date) || !isValidDateStr(end_date)) {
      return res.status(400).json({ success: false, message: 'Invalid date format. Expected YYYY-MM-DD.' });
    }
    if (start_date && end_date && end_date < start_date) {
      return res.status(400).json({ success: false, message: 'End date cannot be earlier than start date.' });
    }

    const medicine = await Medicine.findById(medId);
    if (!medicine || Number(medicine.user_id) !== Number(req.user.id)) {
      return res.status(404).json({ success: false, message: 'Referenced medicine not found.' });
    }

    const newSchedule = await Schedule.create({
      medicine_id: medId,
      user_id: req.user.id,
      dependent_id: dependent_id ? parseInt(dependent_id, 10) : null,
      frequency_type: frequency_type || 'daily',
      frequency_value: frequency_value || '1',
      dose_times: normalizedTimes,
      meal_timing: meal_timing || 'no_food_relation',
      start_date: start_date || new Date().toISOString().split('T')[0],
      end_date: end_date || null,
      is_active: true
    });

    return res.status(201).json({ success: true, message: 'Schedule created successfully.', data: newSchedule });
  } catch (err) {
    console.error('Create schedule error:', err);
    return res.status(500).json({ success: false, message: 'Failed to create schedule.' });
  }
};

exports.update = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'Invalid schedule ID.' });
    }
    const existing = await Schedule.findById(id);
    if (!existing || Number(existing.user_id) !== Number(req.user.id)) {
      return res.status(404).json({ success: false, message: 'Schedule not found.' });
    }

    if (req.body.dose_times !== undefined) {
      const normalizedTimes = validateAndNormalizeDoseTimes(req.body.dose_times);
      if (!normalizedTimes || !normalizedTimes.length) {
        return res.status(400).json({ success: false, message: 'Invalid dose time format. Expected HH:mm (24-hour).' });
      }
      req.body.dose_times = normalizedTimes;
    }

    if (!isValidDateStr(req.body.start_date) || !isValidDateStr(req.body.end_date)) {
      return res.status(400).json({ success: false, message: 'Invalid date format. Expected YYYY-MM-DD.' });
    }

    const updated = await Schedule.update(id, req.user.id, req.body);
    return res.json({ success: true, message: 'Schedule updated successfully.', data: updated });
  } catch (err) {
    console.error('Update schedule error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update schedule.' });
  }
};

exports.delete = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'Invalid schedule ID.' });
    }
    const existing = await Schedule.findById(id);
    if (!existing || Number(existing.user_id) !== Number(req.user.id)) {
      return res.status(404).json({ success: false, message: 'Schedule not found.' });
    }

    await Schedule.delete(id, req.user.id);
    return res.json({ success: true, message: 'Schedule deleted successfully.' });
  } catch (err) {
    console.error('Delete schedule error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete schedule.' });
  }
};
