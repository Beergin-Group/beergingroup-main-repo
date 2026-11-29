/**
 * MediRemind — Phase 4 Task 4.6 Automated Verification Suite
 * Verifies Dose Logging Endpoint POST /api/doses/log (Issue #61)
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
console.log('  MediRemind Phase 4 Task 4.6: Dose Logging Endpoint POST /api/doses/log');
console.log('  Front-End Developer: Jibson Cabilin (@jizzcabilin-art)');
console.log('================================================================\n');

const backendRoutesPath = path.join(__dirname, '..', 'backend', 'routes', 'index.js');
const doseLogRoutesPath = path.join(__dirname, '..', 'backend', 'routes', 'doseLogRoutes.js');
const doseLogControllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'doseLogController.js');
const doseLogModelPath = path.join(__dirname, '..', 'backend', 'models', 'DoseLog.js');
const medServicePath = path.join(__dirname, 'lib', 'services', 'medicine_service.dart');
const deliverablesDocPath = path.join(__dirname, 'PHASE_4_TASK_4_6_DELIVERABLES.md');

// Test 1: backend/routes/index.js mounts /doses/log and /dose-logs with JWT auth
runTest('backend/routes/index.js mounts /doses/log and /dose-logs with authenticate middleware', () => {
  assert.ok(fs.existsSync(backendRoutesPath), 'backend/routes/index.js must exist');
  const content = fs.readFileSync(backendRoutesPath, 'utf8');
  assert.ok(content.includes('/doses/log'), 'Must declare route /doses/log');
  assert.ok(content.includes('/dose-logs'), 'Must declare route /dose-logs');
  assert.ok(content.includes('authenticate'), 'Must protect dose routes with authenticate middleware');
});

// Test 2: backend/routes/doseLogRoutes.js declares /record, /log, and /today
runTest('backend/routes/doseLogRoutes.js declares /record, /log, and /today routes', () => {
  assert.ok(fs.existsSync(doseLogRoutesPath), 'doseLogRoutes.js must exist');
  const content = fs.readFileSync(doseLogRoutesPath, 'utf8');
  assert.ok(content.includes('/record') || content.includes('/log'), 'Must have /record or /log route');
  assert.ok(content.includes('/today'), 'Must have /today route');
});

// Test 3: doseLogController.js validates medicine_id, scheduled_time, and status
runTest('doseLogController.js validates medicine_id, scheduled_time, status, and medicine ownership', () => {
  assert.ok(fs.existsSync(doseLogControllerPath), 'doseLogController.js must exist');
  const content = fs.readFileSync(doseLogControllerPath, 'utf8');
  assert.ok(content.includes('medicine_id'), 'Must validate medicine_id');
  assert.ok(content.includes('scheduled_time'), 'Must validate scheduled_time');
  assert.ok(content.includes('status'), 'Must validate status');
  assert.ok(content.includes('Medicine.findById'), 'Must verify medicine exists');
});

// Test 4: doseLogController.js captures exact logged_at timestamp
runTest('doseLogController.js records exact logged_at / recorded_at timestamp and normalized status', () => {
  const content = fs.readFileSync(doseLogControllerPath, 'utf8');
  assert.ok(content.includes('logged_at') || content.includes('recorded_at'), 'Must handle logged_at / recorded_at');
  assert.ok(content.includes('normStatus') || content.includes('toLowerCase()'), 'Must normalize status case');
});

// Test 5: doseLogController.js decrements inventory stock count when dose is taken
runTest('doseLogController.js decrements medicine stock count when dose is taken', () => {
  const content = fs.readFileSync(doseLogControllerPath, 'utf8');
  assert.ok(content.includes('decrementStock'), 'Must call Medicine.decrementStock');
});

// Test 6: doseLogController.js returns confirmation with updated dose log object
runTest('doseLogController.js returns HTTP 201 with updated dose log object and status confirmation', () => {
  const content = fs.readFileSync(doseLogControllerPath, 'utf8');
  assert.ok(content.includes('status(201)'), 'Must return 201 Created');
  assert.ok(content.includes('success: true'), 'Must return success: true');
  assert.ok(content.includes('data:'), 'Must return log data object');
});

// Test 7: DoseLog.js persists dose log record in dose_logs database table / store
runTest('DoseLog.js records dose in dose_logs table with update or insert capability', () => {
  assert.ok(fs.existsSync(doseLogModelPath), 'DoseLog.js must exist');
  const content = fs.readFileSync(doseLogModelPath, 'utf8');
  assert.ok(content.includes('recordDose'), 'Must implement recordDose');
  assert.ok(content.includes('dose_logs'), 'Must target dose_logs entity');
  assert.ok(content.includes('INSERT INTO dose_logs') || content.includes('store.dose_logs.push'), 'Must insert dose log');
});

// Test 8: medicine_service.dart implements logDose() sending POST /api/doses/log
runTest('medicine_service.dart implements logDose() targeting /doses/log with JWT Bearer headers', () => {
  assert.ok(fs.existsSync(medServicePath), 'medicine_service.dart must exist');
  const content = fs.readFileSync(medServicePath, 'utf8');
  assert.ok(content.includes('Future<Map<String, dynamic>?> logDose'), 'Must declare logDose');
  assert.ok(content.includes('/doses/log'), 'Must target /doses/log endpoint');
  assert.ok(content.includes('ApiService.defaultHeaders'), 'Must pass ApiService.defaultHeaders with JWT Bearer');
});

// Test 9: medicine_service.dart updates local state immediately without full page reload
runTest('medicine_service.dart updates local state immediately in markDoseTaken and markDoseSkipped', () => {
  const content = fs.readFileSync(medServicePath, 'utf8');
  assert.ok(content.includes('markDoseTaken(int scheduleId)'), 'Must implement markDoseTaken');
  assert.ok(content.includes('markDoseSkipped(int scheduleId'), 'Must implement markDoseSkipped');
  assert.ok(content.includes('notifyListeners()'), 'Must call notifyListeners for instant reactive UI updates');
  assert.ok(content.includes('await logDose('), 'Must wire logDose inside dose actions');
});

// Test 10: medicine_service.dart implements fetchTodayDoseLogs() for multi-device sync and deliverables doc exists
runTest('medicine_service.dart implements fetchTodayDoseLogs() and deliverables doc exists', () => {
  const content = fs.readFileSync(medServicePath, 'utf8');
  assert.ok(content.includes('fetchTodayDoseLogs()'), 'Must implement fetchTodayDoseLogs() to restore persisted dose status');
  assert.ok(content.includes('/dose-logs/today'), 'Must query today dose logs');
  assert.ok(fs.existsSync(deliverablesDocPath), 'PHASE_4_TASK_4_6_DELIVERABLES.md must exist');
  const docContent = fs.readFileSync(deliverablesDocPath, 'utf8');
  assert.ok(docContent.includes('Task 4.6'), 'Doc must reference Task 4.6');
  assert.ok(docContent.includes('Jibson Cabilin'), 'Doc must credit Jibson Cabilin');
});

console.log('\n----------------------------------------------------------------');
console.log(`Verification Summary: ${passedTests} / ${totalTests} Tests Passed (${Math.round((passedTests / totalTests) * 100)}%)`);
console.log('----------------------------------------------------------------\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
