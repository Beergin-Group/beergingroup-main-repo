import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../theme/app_theme.dart';

class MobileDoseLogsScreen extends StatefulWidget {
  const MobileDoseLogsScreen({super.key});

  @override
  State<MobileDoseLogsScreen> createState() => _MobileDoseLogsScreenState();
}

class _MobileDoseLogsScreenState extends State<MobileDoseLogsScreen> {
  bool _isLoading = true;
  String? _error;
  List<dynamic> _logs = [];
  String _statusFilter = 'all';

  @override
  void initState() {
    super.initState();
    _loadLogs();
  }

  Future<void> _loadLogs() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });
    try {
      final res = await ApiService.get('/dose-logs/history');
      if (res is Map && res['success'] == true) {
        setState(() => _logs = (res['data'] as List?) ?? []);
      } else {
        setState(() => _logs = []);
      }
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Color _statusColor(String status) {
    switch (status.toLowerCase()) {
      case 'taken':
        return AppTheme.success;
      case 'skipped':
        return AppTheme.warning;
      case 'missed':
        return AppTheme.error;
      default:
        return AppTheme.primaryLight;
    }
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _logs.where((l) {
      if (_statusFilter == 'all') return true;
      return (l['status']?.toString().toLowerCase() ?? '') == _statusFilter;
    }).toList();

    return Scaffold(
      backgroundColor: AppTheme.background,
      body: RefreshIndicator(
        onRefresh: _loadLogs,
        color: AppTheme.primaryLight,
        child: Column(
          children: [
            // Header + Filter chips
            Container(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 12),
              color: AppTheme.surface,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Dose History',
                        style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: AppTheme.textPrimary),
                      ),
                      IconButton(
                        onPressed: _loadLogs,
                        icon: const Icon(Icons.refresh_rounded, color: AppTheme.primaryLight),
                        tooltip: 'Refresh Log',
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: ['all', 'taken', 'skipped', 'missed', 'pending'].map((s) {
                        final selected = _statusFilter == s;
                        return Padding(
                          padding: const EdgeInsets.only(right: 8),
                          child: ChoiceChip(
                            label: Text(
                              s[0].toUpperCase() + s.substring(1),
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: selected ? Colors.white : AppTheme.textSecondary,
                              ),
                            ),
                            selected: selected,
                            selectedColor: AppTheme.primary,
                            backgroundColor: AppTheme.background,
                            side: BorderSide(color: selected ? AppTheme.primary : AppTheme.borderStrong),
                            onSelected: (_) => setState(() => _statusFilter = s),
                          ),
                        );
                      }).toList(),
                    ),
                  ),
                ],
              ),
            ),

            Expanded(
              child: _isLoading
                  ? const Center(child: CircularProgressIndicator(color: AppTheme.primaryLight))
                  : _error != null
                      ? Center(
                          child: Padding(
                            padding: const EdgeInsets.all(24),
                            child: Text(_error!, style: const TextStyle(color: AppTheme.error)),
                          ),
                        )
                      : filtered.isEmpty
                          ? const Center(
                              child: Text(
                                'No dose history records found.',
                                style: TextStyle(color: AppTheme.textMuted, fontSize: 14),
                              ),
                            )
                          : ListView.builder(
                              padding: const EdgeInsets.all(16),
                              itemCount: filtered.length,
                              itemBuilder: (context, index) {
                                final log = filtered[index] as Map<String, dynamic>;
                                final status = log['status']?.toString() ?? 'pending';
                                final color = _statusColor(status);
                                final medName = log['medicine_name'] ?? log['Medicine']?['name'] ?? 'Medication';
                                final dosage = log['dosage'] ?? log['Medicine']?['dosage'] ?? '';
                                final time = log['scheduled_time']?.toString() ?? '';

                                return Container(
                                  margin: const EdgeInsets.only(bottom: 10),
                                  padding: const EdgeInsets.all(14),
                                  decoration: BoxDecoration(
                                    color: AppTheme.surface,
                                    borderRadius: BorderRadius.circular(14),
                                    border: Border.all(color: AppTheme.border),
                                  ),
                                  child: Row(
                                    children: [
                                      Container(
                                        width: 10,
                                        height: 40,
                                        decoration: BoxDecoration(
                                          color: color,
                                          borderRadius: BorderRadius.circular(6),
                                        ),
                                      ),
                                      const SizedBox(width: 12),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Text(
                                              '$medName ${dosage.toString().isNotEmpty ? "($dosage)" : ""}',
                                              style: const TextStyle(
                                                fontWeight: FontWeight.w700,
                                                fontSize: 14,
                                                color: AppTheme.textPrimary,
                                              ),
                                            ),
                                            const SizedBox(height: 4),
                                            Text(
                                              time,
                                              style: const TextStyle(fontSize: 12, color: AppTheme.textMuted),
                                            ),
                                          ],
                                        ),
                                      ),
                                      Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                                        decoration: BoxDecoration(
                                          color: color.withOpacity(0.15),
                                          borderRadius: BorderRadius.circular(20),
                                          border: Border.all(color: color.withOpacity(0.4)),
                                        ),
                                        child: Text(
                                          status.toUpperCase(),
                                          style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: color),
                                        ),
                                      ),
                                    ],
                                  ),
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
