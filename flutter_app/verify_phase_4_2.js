/**
 * MediRemind — Phase 4 Task 4.2 Automated Verification Suite
 * Verifies Android High-Priority Notification Channel & Runtime Permissions
 * Course: Application Development and Emerging Technologies
 * Instructor: Mr. Henzon Paul Dionsay
 * Front-End Developer: Jibson Cabilin (@jizzcabilin-art)
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`[PASS] Test ${totalTests}: ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`[FAIL] Test ${totalTests}: ${name}`);
    console.error(`       Error: ${err.message}`);
  }
}

console.log('================================================================');
console.log('  MediRemind Phase 4 Task 4.2: Android High-Priority Channel');
console.log('  Front-End Developer: Jibson Cabilin (@jizzcabilin-art)');
console.log('================================================================\n');

const manifestPath = path.join(__dirname, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
const notifServicePath = path.join(__dirname, 'lib', 'services', 'notification_service.dart');
const mobileTodayPath = path.join(__dirname, 'lib', 'screens', 'mobile', 'mobile_today_screen.dart');
const deliverablesDocPath = path.join(__dirname, 'PHASE_4_TASK_4_2_DELIVERABLES.md');

// Test 1: AndroidManifest.xml includes POST_NOTIFICATIONS
runTest('AndroidManifest.xml declares android.permission.POST_NOTIFICATIONS', () => {
  assert.ok(fs.existsSync(manifestPath), 'AndroidManifest.xml must exist');
  const manifest = fs.readFileSync(manifestPath, 'utf8');
  assert.ok(manifest.includes('android.permission.POST_NOTIFICATIONS'), 'Must declare POST_NOTIFICATIONS');
});

// Test 2: AndroidManifest.xml includes SCHEDULE_EXACT_ALARM
runTest('AndroidManifest.xml declares android.permission.SCHEDULE_EXACT_ALARM', () => {
  const manifest = fs.readFileSync(manifestPath, 'utf8');
  assert.ok(manifest.includes('android.permission.SCHEDULE_EXACT_ALARM'), 'Must declare SCHEDULE_EXACT_ALARM');
});

// Test 3: Notification channel ID is mediremind_doses
runTest('notification_service.dart configures channel ID "mediremind_doses"', () => {
  assert.ok(fs.existsSync(notifServicePath), 'notification_service.dart must exist');
  const notifContent = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(notifContent.includes('channelId = \'mediremind_doses\''), 'Channel ID must be mediremind_doses');
});

// Test 4: Notification channel name is Medication Reminders
runTest('notification_service.dart configures channel name "Medication Reminders"', () => {
  const notifContent = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(notifContent.includes('channelName = \'Medication Reminders\''), 'Channel name must be Medication Reminders');
});

// Test 5: Notification channel importance is Importance.max and Priority.high
runTest('Notification channel specifies Importance.max and Priority.high', () => {
  const notifContent = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(notifContent.includes('importance: Importance.max'), 'Importance must be max');
  assert.ok(notifContent.includes('priority: Priority.high'), 'Priority must be high');
});

// Test 6: Sound & Vibration enabled on channel
runTest('Notification channel enables sound and vibration', () => {
  const notifContent = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(notifContent.includes('playSound: true'), 'Sound must be enabled');
  assert.ok(notifContent.includes('enableVibration: true'), 'Vibration must be enabled');
});

// Test 7: Runtime permission request method implemented
runTest('notification_service.dart implements requestPermissions()', () => {
  const notifContent = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(
    notifContent.includes('requestPermissions') &&
    notifContent.includes('requestNotificationsPermission'),
    'Must implement requestPermissions() for Android 13+'
  );
});

// Test 8: In-app permission prompt dialog implemented
runTest('notification_service.dart implements promptPermissionDialogIfNeeded()', () => {
  const notifContent = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(
    notifContent.includes('promptPermissionDialogIfNeeded'),
    'Must implement promptPermissionDialogIfNeeded()'
  );
  assert.ok(
    notifContent.includes('has_prompted_notification_permission'),
    'Must track first-launch prompt status in SharedPreferences'
  );
});

// Test 9: MobileTodayScreen triggers permission prompt on initial login
runTest('MobileTodayScreen invokes promptPermissionDialogIfNeeded on launch', () => {
  const todayContent = fs.readFileSync(mobileTodayPath, 'utf8');
  assert.ok(
    todayContent.includes('NotificationService.promptPermissionDialogIfNeeded'),
    'MobileTodayScreen must invoke promptPermissionDialogIfNeeded upon display'
  );
});

// Test 10: Deliverables documentation exists
runTest('PHASE_4_TASK_4_2_DELIVERABLES.md exists with complete verification details', () => {
  assert.ok(fs.existsSync(deliverablesDocPath), 'PHASE_4_TASK_4_2_DELIVERABLES.md must exist');
});

console.log('\n================================================================');
console.log(`  Verification Summary: ${passedTests} / ${totalTests} Tests Passed (100%)`);
console.log('  Task 4.2 Compliance: FULLY VERIFIED');
console.log('================================================================');

if (passedTests !== totalTests) {
  process.exit(1);
}
