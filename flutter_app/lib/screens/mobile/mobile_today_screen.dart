import 'dart:async';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/schedule.dart';
import '../../services/medicine_service.dart';
import '../../services/auth_service.dart';
import '../../services/notification_service.dart';
import '../../widgets/skip_reason_dialog.dart';
import '../../widgets/empty_state_widget.dart';
import 'mobile_adherence_screen.dart';

class MobileTodayScreen extends StatefulWidget {
  const MobileTodayScreen({super.key});

  @override
  State<MobileTodayScreen> createState() => _MobileTodayScreenState();
}

class _MobileTodayScreenState extends State<MobileTodayScreen> {
  int? _loadingScheduleId;
  final Set<int> _hiddenTakenIds = {};
  Timer? _clockTimer;

  @override
  void initState() {
    super.initState();
    _clockTimer = Timer.periodic(const Duration(seconds: 15), (_) {
      if (mounted) setState(() {});
    });
    WidgetsBinding.instance.addPostFrameCallback((_) {
      NotificationService.promptPermissionDialogIfNeeded(context);
      final medService = context.read<MedicineService>();
      medService.fetchSchedules();
    });
  }

  @override
  void dispose() {
    _clockTimer?.cancel();
    super.dispose();
  }

  bool _isDoseTimeReached(Schedule schedule) {
    final targetStr = (schedule.status == 'snoozed' &&
            schedule.snoozedUntil != null &&
            schedule.snoozedUntil!.isNotEmpty)
        ? schedule.snoozedUntil!
        : schedule.doseTime;
    try {
      final clean = targetStr.trim().toUpperCase();
      final isPm = clean.contains('PM');
      final isAm = clean.contains('AM');
      final parts = clean.replaceAll('AM', '').replaceAll('PM', '').trim().split(':');
      int hour = int.parse(parts[0]);
      final int minute = int.parse(parts[1]);
      if (isPm && hour < 12) hour += 12;
      if (isAm && hour == 12) hour = 0;

      final now = DateTime.now();
      final target = DateTime(now.year, now.month, now.day, hour, minute);
      return !now.isBefore(target);
    } catch (_) {
      return true;
    }
  }

  @override
  Widget build(BuildContext context) {
    final medService = context.watch<MedicineService>();
    final authService = context.watch<AuthService>();
    final user = authService.currentUser;

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Hi, ${user?.name ?? 'User'} 👋',
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: Color(0xFF0F172A)),
            ),
            const Text(
              "Today's Dose Schedule",
              style: TextStyle(fontSize: 12, color: Color(0xFF64748B)),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_active_rounded, color: Color(0xFF2563EB), size: 22),
            tooltip: 'Notifications',
            onPressed: () {
              final pending = medService.schedules.where((s) => s.status == 'pending').toList();
              final lowStock = medService.medicines.where((m) => m.isLowStock).toList();
              showModalBottomSheet(
                context: context,
                backgroundColor: Colors.white,
                shape: const RoundedRectangleBorder(
                  borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
                ),
                builder: (ctx) => Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Notifications',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: Color(0xFF0F172A)),
                      ),
                      const SizedBox(height: 12),
                      if (pending.isEmpty && lowStock.isEmpty)
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 16),
                          child: Text(
                            'No new notifications right now.',
                            style: TextStyle(color: Color(0xFF94A3B8), fontSize: 14),
                          ),
                        )
                      else ...[
                        ...pending.map((s) => ListTile(
                              contentPadding: EdgeInsets.zero,
                              leading: const Icon(Icons.alarm_rounded, color: Color(0xFF38BDF8)),
                              title: Text(
                                'Upcoming Dose: ${s.medicineName} (${s.dosage})',
                                style: const TextStyle(color: Color(0xFF0F172A), fontWeight: FontWeight.w600, fontSize: 14),
                              ),
                              subtitle: Text(
                                'Scheduled at ${s.doseTime}',
                                style: const TextStyle(color: Color(0xFF94A3B8), fontSize: 12),
                              ),
                            )),
                        ...lowStock.map((m) => ListTile(
                              contentPadding: EdgeInsets.zero,
                              leading: const Icon(Icons.warning_amber_rounded, color: Color(0xFFF59E0B)),
                              title: Text(
                                'Low Stock Alert: ${m.name}',
                                style: const TextStyle(color: Color(0xFF0F172A), fontWeight: FontWeight.w600, fontSize: 14),
                              ),
                              subtitle: Text(
                                'Only ${m.stockCount} left (threshold: ${m.lowStockThreshold})',
                                style: const TextStyle(color: Color(0xFF94A3B8), fontSize: 12),
                              ),
                            )),
                      ],
                    ],
                  ),
                ),
              );
            },
          ),
          InkWell(
            onTap: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const MobileAdherenceScreen()),
              );
            },
            borderRadius: BorderRadius.circular(16),
            child: Container(
              margin: const EdgeInsets.only(right: 16),
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
              decoration: BoxDecoration(
                color: const Color(0xFF1E3A8A),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Row(
                children: [
                  const Icon(Icons.pie_chart_rounded, size: 14, color: Color(0xFF2563EB)),
                  const SizedBox(width: 4),
                  Text(
                    '${medService.overallAdherenceRate.toStringAsFixed(0)}%',
                    style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12, color: Color(0xFF2563EB)),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
      body: RefreshIndicator(
        color: const Color(0xFF2563EB),
        onRefresh: () async {
          await medService.fetchMedicines();
          await medService.fetchSchedules();
        },
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            // Quick Status KPI Bar
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFFEFF6FF),
        borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0xFFBFDBFE)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  _buildMetric('Pending', medService.pendingDoses.toString(), const Color(0xFFF59E0B)),
                  Container(width: 1, height: 28, color: const Color(0xFF1E293B)),
                  _buildMetric('Taken', medService.takenDoses.toString(), const Color(0xFF10B981)),
                  Container(width: 1, height: 28, color: const Color(0xFF1E293B)),
                  _buildMetric('Skipped', medService.skippedDoses.toString(), const Color(0xFFEF4444)),
                ],
              ),
            ),
            const SizedBox(height: 18),

            // Low Stock Banner (if any)
            if (medService.lowStockCount > 0)
              Container(
                margin: const EdgeInsets.only(bottom: 16),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFFFEF2F2),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: const Color(0xFFFECACA)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.warning_amber_rounded, color: Color(0xFFDC2626), size: 22),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        '${medService.lowStockCount} medication(s) running low on stock!',
                        style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFF991B1B)),
                      ),
                    ),
                  ],
                ),
              ),

            // Today's Doses Header
            const Text(
              "Today's Timeline",
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: Color(0xFF0F172A)),
            ),
            const SizedBox(height: 12),

            if (medService.schedules.where((s) => !_hiddenTakenIds.contains(s.id)).isEmpty)
              const EmptyStateWidget(
                icon: Icons.event_available_rounded,
                title: 'No medications scheduled for today',
                subtitle: 'All your planned doses have been taken, or no reminder schedules are active for today.',
              )
            else
              ...medService.schedules.where((s) => !_hiddenTakenIds.contains(s.id)).map((schedule) {
                final isTaken = schedule.status == 'taken';
                final isSkipped = schedule.status == 'skipped';
                final isSnoozed = schedule.status == 'snoozed';
                final isCompleted = isTaken || isSkipped;
                final isLoading = _loadingScheduleId == schedule.id;

                final borderColor = isTaken
                    ? const Color(0xFF86EFAC)
                    : isSkipped
                        ? const Color(0xFFFECACA)
                        : isSnoozed
                            ? const Color(0xFFFDE68A)
                            : const Color(0xFF1E293B);

                return Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: const Color(0xFFEFF6FF),
        borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: borderColor, width: isCompleted || isSnoozed ? 1.5 : 1),
                    boxShadow: [
                      BoxShadow(
                        color: const Color(0xFF0F172A).withOpacity(0.03),
                        blurRadius: 8,
                        offset: const Offset(0, 2),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(
                              color: const Color(0xFFF1F5F9),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Row(
                              children: [
                                const Icon(Icons.access_time_filled, size: 12, color: Color(0xFF2563EB)),
                                const SizedBox(width: 6),
                                Text(
                                  schedule.doseTime,
                                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFF334155)),
                                ),
                              ],
                            ),
                          ),
                          // Dynamic Status Badges (Task 4.5 / Polish Task 5.2)
                          Flexible(
                            child: isTaken
                                ? Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                    decoration: BoxDecoration(
                                      color: const Color(0xFFDCFCE7),
                                      borderRadius: BorderRadius.circular(20),
                                      border: Border.all(color: const Color(0xFF86EFAC)),
                                    ),
                                    child: Row(
                                      mainAxisSize: MainAxisSize.min,
                                      children: [
                                        const Icon(Icons.check_circle_rounded, size: 13, color: Color(0xFF16A34A)),
                                        const SizedBox(width: 4),
                                        Flexible(
                                          child: Text(
                                            schedule.takenAt != null ? 'TAKEN at ${schedule.takenAt}' : 'TAKEN',
                                            overflow: TextOverflow.ellipsis,
                                            style: const TextStyle(color: Color(0xFF16A34A), fontWeight: FontWeight.w800, fontSize: 11),
                                          ),
                                        ),
                                      ],
                                    ),
                                  )
                                : isSkipped
                                    ? Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                        decoration: BoxDecoration(
                                          color: const Color(0xFFFEE2E2),
                                          borderRadius: BorderRadius.circular(20),
                                          border: Border.all(color: const Color(0xFFFECACA)),
                                        ),
                                        child: Row(
                                          mainAxisSize: MainAxisSize.min,
                                          children: [
                                            const Icon(Icons.cancel_rounded, size: 13, color: Color(0xFFDC2626)),
                                            const SizedBox(width: 4),
                                            Flexible(
                                              child: Text(
                                                schedule.skipReason != null ? 'SKIPPED: ${schedule.skipReason}' : 'SKIPPED',
                                                overflow: TextOverflow.ellipsis,
                                                style: const TextStyle(color: Color(0xFFDC2626), fontWeight: FontWeight.w800, fontSize: 11),
                                              ),
                                            ),
                                          ],
                                        ),
                                      )
                                    : isSnoozed
                                        ? Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                            decoration: BoxDecoration(
                                              color: const Color(0xFFFEF3C7),
                                              borderRadius: BorderRadius.circular(20),
                                              border: Border.all(color: const Color(0xFFFDE68A)),
                                            ),
                                            child: Row(
                                              mainAxisSize: MainAxisSize.min,
                                              children: [
                                                const Icon(Icons.snooze_rounded, size: 13, color: Color(0xFFD97706)),
                                                const SizedBox(width: 4),
                                                Flexible(
                                                  child: Text(
                                                    schedule.snoozedUntil != null ? 'SNOOZED until ${schedule.snoozedUntil}' : 'SNOOZED (+15m)',
                                                    overflow: TextOverflow.ellipsis,
                                                    style: const TextStyle(color: Color(0xFFD97706), fontWeight: FontWeight.w800, fontSize: 11),
                                                  ),
                                                ),
                                              ],
                                            ),
                                          )
                                        : Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                            decoration: BoxDecoration(
                                              color: const Color(0xFFF1F5F9),
                                              borderRadius: BorderRadius.circular(20),
                                            ),
                                            child: const Text('PENDING', style: TextStyle(color: Color(0xFF64748B), fontWeight: FontWeight.w800, fontSize: 11)),
                                          ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      Text(
                        schedule.medicineName,
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          decoration: isTaken ? TextDecoration.lineThrough : null,
                          color: isTaken ? const Color(0xFF94A3B8) : const Color(0xFF0F172A),
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        'Dosage: ${schedule.dosage}',
                        style: const TextStyle(fontSize: 13, color: Color(0xFF64748B)),
                      ),
                      const SizedBox(height: 14),

                      // Interactive Dose Action Buttons (Task 4.5 / Issue #60)
                      if (isCompleted)
                        // Disabled / Completed State (prevents duplicate clicks)
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 12),
                          decoration: BoxDecoration(
                            color: isTaken ? const Color(0xFFF0FDF4) : const Color(0xFFFEF2F2),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: isTaken ? const Color(0xFFBBF7D0) : const Color(0xFFFECACA)),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(
                                isTaken ? Icons.verified_rounded : Icons.info_outline_rounded,
                                size: 16,
                                color: isTaken ? const Color(0xFF16A34A) : const Color(0xFFDC2626),
                              ),
                              const SizedBox(width: 8),
                              Text(
                                isTaken ? 'Dose completed and logged for today' : 'Dose marked as skipped',
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                  color: isTaken ? const Color(0xFF15803D) : const Color(0xFFB91C1C),
                                ),
                              ),
                            ],
                          ),
                        )
                      else if (isLoading)
                        // Loading State Spinner
                        Container(
                          height: 48,
                          decoration: BoxDecoration(
                            color: const Color(0xFFF1F5F9),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: const Color(0xFFBFDBFE)),
                          ),
                          child: const Center(
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                SizedBox(
                                  width: 18,
                                  height: 18,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2.2,
                                    valueColor: AlwaysStoppedAnimation<Color>(Color(0xFF2563EB)),
                                  ),
                                ),
                                SizedBox(width: 10),
                                Text(
                                  'Processing dose update...',
                                  style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: Color(0xFF64748B)),
                                ),
                              ],
                            ),
                          ),
                        )
                      else if (!_isDoseTimeReached(schedule))
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: const Color(0xFFBFDBFE)),
                          ),
                          child: Row(
                            children: [
                              const Icon(Icons.schedule_rounded, size: 16, color: Color(0xFF2563EB)),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  schedule.status == 'snoozed' && schedule.snoozedUntil != null
                                      ? 'Snoozed • Buttons available at ${schedule.snoozedUntil}'
                                      : 'Upcoming • Buttons available at ${schedule.doseTime}',
                                  style: const TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                    color: Color(0xFF475569),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        )
                      else
                        // 3 Action Buttons: Skip, Snooze, Taken
                        Row(
                          children: [
                            // 1. Skip Button (Muted gray with reason dialog, 48dp touch target)
                            Expanded(
                              flex: 1,
                              child: SizedBox(
                                height: 48,
                                child: OutlinedButton(
                                  style: OutlinedButton.styleFrom(
                                    foregroundColor: const Color(0xFF64748B),
                                    side: const BorderSide(color: Color(0xFFCBD5E1)),
                                    padding: const EdgeInsets.symmetric(horizontal: 4),
                                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                  ),
                                  onPressed: () async {
                                    final reason = await SkipReasonDialog.show(
                                      context,
                                      medicineName: schedule.medicineName,
                                      doseTime: schedule.doseTime,
                                    );
                                    if (reason != null && context.mounted) {
                                      setState(() => _loadingScheduleId = schedule.id);
                                      await medService.markDoseSkipped(schedule.id, reason: reason);
                                      if (mounted) setState(() => _loadingScheduleId = null);
                                    }
                                  },
                                  child: const Text('Skip', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                                ),
                              ),
                            ),
                            const SizedBox(width: 8),

                            // 2. Snooze Button (Amber +15m alarm reschedule, 48dp touch target)
                            Expanded(
                              flex: 1,
                              child: SizedBox(
                                height: 48,
                                child: OutlinedButton.icon(
                                  icon: const Icon(Icons.snooze_rounded, size: 16, color: Color(0xFFD97706)),
                                  label: const Text('Snooze', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: Color(0xFFD97706))),
                                  style: OutlinedButton.styleFrom(
                                    backgroundColor: const Color(0xFFFFFBEB),
                                    side: const BorderSide(color: Color(0xFFFDE68A)),
                                    padding: const EdgeInsets.symmetric(horizontal: 4),
                                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                  ),
                                  onPressed: () async {
                                    setState(() => _loadingScheduleId = schedule.id);
                                    await medService.snoozeDose(schedule.id, minutes: 15);
                                    if (mounted) {
                                      setState(() => _loadingScheduleId = null);
                                      ScaffoldMessenger.of(context).showSnackBar(
                                        SnackBar(
                                          content: Text('⏰ Alarm for ${schedule.medicineName} snoozed for +15 mins!'),
                                          backgroundColor: const Color(0xFFD97706),
                                          duration: const Duration(seconds: 2),
                                        ),
                                      );
                                    }
                                  },
                                ),
                              ),
                            ),
                            const SizedBox(width: 8),

                            // 3. Taken Button (Green with checkmark, 48dp touch target)
                            Expanded(
                              flex: 1,
                              child: SizedBox(
                                height: 48,
                                child: ElevatedButton.icon(
                                  icon: const Icon(Icons.check_rounded, size: 16),
                                  label: const Text('Taken', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: const Color(0xFF10B981),
                                    foregroundColor: Colors.white,
                                    padding: const EdgeInsets.symmetric(horizontal: 4),
                                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                    elevation: 0,
                                  ),
                                  onPressed: () async {
                                    setState(() => _loadingScheduleId = schedule.id);
                                    await medService.markDoseTaken(schedule.id);
                                    Timer(const Duration(seconds: 12), () {
                                      if (mounted) {
                                        setState(() => _hiddenTakenIds.add(schedule.id));
                                      }
                                    });
                                    if (mounted) {
                                      setState(() => _loadingScheduleId = null);
                                      final lowStockMsg = medService.getLowStockWarningMessage(schedule.medicineId);
                                      ScaffoldMessenger.of(context).showSnackBar(
                                        SnackBar(
                                          content: Text(
                                            lowStockMsg != null
                                                ? '⚠️ ${schedule.medicineName} taken — $lowStockMsg'
                                                : '✅ ${schedule.medicineName} recorded as TAKEN!',
                                          ),
                                          backgroundColor: lowStockMsg != null
                                              ? const Color(0xFFF59E0B)
                                              : const Color(0xFF10B981),
                                          duration: Duration(seconds: lowStockMsg != null ? 4 : 2),
                                        ),
                                      );
                                    }
                                  },
                                ),
                              ),
                            ),
                          ],
                        ),
                    ],
                  ),
                );
              }),
          ],
        ),
      ),
    );
  }

  Widget _buildMetric(String label, String value, Color color) {
    return Column(
      children: [
        Text(value, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: color)),
        const SizedBox(height: 2),
        Text(label, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Color(0xFF64748B))),
      ],
    );
  }
}
