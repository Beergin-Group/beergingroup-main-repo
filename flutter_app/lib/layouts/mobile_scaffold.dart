import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/auth_service.dart';
import '../services/medicine_service.dart';
import '../theme/app_theme.dart';
import '../widgets/mobile_bottom_sheets.dart';
import '../screens/mobile/mobile_today_screen.dart';
import '../screens/mobile/mobile_medicines_screen.dart';
import '../screens/mobile/mobile_schedules_screen.dart';
import '../screens/mobile/mobile_dose_logs_screen.dart';
import '../screens/mobile/mobile_adherence_screen.dart';
import '../screens/caregiver_screen.dart';
import '../screens/mobile/mobile_profile_screen.dart';

/// Mobile Touch Navigation Shell (Matched to Desktop Web AppShell)
/// Features Deep Navy Drawer with all 7 Web System sections + BottomNavigationBar + FAB.
class MobileScaffold extends StatefulWidget {
  const MobileScaffold({super.key});

  @override
  State<MobileScaffold> createState() => _MobileScaffoldState();
}

class _MobileScaffoldState extends State<MobileScaffold> {
  int _currentIndex = 0;

  // Indices:
  // 0: Today / Dashboard
  // 1: Medicines
  // 2: Schedules
  // 3: Dose History
  // 4: Adherence Report
  // 5: Caregiver Hub
  // 6: Profile
  final List<Widget> _pages = const [
    MobileTodayScreen(),
    MobileMedicinesScreen(),
    MobileSchedulesScreen(),
    MobileDoseLogsScreen(),
    MobileAdherenceScreen(),
    CaregiverScreen(),
    MobileProfileScreen(),
  ];

  void _selectPage(int index) {
    setState(() => _currentIndex = index);
  }

  @override
  Widget build(BuildContext context) {
    final user = context.watch<AuthService>().currentUser;
    final isCaregiver = user?.role != 'patient';

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        backgroundColor: AppTheme.navyHeaderMid,
        foregroundColor: Colors.white,
        elevation: 0,
        title: Row(
          children: [
            Container(
              width: 30,
              height: 30,
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF38BDF8), Color(0xFF2563EB)],
                ),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Icon(Icons.favorite_rounded, color: Colors.white, size: 18),
            ),
            const SizedBox(width: 10),
            const Text(
              'MediRemind',
              style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18, color: Colors.white),
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Dose History',
            icon: const Icon(Icons.history_rounded, color: Colors.white),
            onPressed: () => _selectPage(3),
          ),
          IconButton(
            tooltip: 'Adherence Report',
            icon: const Icon(Icons.bar_chart_rounded, color: Colors.white),
            onPressed: () => _selectPage(4),
          ),
        ],
      ),
      drawer: Drawer(
        backgroundColor: AppTheme.navyHeaderStart,
        child: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [
                AppTheme.navyHeaderStart,
                AppTheme.navyHeaderMid,
                AppTheme.navyHeaderEnd,
              ],
            ),
          ),
          child: SafeArea(
            child: Column(
              children: [
                // Brand Header
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 20, 20, 16),
                  child: Row(
                    children: [
                      Container(
                        width: 42,
                        height: 42,
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(
                            colors: [Color(0xFF38BDF8), Color(0xFF2563EB)],
                          ),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Icon(Icons.favorite_rounded, color: Colors.white, size: 24),
                      ),
                      const SizedBox(width: 12),
                      const Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'MediRemind',
                              style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18, color: Colors.white),
                            ),
                            Text(
                              'Take Your Medicine. On Time.',
                              style: TextStyle(fontSize: 11, color: Color(0xFFBAE6FD)),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const Divider(color: Colors.white12, height: 1),
                Expanded(
                  child: ListView(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
                    children: [
                      _drawerItem(0, Icons.dashboard_rounded, 'Dashboard'),
                      _drawerItem(1, Icons.medication_rounded, 'Medicines'),
                      _drawerItem(2, Icons.calendar_today_rounded, 'Schedules'),
                      _drawerItem(3, Icons.history_rounded, 'Dose History'),
                      _drawerItem(4, Icons.bar_chart_rounded, 'Adherence Report'),
                      if (isCaregiver) _drawerItem(5, Icons.groups_rounded, 'Caregiver Hub'),
                      _drawerItem(6, Icons.person_rounded, 'Profile'),
                    ],
                  ),
                ),
                const Divider(color: Colors.white12, height: 1),
                ListTile(
                  leading: const Icon(Icons.logout_rounded, color: Color(0xFFFDA4AF)),
                  title: const Text('Sign Out', style: TextStyle(color: Color(0xFFFDA4AF), fontWeight: FontWeight.w700)),
                  onTap: () {
                    Navigator.pop(context);
                    context.read<AuthService>().logout();
                  },
                ),
              ],
            ),
          ),
        ),
      ),
      body: IndexedStack(
        index: _currentIndex,
        children: _pages,
      ),
      floatingActionButton: (_currentIndex == 1 || _currentIndex == 2)
          ? FloatingActionButton(
              backgroundColor: AppTheme.primary,
              foregroundColor: Colors.white,
              elevation: 4,
              shape: const CircleBorder(),
              tooltip: _currentIndex == 1 ? 'Add Medicine' : 'Add Schedule',
              onPressed: () {
                final medService = context.read<MedicineService>();
                if (_currentIndex == 1) {
                  showMobileAddEditMedicineSheet(
                    context: context,
                    onSave: (newMed) async {
                      final ok = await medService.addMedicine(newMed);
                      if (!context.mounted) return;
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(
                            ok
                                ? 'Added "${newMed.name}" to prescriptions!'
                                : (medService.lastError ?? 'Failed to add "${newMed.name}".'),
                          ),
                          backgroundColor: ok ? AppTheme.primary : const Color(0xFFDC2626),
                          behavior: SnackBarBehavior.floating,
                        ),
                      );
                    },
                  );
                } else if (_currentIndex == 2) {
                  showMobileAddScheduleSheet(
                    context: context,
                    medicines: medService.medicines,
                    onSave: (newSchedule) async {
                      final ok = await medService.addSchedule(newSchedule);
                      if (!context.mounted) return;
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(
                            ok
                                ? 'Added schedule for "${newSchedule.medicineName}"!'
                                : 'Failed to add schedule.',
                          ),
                          backgroundColor: ok ? AppTheme.primary : const Color(0xFFDC2626),
                          behavior: SnackBarBehavior.floating,
                        ),
                      );
                    },
                  );
                }
              },
              child: const Icon(Icons.add_rounded, size: 28),
            )
          : null,
      floatingActionButtonLocation: FloatingActionButtonLocation.centerDocked,
      bottomNavigationBar: BottomAppBar(
        shape: const CircularNotchedRectangle(),
        notchMargin: 8,
        color: AppTheme.navyHeaderMid,
        elevation: 12,
        padding: EdgeInsets.zero,
        height: 64,
        child: SafeArea(
          top: false,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _buildNavItem(
                index: 0,
                icon: Icons.today_outlined,
                activeIcon: Icons.today_rounded,
                label: 'Today',
              ),
              _buildNavItem(
                index: 1,
                icon: Icons.medication_outlined,
                activeIcon: Icons.medication_rounded,
                label: 'Medicines',
              ),
              const SizedBox(width: 48),
              _buildNavItem(
                index: 2,
                icon: Icons.calendar_today_outlined,
                activeIcon: Icons.calendar_today_rounded,
                label: 'Schedules',
              ),
              _buildNavItem(
                index: 6,
                icon: Icons.person_outline_rounded,
                activeIcon: Icons.person_rounded,
                label: 'Profile',
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _drawerItem(int index, IconData icon, String label) {
    final selected = _currentIndex == index;
    return Container(
      margin: const EdgeInsets.only(bottom: 4),
      decoration: BoxDecoration(
        color: selected ? AppTheme.primary : Colors.transparent,
        borderRadius: BorderRadius.circular(12),
      ),
      child: ListTile(
        leading: Icon(icon, color: selected ? Colors.white : const Color(0xFFCBD5E1)),
        title: Text(
          label,
          style: TextStyle(
            color: selected ? Colors.white : const Color(0xFFE2E8F0),
            fontWeight: selected ? FontWeight.w700 : FontWeight.w600,
            fontSize: 14,
          ),
        ),
        onTap: () {
          Navigator.pop(context);
          _selectPage(index);
        },
      ),
    );
  }

  Widget _buildNavItem({
    required int index,
    required IconData icon,
    required IconData activeIcon,
    required String label,
  }) {
    final isSelected = _currentIndex == index;
    const activeColor = Colors.white;
    const inactiveColor = Color(0xFF93C5FD);

    return Semantics(
      button: true,
      selected: isSelected,
      label: '$label Navigation Tab',
      child: InkWell(
        onTap: () => _selectPage(index),
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                isSelected ? activeIcon : icon,
                color: isSelected ? activeColor : inactiveColor,
                size: 24,
              ),
              const SizedBox(height: 2),
              Text(
                label,
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                  color: isSelected ? activeColor : inactiveColor,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
