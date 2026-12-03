/**
 * Local date and wall-clock time utilities so schedules and alarms align
 * accurately with the user's local calendar date and clock time across midnight.
 */

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseWallClockMs(scheduledTimeStr) {
  if (typeof scheduledTimeStr === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(scheduledTimeStr)) {
    const [datePart, timePart] = scheduledTimeStr.split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hours, minutes] = timePart.substring(0, 5).split(':').map(Number);
    return new Date(year, month - 1, day, hours, minutes, 0, 0).getTime();
  }
  return new Date(scheduledTimeStr).getTime();
}

module.exports = {
  getLocalDateString,
  parseWallClockMs
};
