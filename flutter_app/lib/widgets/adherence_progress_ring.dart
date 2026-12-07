import 'dart:math' as math;
import 'package:flutter/material.dart';

/// 7-Day Adherence Percentage Circular Progress Ring Widget (Task 4.8 / Issue #63)
/// Displays an animated circular compliance gauge, dynamic color thresholds, and center statistics.
class AdherenceProgressRing extends StatelessWidget {
  final double percentage; // 0.0 to 100.0
  final double size;
  final double strokeWidth;
  final String title;

  const AdherenceProgressRing({
    super.key,
    required this.percentage,
    this.size = 200,
    this.strokeWidth = 14,
    this.title = '7-Day Adherence',
  });

  Color _getColor(double rate) {
    if (rate >= 80) return const Color(0xFF10B981); // Emerald Green
    if (rate >= 50) return const Color(0xFFF59E0B); // Amber
    return const Color(0xFFEF4444); // Red
  }

  String _getRatingText(double rate) {
    if (rate >= 90) return 'Optimal Compliance';
    if (rate >= 80) return 'Good Adherence';
    if (rate >= 50) return 'Fair (Missed Doses)';
    return 'Action Needed';
  }

  @override
  Widget build(BuildContext context) {
    final clampedRate = percentage.clamp(0.0, 100.0);
    final themeColor = _getColor(clampedRate);

    return TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: 0, end: clampedRate),
      duration: const Duration(milliseconds: 1200),
      curve: Curves.easeOutCubic,
      builder: (context, animatedVal, _) {
        return SizedBox(
          width: size,
          height: size,
          child: Stack(
            alignment: Alignment.center,
            children: [
              // Custom Ring Painter
              CustomPaint(
                size: Size(size, size),
                painter: _ProgressRingPainter(
                  progress: animatedVal / 100.0,
                  progressColor: themeColor,
                  trackColor: const Color(0xFFE2E8F0),
                  strokeWidth: strokeWidth,
                ),
              ),

              // Center Statistics & Rating
              Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    '${animatedVal.toStringAsFixed(0)}%',
                    style: TextStyle(
                      fontSize: size * 0.22,
                      fontWeight: FontWeight.w900,
                      color: const Color(0xFF0F172A),
                      letterSpacing: -1.0,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                    decoration: BoxDecoration(
                      color: themeColor.withOpacity(0.12),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      _getRatingText(clampedRate),
                      style: TextStyle(
                        fontSize: size * 0.055,
                        fontWeight: FontWeight.w700,
                        color: themeColor,
                      ),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    title,
                    style: TextStyle(
                      fontSize: size * 0.055,
                      fontWeight: FontWeight.w600,
                      color: const Color(0xFF64748B),
                    ),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }
}

class _ProgressRingPainter extends CustomPainter {
  final double progress; // 0.0 to 1.0
  final Color progressColor;
  final Color trackColor;
  final double strokeWidth;

  _ProgressRingPainter({
    required this.progress,
    required this.progressColor,
    required this.trackColor,
    required this.strokeWidth,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = (size.width - strokeWidth) / 2;

    // Background track
    final trackPaint = Paint()
      ..color = trackColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = strokeWidth;

    canvas.drawCircle(center, radius, trackPaint);

    // Foreground progress arc
    final progressPaint = Paint()
      ..color = progressColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = strokeWidth
      ..strokeCap = StrokeCap.round;

    final sweepAngle = 2 * math.pi * progress;
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2, // Start at top
      sweepAngle,
      false,
      progressPaint,
    );
  }

  @override
  bool shouldRepaint(covariant _ProgressRingPainter oldDelegate) {
    return oldDelegate.progress != progress ||
        oldDelegate.progressColor != progressColor ||
        oldDelegate.trackColor != trackColor;
  }
}
