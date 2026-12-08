const Medicine = require('./Medicine');
const DoseLog = require('./DoseLog');
const { getLocalDateString } = require('../utils/dateUtils');

const Adherence = {
  async getSummary(userId, dependentId = null) {
    const medicines = await Medicine.findByUser(userId, dependentId);
    const logs = await DoseLog.getHistory(userId, { dependentId, limit: 0 });

    const totalLogs = logs.length;
    const takenLogs = logs.filter(l => l.status === 'taken');
    const skippedLogs = logs.filter(l => l.status === 'skipped');
    const missedLogs = logs.filter(l => l.status === 'pending' && new Date(l.scheduled_time) < new Date());

    const adherenceRate = totalLogs > 0 ? Math.round((takenLogs.length / totalLogs) * 100) : 0;

    // Group logs by day (YYYY-MM-DD)
    const daysMap = {};
    for (const log of logs) {
      const day = new Date(log.scheduled_time).toISOString().split('T')[0];
      if (!daysMap[day]) {
        daysMap[day] = { total: 0, taken: 0, skipped: 0, pending: 0 };
      }
      daysMap[day].total++;
      if (log.status === 'taken') daysMap[day].taken++;
      if (log.status === 'skipped') daysMap[day].skipped++;
      if (log.status === 'pending') daysMap[day].pending++;
    }

    const sortedDays = Object.keys(daysMap).sort().reverse();
    let currentStreak = 0;
    const todayStr = getLocalDateString();

    for (const day of sortedDays) {
      const dayData = daysMap[day];
      const complete = dayData.total > 0
        && dayData.taken === dayData.total
        && dayData.skipped === 0
        && dayData.pending === 0;
      if (day === todayStr) {
        if (complete) currentStreak++;
        continue;
      }
      if (complete) {
        currentStreak++;
      } else {
        break;
      }
    }

    // Medicine breakdown
    const medicineBreakdown = medicines.map(med => {
      const medLogs = logs.filter(l => Number(l.medicine_id) === Number(med.id));
      const medTaken = medLogs.filter(l => l.status === 'taken').length;
      const rate = medLogs.length > 0 ? Math.round((medTaken / medLogs.length) * 100) : 100;
      return {
        id: med.id,
        name: med.name,
        dosage: med.dosage,
        color: med.color,
        icon: med.icon,
        total_doses: medLogs.length,
        taken_doses: medTaken,
        adherence_rate: rate,
        stock_count: med.stock_count,
        is_low_stock: med.stock_count <= med.low_stock_threshold
      };
    });

    // Missed & Skipped chronological dose items (Issue #63)
    const missedDoseItems = logs
      .filter(l => l.status === 'skipped' || (l.status === 'pending' && new Date(l.scheduled_time) < new Date()))
      .sort((a, b) => new Date(b.scheduled_time) - new Date(a.scheduled_time))
      .slice(0, 20)
      .map(l => ({
        id: l.id,
        schedule_id: l.schedule_id,
        medicine_id: l.medicine_id,
        medicine_name: l.medicine_name || 'Medication',
        dosage: l.dosage || '',
        scheduled_time: l.scheduled_time,
        status: l.status,
        notes: l.notes || '',
        recorded_at: l.recorded_at
      }));

    return {
      overall_rate: adherenceRate,
      current_streak_days: currentStreak,
      total_logged_doses: totalLogs,
      taken_doses: takenLogs.length,
      skipped_doses: skippedLogs.length,
      missed_doses: missedLogs.length,
      medicine_breakdown: medicineBreakdown,
      missed_dose_items: missedDoseItems
    };
  },

  async getWeeklyReport(userId, dependentId = null) {
    const today = new Date();
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      days.push(getLocalDateString(d));
    }

    const startDate = `${days[0]}T00:00:00.000Z`;
    const endDate = `${days[days.length - 1]}T23:59:59.999Z`;

    const logs = await DoseLog.getHistory(userId, { startDate, endDate, dependentId, limit: 0 });

    return days.map(dateStr => {
      const dayLogs = logs.filter(l => new Date(l.scheduled_time).toISOString().split('T')[0] === dateStr);
      const total = dayLogs.length;
      const taken = dayLogs.filter(l => l.status === 'taken').length;
      const rate = total > 0 ? Math.round((taken / total) * 100) : 0;
      return {
        date: dateStr,
        day_name: new Date(`${dateStr}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' }),
        total_doses: total,
        taken_doses: taken,
        rate
      };
    });
  }
};

module.exports = Adherence;
