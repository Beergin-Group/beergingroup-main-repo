import 'dart:io' show Platform;
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:window_manager/window_manager.dart';

import 'services/api_service.dart';
import 'services/notification_service.dart';
import 'services/auth_service.dart';
import 'services/medicine_service.dart';
import 'layouts/responsive_layout.dart';
import 'layouts/mobile_scaffold.dart';
import 'layouts/desktop_scaffold.dart';
import 'screens/login_screen.dart';
import 'theme/app_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await ApiService.initialize();
  await NotificationService.init();

  // Desktop Window Constraints Configuration (Task 3.1 & 3.2 Requirement)
  if (!kIsWeb && (Platform.isWindows || Platform.isLinux || Platform.isMacOS)) {
    try {
      await windowManager.ensureInitialized();

      const windowOptions = WindowOptions(
        size: Size(1280, 800),
        minimumSize: Size(1024, 768), // Enforces Issue #41 minimum constraint
        center: true,
        backgroundColor: Colors.transparent,
        skipTaskbar: false,
        titleBarStyle: TitleBarStyle.normal,
        title: 'MediRemind — Cross-Platform Medicine & Prescription Reminder',
      );

      await windowManager.waitUntilReadyToShow(windowOptions, () async {
        await windowManager.show();
        await windowManager.focus();
      });
    } catch (_) {
      // Graceful fallback if window_manager native runner is mocked
    }
  }

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthService()),
        ChangeNotifierProxyProvider<AuthService, MedicineService>(
          create: (_) => MedicineService(),
          update: (_, auth, medService) {
            final service = medService ?? MedicineService();
            service.syncAuth(auth.isAuthenticated, auth.currentUser?.id);
            return service;
          },
        ),
      ],
      child: const MediRemindApp(),
    ),
  );
}

class MediRemindApp extends StatelessWidget {
  const MediRemindApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'MediRemind',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      home: Consumer<AuthService>(
        builder: (context, auth, _) {
          return auth.isAuthenticated
              ? const ResponsiveLayout(
                  mobileScaffold: MobileScaffold(),
                  desktopScaffold: DesktopScaffold(),
                )
              : const LoginScreen();
        },
      ),
    );
  }
}
