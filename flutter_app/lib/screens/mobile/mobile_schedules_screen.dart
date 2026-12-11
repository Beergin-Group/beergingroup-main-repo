import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../services/medicine_service.dart';
import '../../widgets/empty_state_widget.dart';

class MobileSchedulesScreen extends StatelessWidget {
  const MobileSchedulesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final medService = context.watch<MedicineService>();
    final schedules = medService.schedules;

    final Map<int, List<dynamic>> grouped = {};
    for (final s in schedules) {
      grouped.putIfAbsent(s.medicineId, () => []).add(s);
    }

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text(
          'Reminder Schedules',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: Color(0xFF0F172A)),
        ),
      ),
      body: RefreshIndicator(
        color: const Color(0xFF2563EB),
        onRefresh: () async {
          await medService.fetchMedicines();
          await medService.fetchSchedules();
        },
        child: grouped.isEmpty
            ? const EmptyStateWidget(
                icon: Icons.calendar_today_rounded,
                title: 'No active schedules configured',
                subtitle: 'Add dose times to your medication prescriptions to view your daily schedule breakdown.',
              )
            : ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: grouped.keys.length,
                itemBuilder: (context, idx) {
                  final medId = grouped.keys.elementAt(idx);
                  final medSchedules = grouped[medId]!;
                  final first = medSchedules.first;
                  final matchingMed = medService.medicines.where((m) => m.id == medId).firstOrNull;
                  final displayMedName = (first.medicineName.isNotEmpty && first.medicineName != 'Medication' && first.medicineName != 'Medicine')
                      ? first.medicineName
                      : (matchingMed?.name ?? first.medicineName);
                  final displayDosage = first.dosage.isNotEmpty ? first.dosage : (matchingMed?.dosage ?? '');

                  return Container(
                    margin: const EdgeInsets.only(bottom: 14),
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: const Color(0xFFEFF6FF),
        borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: const Color(0xFFBFDBFE)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Text(
                                displayMedName,
                                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: Color(0xFF0F172A)),
                              ),
                            ),
                            if (displayDosage.isNotEmpty)
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                decoration: BoxDecoration(
                                  color: const Color(0xFFF1F5F9),
                                  borderRadius: BorderRadius.circular(10),
                                ),
                                child: Text(
                                  displayDosage,
                                  style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 11, color: Color(0xFF475569)),
                                ),
                              ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: medSchedules.map((s) {
                            final isTaken = s.status == 'taken';
                            final isSkipped = s.status == 'skipped';
                            return Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                              decoration: BoxDecoration(
                                color: isTaken
                                    ? const Color(0xFFDCFCE7)
                                    : isSkipped
                                        ? const Color(0xFFFEE2E2)
                                        : const Color(0xFFF1F5F9),
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(
                                  color: isTaken
                                      ? const Color(0xFF86EFAC)
                                      : isSkipped
                                          ? const Color(0xFFFECACA)
                                          : const Color(0xFFCBD5E1),
                                ),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(
                                    isTaken
                                        ? Icons.check_circle_rounded
                                        : isSkipped
                                            ? Icons.cancel_rounded
                                            : Icons.access_time_filled_rounded,
                                    size: 14,
                                    color: isTaken
                                        ? const Color(0xFF16A34A)
                                        : isSkipped
                                            ? const Color(0xFFDC2626)
                                            : const Color(0xFF2563EB),
                                  ),
                                  const SizedBox(width: 6),
                                  Text(
                                    s.doseTime,
                                    style: TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.w700,
                                      color: isTaken
                                          ? const Color(0xFF16A34A)
                                          : isSkipped
                                              ? const Color(0xFFDC2626)
                                              : const Color(0xFF1E293B),
                                    ),
                                  ),
                                  const SizedBox(width: 6),
                                  InkWell(
                                    onTap: () async {
                                      final confirmed = await showDialog<bool>(
                                        context: context,
                                        builder: (ctx) => AlertDialog(
                                          title: const Text('Delete Schedule'),
                                          content: Text(
                                            'Are you sure you want to delete this schedule (${s.medicineName} at ${s.doseTime})?',
                                          ),
                                          actions: [
                                            TextButton(
                                              onPressed: () => Navigator.of(ctx).pop(false),
                                              child: const Text('Cancel'),
                                            ),
                                            ElevatedButton(
                                              style: ElevatedButton.styleFrom(
                                                backgroundColor: const Color(0xFFDC2626),
                                                foregroundColor: Colors.white,
                                              ),
                                              onPressed: () => Navigator.of(ctx).pop(true),
                                              child: const Text('Delete'),
                                            ),
                                          ],
                                        ),
                                      );
                                      if (confirmed == true) {
                                        await medService.deleteSchedule(s.id);
                                        if (context.mounted) {
                                          ScaffoldMessenger.of(context).showSnackBar(
                                            SnackBar(
                                              content: Text('Deleted schedule: ${s.medicineName} (${s.doseTime})'),
                                              backgroundColor: const Color(0xFFDC2626),
                                              behavior: SnackBarBehavior.floating,
                                            ),
                                          );
                                        }
                                      }
                                    },
                                    child: const Icon(
                                      Icons.close_rounded,
                                      size: 16,
                                      color: Color(0xFFEF4444),
                                    ),
                                  ),
                                ],
                              ),
                            );
                          }).toList(),
                        ),
                      ],
                    ),
                  );
                },
              ),
      ),
    );
  }
}
