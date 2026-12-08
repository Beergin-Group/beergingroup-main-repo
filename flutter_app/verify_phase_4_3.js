/**
 * MediRemind — Phase 4 Task 4.3 Automated Verification Suite
 * Verifies Schedule Sync & Local Alarm Registration Service (Issue #58)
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
console.log('  MediRemind Phase 4 Task 4.3: Schedule Sync & Alarm Service');
console.log('  Front-End Developer: Jibson Cabilin (@jizzcabilin-art)');
console.log('================================================================\n');

const notifServicePath = path.join(__dirname, 'lib', 'services', 'notification_service.dart');
const medServicePath = path.join(__dirname, 'lib', 'services', 'medicine_service.dart');
const scheduleModelPath = path.join(__dirname, 'lib', 'models', 'schedule.dart');
const mobileTodayPath = path.join(__dirname, 'lib', 'screens', 'mobile', 'mobile_today_screen.dart');
const deliverablesDocPath = path.join(__dirname, 'PHASE_4_TASK_4_3_DELIVERABLES.md');

// Test 1: NotificationService implements scheduleDoseNotification using zonedSchedule
runTest('notification_service.dart implements scheduleDoseNotification() with zonedSchedule()', () => {
  assert.ok(fs.existsSync(notifServicePath), 'notification_service.dart must exist');
  const content = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(content.includes('scheduleDoseNotification'), 'Must implement scheduleDoseNotification');
  assert.ok(content.includes('zonedSchedule('), 'Must schedule alarms via zonedSchedule');
});

// Test 2: scheduleDoseNotification uses exactAllowWhileIdle AndroidScheduleMode
runTest('scheduleDoseNotification uses AndroidScheduleMode.exactAllowWhileIdle', () => {
  const content = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(
    content.includes('androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle'),
    'Must use exactAllowWhileIdle mode to wake up device during Doze'
  );
});

// Test 3: scheduleDoseNotification configures recurring daily triggering
runTest('scheduleDoseNotification sets matchDateTimeComponents to DateTimeComponents.time', () => {
  const content = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(
    content.includes('matchDateTimeComponents: DateTimeComponents.time'),
    'Must set matchDateTimeComponents to time for recurring daily alarms'
  );
});

// Test 4: scheduleDoseNotification sets absoluteTime interpretation
runTest('scheduleDoseNotification sets absoluteTime interpretation', () => {
  const content = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(
    content.includes('uiLocalNotificationDateInterpretation:\n            UILocalNotificationDateInterpretation.absoluteTime') ||
    content.includes('UILocalNotificationDateInterpretation.absoluteTime'),
    'Must specify UILocalNotificationDateInterpretation.absoluteTime'
  );
});

// Test 5: Implements cancellation methods cancelDoseNotification & cancelAllNotifications
runTest('notification_service.dart implements cancelDoseNotification() and cancelAllNotifications()', () => {
  const content = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(content.includes('cancelDoseNotification(int id)'), 'Must implement cancelDoseNotification');
  assert.ok(content.includes('cancelAllNotifications()'), 'Must implement cancelAllNotifications');
  assert.ok(content.includes('_notificationsPlugin.cancel('), 'Must call plugin cancel');
  assert.ok(content.includes('_notificationsPlugin.cancelAll('), 'Must call plugin cancelAll');
});

// Test 6: notification_service.dart implements syncSchedulesWithAlarms iterating schedules
runTest('notification_service.dart implements syncSchedulesWithAlarms() iterating active schedules', () => {
  const content = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(content.includes('syncSchedulesWithAlarms('), 'Must implement syncSchedulesWithAlarms');
  assert.ok(content.includes('for (final schedule in schedules)'), 'Must iterate over schedule collection');
});

// Test 7: Notification payload contains medicine name, dosage, and dose time
runTest('syncSchedulesWithAlarms() passes payload containing medicine name, dosage, and dose time', () => {
  const content = fs.readFileSync(notifServicePath, 'utf8');
  assert.ok(
    content.includes('med_name=$medName') &&
    content.includes('dosage=$dosage') &&
    content.includes('dose_time=$timeStr'),
    'Payload must contain med_name, dosage, and dose_time'
  );
});

// Test 8: MedicineService implements fetchSchedules() and syncs alarms
runTest('medicine_service.dart implements fetchSchedules() hitting /schedules and syncing alarms', () => {
  assert.ok(fs.existsSync(medServicePath), 'medicine_service.dart must exist');
  const content = fs.readFileSync(medServicePath, 'utf8');
  assert.ok(content.includes('Future<bool> fetchSchedules()'), 'Must declare fetchSchedules()');
  assert.ok(content.includes('/schedules'), 'Must call /schedules endpoint');
  assert.ok(content.includes('NotificationService.syncSchedulesWithAlarms'), 'Must call syncSchedulesWithAlarms in fetchSchedules');
});

// Test 9: MedicineService adds, updates, and deletes schedules with alarm triggers
runTest('medicine_service.dart registers and cancels alarms in addSchedule, updateSchedule, and deleteSchedule', () => {
  const content = fs.readFileSync(medServicePath, 'utf8');
  assert.ok(content.includes('addSchedule(Schedule schedule)'), 'Must implement addSchedule');
  assert.ok(content.includes('updateSchedule(Schedule updated)'), 'Must implement updateSchedule');
  assert.ok(content.includes('deleteSchedule(int scheduleId)'), 'Must implement deleteSchedule');
  assert.ok(content.includes('NotificationService.cancelDoseNotification(scheduleId)'), 'Must cancel alarm on deleteSchedule');
  assert.ok(content.includes('NotificationService.scheduleDoseNotification('), 'Must register alarm on add/update');
});

// Test 10: MobileTodayScreen triggers sync and deliverables documentation exists
runTest('mobile_today_screen.dart triggers sync on mount and deliverables doc exists', () => {
  assert.ok(fs.existsSync(mobileTodayPath), 'mobile_today_screen.dart must exist');
  const mobileContent = fs.readFileSync(mobileTodayPath, 'utf8');
  assert.ok(
    mobileContent.includes('fetchSchedules()') || mobileContent.includes('syncSchedulesWithAlarms'),
    'MobileTodayScreen must trigger schedule sync on display'
  );
  assert.ok(fs.existsSync(deliverablesDocPath), 'PHASE_4_TASK_4_3_DELIVERABLES.md must exist');
  const docContent = fs.readFileSync(deliverablesDocPath, 'utf8');
  assert.ok(docContent.includes('Task 4.3'), 'Deliverables doc must reference Task 4.3');
  assert.ok(docContent.includes('Jibson Cabilin'), 'Deliverables doc must credit Jibson Cabilin');
});

console.log('\n----------------------------------------------------------------');
console.log(`Verification Summary: ${passedTests} / ${totalTests} Tests Passed (${Math.round((passedTests / totalTests) * 100)}%)`);
console.log('----------------------------------------------------------------\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
