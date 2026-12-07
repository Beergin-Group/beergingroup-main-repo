import 'package:flutter/material.dart';

/// Centralized Design System & Theme Definition (Task 5.2 / Issue #67)
/// Standardizes colors, typography, touch target dimensions, button interaction states
/// (hover, active, disabled), and accessibility focus states across Mobile, Desktop, and Web.
class AppTheme {
  // Brand Color Palette
  static const Color primary = Color(0xFF0D9488); // Teal 600
  static const Color primaryHover = Color(0xFF0F766E); // Teal 700
  static const Color primaryActive = Color(0xFF115E59); // Teal 800
  static const Color primaryLight = Color(0xFF14B8A6); // Teal 500
  static const Color primaryContainer = Color(0xFFCCFBF1); // Teal 100

  static const Color secondary = Color(0xFF0284C7); // Sky 600
  static const Color secondaryContainer = Color(0xFFE0F2FE); // Sky 100

  // Semantic Status Colors
  static const Color success = Color(0xFF10B981); // Emerald 500
  static const Color successContainer = Color(0xFFDCFCE7); // Emerald 100
  static const Color successBorder = Color(0xFF86EFAC); // Emerald 300

  static const Color warning = Color(0xFFF59E0B); // Amber 500
  static const Color warningContainer = Color(0xFFFEF3C7); // Amber 100
  static const Color warningBorder = Color(0xFFFDE68A); // Amber 300

  static const Color error = Color(0xFFEF4444); // Red 500
  static const Color errorDark = Color(0xFFDC2626); // Red 600
  static const Color errorContainer = Color(0xFFFEE2E2); // Red 100
  static const Color errorBorder = Color(0xFFFECACA); // Red 300

  // Neutral Scale (Slate)
  static const Color background = Color(0xFFF8FAFC); // Slate 50
  static const Color surface = Colors.white;
  static const Color textPrimary = Color(0xFF0F172A); // Slate 900
  static const Color textSecondary = Color(0xFF475569); // Slate 600
  static const Color textMuted = Color(0xFF64748B); // Slate 500
  static const Color textSubtle = Color(0xFF94A3B8); // Slate 400
  static const Color border = Color(0xFFE2E8F0); // Slate 200
  static const Color borderStrong = Color(0xFFCBD5E1); // Slate 300

  // Touch Target Standards
  static const double minTouchTargetSize = 48.0; // WCAG 2.1 AA requirement

  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      fontFamily: 'Segoe UI',
      scaffoldBackgroundColor: background,
      colorScheme: ColorScheme.fromSeed(
        seedColor: primary,
        primary: primary,
        secondary: secondary,
        surface: surface,
        background: background,
        error: error,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: surface,
        elevation: 0,
        scrolledUnderElevation: 0,
        foregroundColor: textPrimary,
        centerTitle: false,
        titleTextStyle: TextStyle(
          fontFamily: 'Segoe UI',
          fontSize: 18,
          fontWeight: FontWeight.w800,
          color: textPrimary,
        ),
      ),

      // Standardized Button States (Hover, Active/Pressed, Disabled)
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ButtonStyle(
          elevation: WidgetStateProperty.resolveWith<double>((states) {
            if (states.contains(WidgetState.hovered)) return 2.0;
            if (states.contains(WidgetState.pressed)) return 0.5;
            return 0.0;
          }),
          backgroundColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.disabled)) return const Color(0xFFE2E8F0);
            if (states.contains(WidgetState.pressed)) return primaryActive;
            if (states.contains(WidgetState.hovered)) return primaryHover;
            return primary;
          }),
          foregroundColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.disabled)) return textSubtle;
            return Colors.white;
          }),
          minimumSize: const WidgetStatePropertyAll<Size>(Size(minTouchTargetSize, minTouchTargetSize)),
          shape: WidgetStatePropertyAll<OutlinedBorder>(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
          ),
          textStyle: const WidgetStatePropertyAll<TextStyle>(
            TextStyle(
              fontFamily: 'Segoe UI',
              fontSize: 14,
              fontWeight: FontWeight.w700,
            ),
          ),
        ),
      ),

      outlinedButtonTheme: OutlinedButtonThemeData(
        style: ButtonStyle(
          backgroundColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.hovered)) return const Color(0xFFF0FDFA);
            if (states.contains(WidgetState.pressed)) return primaryContainer;
            return Colors.transparent;
          }),
          foregroundColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.disabled)) return textSubtle;
            if (states.contains(WidgetState.hovered)) return primaryHover;
            return primary;
          }),
          side: WidgetStateProperty.resolveWith<BorderSide>((states) {
            if (states.contains(WidgetState.disabled)) return const BorderSide(color: Color(0xFFE2E8F0));
            if (states.contains(WidgetState.hovered)) return const BorderSide(color: primaryHover, width: 1.5);
            return const BorderSide(color: primary);
          }),
          minimumSize: const WidgetStatePropertyAll<Size>(Size(minTouchTargetSize, minTouchTargetSize)),
          shape: WidgetStatePropertyAll<OutlinedBorder>(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
          ),
          textStyle: const WidgetStatePropertyAll<TextStyle>(
            TextStyle(
              fontFamily: 'Segoe UI',
              fontSize: 14,
              fontWeight: FontWeight.w700,
            ),
          ),
        ),
      ),

      textButtonTheme: TextButtonThemeData(
        style: ButtonStyle(
          foregroundColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.disabled)) return textSubtle;
            if (states.contains(WidgetState.hovered)) return primaryHover;
            return primary;
          }),
          minimumSize: const WidgetStatePropertyAll<Size>(Size(minTouchTargetSize, minTouchTargetSize)),
          shape: WidgetStatePropertyAll<OutlinedBorder>(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          ),
        ),
      ),

      iconButtonTheme: const IconButtonThemeData(
        style: ButtonStyle(
          minimumSize: WidgetStatePropertyAll<Size>(Size(minTouchTargetSize, minTouchTargetSize)),
        ),
      ),

      // Input Decoration (Focus states for Tab navigation)
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: surface,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: primary, width: 2.0),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: errorDark),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: errorDark, width: 2.0),
        ),
        hintStyle: const TextStyle(color: textSubtle, fontSize: 13),
      ),

      // Focus Highlighting for Desktop Keyboard Navigation
      focusColor: primary.withOpacity(0.12),
      hoverColor: primary.withOpacity(0.04),
    );
  }
}
