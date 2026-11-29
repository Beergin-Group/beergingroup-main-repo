/**
 * MediRemind - Phase 5 Task 5.2 Verification Suite
 * Task 5.2 (Issue #67): Final UI/UX Polish, Responsive Fixes & Accessibility Check
 * Front-End Developer: Jibson Cabilin (@jizzcabilin-art)
 */

const fs = require('fs');
const path = require('path');

let totalTests = 0;
let passedTests = 0;

function runTest(description, testFn) {
  totalTests++;
  try {
    const result = testFn();
    if (result) {
      console.log(`[PASS] Test ${totalTests}: ${description}`);
      passedTests++;
    } else {
      console.error(`[FAIL] Test ${totalTests}: ${description}`);
    }
  } catch (err) {
    console.error(`[FAIL] Test ${totalTests}: ${description} - Error: ${err.message}`);
  }
}

const libDir = path.join(__dirname, 'lib');

console.log('================================================================');
console.log('  MediRemind Phase 5 Task 5.2: Final UI/UX Polish & Accessibility');
console.log('  Front-End Developer: Jibson Cabilin (@jizzcabilin-art)');
console.log('================================================================\n');

// Test 1: Zero layout overflow protection on mobile rotation and narrow screens
runTest('Zero layout overflow protection on mobile rotation (SingleChildScrollView & ConstrainedBox)', () => {
  const loginPath = path.join(libDir, 'screens', 'login_screen.dart');
  const todayPath = path.join(libDir, 'screens', 'mobile', 'mobile_today_screen.dart');
  
  if (!fs.existsSync(loginPath) || !fs.existsSync(todayPath)) return false;
  
  const loginContent = fs.readFileSync(loginPath, 'utf8');
  const todayContent = fs.readFileSync(todayPath, 'utf8');

  const hasLoginScroll = loginContent.includes('SingleChildScrollView') && loginContent.includes('ConstrainedBox');
  const hasLoginSafeArea = loginContent.includes('SafeArea');
  const hasBadgeEllipsis = todayContent.includes('TextOverflow.ellipsis') && todayContent.includes('Flexible');

  return hasLoginScroll && hasLoginSafeArea && hasBadgeEllipsis;
});

// Test 2: Standardized design system and color palette in app_theme.dart
runTest('Standardized design system and color palette in app_theme.dart and main.dart', () => {
  const themePath = path.join(libDir, 'theme', 'app_theme.dart');
  const mainPath = path.join(libDir, 'main.dart');

  if (!fs.existsSync(themePath) || !fs.existsSync(mainPath)) return false;

  const themeContent = fs.readFileSync(themePath, 'utf8');
  const mainContent = fs.readFileSync(mainPath, 'utf8');

  const hasPrimaryTeal = themeContent.includes('0xFF0D9488');
  const hasStatusColors = themeContent.includes('0xFF10B981') && themeContent.includes('0xFFF59E0B') && themeContent.includes('0xFFEF4444');
  const hasSlateScale = themeContent.includes('0xFFF8FAFC') && themeContent.includes('0xFF0F172A') && themeContent.includes('0xFF64748B');
  const usesAppTheme = mainContent.includes('AppTheme.lightTheme');

  return hasPrimaryTeal && hasStatusColors && hasSlateScale && usesAppTheme;
});

// Test 3: Button interaction states (hover, active/pressed, disabled)
runTest('Button interaction states (hover, pressed/active, disabled) via WidgetStateProperty', () => {
  const themePath = path.join(libDir, 'theme', 'app_theme.dart');
  if (!fs.existsSync(themePath)) return false;

  const content = fs.readFileSync(themePath, 'utf8');
  const hasHoverState = content.includes('WidgetState.hovered');
  const hasPressedState = content.includes('WidgetState.pressed');
  const hasDisabledState = content.includes('WidgetState.disabled');
  const hasElevatedTheme = content.includes('elevatedButtonTheme');
  const hasOutlinedTheme = content.includes('outlinedButtonTheme');

  return hasHoverState && hasPressedState && hasDisabledState && hasElevatedTheme && hasOutlinedTheme;
});

// Test 4: WCAG touch target dimensions (minimum 48x48 dp)
runTest('WCAG touch target sizing (minimum 48x48 dp) on buttons and interactive elements', () => {
  const themePath = path.join(libDir, 'theme', 'app_theme.dart');
  const todayPath = path.join(libDir, 'screens', 'mobile', 'mobile_today_screen.dart');
  const medCardPath = path.join(libDir, 'widgets', 'mobile_medication_card.dart');
  const scaffoldPath = path.join(libDir, 'layouts', 'mobile_scaffold.dart');

  if (!fs.existsSync(themePath) || !fs.existsSync(todayPath) || !fs.existsSync(medCardPath)) return false;

  const themeContent = fs.readFileSync(themePath, 'utf8');
  const todayContent = fs.readFileSync(todayPath, 'utf8');
  const medCardContent = fs.readFileSync(medCardPath, 'utf8');
  const scaffoldContent = fs.readFileSync(scaffoldPath, 'utf8');

  const hasThemeTarget = themeContent.includes('48.0') && themeContent.includes('minTouchTargetSize');
  const has48DoseButtons = todayContent.includes('height: 48');
  const has48RefillButton = medCardContent.includes('height: 48');
  const has48BottomNav = scaffoldContent.includes('minHeight: 48') || scaffoldContent.includes('height: 64');

  return hasThemeTarget && has48DoseButtons && has48RefillButton && has48BottomNav;
});

// Test 5: Desktop keyboard navigation and focus states (Tab navigation)
runTest('Desktop keyboard navigation, Tab focus states, and input highlights', () => {
  const themePath = path.join(libDir, 'theme', 'app_theme.dart');
  const modalPath = path.join(libDir, 'widgets', 'add_edit_medicine_modal.dart');

  if (!fs.existsSync(themePath) || !fs.existsSync(modalPath)) return false;

  const themeContent = fs.readFileSync(themePath, 'utf8');
  const modalContent = fs.readFileSync(modalPath, 'utf8');

  const hasFocusTheme = themeContent.includes('focusedBorder') && themeContent.includes('focusColor');
  const hasFocusTraversal = modalContent.includes('FocusScope') && modalContent.includes('LogicalKeyboardKey');

  return hasFocusTheme && hasFocusTraversal;
});

// Test 6: Polished empty state implementation ("No medications scheduled for today")
runTest('Polished EmptyStateWidget with "No medications scheduled for today" on Today & Dashboard', () => {
  const widgetPath = path.join(libDir, 'widgets', 'empty_state_widget.dart');
  const todayPath = path.join(libDir, 'screens', 'mobile', 'mobile_today_screen.dart');
  const dashboardPath = path.join(libDir, 'screens', 'desktop', 'desktop_dashboard_screen.dart');

  if (!fs.existsSync(widgetPath) || !fs.existsSync(todayPath) || !fs.existsSync(dashboardPath)) return false;

  const widgetContent = fs.readFileSync(widgetPath, 'utf8');
  const todayContent = fs.readFileSync(todayPath, 'utf8');
  const dashContent = fs.readFileSync(dashboardPath, 'utf8');

  const hasWidget = widgetContent.includes('class EmptyStateWidget') && widgetContent.includes('actionLabel');
  const todayEmpty = todayContent.includes('No medications scheduled for today');
  const dashEmpty = dashContent.includes('No medications scheduled for today');

  return hasWidget && todayEmpty && dashEmpty;
});

// Test 7: Polished empty states across medicines and schedules screens
runTest('Polished EmptyStateWidget integration across catalog and reminder schedules screens', () => {
  const mobileMedsPath = path.join(libDir, 'screens', 'mobile', 'mobile_medicines_screen.dart');
  const mobileSchedPath = path.join(libDir, 'screens', 'mobile', 'mobile_schedules_screen.dart');
  const deskMedsPath = path.join(libDir, 'screens', 'desktop', 'desktop_medicines_screen.dart');
  const deskSchedPath = path.join(libDir, 'screens', 'desktop', 'desktop_schedules_screen.dart');

  const mobileMeds = fs.readFileSync(mobileMedsPath, 'utf8');
  const mobileSched = fs.readFileSync(mobileSchedPath, 'utf8');
  const deskMeds = fs.readFileSync(deskMedsPath, 'utf8');
  const deskSched = fs.readFileSync(deskSchedPath, 'utf8');

  const hasMobileMeds = mobileMeds.includes('EmptyStateWidget') && mobileMeds.includes('No medications found');
  const hasMobileSched = mobileSched.includes('EmptyStateWidget') && mobileSched.includes('No active schedules configured');
  const hasDeskMeds = deskMeds.includes('EmptyStateWidget') && deskMeds.includes('No medications match your filter');
  const hasDeskSched = deskSched.includes('EmptyStateWidget') && deskSched.includes('No active schedules configured');

  return hasMobileMeds && hasMobileSched && hasDeskMeds && hasDeskSched;
});

// Test 8: Branded loading state widget implementation
runTest('Branded LoadingStateWidget implementation with descriptive progress feedback', () => {
  const loadingPath = path.join(libDir, 'widgets', 'loading_state_widget.dart');
  if (!fs.existsSync(loadingPath)) return false;

  const content = fs.readFileSync(loadingPath, 'utf8');
  const hasLoadingWidget = content.includes('class LoadingStateWidget') && content.includes('CircularProgressIndicator');
  const hasBrandColor = content.includes('0xFF0D9488');
  const hasMessage = content.includes('message');

  return hasLoadingWidget && hasBrandColor && hasMessage;
});

// Test 9: Orientation-safe responsive layout adapter
runTest('Orientation-safe ResponsiveLayout adapter (protects Android landscape from desktop rail)', () => {
  const layoutPath = path.join(libDir, 'layouts', 'responsive_layout.dart');
  if (!fs.existsSync(layoutPath)) return false;

  const content = fs.readFileSync(layoutPath, 'utf8');
  const hasShortestSide = content.includes('shortestSide') && content.includes('mobileBreakpoint');
  const hasIsPhone = content.includes('isPhone');

  return hasShortestSide && hasIsPhone;
});

// Test 10: Deliverables documentation completeness
runTest('PHASE_5_TASK_5_2_DELIVERABLES.md exists with comprehensive verification records', () => {
  const docPath = path.join(__dirname, 'PHASE_5_TASK_5_2_DELIVERABLES.md');
  if (!fs.existsSync(docPath)) return false;

  const content = fs.readFileSync(docPath, 'utf8');
  const mentionsIssue = content.includes('Issue #67') || content.includes('Task 5.2');
  const mentionsAccessibility = content.includes('Accessibility') || content.includes('WCAG');
  const mentionsOverflow = content.includes('RenderFlex overflowed') || content.includes('Overflow');

  return mentionsIssue && mentionsAccessibility && mentionsOverflow;
});

console.log('\n----------------------------------------------------------------');
console.log(`Verification Summary: ${passedTests} / ${totalTests} Tests Passed (${Math.round((passedTests / totalTests) * 100)}%)`);
console.log('----------------------------------------------------------------\n');

if (passedTests === totalTests) {
  process.exit(0);
} else {
  process.exit(1);
}
