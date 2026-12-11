import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../services/medicine_service.dart';
import '../../widgets/mobile_medication_card.dart';
import '../../widgets/mobile_bottom_sheets.dart';
import '../../widgets/empty_state_widget.dart';
import '../../models/medicine.dart';

class MobileMedicinesScreen extends StatelessWidget {
  const MobileMedicinesScreen({super.key});

  final List<String> _forms = const [
    'All',
    'Tablet',
    'Capsule',
    'Liquid',
    'Inhaler',
    'Drops',
    'Powder',
  ];

  @override
  Widget build(BuildContext context) {
    final medService = context.watch<MedicineService>();
    final items = medService.filteredMedicines;

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text(
          'Medication Catalog',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: Color(0xFF0F172A)),
        ),
      ),
      body: RefreshIndicator(
        color: const Color(0xFF2563EB),
        onRefresh: () async {
          await medService.fetchMedicines();
        },
        child: Column(
          children: [
            // Search Input
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: TextField(
                onChanged: (val) => medService.setSearchQuery(val),
                decoration: InputDecoration(
                  hintText: 'Search medicine name...',
                  prefixIcon: const Icon(Icons.search_rounded, color: Color(0xFF94A3B8)),
                  filled: true,
                  fillColor: Colors.white,
                  contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFBFDBFE)),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFBFDBFE)),
                  ),
                ),
              ),
            ),

            // Horizontal Scrollable Form Filter Chips
            SizedBox(
              height: 44,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: _forms.length,
                itemBuilder: (context, idx) {
                  final form = _forms[idx];
                  final isSelected = medService.selectedForm == form;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: FilterChip(
                      selected: isSelected,
                      label: Text(form),
                      labelStyle: TextStyle(
                        fontSize: 12,
                        fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                        color: isSelected ? Colors.white : const Color(0xFF475569),
                      ),
                      backgroundColor: Colors.white,
                      selectedColor: const Color(0xFF2563EB),
                      side: BorderSide(
                        color: isSelected ? const Color(0xFF2563EB) : const Color(0xFFCBD5E1),
                      ),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                      onSelected: (_) => medService.setSelectedForm(form),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 8),

            // Full-Width Stacked Medication Cards List
            Expanded(
              child: items.isEmpty
                  ? EmptyStateWidget(
                      icon: Icons.medication_outlined,
                      title: 'No medications found',
                      subtitle: 'There are no active prescriptions matching your current search or category filter.',
                      actionLabel: 'Add New Medication',
                      onAction: () {
                        showMobileAddEditMedicineSheet(
                          context: context,
                          onSave: (newMed) => medService.addMedicine(newMed),
                        );
                      },
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: items.length,
                      itemBuilder: (context, idx) {
                        final med = items[idx];
                        return MobileMedicationCard(
                          medicine: med,
                          onEdit: () {
                            showMobileAddEditMedicineSheet(
                              context: context,
                              initialMedicine: med,
                              onSave: (updated) async {
                                final ok = await medService.updateMedicine(updated);
                                if (context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(
                                      content: Text(
                                        ok
                                            ? 'Updated "${updated.name}"!'
                                            : (medService.lastError ?? 'Failed to update "${updated.name}".'),
                                      ),
                                      backgroundColor: ok ? const Color(0xFF2563EB) : const Color(0xFFDC2626),
                                      behavior: SnackBarBehavior.floating,
                                    ),
                                  );
                                }
                              },
                            );
                          },
                          onDelete: () {
                            showMobileDeleteConfirmationSheet(
                              context: context,
                              medicineName: med.name,
                              onConfirm: () async {
                                await medService.deleteMedicine(med.id);
                                if (context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(
                                      content: Text('Deleted "${med.name}"'),
                                      backgroundColor: const Color(0xFFDC2626),
                                      behavior: SnackBarBehavior.floating,
                                    ),
                                  );
                                }
                              },
                            );
                          },
                          onRefill: () {
                            medService.refillMedicine(med.id);
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text('Refilled ${med.name} (+30 units)!'),
                                backgroundColor: const Color(0xFF2563EB),
                              ),
                            );
                          },
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
