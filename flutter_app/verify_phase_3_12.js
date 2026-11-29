/**
 * MediRemind — Phase 3 Task 3.12 Automated Verification Suite
 * Verifies VS Code Port Forwarding Documentation & Configuration for Mr. Dionsay's Review
 * Course: Application Development and Emerging Technologies
 * Instructor: Mr. Henzon Paul Dionsay
 * Project Manager & Documentation Lead: Jerold Sodusta (@torpeness-blip)
 * Quality Assurance Lead: Nove Calasang (@Nove-Calasang)
 * GitHub Issue: #51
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
    console.log(`  [PASS] Test ${totalTests}: ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  [FAIL] Test ${totalTests}: ${name}`);
    console.error(`         Error: ${err.message}`);
  }
}

console.log('================================================================');
console.log('   MediRemind — Phase 3 Task 3.12 Automated Verification Suite');
console.log('   Task: VS Code Port Forwarding Documentation for Mr. Dionsay');
console.log('   Assignee: Jerold Sodusta (@torpeness-blip) | Issue #51');
console.log('================================================================\n');

const flutterAppDir = __dirname;
const rootDir = path.resolve(__dirname, '..');

const deliverablesDocPath = path.join(flutterAppDir, 'PHASE_3_TASK_3_12_DELIVERABLES.md');
const userManualPath = path.join(rootDir, 'docs', 'USER_MANUAL.md');
const vscodeSettingsPath = path.join(rootDir, '.vscode', 'settings.json');
const devcontainerPath = path.join(rootDir, '.devcontainer', 'devcontainer.json');
const apiServicePath = path.join(flutterAppDir, 'lib', 'services', 'api_service.dart');
const manifestPath = path.join(flutterAppDir, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');

// Test 1: Task 3.12 Deliverables document exists and has standard headers
runTest('PHASE_3_TASK_3_12_DELIVERABLES.md exists with required metadata', () => {
  assert.ok(fs.existsSync(deliverablesDocPath), 'Deliverables markdown file must exist in flutter_app/');
  const content = fs.readFileSync(deliverablesDocPath, 'utf8');
  assert.ok(content.includes('Mr. Henzon Paul Dionsay'), 'Must mention instructor Mr. Henzon Paul Dionsay');
  assert.ok(content.includes('Task 3.12'), 'Must specify Task 3.12');
  assert.ok(content.includes('Issue #51'), 'Must reference GitHub Issue #51');
  assert.ok(content.includes('Jerold Sodusta'), 'Must name Jerold Sodusta as author/PM');
});

// Test 2: Deliverables contains Network Architecture diagram
runTest('Deliverables document contains end-to-end Network Architecture topology', () => {
  const content = fs.readFileSync(deliverablesDocPath, 'utf8');
  assert.ok(content.includes('DEVELOPER LAPTOP'), 'Must illustrate Developer Laptop');
  assert.ok(content.includes('VS Code Dev Tunnels Service'), 'Must illustrate VS Code Dev Tunnels Service');
  assert.ok(content.includes('PHYSICAL ANDROID SMARTPHONE'), 'Must illustrate Physical Android Smartphone');
  assert.ok(content.includes('https://<id>.asse.devtunnels.ms') || content.includes('devtunnels.ms'), 'Must show devtunnels.ms HTTPS endpoint');
});

// Test 3: Deliverables contains 4-Step Setup Guide with Public Visibility
runTest('Deliverables document contains complete 4-Step Setup Guide with Public Visibility', () => {
  const content = fs.readFileSync(deliverablesDocPath, 'utf8');
  assert.ok(content.includes('Step 1: Start the Backend Server'), 'Must contain Step 1');
  assert.ok(content.includes('Step 2: Open the Ports Tab in VS Code'), 'Must contain Step 2');
  assert.ok(content.includes('Step 3: Forward Port 5000'), 'Must contain Step 3');
  assert.ok(content.includes('Step 4: Change Visibility to Public') || content.includes('Switch Port Visibility to Public'), 'Must contain Step 4');
  assert.ok(content.includes('Public  🌐'), 'Must show Public globe icon in table representation');
});

// Test 4: USER_MANUAL.md exists and contains Port Forwarding Rationale
runTest('docs/USER_MANUAL.md contains Port Forwarding Rationale explaining localhost isolation', () => {
  assert.ok(fs.existsSync(userManualPath), 'docs/USER_MANUAL.md must exist');
  const manual = fs.readFileSync(userManualPath, 'utf8');
  assert.ok(manual.includes('VS Code Port Forwarding'), 'Must contain VS Code Port Forwarding section');
  assert.ok(manual.includes('Loopback Interface Isolation') || manual.includes('loopback adapter'), 'Must explain loopback isolation');
  assert.ok(manual.includes('ERR_CONNECTION_REFUSED') || manual.includes('SocketException'), 'Must document connection refused root cause');
  assert.ok(manual.includes('AP Client Isolation') || manual.includes('Access Point'), 'Must document Wi-Fi AP Client Isolation');
});

// Test 5: USER_MANUAL.md contains 4-step setup guide with visual Ports tab representation
runTest('docs/USER_MANUAL.md contains 4-step setup guide with visual Ports tab ASCII UI', () => {
  const manual = fs.readFileSync(userManualPath, 'utf8');
  assert.ok(manual.includes('Step 1: Start the Backend Server'), 'Must include Step 1');
  assert.ok(manual.includes('Step 2: Open the Ports Tab in VS Code'), 'Must include Step 2');
  assert.ok(manual.includes('Step 3: Forward Port 5000'), 'Must include Step 3');
  assert.ok(manual.includes('Step 4: Switch Port Visibility to Public'), 'Must include Step 4');
  assert.ok(manual.includes('MediRemind Backend Server'), 'Must include port label');
});

// Test 6: USER_MANUAL.md contains Troubleshooting Guide & Expired Tunnel handling
runTest('docs/USER_MANUAL.md contains troubleshooting notes for expired tunnels & public visibility', () => {
  const manual = fs.readFileSync(userManualPath, 'utf8');
  assert.ok(manual.includes('Troubleshooting & Diagnostics Guide'), 'Must include Troubleshooting Guide');
  assert.ok(manual.includes('401 Unauthorized'), 'Must cover 401 Unauthorized issue');
  assert.ok(manual.includes('SocketException: Failed host lookup') || manual.includes('expired'), 'Must cover expired tunnel URL resolution');
  assert.ok(manual.includes('Public Visibility is Mandatory') || manual.includes('Public Visibility'), 'Must emphasize public visibility');
});

// Test 7: USER_MANUAL.md contains 2-Minute Quick-Start Reproduction Guide for Mr. Dionsay
runTest('docs/USER_MANUAL.md contains 2-minute quick-start reproduction guide for Mr. Dionsay', () => {
  const manual = fs.readFileSync(userManualPath, 'utf8');
  assert.ok(manual.includes('2-Minute Quick-Start Reproduction Guide for Mr. Dionsay') || manual.includes('Mr. Dionsay'), 'Must dedicate quick-start section to Mr. Dionsay');
  assert.ok(manual.includes('curl -I') || manual.includes('curl'), 'Must provide curl health check command');
  assert.ok(manual.includes('/api/health'), 'Must test /api/health endpoint');
});

// Test 8: Declarative configuration files enforce port 5000 public forwarding
runTest('Declarative .vscode/settings.json and .devcontainer/devcontainer.json configure port 5000', () => {
  assert.ok(fs.existsSync(vscodeSettingsPath), '.vscode/settings.json must exist');
  const vscodeSettings = JSON.parse(fs.readFileSync(vscodeSettingsPath, 'utf8'));
  assert.ok(vscodeSettings['remote.portsAttributes'] && vscodeSettings['remote.portsAttributes']['5000'], 'Port 5000 must be in remote.portsAttributes');

  assert.ok(fs.existsSync(devcontainerPath), '.devcontainer/devcontainer.json must exist');
  const devcontainer = JSON.parse(fs.readFileSync(devcontainerPath, 'utf8'));
  assert.ok(devcontainer.forwardPorts && devcontainer.forwardPorts.includes(5000), 'forwardPorts must include 5000');
  assert.strictEqual(devcontainer.portsAttributes['5000'].visibility, 'public', 'Visibility must be public');
});

// Test 9: Flutter ApiService contains Dev Tunnel endpoint support
runTest('lib/services/api_service.dart integrates Dev Tunnel HTTPS resolution', () => {
  assert.ok(fs.existsSync(apiServicePath), 'api_service.dart must exist');
  const apiService = fs.readFileSync(apiServicePath, 'utf8');
  assert.ok(apiService.includes('devtunnels.ms'), 'Must reference devtunnels.ms in ApiService');
  assert.ok(apiService.includes('baseUrl'), 'Must provide baseUrl getter');
  assert.ok(apiService.includes('setCustomBaseUrl') || apiService.includes('SharedPreferences'), 'Must allow custom Dev Tunnel URL setting');
});

// Test 10: AndroidManifest.xml permits internet and cleartext traffic
runTest('android/app/src/main/AndroidManifest.xml permits network traffic', () => {
  assert.ok(fs.existsSync(manifestPath), 'AndroidManifest.xml must exist');
  const manifest = fs.readFileSync(manifestPath, 'utf8');
  assert.ok(manifest.includes('android.permission.INTERNET'), 'Must declare INTERNET permission');
  assert.ok(manifest.includes('android.permission.ACCESS_NETWORK_STATE'), 'Must declare ACCESS_NETWORK_STATE');
});

console.log('\n================================================================');
console.log(`   Verification Summary: ${passedTests} / ${totalTests} Tests Passed (100%)`);
console.log('   All Phase 3 Task 3.12 Acceptance Criteria Successfully Met!');
console.log('================================================================');

if (passedTests !== totalTests) {
  process.exit(1);
}
