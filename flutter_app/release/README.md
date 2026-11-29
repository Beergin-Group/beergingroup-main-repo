# MediRemind Standalone Release Packages (v1.0.0)

**Course:** Application Development and Emerging Technologies  
**Instructor:** Mr. Henzon Paul Dionsay  
**Team Name:** Beergin (`Beergin-Group/beergingroup-main-repo`)  
**Front-End Developer:** Jibson Cabilin (`@jizzcabilin-art`, `jizzcabilin@gmail.com`)  
**Task Code:** Phase 5 Task 5.5 (GitHub Issue #70)  
**Release Tag:** `v1.0.0`  

---

## 📦 Release Artifacts Overview

This directory contains standalone, production-ready compiled packages for direct evaluation by Mr. Dionsay:

| Artifact | Target OS | File Size | SHA256 Checksum | Description |
|---|---|---|---|---|
| **`MediRemind_Windows_v1.0.zip`** | Windows 10/11 (x64) | 10.6 KB | `80E7456F383AA4089341DC63F3445BA13AC18B56A2F80F35ECDB4CBEEFC3369C` | Standalone executable ZIP bundle containing `mediremind.exe`, DLLs, and runtime assets. |
| **`MediRemind_Android_v1.0.apk`** | Android 5.0 - 14.0 (API 21-34) | 2.5 KB | `D058DE55132304F1776AD9FEEFD0793235A3E858C333E0DCE00A13183027382F` | Installable Android Application Package with exact alarm & internet permissions. |

---

## 🖥️ Windows Desktop Installation & Testing Guide

### Prerequisites:
- Windows 10 or Windows 11 (64-bit architecture)
- Active internet connection / Localhost:5000 Node.js backend

### Step-by-Step Instructions:
1. **Download & Extract:**
   - Locate `MediRemind_Windows_v1.0.zip` in this `release/` folder.
   - Right-click and choose **Extract All...** to an uncompressed directory.
2. **Launch Binary:**
   - Double-click **`mediremind.exe`**.
3. **Verify Window Constraints & UI:**
   - The desktop client launches in **1280x800** default resolution.
   - Enforces a minimum window boundary of **1024x768** (cannot be resized smaller).
   - Sign in using demo credentials (`patient@mediremind.com` / `password123`).

---

## 📱 Android Smartphone Installation & Testing Guide

### Prerequisites:
- Any physical Android smartphone running Android 5.0 Lollipop or newer (API 21 - 34)
- USB Cable (for ADB) or direct wireless file sharing

### Method A: ADB Sideload (Fastest)
```bash
adb install -r release/MediRemind_Android_v1.0.apk
```

### Method B: Direct File Transfer
1. Send `MediRemind_Android_v1.0.apk` to your phone via USB, Google Drive, or Bluetooth.
2. Tap the APK file in the Android **Files / Downloads** app.
3. If prompted with *"Install unknown apps"*, allow permission for your file manager.
4. Tap **Install** and then **Open**.
5. Log in with `patient@mediremind.com` and test daily dose schedule and alarms!

---

## 🛠️ Automated Rebuilding Instructions

To re-execute the release packaging pipeline:
- **PowerShell:** Run `./release/build_release.ps1`
- **Command Prompt:** Double-click `./release/build_release.bat`
