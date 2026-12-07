import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../services/medicine_service.dart';
import '../../widgets/adherence_progress_ring.dart';

/// Desktop 7-Day Adherence Percentage Progress Ring & Report UI (Task 4.8 / Issue #63)
class DesktopAdherenceScreen extends StatelessWidget {
  const DesktopAdherenceScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final medService = context.watch<MedicineService>();
    final rate = medService.overallAdherenceRate;
    final totalScheduled = medService.totalScheduledDoses;
    final totalTaken = medService.totalTakenDoses;
    final totalMissed = medService.totalMissedOrSkippedDoses;
    final streak = medService.currentStreakDays;
    final weekly = medService.weeklyReport;
    final missedDoses = medService.missedDoseItems;

    return SingleChildScrollView(
      padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 28),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Row
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '7-Day Adherence Analytics & Report',
                    style: TextStyle(
                      fontSize: 26,
                      fontWeight: FontWeight.w800,
                      color: Color(0xFF0F172A),
                      letterSpacing: -0.5,
                    ),
                  ),
                  SizedBox(height: 4),
                  Text(
                    'Track weekly medication compliance, progress ring, and missed dose audit records.',
                    style: TextStyle(fontSize: 14, color: Color(0xFF64748B)),
                  ),
                ],
              ),
              OutlinedButton.icon(
                icon: const Icon(Icons.refresh_rounded, size: 16, color: Color(0xFF0D9488)),
                label: const Text('Refresh Data', style: TextStyle(color: Color(0xFF0D9488))),
                style: OutlinedButton.styleFrom(
                  side: const BorderSide(color: Color(0xFF0D9488)),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                ),
                onPressed: () => medService.fetchAdherenceData(),
              ),
            ],
          ),
          const SizedBox(height: 28),

          // Top Row: Progress Ring Card & 4 Stat Cards
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Left: Progress Ring Hero Card
              Expanded(
                flex: 4,
                child: Container(
                  padding: const EdgeInsets.all(28),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: const Color(0xFFE2E8F0)),
                    boxShadow: [
                      BoxShadow(
                        color: const Color(0xFF0F172A).withOpacity(0.03),
                        blurRadius: 10,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Column(
                    children: [
                      AdherenceProgressRing(
                        percentage: rate,
                        size: 210,
                        strokeWidth: 15,
                        title: '7-Day Compliance',
                      ),
                      const SizedBox(height: 18),
                      Text(
                        rate >= 80
                            ? '🎉 Optimal adherence rating maintained across your prescription schedule!'
                            : '⚠️ Adherence dropped below 80%. Review missed doses to stay on track.',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: rate >= 80 ? const Color(0xFF15803D) : const Color(0xFFB45309),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(width: 20),

              // Right: 4 Weekly Stat Cards (2x2 Grid)
              Expanded(
                flex: 6,
                child: Column(
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: _buildStatCard(
                            title: 'Total Scheduled',
                            value: '$totalScheduled',
                            subtitle: 'Doses planned this week',
                            icon: Icons.calendar_month_rounded,
                            color: const Color(0xFF3B82F6),
                            bgColor: const Color(0xFFEFF6FF),
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: _buildStatCard(
                            title: 'Doses Taken',
                            value: '$totalTaken',
                            subtitle: 'Successfully logged doses',
                            icon: Icons.check_circle_rounded,
                            color: const Color(0xFF10B981),
                            bgColor: const Color(0xFFECFDF5),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(
                          child: _buildStatCard(
                            title: 'Missed / Skipped',
                            value: '$totalMissed',
                            subtitle: 'Doses unrecorded or skipped',
                            icon: Icons.cancel_rounded,
                            color: const Color(0xFFEF4444),
                            bgColor: const Color(0xFFFEF2F2),
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: _buildStatCard(
                            title: 'Current Streak',
                            value: '$streak Days',
                            subtitle: 'Consecutive on-time days',
                            icon: Icons.local_fire_department_rounded,
                            color: const Color(0xFFF59E0B),
                            bgColor: const Color(0xFFFFFBEB),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 28),

          // 7-Day Weekly Compliance Trend Bars
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: const Color(0xFFE2E8F0)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Icon(Icons.bar_chart_rounded, size: 20, color: Color(0xFF0D9488)),
                    SizedBox(width: 8),
                    Text(
                      '7-Day Compliance History',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: Color(0xFF0F172A)),
                    ),
                  ],
                ),
                const SizedBox(height: 20),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceAround,
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: weekly.map((day) {
                    final dayRate = (day['rate'] as num?)?.toInt() ?? 0;
                    final dayName = day['day_name']?.toString() ?? 'Day';
                    final barColor = dayRate >= 80
                        ? const Color(0xFF10B981)
                        : (dayRate >= 50 ? const Color(0xFFF59E0B) : const Color(0xFFEF4444));

                    return Column(
                      children: [
                        Text(
                          '$dayRate%',
                          style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: barColor),
                        ),
                        const SizedBox(height: 6),
                        Container(
                          width: 38,
                          height: 100,
                          decoration: BoxDecoration(
                            color: const Color(0xFFF1F5F9),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          alignment: Alignment.bottomCenter,
                          child: Container(
                            width: 38,
                            height: (dayRate * 1.0).clamp(6.0, 100.0),
                            decoration: BoxDecoration(
                              color: barColor,
                              borderRadius: BorderRadius.circular(8),
                            ),
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          dayName,
                          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFF64748B)),
                        ),
                      ],
                    );
                  }).toList(),
                ),
              ],
            ),
          ),
          const SizedBox(height: 28),

          // Chronological List of Missed Doses with Timestamps (Issue #63)
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: const Color(0xFFE2E8F0)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Row(
                      children: [
                        Icon(Icons.history_toggle_off_rounded, size: 20, color: Color(0xFFEF4444)),
                        SizedBox(width: 8),
                        Text(
                          'Chronological Missed Doses',
                          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: Color(0xFF0F172A)),
                        ),
                      ],
                    ),
                    Text(
                      '${missedDoses.length} recorded event(s)',
                      style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFF64748B)),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                if (missedDoses.isEmpty)
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF0FDF4),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: const Color(0xFFBBF7D0)),
                    ),
                    child: const Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.verified_rounded, color: Color(0xFF16A34A), size: 22),
                        SizedBox(width: 10),
                        Text(
                          'Outstanding! Zero missed or skipped doses logged in this period.',
                          style: TextStyle(color: Color(0xFF15803D), fontWeight: FontWeight.w700, fontSize: 13),
                        ),
                      ],
                    ),
                  )
                else
                  ListView.separated(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: missedDoses.length,
                    separatorBuilder: (_, __) => const Divider(height: 16, color: Color(0xFFF1F5F9)),
                    itemBuilder: (context, idx) {
                      final item = missedDoses[idx];
                      final medName = item['medicine_name'] ?? 'Medication';
                      final dosage = item['dosage'] ?? '';
                      final time = item['scheduled_time'] ?? '';
                      final status = (item['status'] ?? 'skipped').toString().toUpperCase();
                      final notes = item['notes'] ?? item['skip_reason'] ?? 'User documented reason';

                      return Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: const Color(0xFFFEF2F2),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: const Icon(Icons.do_not_disturb_on_rounded, color: Color(0xFFDC2626), size: 18),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  '$medName ($dosage)',
                                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14, color: Color(0xFF0F172A)),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  'Reason: $notes',
                                  style: const TextStyle(fontSize: 12, color: Color(0xFF64748B)),
                                ),
                              ],
                            ),
                          ),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: const Color(0xFFFEE2E2),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Text(
                                  status,
                                  style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: Color(0xFFDC2626)),
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                time,
                                style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Color(0xFF94A3B8)),
                              ),
                            ],
                          ),
                        ],
                      );
                    },
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatCard({
    required String title,
    required String value,
    required String subtitle,
    required IconData icon,
    required Color color,
    required Color bgColor,
  }) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color(0xFFE2E8F0)),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: bgColor,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: color, size: 24),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  value,
                  style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: Color(0xFF0F172A)),
                ),
                const SizedBox(height: 2),
                Text(
                  title,
                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFF334155)),
                ),
                Text(
                  subtitle,
                  style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8)),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
