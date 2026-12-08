import 'package:flutter/material.dart';

/// Dynamic Responsive Layout Adapter (Task 3.7 / Issue #46 / Polish Task 5.2)
/// Detects viewport width, shortest side, and orientation to seamlessly switch
/// between ergonomic mobile layouts and wide multi-column desktop layouts.
/// Prevents phone landscape rotation from incorrectly rendering desktop desktop layouts.
class ResponsiveLayout extends StatelessWidget {
  final Widget mobileScaffold;
  final Widget desktopScaffold;
  final Widget? tabletScaffold;

  // Adaptive breakpoints compliant with Android/Desktop standards
  static const double mobileBreakpoint = 600.0;
  static const double desktopBreakpoint = 1024.0;

  const ResponsiveLayout({
    super.key,
    required this.mobileScaffold,
    required this.desktopScaffold,
    this.tabletScaffold,
  });

  /// Evaluates whether the current device is a smartphone based on shortest side
  /// or compact width, ensuring safe behavior when rotating an Android phone.
  static bool isMobile(BuildContext context) {
    final media = MediaQuery.of(context);
    final shortestSide = media.size.shortestSide;
    return shortestSide < mobileBreakpoint || media.size.width < mobileBreakpoint;
  }

  static bool isTablet(BuildContext context) {
    final media = MediaQuery.of(context);
    final width = media.size.width;
    final shortestSide = media.size.shortestSide;
    return shortestSide >= mobileBreakpoint && width >= mobileBreakpoint && width < desktopBreakpoint;
  }

  static bool isDesktop(BuildContext context) {
    final media = MediaQuery.of(context);
    final width = media.size.width;
    final shortestSide = media.size.shortestSide;
    return shortestSide >= mobileBreakpoint && width >= desktopBreakpoint;
  }

  @override
  Widget build(BuildContext context) {
    final media = MediaQuery.of(context);
    final shortestSide = media.size.shortestSide;
    final isPhone = shortestSide < mobileBreakpoint;

    return LayoutBuilder(
      builder: (context, constraints) {
        // Smartphones (in both portrait and landscape orientation) stay on mobile layout
        if (isPhone || constraints.maxWidth < mobileBreakpoint) {
          return mobileScaffold;
        } else if (constraints.maxWidth < desktopBreakpoint && tabletScaffold != null) {
          return tabletScaffold!;
        } else {
          return desktopScaffold;
        }
      },
    );
  }
}
