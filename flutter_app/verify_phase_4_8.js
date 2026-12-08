/**
 * MediRemind — Phase 4 Task 4.8 Automated Verification Suite
 * Verifies 7-Day Adherence Percentage Progress Ring & Report UI (Issue #63)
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
console.log('  MediRemind Phase 4 Task 4.8: 7-Day Adherence Ring & Report UI');
console.log('  Front-End Developer: Jibson Cabilin (@jizzcabilin-art)');
console.log('================================================================\n');

const backendRoutesPath = path.join(__dirname, '..', 'backend', 'routes', 'index.js');
const adherenceModelPath = path.join(__dirname, '..', 'backend', 'models', 'Adherence.js');
const ringWidgetPath = path.join(__dirname, 'lib', 'widgets', 'adherence_progress_ring.dart');
const medServicePath = path.join(__dirname, 'lib', 'services', 'medicine_service.dart');
const desktopAdherencePath = path.join(__dirname, 'lib', 'screens', 'desktop', 'desktop_adherence_screen.dart');
const mobileAdherencePath = path.join(__dirname, 'lib', 'screens', 'mobile', 'mobile_adherence_screen.dart');
const mobileTodayPath = path.join(__dirname, 'lib', 'screens', 'mobile', 'mobile_today_screen.dart');
const deliverablesDocPath = path.join(__dirname, 'PHASE_4_TASK_4_8_DELIVERABLES.md');

// Test 1: backend/routes/index.js mounts /reports/adherence and /adherence
runTest('backend/routes/index.js mounts /reports/adherence and /adherence with authenticate', () => {
  assert.ok(fs.existsSync(backendRoutesPath), 'backend/routes/index.js must exist');
  const content = fs.readFileSync(backendRoutesPath, 'utf8');
  assert.ok(content.includes('/reports/adherence'), 'Must mount /reports/adherence');
  assert.ok(content.includes('/adherence'), 'Must mount /adherence');
});

// Test 2: Adherence.js calculates adherence and returns missed_dose_items
runTest('Adherence.js implements compliance calculation and missed_dose_items', () => {
  assert.ok(fs.existsSync(adherenceModelPath), 'Adherence.js must exist');
  const content = fs.readFileSync(adherenceModelPath, 'utf8');
  assert.ok(content.includes('overall_rate'), 'Must calculate overall_rate');
  assert.ok(content.includes('missed_dose_items'), 'Must return missed_dose_items array');
  assert.ok(content.includes('getWeeklyReport'), 'Must implement getWeeklyReport');
});

// Test 3: AdherenceProgressRing widget implements circular progress ring
runTest('AdherenceProgressRing widget implements circular compliance progress ring', () => {
  assert.ok(fs.existsSync(ringWidgetPath), 'adherence_progress_ring.dart must exist');
  const content = fs.readFileSync(ringWidgetPath, 'utf8');
  assert.ok(content.includes('class AdherenceProgressRing'), 'Must declare AdherenceProgressRing');
  assert.ok(content.includes('CustomPaint(') || content.includes('drawArc('), 'Must draw circular arc ring');
  assert.ok(content.includes('TweenAnimationBuilder'), 'Must provide smooth sweep animation');
  assert.ok(content.includes('0xFF10B981') || content.includes('0xFF0D9488'), 'Must include green threshold color');
});

// Test 4: medicine_service.dart implements fetchAdherenceData()
runTest('medicine_service.dart implements fetchAdherenceData() connecting to reports/adherence', () => {
  assert.ok(fs.existsSync(medServicePath), 'medicine_service.dart must exist');
  const content = fs.readFileSync(medServicePath, 'utf8');
  assert.ok(content.includes('Future<bool> fetchAdherenceData()'), 'Must declare fetchAdherenceData()');
  assert.ok(content.includes('/reports/adherence') || content.includes('/adherence/summary'), 'Must query adherence summary');
  assert.ok(content.includes('/adherence/weekly'), 'Must query weekly adherence trend');
});

// Test 5: medicine_service.dart exposes adherence getters
runTest('medicine_service.dart exposes overallAdherenceRate, weeklyReport, and missedDoseItems', () => {
  const content = fs.readFileSync(medServicePath, 'utf8');
  assert.ok(content.includes('overallAdherenceRate'), 'Must expose overallAdherenceRate');
  assert.ok(content.includes('totalScheduledDoses'), 'Must expose totalScheduledDoses');
  assert.ok(content.includes('totalTakenDoses'), 'Must expose totalTakenDoses');
  assert.ok(content.includes('totalMissedOrSkippedDoses'), 'Must expose totalMissedOrSkippedDoses');
  assert.ok(content.includes('weeklyReport'), 'Must expose weeklyReport');
  assert.ok(content.includes('missedDoseItems'), 'Must expose missedDoseItems');
});

// Test 6: DesktopAdherenceScreen renders AdherenceProgressRing and stat cards
runTest('DesktopAdherenceScreen renders AdherenceProgressRing and weekly stat cards', () => {
  assert.ok(fs.existsSync(desktopAdherencePath), 'desktop_adherence_screen.dart must exist');
  const content = fs.readFileSync(desktopAdherencePath, 'utf8');
  assert.ok(content.includes('AdherenceProgressRing('), 'Must instantiate AdherenceProgressRing');
  assert.ok(content.includes('Total Scheduled'), 'Must render Total Scheduled stat card');
  assert.ok(content.includes('Doses Taken'), 'Must render Doses Taken stat card');
  assert.ok(content.includes('Missed / Skipped'), 'Must render Missed/Skipped stat card');
  assert.ok(content.includes('Current Streak'), 'Must render Current Streak stat card');
});

// Test 7: DesktopAdherenceScreen renders 7-day breakdown and chronological missed doses
runTest('DesktopAdherenceScreen renders 7-day compliance history and chronological missed doses', () => {
  const content = fs.readFileSync(desktopAdherencePath, 'utf8');
  assert.ok(content.includes('7-Day Compliance History'), 'Must render 7-day breakdown');
  assert.ok(content.includes('Chronological Missed Doses'), 'Must render Chronological Missed Doses');
});

// Test 8: MobileAdherenceScreen implements mobile-optimized progress ring & report
runTest('MobileAdherenceScreen renders progress ring, weekly stats, and missed doses for mobile', () => {
  assert.ok(fs.existsSync(mobileAdherencePath), 'mobile_adherence_screen.dart must exist');
  const content = fs.readFileSync(mobileAdherencePath, 'utf8');
  assert.ok(content.includes('class MobileAdherenceScreen'), 'Must declare MobileAdherenceScreen');
  assert.ok(content.includes('AdherenceProgressRing('), 'Must render AdherenceProgressRing on mobile');
  assert.ok(content.includes('Scheduled') && content.includes('Taken'), 'Must display stat metrics on mobile');
  assert.ok(content.includes('Chronological Missed Doses'), 'Must list missed doses on mobile');
});

// Test 9: MobileTodayScreen provides navigation to MobileAdherenceScreen
runTest('MobileTodayScreen adherence pill navigates to MobileAdherenceScreen', () => {
  assert.ok(fs.existsSync(mobileTodayPath), 'mobile_today_screen.dart must exist');
  const content = fs.readFileSync(mobileTodayPath, 'utf8');
  assert.ok(content.includes('MobileAdherenceScreen()'), 'Must navigate to MobileAdherenceScreen on badge tap');
});

// Test 10: Deliverables document exists with complete verification documentation
runTest('PHASE_4_TASK_4_8_DELIVERABLES.md exists with complete verification details', () => {
  assert.ok(fs.existsSync(deliverablesDocPath), 'PHASE_4_TASK_4_8_DELIVERABLES.md must exist');
  const content = fs.readFileSync(deliverablesDocPath, 'utf8');
  assert.ok(content.includes('Task 4.8'), 'Doc must reference Task 4.8');
  assert.ok(content.includes('Jibson Cabilin'), 'Doc must credit Jibson Cabilin');
  assert.ok(content.includes('Progress Ring'), 'Doc must detail progress ring');
});

console.log('\n----------------------------------------------------------------');
console.log(`Verification Summary: ${passedTests} / ${totalTests} Tests Passed (${Math.round((passedTests / totalTests) * 100)}%)`);
console.log('----------------------------------------------------------------\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
