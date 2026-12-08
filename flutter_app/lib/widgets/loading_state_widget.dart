import 'package:flutter/material.dart';

/// Reusable Polished Loading State Widget (Task 5.2 / Issue #67)
/// Provides a consistent, professional loading spinner with brand teal styling
/// and informative status text to eliminate abrupt screen flashing.
class LoadingStateWidget extends StatelessWidget {
  final String message;
  final double size;
  final Color? color;

  const LoadingStateWidget({
    super.key,
    this.message = 'Loading medication schedule...',
    this.size = 28.0,
    this.color,
  });

  @override
  Widget build(BuildContext context) {
    const primaryTeal = Color(0xFF0D9488);
    final indicatorColor = color ?? primaryTeal;

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(28.0),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            SizedBox(
              width: size,
              height: size,
              child: CircularProgressIndicator(
                strokeWidth: 2.8,
                valueColor: AlwaysStoppedAnimation<Color>(indicatorColor),
              ),
            ),
            const SizedBox(height: 16),
            Text(
              message,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: Color(0xFF64748B),
                letterSpacing: 0.1,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
