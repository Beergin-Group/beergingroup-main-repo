import 'package:flutter/material.dart';

/// Centralized Design System & Theme Definition (Matched to MediRemind Web System)
/// Deep Navy (#0B1120 / #111A2C) + Medical Blue (#2563EB / #38BDF8) palette.
class AppTheme {
  // Brand Color Palette (Matched to frontend/src/index.css & AppShell.jsx)
  static const Color primary = Color(0xFF2563EB); // Blue 600
  static const Color primaryHover = Color(0xFF3B82F6); // Blue 500
  static const Color primaryActive = Color(0xFF1D4ED8); // Blue 700
  static const Color primaryLight = Color(0xFF38BDF8); // Sky 400
  static const Color primaryContainer = Color(0xFF1E3A8A); // Blue 900

  static const Color secondary = Color(0xFF0284C7); // Sky 600
  static const Color secondaryContainer = Color(0xFF0C4A6E); // Sky 900

  // Semantic Status Colors
  static const Color success = Color(0xFF10B981); // Emerald 500
  static const Color successContainer = Color(0xFF064E3B); // Emerald 900
  static const Color successBorder = Color(0xFF059669); // Emerald 600

  static const Color warning = Color(0xFFF59E0B); // Amber 500
  static const Color warningContainer = Color(0xFF78350F); // Amber 900
  static const Color warningBorder = Color(0xFFD97706); // Amber 600

  static const Color error = Color(0xFFF43F5E); // Rose 500
  static const Color errorDark = Color(0xFFE11D48); // Rose 600
  static const Color errorContainer = Color(0xFF4C0519); // Rose 950
  static const Color errorBorder = Color(0xFFBE123C); // Rose 700

  // Neutral Scale (White Background + Soft Light-Blue Cards)
  static const Color background = Colors.white;
  static const Color surface = Color(0xFFEFF6FF); // Soft Light Blue 50
  static const Color surfaceElevated = Color(0xFFDBEAFE); // Blue 100
  static const Color navyHeaderStart = Color(0xFF09214F);
  static const Color navyHeaderMid = Color(0xFF0B2B6B);
  static const Color navyHeaderEnd = Color(0xFF081F4A);
  static const Color textPrimary = Color(0xFF0F172A); // Slate 900
  static const Color textSecondary = Color(0xFF334155); // Slate 700
  static const Color textMuted = Color(0xFF64748B); // Slate 500
  static const Color textSubtle = Color(0xFF94A3B8); // Slate 400
  static const Color border = Color(0xFFBFDBFE); // Blue 200
  static const Color borderStrong = Color(0xFF93C5FD); // Blue 300

  // Touch Target Standards
  static const double minTouchTargetSize = 48.0; // WCAG 2.1 AA requirement

  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      fontFamily: 'Segoe UI',
      scaffoldBackgroundColor: background,
      cardColor: surface,
      colorScheme: const ColorScheme.light(
        primary: primary,
        onPrimary: Colors.white,
        secondary: secondary,
        onSecondary: Colors.white,
        surface: surface,
        onSurface: textPrimary,
        error: error,
        onError: Colors.white,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: navyHeaderMid,
        elevation: 0,
        scrolledUnderElevation: 0,
        foregroundColor: Colors.white,
        centerTitle: false,
        titleTextStyle: TextStyle(
          fontFamily: 'Segoe UI',
          fontSize: 18,
          fontWeight: FontWeight.w800,
          color: Colors.white,
        ),
      ),
      cardTheme: CardThemeData(
        color: surface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: border),
        ),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: border),
        ),
      ),
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor: surface,
        modalBackgroundColor: surface,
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
            if (states.contains(WidgetState.disabled)) return borderStrong;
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
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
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
            if (states.contains(WidgetState.hovered)) return surfaceElevated;
            if (states.contains(WidgetState.pressed)) return primaryContainer;
            return surfaceElevated;
          }),
          foregroundColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.disabled)) return textSubtle;
            return textPrimary;
          }),
          side: WidgetStateProperty.resolveWith<BorderSide>((states) {
            if (states.contains(WidgetState.disabled)) return const BorderSide(color: border);
            return const BorderSide(color: borderStrong);
          }),
          minimumSize: const WidgetStatePropertyAll<Size>(Size(minTouchTargetSize, minTouchTargetSize)),
          shape: WidgetStatePropertyAll<OutlinedBorder>(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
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
            if (states.contains(WidgetState.hovered)) return primaryLight;
            return primaryLight;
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

      // Input Decoration (Matched to .input-field in index.css)
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: background,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: borderStrong),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: borderStrong),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: primary, width: 2.0),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: error),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: error, width: 2.0),
        ),
        hintStyle: const TextStyle(color: textSubtle, fontSize: 13),
        labelStyle: const TextStyle(color: textSecondary, fontSize: 13),
      ),

      focusColor: primary.withOpacity(0.18),
      hoverColor: primary.withOpacity(0.08),
    );
  }
}
