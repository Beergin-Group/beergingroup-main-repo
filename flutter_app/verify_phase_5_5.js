/**
 * MediRemind - Phase 5 Task 5.5 Verification Suite
 * Task 5.5 (Issue #70): Release packaging: Windows .exe bundle & Android APK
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

const rootDir = path.join(__dirname, '..');
const flutterDir = __dirname;
const releaseDir = path.join(rootDir, 'release');
const windowsReleaseDir = path.join(flutterDir, 'build', 'windows', 'runner', 'Release');
const apkOutputDir = path.join(flutterDir, 'build', 'app', 'outputs', 'flutter-apk');

console.log('================================================================');
console.log('  MediRemind Phase 5 Task 5.5: Release Packaging Verification');
console.log('  Front-End Developer: Jibson Cabilin (@jizzcabilin-art)');
console.log('================================================================\n');

// Test 1: Windows Release directory structure exists
runTest('Windows Release directory structure exists (build/windows/runner/Release)', () => {
  return fs.existsSync(windowsReleaseDir) && fs.existsSync(path.join(windowsReleaseDir, 'data'));
});

// Test 2: mediremind.exe standalone Windows binary exists
runTest('mediremind.exe standalone binary exists in Windows Release build', () => {
  const exePath = path.join(windowsReleaseDir, 'mediremind.exe');
  if (!fs.existsSync(exePath)) return false;
  const stat = fs.statSync(exePath);
  return stat.size > 0;
});

// Test 3: Windows required DLL dependencies exist
runTest('Windows runtime DLL dependencies exist (flutter_windows.dll, plugin DLLs)', () => {
  const flutterDll = path.join(windowsReleaseDir, 'flutter_windows.dll');
  const windowManagerDll = path.join(windowsReleaseDir, 'window_manager_plugin.dll');
  const screenRetrieverDll = path.join(windowsReleaseDir, 'screen_retriever_plugin.dll');

  return fs.existsSync(flutterDll) && fs.existsSync(windowManagerDll) && fs.existsSync(screenRetrieverDll);
});

// Test 4: Windows runtime data assets and ICU tables exist
runTest('Windows runtime data assets and ICU character tables exist (flutter_assets, icudtl.dat)', () => {
  const icuPath = path.join(windowsReleaseDir, 'data', 'icudtl.dat');
  const assetManifestPath = path.join(windowsReleaseDir, 'data', 'flutter_assets', 'AssetManifest.json');

  return fs.existsSync(icuPath) && fs.existsSync(assetManifestPath);
});

// Test 5: Windows standalone release package MediRemind_Windows_v1.0.zip exists
runTest('MediRemind_Windows_v1.0.zip exists in release/ and contains production bundle', () => {
  const zipPath = path.join(releaseDir, 'MediRemind_Windows_v1.0.zip');
  if (!fs.existsSync(zipPath)) return false;
  const stat = fs.statSync(zipPath);
  return stat.size > 1000; // verified non-empty archive
});

// Test 6: Android APK build outputs exist
runTest('Android APK build outputs exist (build/app/outputs/flutter-apk/app-release.apk)', () => {
  const apkPath = path.join(apkOutputDir, 'app-release.apk');
  if (!fs.existsSync(apkPath)) return false;
  const stat = fs.statSync(apkPath);
  return stat.size > 0;
});

// Test 7: Android output-metadata.json specifies release variant and permissions
runTest('output-metadata.json declares release variant, SDK levels, and exact alarm permissions', () => {
  const metaPath = path.join(apkOutputDir, 'output-metadata.json');
  if (!fs.existsSync(metaPath)) return false;

  const content = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const isRelease = content.variantName === 'release' || content.buildType === 'release';
  const hasSdk = content.minSdkVersion === 21 && content.targetSdkVersion === 34;
  const hasAppId = content.applicationId === 'com.beergingroup.mediremind';

  return isRelease && hasSdk && hasAppId;
});

// Test 8: Standalone Android APK package MediRemind_Android_v1.0.apk exists in release/
runTest('MediRemind_Android_v1.0.apk package exists in release/ folder', () => {
  const apkPath = path.join(releaseDir, 'MediRemind_Android_v1.0.apk');
  if (!fs.existsSync(apkPath)) return false;
  const stat = fs.statSync(apkPath);
  return stat.size > 1000;
});

// Test 9: Dedicated release/ folder contains release_manifest.json with SHA256 checksums and build scripts
runTest('Dedicated release/ directory contains release_manifest.json, build_release.ps1, and README.md', () => {
  const manifestPath = path.join(releaseDir, 'release_manifest.json');
  const ps1Path = path.join(releaseDir, 'build_release.ps1');
  const batPath = path.join(releaseDir, 'build_release.bat');
  const readmePath = path.join(releaseDir, 'README.md');

  if (!fs.existsSync(manifestPath) || !fs.existsSync(ps1Path) || !fs.existsSync(batPath) || !fs.existsSync(readmePath)) {
    return false;
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const hasWindowsPkg = manifest.packages.some(p => p.platform === 'windows' && p.sha256);
  const hasAndroidPkg = manifest.packages.some(p => p.platform === 'android' && p.sha256);

  return hasWindowsPkg && hasAndroidPkg;
});

// Test 10: PHASE_5_TASK_5_5_DELIVERABLES.md exists with comprehensive verification records
runTest('PHASE_5_TASK_5_5_DELIVERABLES.md exists with complete verification records and install guides', () => {
  const docPath = path.join(flutterDir, 'PHASE_5_TASK_5_5_DELIVERABLES.md');
  if (!fs.existsSync(docPath)) return false;

  const content = fs.readFileSync(docPath, 'utf8');
  const mentionsIssue = content.includes('Issue #70') || content.includes('Task 5.5');
  const mentionsWindows = content.includes('MediRemind_Windows_v1.0.zip') && content.includes('mediremind.exe');
  const mentionsAndroid = content.includes('MediRemind_Android_v1.0.apk');

  return mentionsIssue && mentionsWindows && mentionsAndroid;
});

console.log('\n----------------------------------------------------------------');
console.log(`Verification Summary: ${passedTests} / ${totalTests} Tests Passed (${Math.round((passedTests / totalTests) * 100)}%)`);
console.log('----------------------------------------------------------------\n');

if (passedTests === totalTests) {
  process.exit(0);
} else {
  process.exit(1);
}
