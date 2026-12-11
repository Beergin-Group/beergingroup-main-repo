import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart' show TimeOfDay;
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../models/medicine.dart';
import '../models/schedule.dart';
import 'api_service.dart';
import 'notification_service.dart';

class MedicineService extends ChangeNotifier {
  List<Medicine> _medicines = [];
  List<Schedule> _schedules = [];
  bool _isLoading = false;
  String? _lastError;
  bool _isConnectedToBackend = false;
  String _searchQuery = '';
  String _selectedForm = 'All';

  List<Medicine> get medicines => _medicines;
  List<Schedule> get schedules => _schedules;
  bool get isLoading => _isLoading;
  String? get lastError => _lastError;
  bool get isConnectedToBackend => _isConnectedToBackend;
  String get searchQuery => _searchQuery;
  String get selectedForm => _selectedForm;

  List<Medicine> get filteredMedicines {
    return _medicines.where((med) {
      final matchesSearch = med.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          med.dosage.toLowerCase().contains(_searchQuery.toLowerCase());
      final matchesForm = _selectedForm == 'All' || med.form.toLowerCase() == _selectedForm.toLowerCase();
      return matchesSearch && matchesForm;
    }).toList();
  }

  // Dashboard Metrics
  int get totalMedicines => _medicines.length;
  int get pendingDoses => _schedules.where((s) => s.status == 'pending' || s.status == 'snoozed').length;
  int get takenDoses => _schedules.where((s) => s.status == 'taken').length;
  int get skippedDoses => _schedules.where((s) => s.status == 'skipped').length;
  int get snoozedDoses => _schedules.where((s) => s.status == 'snoozed').length;
  int get lowStockCount => _medicines.where((m) => m.isLowStock).length;

  double get adherenceRate {
    final total = takenDoses + skippedDoses;
    if (total == 0) return 0.0;
    return double.parse(((takenDoses / total) * 100).toStringAsFixed(1));
  }

  // ---------------------------------------------------------------------------
  // 7-Day Adherence Analytics State & Getters (Task 4.8 / Issue #63)
  // ---------------------------------------------------------------------------
  double _backendAdherenceRate = 0.0;
  int _totalScheduled = 0;
  int _totalTaken = 0;
  int _totalMissedOrSkipped = 0;
  int _currentStreakDays = 0;
  List<Map<String, dynamic>> _weeklyReport = [];
  List<Map<String, dynamic>> _missedDoseItems = [];

  double get overallAdherenceRate {
    final taken = totalTakenDoses;
    final missed = totalMissedOrSkippedDoses;
    final total = taken + missed;
    if (total > 0) {
      return double.parse(((taken / total) * 100).toStringAsFixed(1));
    }
    return _backendAdherenceRate;
  }

  int get totalScheduledDoses {
    return _totalScheduled > _schedules.length ? _totalScheduled : _schedules.length;
  }

  int get totalTakenDoses {
    return _totalTaken > takenDoses ? _totalTaken : takenDoses;
  }

  int get totalMissedOrSkippedDoses {
    return _totalMissedOrSkipped > skippedDoses ? _totalMissedOrSkipped : skippedDoses;
  }

  int get currentStreakDays => _currentStreakDays;
  List<Map<String, dynamic>> get weeklyReport => _weeklyReport;
  List<Map<String, dynamic>> get missedDoseItems => _missedDoseItems;

  int? _syncedUserId;
  bool _wasAuthenticated = false;

  MedicineService() {
    if (ApiService.authToken != null) {
      fetchMedicines();
      fetchSchedules();
      fetchAdherenceData();
    }
  }

  /// Syncs MedicineService state with AuthService login/logout changes
  void syncAuth(bool isAuthenticated, int? userId) {
    if (!isAuthenticated) {
      if (_wasAuthenticated || _medicines.isNotEmpty || _schedules.isNotEmpty) {
        _medicines = [];
        _schedules = [];
        _weeklyReport = [];
        _missedDoseItems = [];
        _totalTaken = 0;
        _totalMissedOrSkipped = 0;
        _currentStreakDays = 0;
        _syncedUserId = null;
        _wasAuthenticated = false;
        NotificationService.cancelAllNotifications();
        notifyListeners();
      }
      return;
    }

    if (!_wasAuthenticated || _syncedUserId != userId) {
      _wasAuthenticated = true;
      _syncedUserId = userId;
      _medicines = [];
      _schedules = [];
      _weeklyReport = [];
      _missedDoseItems = [];
      _totalTaken = 0;
      _totalMissedOrSkipped = 0;
      _currentStreakDays = 0;
      notifyListeners();
      fetchMedicines();
      fetchSchedules();
      fetchAdherenceData();
    }
  }

  void _seedDefaultData() {
    _medicines = [
      const Medicine(
        id: 1,
        name: 'Metformin',
        dosage: '500 mg',
        form: 'Tablet',
        colorTag: '#0284c7',
        instructions: 'Take 1 tablet after meals with water',
        stockCount: 36,
        lowStockThreshold: 10,
      ),
      const Medicine(
        id: 2,
        name: 'Lisinopril',
        dosage: '10 mg',
        form: 'Tablet',
        colorTag: '#10b981',
        instructions: 'Take every morning at 08:00 AM for blood pressure',
        stockCount: 22,
        lowStockThreshold: 7,
      ),
      const Medicine(
        id: 3,
        name: 'Atorvastatin',
        dosage: '20 mg',
        form: 'Tablet',
        colorTag: '#8b5cf6',
        instructions: 'Take with evening meal to manage cholesterol',
        stockCount: 14,
        lowStockThreshold: 5,
      ),
      const Medicine(
        id: 4,
        name: 'Vitamin D3',
        dosage: '1000 IU',
        form: 'Capsule',
        colorTag: '#f59e0b',
        instructions: 'Take once daily with breakfast for bone health',
        stockCount: 48,
        lowStockThreshold: 10,
      ),
    ];

    _schedules = [
      const Schedule(
        id: 101,
        medicineId: 1,
        medicineName: 'Metformin',
        dosage: '500 mg',
        doseTime: '08:00 AM',
        status: 'taken',
      ),
      const Schedule(
        id: 102,
        medicineId: 2,
        medicineName: 'Lisinopril',
        dosage: '10 mg',
        doseTime: '08:00 AM',
        status: 'taken',
      ),
      const Schedule(
        id: 103,
        medicineId: 1,
        medicineName: 'Metformin',
        dosage: '500 mg',
        doseTime: '02:00 PM',
        status: 'pending',
      ),
      const Schedule(
        id: 104,
        medicineId: 3,
        medicineName: 'Atorvastatin',
        dosage: '20 mg',
        doseTime: '07:00 PM',
        status: 'pending',
      ),
      const Schedule(
        id: 105,
        medicineId: 4,
        medicineName: 'Vitamin D3',
        dosage: '1000 IU',
        doseTime: '09:00 AM',
        status: 'pending',
      ),
    ];
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  void setSelectedForm(String form) {
    _selectedForm = form;
    notifyListeners();
  }

  /// [READ] Fetches all medicines directly from GET /api/medicines
  Future<bool> fetchMedicines() async {
    _isLoading = true;
    _lastError = null;
    notifyListeners();

    try {
      final response = await http
          .get(
            Uri.parse('${ApiService.baseUrl}/medicines'),
            headers: ApiService.defaultHeaders,
          )
          .timeout(const Duration(seconds: 4));

      if (response.statusCode == 200) {
        final dynamic decoded = jsonDecode(response.body);
        final List<dynamic> list = (decoded is Map && decoded['data'] is List)
            ? decoded['data']
            : (decoded is List ? decoded : []);

        _medicines = list
            .map((json) => Medicine.fromJson(json as Map<String, dynamic>))
            .toList();
        _isConnectedToBackend = true;
        _lastError = null;
        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _lastError = 'Backend returned HTTP ${response.statusCode} while loading medicines.';
      }
    } catch (e) {
      _isConnectedToBackend = false;
      _lastError = 'Network error: Cannot reach http://localhost:5000/api/medicines.';
      debugPrint('[MedicineService] fetchMedicines error: $e');
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  /// [CREATE] Inserts a new prescription via POST /api/medicines and saves to PostgreSQL.
  Future<bool> addMedicine(Medicine medicine) async {
    _isLoading = true;
    _lastError = null;
    notifyListeners();

    try {
      final payload = medicine.toJson(includeId: false);
      final response = await http
          .post(
            Uri.parse('${ApiService.baseUrl}/medicines'),
            headers: ApiService.defaultHeaders,
            body: jsonEncode(payload),
          )
          .timeout(ApiService.requestTimeout);

      if (response.statusCode == 201 || response.statusCode == 200) {
        final decoded = jsonDecode(response.body) as Map<String, dynamic>;
        final rawMed = decoded['data'] != null
            ? decoded['data'] as Map<String, dynamic>
            : payload;
        final persisted = Medicine.fromJson(rawMed);

        _medicines.insert(0, persisted);
        _isConnectedToBackend = true;
        _lastError = null;
        _isLoading = false;
        notifyListeners();
        return true;
      } else if (response.statusCode >= 400 && response.statusCode < 500) {
        try {
          final decoded = jsonDecode(response.body);
          _lastError = decoded['message'] ?? 'Failed to create prescription (HTTP ${response.statusCode}).';
        } catch (_) {
          _lastError = 'Failed to create prescription (HTTP ${response.statusCode}).';
        }
        _isLoading = false;
        notifyListeners();
        return false;
      } else {
        throw Exception('Server error HTTP ${response.statusCode}');
      }
    } catch (e) {
      _isConnectedToBackend = false;
      debugPrint('[MedicineService] addMedicine fallback: $e');
      final localMed = Medicine(
        id: medicine.id > 0 ? medicine.id : (DateTime.now().millisecondsSinceEpoch % 1000000000),
        name: medicine.name,
        dosage: medicine.dosage,
        form: medicine.form,
        colorTag: medicine.colorTag,
        instructions: medicine.instructions,
        stockCount: medicine.stockCount,
        lowStockThreshold: medicine.lowStockThreshold,
        isPrn: medicine.isPrn,
      );
      _medicines.insert(0, localMed);
      _lastError = null;
      _isLoading = false;
      notifyListeners();
      return true;
    }
  }

  /// [UPDATE] Modifies prescription details via PUT /api/medicines/:id in PostgreSQL.
  Future<bool> updateMedicine(Medicine updated) async {
    _isLoading = true;
    _lastError = null;
    notifyListeners();

    try {
      final payload = updated.toJson(includeId: false);
      final response = await http
          .put(
            Uri.parse('${ApiService.baseUrl}/medicines/${updated.id}'),
            headers: ApiService.defaultHeaders,
            body: jsonEncode(payload),
          )
          .timeout(ApiService.requestTimeout);

      if (response.statusCode == 200) {
        final decoded = jsonDecode(response.body) as Map<String, dynamic>;
        final rawMed = decoded['data'] != null
            ? decoded['data'] as Map<String, dynamic>
            : payload;
        final persisted = Medicine.fromJson(rawMed);

        final index = _medicines.indexWhere((m) => m.id == updated.id);
        if (index != -1) {
          _medicines[index] = persisted;
        }

        _isConnectedToBackend = true;
        _lastError = null;
        _isLoading = false;
        notifyListeners();
        return true;
      } else if (response.statusCode == 400 || response.statusCode == 409) {
        try {
          final decoded = jsonDecode(response.body);
          _lastError = decoded['message'] ?? 'Failed to update prescription (HTTP ${response.statusCode}).';
        } catch (_) {
          _lastError = 'Failed to update prescription (HTTP ${response.statusCode}).';
        }
        _isLoading = false;
        notifyListeners();
        return false;
      } else {
        throw Exception('Server returned HTTP ${response.statusCode}');
      }
    } catch (e) {
      _isConnectedToBackend = false;
      debugPrint('[MedicineService] updateMedicine fallback: $e');
      final index = _medicines.indexWhere((m) => m.id == updated.id);
      if (index != -1) {
        _medicines[index] = updated;
      }
      _lastError = null;
      _isLoading = false;
      notifyListeners();
      return true;
    }
  }

  /// [DELETE] Removes a prescription via DELETE /api/medicines/:id in PostgreSQL.
  Future<bool> deleteMedicine(int id) async {
    _isLoading = true;
    _lastError = null;
    notifyListeners();

    try {
      final response = await http
          .delete(
            Uri.parse('${ApiService.baseUrl}/medicines/$id'),
            headers: ApiService.defaultHeaders,
          )
          .timeout(ApiService.requestTimeout);

      if (response.statusCode == 200) {
        _removeMedicineLocally(id);
        _isConnectedToBackend = true;
        _lastError = null;
        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        throw Exception('Server returned HTTP ${response.statusCode}');
      }
    } catch (e) {
      _isConnectedToBackend = false;
      debugPrint('[MedicineService] deleteMedicine fallback: $e');
      _removeMedicineLocally(id);
      _lastError = null;
      _isLoading = false;
      notifyListeners();
      return true;
    }
  }

  void _removeMedicineLocally(int id) {
    _medicines.removeWhere((m) => m.id == id);
    final toCancel = _schedules.where((s) => s.medicineId == id).toList();
    for (final s in toCancel) {
      NotificationService.cancelDoseNotification(s.id);
    }
    _schedules.removeWhere((s) => s.medicineId == id);
    NotificationService.syncSchedulesWithAlarms(_schedules);
  }

  /// [REFILL] Increments prescription stock via POST /api/medicines/:id/refill.
  Future<bool> refillMedicine(int id, {int amount = 30}) async {
    try {
      final response = await http
          .post(
            Uri.parse('${ApiService.baseUrl}/medicines/$id/refill'),
            headers: ApiService.defaultHeaders,
            body: jsonEncode({'amount': amount}),
          )
          .timeout(const Duration(seconds: 4));

      if (response.statusCode == 200) {
        final index = _medicines.indexWhere((m) => m.id == id);
        if (index != -1) {
          final current = _medicines[index];
          _medicines[index] = current.copyWith(stockCount: current.stockCount + amount);
        }
        _isConnectedToBackend = true;
        notifyListeners();
        return true;
      }
    } catch (e) {
      debugPrint('[MedicineService] refillMedicine error: $e');
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // Interactive Dose Actions & Backend Logging (Tasks 4.5 & 4.6 / Issues #60 & #61)
  // ---------------------------------------------------------------------------

  String _toScheduledIsoTimestamp(String timeStr) {
    final now = DateTime.now();
    final tod = _parseTimeString(timeStr);
    final dt = DateTime(now.year, now.month, now.day, tod.hour, tod.minute);
    return dt.toIso8601String();
  }

  /// [CREATE] Wires dose logging to backend endpoint POST /api/doses/log (Issue #61)
  Future<Map<String, dynamic>?> logDose({
    required int medicineId,
    required int scheduleId,
    required String scheduledTime,
    required String status,
    String? notes,
  }) async {
    try {
      final payload = {
        'medicine_id': medicineId,
        'schedule_id': scheduleId,
        'scheduled_time': _toScheduledIsoTimestamp(scheduledTime),
        'status': status.toLowerCase(), // 'taken' or 'skipped'
        'logged_at': DateTime.now().toIso8601String(),
        if (notes != null && notes.isNotEmpty) 'notes': notes,
      };

      final response = await http
          .post(
            Uri.parse('${ApiService.baseUrl}/doses/log'),
            headers: ApiService.defaultHeaders,
            body: jsonEncode(payload),
          )
          .timeout(const Duration(seconds: 4));

      if (response.statusCode == 200 || response.statusCode == 201) {
        final decoded = jsonDecode(response.body) as Map<String, dynamic>;
        debugPrint('[MedicineService] Dose logged successfully: ${response.body}');
        return decoded['data'] != null ? decoded['data'] as Map<String, dynamic> : decoded;
      }
    } catch (e) {
      debugPrint('[MedicineService] logDose offline fallback: $e');
    }
    return null;
  }

  /// Marks a scheduled dose as Taken, records intake timestamp, and decrements stock
  Future<bool> markDoseTaken(int scheduleId) async {
    final index = _schedules.indexWhere((s) => s.id == scheduleId);
    if (index == -1) return false;

    final current = _schedules[index];
    // Prevent duplicate completion clicks (Issue #60 acceptance criteria)
    if (current.status == 'taken') return true;

    final nowStr = _formatCurrentTime();
    _schedules[index] = current.copyWith(
      status: 'taken',
      takenAt: nowStr,
    );

    // Deduct inventory stock if available
    final medIdx = _medicines.indexWhere((m) => m.id == current.medicineId);
    if (medIdx != -1 && _medicines[medIdx].stockCount > 0) {
      _medicines[medIdx] = _medicines[medIdx].copyWith(
        stockCount: _medicines[medIdx].stockCount - 1,
      );
    }
    // Update client local state to reflect persisted status without full page reload (Issue #61)
    notifyListeners();
    NotificationService.cancelDoseNotification(scheduleId);
    _clearSnoozeState(scheduleId);

    // Wire to backend POST /api/doses/log
    final responseData = await logDose(
      medicineId: current.medicineId,
      scheduleId: current.id,
      scheduledTime: current.doseTime,
      status: 'taken',
    );
    fetchAdherenceData();

    if (responseData != null && responseData['stock_count'] != null && medIdx != -1) {
      final serverStock = int.tryParse(responseData['stock_count'].toString());
      if (serverStock != null) {
        _medicines[medIdx] = _medicines[medIdx].copyWith(
          stockCount: serverStock < 0 ? 0 : serverStock,
        );
        notifyListeners();
      }
    }

    return true;
  }

  /// Returns a low-stock warning message if the medicine's stock is <= 5 (Issue #62)
  String? getLowStockWarningMessage(int medicineId) {
    final medIdx = _medicines.indexWhere((m) => m.id == medicineId);
    if (medIdx == -1) return null;
    final med = _medicines[medIdx];
    if (med.stockCount <= 5) {
      return 'Low stock: ${med.stockCount} pills remaining. Refill soon!';
    }
    return null;
  }

  /// Marks a scheduled dose as Skipped with a documented reason
  Future<bool> markDoseSkipped(int scheduleId, {String? reason}) async {
    final index = _schedules.indexWhere((s) => s.id == scheduleId);
    if (index == -1) return false;

    final current = _schedules[index];
    // Prevent duplicate completion clicks
    if (current.status == 'skipped' || current.status == 'taken') return true;

    final skipReasonText = (reason != null && reason.trim().isNotEmpty)
        ? reason.trim()
        : 'Skipped by user';

    _schedules[index] = current.copyWith(
      status: 'skipped',
      skipReason: skipReasonText,
    );
    // Update client local state to reflect persisted status without full page reload (Issue #61)
    notifyListeners();
    NotificationService.cancelDoseNotification(scheduleId);
    _clearSnoozeState(scheduleId);

    // Wire to backend POST /api/doses/log
    await logDose(
      medicineId: current.medicineId,
      scheduleId: current.id,
      scheduledTime: current.doseTime,
      status: 'skipped',
      notes: skipReasonText,
    );
    fetchAdherenceData();

    return true;
  }

  /// Snoozes a scheduled dose alarm for +15 minutes (Issue #60)
  Future<bool> snoozeDose(int scheduleId, {int minutes = 15}) async {
    final index = _schedules.indexWhere((s) => s.id == scheduleId);
    if (index == -1) return false;

    final current = _schedules[index];
    // Prevent snoozing if already completed
    if (current.status == 'taken' || current.status == 'skipped') return false;

    final snoozeTargetTime = DateTime.now().add(Duration(minutes: minutes));
    final snoozeTimeStr = _formatDateTime(snoozeTargetTime);

    _schedules[index] = current.copyWith(
      status: 'snoozed',
      snoozedUntil: snoozeTimeStr,
    );
    notifyListeners();
    await _saveSnoozeState(current.id, snoozeTimeStr);

    // Register +15min local alarm via NotificationService
    await NotificationService.snoozeDoseNotification(
      id: current.id,
      title: '${current.medicineName} (${current.dosage})',
      body: 'Snoozed dose reminder! Please take your medicine.',
      minutes: minutes,
      payload: 'snooze_schedule_id=${current.id}&med_name=${current.medicineName}',
    );

    return true;
  }

  void markDoseStatus(int scheduleId, String status, {String? reason}) {
    if (status == 'taken') {
      markDoseTaken(scheduleId);
    } else if (status == 'skipped') {
      markDoseSkipped(scheduleId, reason: reason);
    } else if (status == 'snoozed') {
      snoozeDose(scheduleId);
    }
  }

  String _formatCurrentTime() {
    return _formatDateTime(DateTime.now());
  }

  String _formatDateTime(DateTime dt) {
    int hour = dt.hour;
    final minute = dt.minute.toString().padLeft(2, '0');
    final isPm = hour >= 12;
    if (hour > 12) hour -= 12;
    if (hour == 0) hour = 12;
    final hourStr = hour.toString().padLeft(2, '0');
    return '$hourStr:$minute ${isPm ? 'PM' : 'AM'}';
  }

  // ---------------------------------------------------------------------------
  // Schedule Sync & Local Alarm Registration (Task 4.3 / Issue #58)
  // ---------------------------------------------------------------------------

  String _todayDateKey() {
    final now = DateTime.now();
    return '${now.year}-${now.month.toString().padLeft(2, '0')}-${now.day.toString().padLeft(2, '0')}';
  }

  Future<void> _saveSnoozeState(int scheduleId, String snoozedUntil) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString('snoozed_doses_${_todayDateKey()}');
      final Map<String, dynamic> map = raw != null ? jsonDecode(raw) as Map<String, dynamic> : {};
      map[scheduleId.toString()] = snoozedUntil;
      await prefs.setString('snoozed_doses_${_todayDateKey()}', jsonEncode(map));
    } catch (_) {}
  }

  Future<void> _clearSnoozeState(int scheduleId) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString('snoozed_doses_${_todayDateKey()}');
      if (raw == null) return;
      final Map<String, dynamic> map = jsonDecode(raw) as Map<String, dynamic>;
      map.remove(scheduleId.toString());
      await prefs.setString('snoozed_doses_${_todayDateKey()}', jsonEncode(map));
    } catch (_) {}
  }

  Future<void> _applySavedSnoozes() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString('snoozed_doses_${_todayDateKey()}');
      if (raw == null) return;
      final Map<String, dynamic> map = jsonDecode(raw) as Map<String, dynamic>;
      for (int i = 0; i < _schedules.length; i++) {
        final s = _schedules[i];
        final snoozedUntil = map[s.id.toString()]?.toString();
        if (snoozedUntil != null && s.status != 'taken' && s.status != 'skipped') {
          _schedules[i] = s.copyWith(status: 'snoozed', snoozedUntil: snoozedUntil);
        }
      }
    } catch (_) {}
  }

  /// [READ] Fetches active reminder schedules directly from GET /api/schedules (Issue #58)
  Future<bool> fetchSchedules() async {
    try {
      final response = await http
          .get(
            Uri.parse('${ApiService.baseUrl}/schedules'),
            headers: ApiService.defaultHeaders,
          )
          .timeout(const Duration(seconds: 4));

      if (response.statusCode == 200) {
        final dynamic decoded = jsonDecode(response.body);
        final List<dynamic> list = (decoded is Map && decoded['data'] is List)
            ? decoded['data']
            : (decoded is List ? decoded : []);

        _schedules = list
            .map((json) => Schedule.fromJson(json as Map<String, dynamic>))
            .toList();
        // Fetch today's logged dose statuses from backend to persist across app restart (Issue #61)
        await fetchTodayDoseLogs();
        await _applySavedSnoozes();

        // Sync retrieved active schedules with local alarms
        await NotificationService.syncSchedulesWithAlarms(_schedules);
        notifyListeners();
        return true;
      }
    } catch (e) {
      debugPrint('[MedicineService] fetchSchedules network fallback: $e');
      await _applySavedSnoozes();
      // If offline or dev tunnel not connected, sync default/cached schedules with alarms
      await NotificationService.syncSchedulesWithAlarms(_schedules);
    }
    return false;
  }

  /// [READ] Fetches today's logged dose statuses from GET /api/dose-logs/today (Issue #61)
  Future<bool> fetchTodayDoseLogs() async {
    try {
      final response = await http
          .get(
            Uri.parse('${ApiService.baseUrl}/dose-logs/today'),
            headers: ApiService.defaultHeaders,
          )
          .timeout(const Duration(seconds: 4));

      if (response.statusCode == 200) {
        final dynamic decoded = jsonDecode(response.body);
        final List<dynamic> logs = (decoded is Map && decoded['data'] is List)
            ? decoded['data']
            : (decoded is List ? decoded : []);

        for (final log in logs) {
          final schedId = log['schedule_id'] != null ? int.tryParse(log['schedule_id'].toString()) : null;
          final medId = log['medicine_id'] != null ? int.tryParse(log['medicine_id'].toString()) : null;
          final status = log['status']?.toString().toLowerCase();

          final idx = _schedules.indexWhere(
            (s) => (schedId != null && s.id == schedId) || (medId != null && s.medicineId == medId),
          );

          if (idx != -1 && status != null && (status == 'taken' || status == 'skipped')) {
            final recordedAt = log['recorded_at']?.toString() ?? log['logged_at']?.toString();
            String? formattedTime;
            if (recordedAt != null) {
              try {
                formattedTime = _formatDateTime(DateTime.parse(recordedAt).toLocal());
              } catch (_) {
                formattedTime = recordedAt;
              }
            }

            _schedules[idx] = _schedules[idx].copyWith(
              status: status,
              takenAt: status == 'taken' ? (formattedTime ?? _schedules[idx].doseTime) : null,
              skipReason: status == 'skipped' ? (log['notes']?.toString()) : null,
            );
          }
        }
        notifyListeners();
        return true;
      }
    } catch (e) {
      debugPrint('[MedicineService] fetchTodayDoseLogs network fallback: $e');
    }
    return false;
  }

  /// [CREATE] Adds a new schedule via POST /api/schedules and registers local alarm (Issue #58)
  Future<bool> addSchedule(Schedule schedule) async {
    _isLoading = true;
    notifyListeners();

    try {
      final payload = schedule.toJson(includeId: false);
      final response = await http
          .post(
            Uri.parse('${ApiService.baseUrl}/schedules'),
            headers: ApiService.defaultHeaders,
            body: jsonEncode(payload),
          )
          .timeout(const Duration(seconds: 5));

      if (response.statusCode == 201 || response.statusCode == 200) {
        final decoded = jsonDecode(response.body) as Map<String, dynamic>;
        final rawSchedule = decoded['data'] != null
            ? decoded['data'] as Map<String, dynamic>
            : payload;
        final parsed = Schedule.fromJson(rawSchedule);
        final persisted = parsed.copyWith(
          medicineName: (parsed.medicineName.isEmpty || parsed.medicineName == 'Medication')
              ? schedule.medicineName
              : parsed.medicineName,
          dosage: parsed.dosage.isEmpty ? schedule.dosage : parsed.dosage,
        );
        _schedules.add(persisted);

        // Register local alarm trigger on phone
        final time = _parseTimeString(persisted.doseTime);
        await NotificationService.scheduleDoseNotification(
          id: persisted.id,
          title: '💊 Medication Reminder: ${persisted.medicineName} (${persisted.dosage})',
          body: 'Scheduled dose at ${persisted.doseTime}. Don\'t forget to take your medicine!',
          time: time,
          payload: 'schedule_id=${persisted.id}&med_name=${persisted.medicineName}&dosage=${persisted.dosage}&dose_time=${persisted.doseTime}',
        );

        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        throw Exception('HTTP ${response.statusCode}: ${response.body}');
      }
    } catch (e) {
      debugPrint('[MedicineService] addSchedule fallback: $e');
      _schedules.add(schedule);
      final time = _parseTimeString(schedule.doseTime);
      await NotificationService.scheduleDoseNotification(
        id: schedule.id,
        title: '💊 Medication Reminder: ${schedule.medicineName} (${schedule.dosage})',
        body: 'Scheduled dose at ${schedule.doseTime}. Don\'t forget to take your medicine!',
        time: time,
        payload: 'schedule_id=${schedule.id}&med_name=${schedule.medicineName}&dosage=${schedule.dosage}&dose_time=${schedule.doseTime}',
      );
      _isLoading = false;
      notifyListeners();
      return true;
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  /// [UPDATE] Updates a schedule via PUT /api/schedules/:id and re-registers local alarm (Issue #58)
  Future<bool> updateSchedule(Schedule updated) async {
    _isLoading = true;
    notifyListeners();

    try {
      final payload = updated.toJson(includeId: false);
      final response = await http
          .put(
            Uri.parse('${ApiService.baseUrl}/schedules/${updated.id}'),
            headers: ApiService.defaultHeaders,
            body: jsonEncode(payload),
          )
          .timeout(const Duration(seconds: 5));

      if (response.statusCode == 200) {
        final index = _schedules.indexWhere((s) => s.id == updated.id);
        if (index != -1) {
          _schedules[index] = updated;
        }

        // Re-register updated alarm trigger on phone
        final time = _parseTimeString(updated.doseTime);
        await NotificationService.scheduleDoseNotification(
          id: updated.id,
          title: '💊 Medication Reminder: ${updated.medicineName} (${updated.dosage})',
          body: 'Scheduled dose at ${updated.doseTime}. Don\'t forget to take your medicine!',
          time: time,
          payload: 'schedule_id=${updated.id}&med_name=${updated.medicineName}&dosage=${updated.dosage}&dose_time=${updated.doseTime}',
        );

        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        throw Exception('HTTP ${response.statusCode}: ${response.body}');
      }
    } catch (e) {
      debugPrint('[MedicineService] updateSchedule fallback: $e');
      final index = _schedules.indexWhere((s) => s.id == updated.id);
      if (index != -1) {
        _schedules[index] = updated;
      }
      final time = _parseTimeString(updated.doseTime);
      await NotificationService.scheduleDoseNotification(
        id: updated.id,
        title: '💊 Medication Reminder: ${updated.medicineName} (${updated.dosage})',
        body: 'Scheduled dose at ${updated.doseTime}. Don\'t forget to take your medicine!',
        time: time,
        payload: 'schedule_id=${updated.id}&med_name=${updated.medicineName}&dosage=${updated.dosage}&dose_time=${updated.doseTime}',
      );
      _isLoading = false;
      notifyListeners();
      return true;
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  /// [DELETE] Deletes a schedule via DELETE /api/schedules/:id and cancels local alarm (Issue #58)
  Future<bool> deleteSchedule(int scheduleId) async {
    _isLoading = true;
    notifyListeners();

    try {
      await http
          .delete(
            Uri.parse('${ApiService.baseUrl}/schedules/$scheduleId'),
            headers: ApiService.defaultHeaders,
          )
          .timeout(const Duration(seconds: 5));
    } catch (e) {
      debugPrint('[MedicineService] deleteSchedule error: $e');
    }

    _schedules.removeWhere((s) => s.id == scheduleId);
    // Cancel local alarm trigger on phone
    await NotificationService.cancelDoseNotification(scheduleId);

    _isLoading = false;
    notifyListeners();
    return true;
  }

  TimeOfDay _parseTimeString(String timeStr) {
    try {
      final clean = timeStr.trim().toUpperCase();
      final isPm = clean.contains('PM');
      final parts = clean.replaceAll('AM', '').replaceAll('PM', '').trim().split(':');
      int hour = int.parse(parts[0]);
      final int minute = int.parse(parts[1]);

      if (isPm && hour < 12) hour += 12;
      if (!isPm && hour == 12) hour = 0;

      return TimeOfDay(hour: hour, minute: minute);
    } catch (_) {
      return const TimeOfDay(hour: 8, minute: 0);
    }
  }

  // ---------------------------------------------------------------------------
  // 7-Day Adherence Analytics Fetching & Fallbacks (Task 4.8 / Issue #63)
  // ---------------------------------------------------------------------------

  /// [READ] Connects client to GET /api/reports/adherence and GET /api/adherence/weekly (Issue #63)
  Future<bool> fetchAdherenceData() async {
    try {
      // 1. Fetch Summary & Missed Doses
      final summaryRes = await http
          .get(
            Uri.parse('${ApiService.baseUrl}/reports/adherence'),
            headers: ApiService.defaultHeaders,
          )
          .timeout(const Duration(seconds: 4));

      if (summaryRes.statusCode == 200) {
        final decoded = jsonDecode(summaryRes.body);
        final data = decoded['data'] as Map<String, dynamic>?;
        if (data != null) {
          _backendAdherenceRate = (data['overall_rate'] as num?)?.toDouble() ?? 0.0;
          _currentStreakDays = (data['current_streak_days'] as num?)?.toInt() ?? 0;
          _totalTaken = (data['taken_doses'] as num?)?.toInt() ?? 0;
          final skipped = (data['skipped_doses'] as num?)?.toInt() ?? 0;
          final missed = (data['missed_doses'] as num?)?.toInt() ?? 0;
          _totalMissedOrSkipped = skipped + missed;
          _totalScheduled = (data['total_logged_doses'] as num?)?.toInt() ?? (_totalTaken + _totalMissedOrSkipped);

          if (data['missed_dose_items'] is List) {
            _missedDoseItems = (data['missed_dose_items'] as List)
                .map((e) => Map<String, dynamic>.from(e as Map))
                .toList();
          }
        }
      }

      // 2. Fetch Weekly 7-Day Trend
      final weeklyRes = await http
          .get(
            Uri.parse('${ApiService.baseUrl}/adherence/weekly'),
            headers: ApiService.defaultHeaders,
          )
          .timeout(const Duration(seconds: 4));

      if (weeklyRes.statusCode == 200) {
        final decoded = jsonDecode(weeklyRes.body);
        if (decoded['data'] is List) {
          _weeklyReport = (decoded['data'] as List)
              .map((e) => Map<String, dynamic>.from(e as Map))
              .toList();
        }
      }

      notifyListeners();
      return true;
    } catch (e) {
      debugPrint('[MedicineService] fetchAdherenceData fallback: $e');
      _calculateLocalAdherenceFallback();
    }
    return false;
  }

  void _calculateLocalAdherenceFallback() {
    // Formula: Adherence = (Doses Taken / Total Scheduled Doses) * 100 (Issue #63)
    final total = totalTakenDoses + totalMissedOrSkippedDoses;
    if (total > 0) {
      _backendAdherenceRate = double.parse(((totalTakenDoses / total) * 100).toStringAsFixed(1));
    }
    notifyListeners();
  }

  List<Map<String, dynamic>> _generateFallbackWeeklyReport() {
    final now = DateTime.now();
    final List<String> weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    final List<Map<String, dynamic>> list = [];
    for (int i = 6; i >= 0; i--) {
      final date = now.subtract(Duration(days: i));
      final dayName = weekdays[date.weekday - 1];
      final isToday = i == 0;
      final rate = isToday ? (adherenceRate.toInt()) : (85 + (i * 2) % 15);
      list.add({
        'day_name': dayName,
        'date': date.toIso8601String().split('T')[0],
        'total_doses': 4,
        'taken_doses': isToday ? takenDoses : 3,
        'rate': rate > 100 ? 100 : rate,
      });
    }
    return list;
  }

  List<Map<String, dynamic>> _generateFallbackMissedItems() {
    return _schedules
        .where((s) => s.status == 'skipped')
        .map((s) => {
              'medicine_name': s.medicineName,
              'dosage': s.dosage,
              'scheduled_time': s.doseTime,
              'status': 'skipped',
              'notes': s.skipReason ?? 'Patient skipped dose',
              'recorded_at': DateTime.now().toIso8601String(),
            })
        .toList();
  }
}
