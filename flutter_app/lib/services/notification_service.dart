import 'dart:io' show Platform;
import 'dart:typed_data';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:timezone/data/latest_all.dart' as tz;
import 'package:timezone/timezone.dart' as tz;

/// Centralized Local Notification & Alarm Service (Phase 4 Tasks 4.1, 4.2 & 4.3)
/// Manages Android High-Priority notification channel (mediremind_doses),
/// runtime permission prompts, recurring daily zoned alarms, and schedule syncing.
class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  static final FlutterLocalNotificationsPlugin _notificationsPlugin =
      FlutterLocalNotificationsPlugin();

  static bool _isInitialized = false;
  static bool get isInitialized => _isInitialized;

  // High-Priority Notification Channel Definition (Issue #57)
  static const String channelId = 'mediremind_doses_v2';
  static const String channelName = 'Medication Reminders';
  static const String channelDescription =
      'High-priority alerts for scheduled medication intake and alarms';

  /// Initializes the local notification plugin and timezone database
  static Future<void> init() async {
    if (_isInitialized) return;

    try {
      // 1. Initialize Timezone Database (Issue #56)
      tz.initializeTimeZones();
      final String localName = _getLocalTimezoneName();
      try {
        tz.setLocalLocation(tz.getLocation(localName));
      } catch (_) {
        tz.setLocalLocation(tz.getLocation('UTC'));
      }

      // 2. Configure Android & Platform Initialization Settings
      const AndroidInitializationSettings androidSettings =
          AndroidInitializationSettings('@mipmap/ic_launcher');

      const DarwinInitializationSettings darwinSettings =
          DarwinInitializationSettings(
        requestAlertPermission: true,
        requestBadgePermission: true,
        requestSoundPermission: true,
      );

      const LinuxInitializationSettings linuxSettings =
          LinuxInitializationSettings(defaultActionName: 'Open MediRemind');

      const InitializationSettings initSettings = InitializationSettings(
        android: androidSettings,
        iOS: darwinSettings,
        macOS: darwinSettings,
        linux: linuxSettings,
      );

      // 3. Initialize Plugin with Payload Handler
      await _notificationsPlugin.initialize(
        initSettings,
        onDidReceiveNotificationResponse: (NotificationResponse response) {
          debugPrint('[NotificationService] Notification clicked with payload: ${response.payload}');
        },
      );

      // 4. Create Android High-Priority Notification Channel (Issue #57)
      if (!kIsWeb && Platform.isAndroid) {
        const AndroidNotificationChannel channel = AndroidNotificationChannel(
          channelId,
          channelName,
          description: channelDescription,
          importance: Importance.max,
          playSound: true,
          enableVibration: true,
          showBadge: true,
        );

        final androidPlugin = _notificationsPlugin.resolvePlatformSpecificImplementation<
            AndroidFlutterLocalNotificationsPlugin>();
        if (androidPlugin != null) {
          await androidPlugin.createNotificationChannel(channel);
        }
      }

      _isInitialized = true;
      debugPrint('[NotificationService] Local notifications and timezone initialized successfully.');
    } catch (e) {
      debugPrint('[NotificationService] Initialization error (desktop/mock fallback): $e');
      _isInitialized = true; // Fallback mock state for non-mobile platforms
    }
  }

  /// Requests runtime notification permissions on Android 13+ and iOS
  static Future<bool> requestPermissions() async {
    try {
      if (!kIsWeb && Platform.isAndroid) {
        final androidPlugin = _notificationsPlugin.resolvePlatformSpecificImplementation<
            AndroidFlutterLocalNotificationsPlugin>();
        if (androidPlugin != null) {
          final granted = await androidPlugin.requestNotificationsPermission();
          await androidPlugin.requestExactAlarmsPermission();
          return granted ?? false;
        }
      }
    } catch (e) {
      debugPrint('[NotificationService] Permission request warning: $e');
    }
    return true;
  }

  /// High-priority alarm notification details configuration
  static NotificationDetails get _notificationDetails {
    final AndroidNotificationDetails androidDetails = AndroidNotificationDetails(
      channelId,
      channelName,
      channelDescription: channelDescription,
      importance: Importance.max,
      priority: Priority.max,
      playSound: true,
      enableVibration: true,
      category: AndroidNotificationCategory.alarm,
      fullScreenIntent: true,
      audioAttributesUsage: AudioAttributesUsage.alarm,
      timeoutAfter: 20000, // Rings for 20 seconds per wave
      additionalFlags: Int32List.fromList(<int>[4]), // FLAG_INSISTENT: rings continuously for the 20s window
      styleInformation: const BigTextStyleInformation(''),
      icon: '@mipmap/ic_launcher',
    );

    const DarwinNotificationDetails darwinDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    return NotificationDetails(
      android: androidDetails,
      iOS: darwinDetails,
      macOS: darwinDetails,
    );
  }

  /// Fires an instant high-priority test notification (Issue #56)
  static Future<void> showInstantNotification({
    required String title,
    required String body,
    String? payload,
    int id = 1001,
  }) async {
    if (!_isInitialized) await init();

    try {
      await _notificationsPlugin.show(
        id,
        title,
        body,
        _notificationDetails,
        payload: payload ?? 'mediremind_dose_alert',
      );
    } catch (e) {
      debugPrint('[NotificationService] Instant notification fallback: $e');
    }
  }

  /// Test Trigger for Verification (Issue #56)
  static Future<void> showTestDoseReminder() async {
    await showInstantNotification(
      id: 9999,
      title: '💊 MediRemind Dose Alert: Amoxicillin 500mg',
      body: 'Time to take your scheduled dose (08:00 AM). Tap to log as Taken or Skip.',
      payload: 'test_dose_reminder',
    );
  }

  // ---------------------------------------------------------------------------
  // Recurring Daily Alarm Scheduling & Sync (Task 4.3 / Issue #58)
  // ---------------------------------------------------------------------------

  /// Schedules a recurring daily medication alarm at the specified TimeOfDay
  static Future<void> scheduleDoseNotification({
    required int id,
    required String title,
    required String body,
    required TimeOfDay time,
    String? payload,
  }) async {
    if (!_isInitialized) await init();

    try {
      final int baseId = id.abs() % 100000;
      final tz.TZDateTime scheduledDate = _nextInstanceOfTime(time);

      // 4 waves: 0s, +40s, +80s, +120s (20s ring + 20s interval, up to 2 minutes)
      for (int wave = 0; wave < 4; wave++) {
        final int waveId = baseId + (wave * 100000);
        final tz.TZDateTime waveTime = scheduledDate.add(Duration(seconds: wave * 40));
        try {
          await _notificationsPlugin.zonedSchedule(
            waveId,
            title,
            body,
            waveTime,
            _notificationDetails,
            androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle,
            uiLocalNotificationDateInterpretation:
                UILocalNotificationDateInterpretation.absoluteTime,
            matchDateTimeComponents: DateTimeComponents.time,
            payload: payload,
          );
        } catch (_) {
          await _notificationsPlugin.zonedSchedule(
            waveId,
            title,
            body,
            waveTime,
            _notificationDetails,
            androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
            uiLocalNotificationDateInterpretation:
                UILocalNotificationDateInterpretation.absoluteTime,
            matchDateTimeComponents: DateTimeComponents.time,
            payload: payload,
          );
        }
      }

      debugPrint('[NotificationService] Scheduled 4-wave alarm #$baseId for $title at ${time.hour}:${time.minute}');
    } catch (e) {
      debugPrint('[NotificationService] Error scheduling alarm #$id: $e');
    }
  }

  /// Cancels all 4 waves of a scheduled dose alarm & any snoozed alarm waves (Issue #58 cancellation logic)
  static Future<void> cancelDoseNotification(int id) async {
    try {
      final int baseId = id.abs() % 100000;
      final int snoozeBaseId = baseId + 500000;
      for (int wave = 0; wave < 4; wave++) {
        await _notificationsPlugin.cancel(baseId + (wave * 100000));
        await _notificationsPlugin.cancel(snoozeBaseId + (wave * 100000));
      }
      debugPrint('[NotificationService] Canceled alarm waves for #$baseId and snooze #$snoozeBaseId');
    } catch (e) {
      debugPrint('[NotificationService] Error canceling alarm #$id: $e');
    }
  }

  /// Cancels all scheduled dose alarms
  static Future<void> cancelAllNotifications() async {
    try {
      await _notificationsPlugin.cancelAll();
      debugPrint('[NotificationService] Canceled all alarms');
    } catch (e) {
      debugPrint('[NotificationService] Error canceling all alarms: $e');
    }
  }

  /// Snoozes a dose notification by scheduling a one-shot alarm for +15 minutes (Issue #60)
  static Future<void> snoozeDoseNotification({
    required int id,
    required String title,
    required String body,
    int minutes = 15,
    String? payload,
  }) async {
    if (!_isInitialized) await init();

    try {
      final int snoozeBaseId = (id.abs() % 100000) + 500000;
      final tz.TZDateTime now = tz.TZDateTime.now(tz.local);
      final tz.TZDateTime scheduledDate = now.add(Duration(minutes: minutes));

      // 4 waves: 0s, +40s, +80s, +120s (20s ring + 20s interval, up to 2 minutes)
      for (int wave = 0; wave < 4; wave++) {
        final int waveId = snoozeBaseId + (wave * 100000);
        final tz.TZDateTime waveTime = scheduledDate.add(Duration(seconds: wave * 40));
        try {
          await _notificationsPlugin.zonedSchedule(
            waveId,
            '⏰ Snoozed Reminder: $title',
            body,
            waveTime,
            _notificationDetails,
            androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle,
            uiLocalNotificationDateInterpretation:
                UILocalNotificationDateInterpretation.absoluteTime,
            payload: payload ?? 'snooze_schedule_id=$id',
          );
        } catch (_) {
          await _notificationsPlugin.zonedSchedule(
            waveId,
            '⏰ Snoozed Reminder: $title',
            body,
            waveTime,
            _notificationDetails,
            androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
            uiLocalNotificationDateInterpretation:
                UILocalNotificationDateInterpretation.absoluteTime,
            payload: payload ?? 'snooze_schedule_id=$id',
          );
        }
      }

      debugPrint('[NotificationService] Snoozed 4-wave alarm #$snoozeBaseId for +$minutes minutes ($scheduledDate)');
    } catch (e) {
      debugPrint('[NotificationService] Error snoozing alarm #$id: $e');
    }
  }

  /// Iterates over active medication schedules and syncs local device alarms (Issue #58)
  static Future<void> syncSchedulesWithAlarms(List<dynamic> schedules, {bool cancelExisting = false}) async {
    if (!_isInitialized) await init();

    if (cancelExisting) {
      await cancelAllNotifications();
    }

    for (final schedule in schedules) {
      try {
        final int id = schedule.id is int ? schedule.id : int.tryParse(schedule.id.toString()) ?? 100;
        final String medName = schedule.medicineName ?? 'Medication';
        final String dosage = schedule.dosage ?? '';
        final String timeStr = schedule.doseTime ?? '08:00 AM';

        final TimeOfDay time = _parseTimeString(timeStr);

        await scheduleDoseNotification(
          id: id,
          title: '💊 Medication Reminder: $medName ($dosage)',
          body: 'Scheduled dose at $timeStr. Don\'t forget to take your medicine!',
          time: time,
          payload: 'schedule_id=$id&med_name=$medName&dosage=$dosage&dose_time=$timeStr',
        );
      } catch (e) {
        debugPrint('[NotificationService] Failed to sync schedule item: $e');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Runtime Permission Prompt Dialog (Task 4.2 / Issue #57)
  // ---------------------------------------------------------------------------

  /// Shows an in-app runtime permission prompt on first launch or login (Issue #57)
  static Future<void> promptPermissionDialogIfNeeded(BuildContext context) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final bool alreadyPrompted = prefs.getBool('has_prompted_notification_permission') ?? false;

      if (!alreadyPrompted && context.mounted) {
        await prefs.setBool('has_prompted_notification_permission', true);

        await showDialog(
          context: context,
          barrierDismissible: false,
          builder: (ctx) => AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: const Row(
              children: [
                Icon(Icons.notifications_active_rounded, color: Color(0xFF0D9488), size: 24),
                SizedBox(width: 10),
                Text('Enable Dose Alarms', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              ],
            ),
            content: const Text(
              'MediRemind needs notification and exact alarm permissions so your medication reminders sound and vibrate on time, even when the app is closed.',
              style: TextStyle(fontSize: 13, color: Color(0xFF475569), height: 1.4),
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.of(ctx).pop(),
                child: const Text('Later', style: TextStyle(color: Color(0xFF64748B))),
              ),
              ElevatedButton.icon(
                icon: const Icon(Icons.check_rounded, size: 16),
                label: const Text('Allow Reminders'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF0D9488),
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                ),
                onPressed: () async {
                  Navigator.of(ctx).pop();
                  await requestPermissions();
                },
              ),
            ],
          ),
        );
      }
    } catch (e) {
      debugPrint('[NotificationService] Permission dialog prompt warning: $e');
    }
  }

  // ---------------------------------------------------------------------------
  // Internal Helpers
  // ---------------------------------------------------------------------------

  static tz.TZDateTime _nextInstanceOfTime(TimeOfDay time) {
    final tz.TZDateTime now = tz.TZDateTime.now(tz.local);
    tz.TZDateTime scheduledDate = tz.TZDateTime(
      tz.local,
      now.year,
      now.month,
      now.day,
      time.hour,
      time.minute,
    );

    if (scheduledDate.isBefore(now)) {
      scheduledDate = scheduledDate.add(const Duration(days: 1));
    }
    return scheduledDate;
  }

  static TimeOfDay _parseTimeString(String timeStr) {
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

  static String _getLocalTimezoneName() {
    try {
      final now = DateTime.now();
      final offset = now.timeZoneOffset.inHours;
      if (offset == 8) return 'Asia/Manila';
      if (offset == 0) return 'UTC';
    } catch (_) {}
    return 'Asia/Manila';
  }
}
