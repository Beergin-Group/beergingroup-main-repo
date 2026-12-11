/**
 * MediRemind — Phase 4 Task 4.5 Automated Verification Suite
 * Verifies Interactive Dose Action Buttons (Taken, Skip, Snooze) (Issue #60)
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
console.log('  MediRemind Phase 4 Task 4.5: Interactive Dose Action Buttons');
console.log('  Front-End Developer: Jibson Cabilin (@jizzcabilin-art)');
console.log('================================================================\n');

const scheduleModelPath = path.join(__dirname, 'lib', 'models', 'schedule.dart');
const notifServicePath = path.join(__dirname, 'lib', 'services', 'notification_service.dart');
const medServicePath = path.join(__dirname, 'lib', 'services', 'medicine_service.dart');
const skipDialogPath = path.join(__dirname, 'lib', 'widgets', 'skip_reason_dialog.dart');
const mobileTodayPath = path.join(__dirname, 'lib', 'screens', 'mobile', 'mobile_today_screen.dart');
const desktopDashPath = path.join(__dirname, 'lib', 'screens', 'desktop', 'desktop_dashboard_screen.dart');
const deliverablesDocPath = path.join(__dirname, 'PHASE_4_TASK_4_5_DELIVERABLES.md');

// Test 1: Schedule model includes takenAt, skipReason, and snoozedUntil tracking fields
runTest('Schedule model includes takenAt, skipReason, and snoozedUntil fields', () => {
  assert.ok(fs.existsSync(scheduleModelPath), 'schedule.dart must exist');
  const content = fs.readFileSync(scheduleModelPath, 'utf8');
  assert.ok(content.includes('final String? takenAt;'), 'Must have takenAt field');
  assert.ok(content.includes('final String? skipReason;'), 'Must have skipReason field');
  assert.ok(content.includes('final String? snoozedUntil;'), 'Must have snoozedUntil field');
  assert.ok(content.includes('taken_at'), 'toJson / fromJson must support taken_at');
});

// Test 2: MedicineService implements markDoseTaken() with duplicate prevention and stock decrement
runTest('MedicineService implements markDoseTaken() with duplicate prevention and stock decrement', () => {
  assert.ok(fs.existsSync(medServicePath), 'medicine_service.dart must exist');
  const content = fs.readFileSync(medServicePath, 'utf8');
  assert.ok(content.includes('Future<bool> markDoseTaken(int scheduleId)'), 'Must implement markDoseTaken');
  assert.ok(content.includes("current.status == 'taken'"), 'Must prevent duplicate taken clicks');
  assert.ok(content.includes('stockCount - 1'), 'Must decrement stock count on taken');
  assert.ok(content.includes("status: 'taken'"), 'Must set status to taken');
});

// Test 3: MedicineService implements markDoseSkipped() with reason parameter
runTest('MedicineService implements markDoseSkipped() with documented skip reason', () => {
  const content = fs.readFileSync(medServicePath, 'utf8');
  assert.ok(content.includes('markDoseSkipped(int scheduleId'), 'Must implement markDoseSkipped');
  assert.ok(content.includes('String? reason'), 'Must accept optional reason string');
  assert.ok(content.includes("status: 'skipped'"), 'Must set status to skipped');
  assert.ok(content.includes('skipReason:'), 'Must store documented skipReason');
});

// Test 4: MedicineService implements snoozeDose() for +15 minute alarms
runTest('MedicineService implements snoozeDose() scheduling +15m alarm', () => {
  const content = fs.readFileSync(medServicePath, 'utf8');
  assert.ok(content.includes('snoozeDose(int scheduleId'), 'Must implement snoozeDose');
  assert.ok(content.includes('minutes = 15'), 'Must default to +15 minutes snooze');
  assert.ok(content.includes("status: 'snoozed'"), 'Must set status to snoozed');
  assert.ok(content.includes('NotificationService.snoozeDoseNotification'), 'Must invoke NotificationService snooze');
});

// Test 5: NotificationService implements snoozeDoseNotification()
runTest('NotificationService implements snoozeDoseNotification() with zonedSchedule()', () => {
  assert.ok(fs.existsSync(notifServicePath), 'notification_service.dart must exist');
  const content = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(content.includes('snoozeDoseNotification('), 'Must implement snoozeDoseNotification');
  assert.ok(content.includes('minutes: minutes'), 'Must add snooze duration');
  assert.ok(content.includes('Snoozed'), 'Notification title/body must denote snoozed alarm');
});

// Test 6: SkipReasonDialog widget exists with reasons list and custom text input
runTest('SkipReasonDialog widget provides preconfigured reasons and custom text field', () => {
  assert.ok(fs.existsSync(skipDialogPath), 'skip_reason_dialog.dart must exist');
  const content = fs.readFileSync(skipDialogPath, 'utf8');
  assert.ok(content.includes('class SkipReasonDialog'), 'Must declare SkipReasonDialog');
  assert.ok(content.includes('Forgot / Missed dose time'), 'Must include forgot reason');
  assert.ok(content.includes('Experiencing side effects'), 'Must include side effect reason');
  assert.ok(content.includes('TextField('), 'Must provide text field for custom reasons');
});

// Test 7: MobileTodayScreen implements all 3 action buttons (Taken, Skip, Snooze)
runTest('MobileTodayScreen implements Taken, Skip, and Snooze action buttons', () => {
  assert.ok(fs.existsSync(mobileTodayPath), 'mobile_today_screen.dart must exist');
  const content = fs.readFileSync(mobileTodayPath, 'utf8');
  assert.ok(content.includes('SkipReasonDialog.show('), 'Must invoke SkipReasonDialog on Skip button');
  assert.ok(content.includes('medService.snoozeDose('), 'Must invoke snoozeDose on Snooze button');
  assert.ok(content.includes('medService.markDoseTaken('), 'Must invoke markDoseTaken on Taken button');
  assert.ok(content.includes('Icons.check_rounded'), 'Must use check icon for Taken');
  assert.ok(content.includes('Icons.snooze_rounded'), 'Must use snooze icon for Snooze');
});

// Test 8: MobileTodayScreen implements loading spinner during dose processing
runTest('MobileTodayScreen shows loading state spinner while API call processes', () => {
  const content = fs.readFileSync(mobileTodayPath, 'utf8');
  assert.ok(content.includes('_loadingScheduleId'), 'Must track active loading schedule ID');
  assert.ok(content.includes('CircularProgressIndicator('), 'Must render CircularProgressIndicator during processing');
});

// Test 9: MobileTodayScreen renders confirmation badges and disables completed buttons
runTest('MobileTodayScreen renders visual confirmation badges and disables completed buttons', () => {
  const content = fs.readFileSync(mobileTodayPath, 'utf8');
  assert.ok(content.includes('TAKEN at'), 'Must display TAKEN at HH:MM badge');
  assert.ok(content.includes('SKIPPED'), 'Must display SKIPPED badge');
  assert.ok(content.includes('SNOOZED until'), 'Must display SNOOZED until badge');
  assert.ok(content.includes('isCompleted'), 'Must evaluate isCompleted state');
  assert.ok(
    content.includes('Dose completed and logged for today') || content.includes('isTaken || isSkipped'),
    'Must disable action buttons once dose is completed'
  );
});

// Test 10: DesktopDashboardScreen implements actions and deliverables document exists
runTest('DesktopDashboardScreen implements dose actions and deliverables document exists', () => {
  assert.ok(fs.existsSync(desktopDashPath), 'desktop_dashboard_screen.dart must exist');
  const desktopContent = fs.readFileSync(desktopDashPath, 'utf8');
  assert.ok(desktopContent.includes('markDoseTaken('), 'Desktop must support markDoseTaken');
  assert.ok(desktopContent.includes('snoozeDose('), 'Desktop must support snoozeDose');
  assert.ok(desktopContent.includes('SkipReasonDialog.show('), 'Desktop must support skip dialog');
  assert.ok(fs.existsSync(deliverablesDocPath), 'PHASE_4_TASK_4_5_DELIVERABLES.md must exist');
  const docContent = fs.readFileSync(deliverablesDocPath, 'utf8');
  assert.ok(docContent.includes('Task 4.5'), 'Doc must reference Task 4.5');
  assert.ok(docContent.includes('Jibson Cabilin'), 'Doc must credit Jibson Cabilin');
});

console.log('\n----------------------------------------------------------------');
console.log(`Verification Summary: ${passedTests} / ${totalTests} Tests Passed (${Math.round((passedTests / totalTests) * 100)}%)`);
console.log('----------------------------------------------------------------\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
