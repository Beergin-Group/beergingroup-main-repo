import 'dart:io' show Platform;
import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:timezone/data/latest_all.dart' as tz;
import 'package:timezone/timezone.dart' as tz;

/// Centralized Local Notification & Alarm Service (Task 4.1 & 4.2 / Issues #56, #57)
/// Manages high-priority sound & vibration notifications, timezone conversions,
/// and instant dosage reminders.
class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  static final FlutterLocalNotificationsPlugin _notificationsPlugin =
      FlutterLocalNotificationsPlugin();

  static bool _isInitialized = false;
  static bool get isInitialized => _isInitialized;

  // High-Priority Notification Channel Definition (Issue #57)
  static const String channelId = 'mediremind_doses';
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
          return granted ?? false;
        }
      }
    } catch (e) {
      debugPrint('[NotificationService] Permission request warning: $e');
    }
    return true;
  }

  /// High-priority notification details configuration
  static NotificationDetails get _notificationDetails {
    const AndroidNotificationDetails androidDetails = AndroidNotificationDetails(
      channelId,
      channelName,
      channelDescription: channelDescription,
      importance: Importance.max,
      priority: Priority.high,
      playSound: true,
      enableVibration: true,
      styleInformation: BigTextStyleInformation(''),
      icon: '@mipmap/ic_launcher',
    );

    const DarwinNotificationDetails darwinDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    return const NotificationDetails(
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
