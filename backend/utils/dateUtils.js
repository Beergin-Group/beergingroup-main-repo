/**
 * Local date and wall-clock time utilities so schedules and alarms align
 * accurately with the user's local calendar date and clock time across midnight.
 */

function parseWallClockMs(scheduledTimeStr) {
  if (typeof scheduledTimeStr === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(scheduledTimeStr)) {
    const [datePart, timePart] = scheduledTimeStr.split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hours, minutes] = timePart.substring(0, 5).split(':').map(Number);
    return new Date(year, month - 1, day, hours, minutes, 0, 0).getTime();
  }
  if (scheduledTimeStr instanceof Date && !Number.isNaN(scheduledTimeStr.getTime())) {
    return scheduledTimeStr.getTime();
  }
  return new Date(scheduledTimeStr).getTime();
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function normalizeDateOnly(value) {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return getLocalDateString(value);
  }
  const str = String(value);
  // Handle ISO date strings with time component
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  // Handle PostgreSQL date format like "Thu Dec 04 2026 ...T00:00:00"
  const pgMatch = str.match(/^(\w{3}\s+\w{3}\s+\d{2}\s+\d{4})/);
  if (pgMatch) {
    const d = new Date(str);
    if (!Number.isNaN(d.getTime())) return getLocalDateString(d);
  }
  return null;
}

function shiftDate(dateStr, days) {
  const base = normalizeDateOnly(dateStr);
  if (!base) return null;
  const [year, month, day] = base.split('-').map(Number);
  const next = new Date(year, month - 1, day);
  next.setDate(next.getDate() + days);
  return getLocalDateString(next);
}

function weekdayIndex(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day).getDay();
}

function isScheduleActiveOnDate(schedule, targetDateStr) {
  if (!schedule || schedule.is_active === false) return false;

  const target = normalizeDateOnly(targetDateStr);
  const start = normalizeDateOnly(schedule.start_date);
  if (!target || !start || target < start) return false;

  const end = normalizeDateOnly(schedule.end_date);
  if (end && target > end) return false;

  if (schedule.frequency_type === 'weekly' && weekdayIndex(target) !== weekdayIndex(start)) {
    return false;
  }

  if (schedule.frequency_type === 'specific_days') {
    try {
      const raw = schedule.frequency_value;
      const allowedDays = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (Array.isArray(allowedDays) && !allowedDays.includes(weekdayIndex(target))) {
        return false;
      }
    } catch (_) {
      // Unparseable day list falls through and stays active.
    }
  }

  return true;
}

module.exports = {
  getLocalDateString,
  parseWallClockMs,
  normalizeDateOnly,
  shiftDate,
  isScheduleActiveOnDate
};
