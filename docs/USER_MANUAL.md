# MediRemind — User Manual & Quality Assurance Testing Guide

**Project:** MediRemind — Cross-Platform Medicine & Prescription Reminder  
**Course:** Application Development and Emerging Technologies  
**Instructor:** Mr. Henzon Paul Dionsay  
**Team Name:** Beergin  
**Project Manager & Documentation Lead:** Jerold Sodusta (`@torpeness-blip`)  
**Quality Assurance Lead:** Nove Calasang (`@Nove-Calasang`)  
**Developers:** Francis John Empil (Back-End), Jibson Cabilin (Front-End)  
**Date:** October 12, 2026 (Updated: November 29, 2026)  

---

## 1. Quick Launch & Access

1. Ensure the Node.js server is running:
   ```powershell
   cd backend
   node server.js
   ```
2. Open your web browser (Chrome, Edge, Firefox, or Safari) to:
   **[http://localhost:5000](http://localhost:5000)**

---

## 2. Testing Credentials

Pre-seeded demo accounts are ready for instant login:

| Role | Email | Password | Pre-populated Data |
| :--- | :--- | :--- | :--- |
| **Patient** | `patient@mediremind.com` | `password123` | 4 active medicines (Metformin, Lisinopril, Atorvastatin, Vitamin D3), 14 days of realistic adherence history, 96% adherence rate, 5-day streak |
| **Caregiver** | `caregiver@mediremind.com` | `password123` | 2 linked dependents (Grandmother Rosa - 78 y/o, Timmy Santos - 9 y/o) with active prescriptions |

---

## 3. Core Feature Verification Matrix (QA Test Plan)

### Test Case 1: Cross-Platform Device Viewport Switching
1. In the top black bar, click **"💻 Desktop View"**: Observe wide dashboard layout with persistent left navigation sidebar.
2. Click **"📱 Mobile Phone Frame"**: Observe the interface dynamically adjust into an iPhone/Android handset frame with rounded corners, camera notch, and bottom tab bar navigation.
3. Click **"📟 Tablet View"**: Observe fluid intermediate layout.
- *Expected Result: PASS* — UI adapts seamlessly without broken elements.

### Test Case 2: Audible Chime & Notification Test
1. Click the **"🔔 Test Reminder Chime"** button in the top bar.
2. Listen for the synthesized two-tone harmonic medical alert chime (powered by Web Audio API).
3. If browser permissions allow, notice the system desktop notification appear.
4. An in-app alert modal appears with "Mark Taken", "Snooze 15 Min", and "Dismiss".
- *Expected Result: PASS* — Sound plays instantly without needing third-party MP3 assets.

### Test Case 3: Next Dose Live Countdown Ticker
1. On the Dashboard, observe the teal hero banner labeled **"UP NEXT"**.
2. Notice the real-time clock ticking down seconds until the nearest scheduled medication.
3. Click **"✓ Mark Taken"**: Observe the dose instantly marked as completed, celebratory confirmation toast appears, stock decreases, and next dose recalculates.
- *Expected Result: PASS*.

### Test Case 4: Dose Logging (Taken, Skipped, Snoozed)
1. On Today's Dose Timeline, select any pending medication.
2. Click **"Take"**: Status turns into green "✓ Taken", stock decreases by 1 unit.
3. Click **"⏰ Snooze"**: Dose status changes to snoozed for 15 minutes.
4. Click **"Skip"**: Status turns into red "✕ Skipped".
- *Expected Result: PASS*.

### Test Case 5: Prescription & Stock Refill Management
1. Click the **"Prescriptions"** tab in navigation.
2. Review the list of current medicines with stock level progress bars.
3. Click **"+ Refill (30)"** on any medicine: Observe stock increases immediately by 30 units.
4. Click **"+ New Medicine"**: Fill in name, dosage, form, dose times, and color; click "Save Prescription": Observe medicine and schedule appear on Dashboard and Medicine catalog immediately.
- *Expected Result: PASS*.

### Test Case 6: Adherence Analytics & Report Export
1. Click the **"Adherence Report"** tab.
2. Observe the **Overall Medication Adherence %** gauge and 7-day compliance bar chart.
3. Review the compliance table grouped by each medicine.
4. Click **"📥 Download CSV Report"**: A CSV file (`mediremind_adherence_report.csv`) downloads directly to your machine.
- *Expected Result: PASS*.

### Test Case 7: Caregiver View & Dependent Prescriptions
1. Switch to Caregiver account via the account switcher modal (or quick login with `caregiver@mediremind.com`).
2. Notice the **Caregiver View dropdown** appear in the sidebar.
3. Switch between **"Grandmother Rosa"** and **"Timmy Santos"**: Observe prescription lists and schedules filter specifically to each dependent family member.
- *Expected Result: PASS*.

---

## 4. Cross-Platform Networking Architecture: VS Code Port Forwarding (Dev Tunnels)

### 4.1 Networking Rationale: Why Localhost Is Inaccessible to Physical Mobile Devices

During evaluation and real-world cross-device operations, the MediRemind Node.js + Express backend server runs on the developer machine listening on `http://localhost:5000` (port `5000`).

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           THE LOCALHOST DILEMMA                             │
├─────────────────────────────────────────────────────────────────────────────┤
│ 1. Loopback Interface Isolation:                                            │
│    `localhost` (127.0.0.1) refers strictly to the internal network stack    │
│    of the host OS running that process. When a physical Android phone       │
│    queries `http://localhost:5000`, the phone queries ITS OWN internal OS   │
│    loopback adapter where no Node.js server exists (causing connection     │
│    refused: `ERR_CONNECTION_REFUSED` / `SocketException`).                  │
│                                                                             │
│ 2. Subnet, Router & AP Client Isolation:                                    │
│    Campus Wi-Fi, mobile hotspots, and home routers enforce Access Point (AP)│
│    Client Isolation, preventing devices connected to the same Wi-Fi from    │
│    talking to each other's private LAN IP addresses (e.g., 192.168.1.X).     │
│    Furthermore, mobile devices on 4G/5G cellular data reside on entirely    │
│    different Carrier-Grade NAT (CGNAT) networks.                            │
│                                                                             │
│ 3. Project Constraint Compliance (No Cloud Hosting):                        │
│    Per project specifications approved by Mr. Henzon Paul Dionsay, costly   │
│    external cloud hosting (AWS EC2, Heroku, Render) is explicitly out of    │
│    scope for this semester. Port forwarding solves this without cloud cost. │
│                                                                             │
│ 4. The Solution: VS Code Built-in Port Forwarding (Microsoft Dev Tunnels): │
│    Creates an encrypted outbound HTTPS tunnel from the developer's laptop   │
│    to Microsoft's global edge relay. It assigns a public HTTPS URL          │
│    (`https://<tunnel-id>.devtunnels.ms`), allowing any physical smartphone  │
│    over Wi-Fi or cellular data to communicate with the local PostgreSQL API.│
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### 4.2 Network Architecture & Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│                                   DEVELOPER LAPTOP                                       │
│                                                                                          │
│   ┌───────────────────────────┐                     ┌────────────────────────────────┐   │
│   │ Node.js REST API Server   │                     │ VS Code Dev Tunnels Service    │   │
│   │ Port: 5000 (HTTP)         │◄────────────────────┤ Internal Relay Listener        │   │
│   │ Driver: PostgreSQL / JSON │                     │ Port: 5000 | Visibility: Public│   │
│   └─────────────▲─────────────┘                     └────────────────▲───────────────┘   │
│                 │ (Direct loopback)                                  │                   │
│   ┌─────────────┴─────────────┐                                      │ (Outbound TLS     │
│   │ Local Web Management App  │                                      │  Tunnel Session)  │
│   │ http://localhost:5000     │                                      │                   │
│   └───────────────────────────┘                                      │                   │
└──────────────────────────────────────────────────────────────────────┼───────────────────┘
                                                                       │
                                                       Microsoft Azure │ Edge Relay
                                                                       ▼
                                                      ┌─────────────────────────────────┐
                                                      │ Global Dev Tunnel HTTPS Gateway │
                                                      │ https://<id>.asse.devtunnels.ms │
                                                      └────────────────▲────────────────┘
                                                                       │
                                               Internet (Cellular Data │ or Any Wi-Fi)
                                                                       │
                                                                       ▼
                                                      ┌─────────────────────────────────┐
                                                      │ PHYSICAL ANDROID SMARTPHONE     │
                                                      │ (MediRemind Flutter APK)        │
                                                      │ Centralized ApiService:         │
                                                      │ Base URL = Dev Tunnel HTTPS     │
                                                      └─────────────────────────────────┘
```

---

### 4.3 4-Step Setup Guide: VS Code Ports Tab with Public Visibility

#### Step 1: Start the Backend Server
Open your VS Code Integrated Terminal (`Ctrl + ~`) and start the Node.js backend:
```powershell
cd backend
node server.js
```
The terminal displays:
```text
======================================================
 MediRemind Backend running on http://localhost:5000
 Database driver: POSTGRES
 Architecture: Proper MVC (Aligned with UCLIS)
======================================================
```

---

#### Step 2: Open the Ports Tab in VS Code
In the bottom panel of VS Code (where **Terminal**, **Output**, and **Problems** are located), click on the **Ports** tab:

```text
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ PROBLEMS   OUTPUT   DEBUG CONSOLE   TERMINAL   PORTS ⚡                                  │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ Forward a port to access your application from a browser or another device.             │
│                                                                                          │
│  [ + Forward a Port ]                                                                    │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```
> *Tip: If the Ports tab is not visible, press `Ctrl + Shift + P`, type `View: Focus on Ports View`, and press `Enter`.*

---

#### Step 3: Forward Port 5000
1. Click the **"Forward a Port"** button (or `+` icon).
2. Type `5000` into the input prompt and press `Enter`.
3. Right-click the label and assign: `MediRemind Backend Server`.

Initially, VS Code forwards the port with **Private** visibility:
```text
┌───────┬───────────────────────────────────┬────────────┬─────────────────────────────┐
│ Port  │ Forwarded Address                 │ Visibility │ Label                       │
├───────┼───────────────────────────────────┼────────────┼─────────────────────────────┤
│ 5000  │ localhost:5000                    │ Private 🔒 │ MediRemind Backend Server   │
└───────┴───────────────────────────────────┴────────────┴─────────────────────────────┘
```

---

#### Step 4: Switch Port Visibility to Public & Copy Address
1. Right-click the forwarded port `5000` row.
2. Navigate to **Port Visibility** ➔ Select **Public**.
3. Confirm the visibility indicator switches from a lock icon (🔒 Private) to a globe icon (🌐 Public).
4. Right-click the **Forwarded Address** and select **Copy Local Address** (e.g., `https://xxxx-5000.asse.devtunnels.ms`).

```text
┌───────┬────────────────────────────────────────────┬────────────┬─────────────────────────────┐
│ Port  │ Forwarded Address                          │ Visibility │ Label                       │
├───────┼────────────────────────────────────────────┼────────────┼─────────────────────────────┤
│ 5000  │ https://abc123xy-5000.asse.devtunnels.ms   │ Public  🌐 │ MediRemind Backend Server   │
└───────┴────────────────────────────────────────────┴────────────┴─────────────────────────────┘
```

> [!IMPORTANT]
> **Why Public Visibility is Mandatory:**  
> By default, VS Code sets tunnels to **Private**, which blocks unauthenticated requests and requires a GitHub user OAuth browser cookie. Mobile native HTTP clients cannot pass this OAuth challenge, resulting in `401 Unauthorized` or HTML login redirect errors. Setting visibility to **Public** allows the Flutter mobile app to talk directly to your REST API endpoints.

---

### 4.4 Mobile App Client Configuration (Flutter ApiService)

The Flutter mobile application connects to the Dev Tunnel dynamically without requiring code recompilation:

1. **Automatic Detection:** On Windows and Web, the app targets `http://localhost:5000/api`. On Android, it targets the Dev Tunnel HTTPS endpoint.
2. **On-the-Fly URL Configuration (Profile Screen):**
   - Launch the MediRemind APK on your physical Android phone.
   - On the bottom navigation bar, tap **Profile**.
   - Tap **"Dev Tunnel Server Settings"**.
   - Paste the copied Dev Tunnel URL: `https://abc123xy-5000.asse.devtunnels.ms/api`.
   - Tap **"Test Latency"**: A green badge displays live ping latency (e.g., `24ms - Online`).
   - Tap **"Save & Connect"**. The URL is persistently stored in `SharedPreferences`.

```dart
// lib/services/api_service.dart snippet
static String get defaultBaseUrl {
  if (kIsWeb || Platform.isWindows || Platform.isMacOS || Platform.isLinux) {
    return 'http://localhost:5000/api';
  } else if (Platform.isAndroid) {
    // VS Code Dev Tunnel HTTPS endpoint
    return 'https://<tunnel-id>.asse.devtunnels.ms/api';
  }
  return 'http://localhost:5000/api';
}
```

---

### 4.5 Troubleshooting & Diagnostics Guide

| Problem / Symptom | Root Cause | Exact Remediation |
| :--- | :--- | :--- |
| **`401 Unauthorized` / HTML page returned instead of JSON** | Port Visibility is set to **Private** in VS Code. | Right-click port `5000` in Ports tab ➔ `Port Visibility` ➔ `Public`. |
| **`SocketException: Failed host lookup`** | The Dev Tunnel URL expired or VS Code was closed and reopened with a new tunnel ID. | Copy the new Forwarded Address from VS Code Ports tab and update it in the mobile app's **Profile > Server Settings**. |
| **`Connection refused` on Android phone** | Phone is attempting to connect to `localhost:5000` instead of the Dev Tunnel HTTPS URL. | Ensure the mobile app's server URL is configured with `https://...devtunnels.ms/api`. |
| **`ERR_CERT_AUTHORITY_INVALID` or SSL error** | Corporate proxy or self-signed interceptor. | Microsoft Dev Tunnels use official DigiCert/Microsoft trusted TLS certificates. Verify the URL begins with `https://`. |
| **Port 5000 missing from Ports tab upon restart** | Temporary session without persistent config. | MediRemind includes `.vscode/settings.json` and `.devcontainer/devcontainer.json` which auto-forwards port 5000 automatically on workspace open. |

---

### 4.6 2-Minute Quick-Start Reproduction Guide for Mr. Dionsay

For quick verification and grading by **Mr. Henzon Paul Dionsay**:

```powershell
# Step 1: Start backend server in Terminal 1 (takes ~5 seconds)
cd backend
node server.js

# Step 2: Run automated compliance verification suite in Terminal 2
node flutter_app/verify_phase_3_12.js

# Step 3: Verify the public endpoint via curl or web browser
curl -I https://<your-tunnel-id>.asse.devtunnels.ms/api/health
```

**Expected JSON Response from Public Dev Tunnel:**
```json
{
  "status": "online",
  "system": "MediRemind Web System REST API",
  "architecture": "Standard MVC (UCLIS Compliance)",
  "version": "2.0.0",
  "db_driver": "POSTGRES"
}
```

When this response is received, the physical mobile device can authenticate, fetch prescription catalogs, log doses, and sync data in real time!

---

### 4.10 Notification Settings & Battery Optimization Guide

To ensure MediRemind delivers medication reminders reliably—even when the device is locked, idle, or restarted—both **Notification Permissions** and **Battery Optimization** settings must be configured properly on Android.

#### 1. Required Android Permissions
MediRemind declares the following permissions in `AndroidManifest.xml` to support scheduled medication alerts:
- **`POST_NOTIFICATIONS`** (Android 13+): Allows the app to display medication reminder notifications.
- **`SCHEDULE_EXACT_ALARM` / `USE_EXACT_ALARM`**: Ensures reminders fire at the exact scheduled time rather than being delayed by system batching.
- **`RECEIVE_BOOT_COMPLETED`**: Reschedules pending medication alarms automatically after a device reboot.
- **`WAKE_LOCK`**: Briefly wakes the device to trigger the reminder alert.

#### 2. Enabling Notification Settings
1. Open **Settings** on your Android device.
2. Navigate to **Apps** ➔ **MediRemind** ➔ **Notifications**.
3. Toggle **Allow notifications** to **ON**.
4. Ensure reminder channels (e.g., **Medication Reminders**, **Snooze Alerts**) are enabled with **Sound** and **Pop on screen** turned on.
5. *(Android 12+)* Go to **Apps** ➔ **MediRemind** ➔ **Alarms & reminders** and verify **Allow setting alarms and reminders** is enabled.

#### 3. Disabling Battery Optimization (Preventing Missed Alarms)
Aggressive OEM battery savers (Doze mode, App Standby) can delay or suppress background medication alarms. To exempt MediRemind:
1. Open **Settings** ➔ **Apps** ➔ **MediRemind** ➔ **Battery** (or **App battery usage**).
2. Select **Unrestricted** (instead of *Optimized* or *Restricted*).
3. *(OEM-Specific Tips)*:
   - **Samsung (One UI):** Disable *Put unused apps to sleep* for MediRemind under **Battery and device care** ➔ **Battery** ➔ **Background usage limits**.
   - **Xiaomi (MIUI / HyperOS):** Enable **Autostart** and set **Battery saver** to **No restrictions** under **App info**.
   - **OPPO / Realme / OnePlus:** Enable **Allow background activity** and **Allow auto-launch** in **App management**.
   - **Huawei / Honor:** Set **App launch** to **Manage manually** and enable *Auto-launch*, *Secondary launch*, and *Run in background*.

#### 4. Notification Payload Format & Snooze Duration
When a scheduled medication dose is due, MediRemind dispatches a local notification with the following payload structure:

```json
{
  "id": 1042,
  "title": "Medication Reminder: Amoxicillin 500mg",
  "body": "Time to take 1 capsule (Scheduled: 08:00 AM)",
  "payload": {
    "schedule_id": 42,
    "medicine_id": 10,
    "medicine_name": "Amoxicillin 500mg",
    "dosage": "1 capsule",
    "scheduled_time": "08:00",
    "action": "DOSE_REMINDER"
  },
  "actions": ["Mark as Taken", "Snooze (15 min)"]
}
```

- **Snooze Duration:** Selecting **Snooze** reschedules the exact alarm for **15 minutes** from the current time (`now + 15 minutes`) using `SCHEDULE_EXACT_ALARM`, preserving the original `schedule_id` and `medicine_id` in the payload.

#### 5. Notification Delivery Troubleshooting

| Symptom | Likely Cause | Resolution |
| :--- | :--- | :--- |
| **Notification never appears** | `POST_NOTIFICATIONS` permission denied (Android 13+). | Go to **Settings ➔ Apps ➔ MediRemind ➔ Notifications** and enable **Allow notifications**. |
| **Alert fires 10–30 minutes late** | Android Doze mode / App Standby batching, or `Alarms & reminders` disabled. | Set Battery to **Unrestricted** and enable **Alarms & reminders** in App Info. |
| **Alarms stop after phone restart** | `RECEIVE_BOOT_COMPLETED` blocked by OEM Autostart restrictions. | Enable **Autostart / Auto-launch** for MediRemind (Xiaomi, OPPO, Realme, Huawei). |
| **Snooze does not re-trigger** | App killed in background before 15-minute snooze fires. | Lock MediRemind in Recents and set Battery usage to **Unrestricted**. |
| **No sound or pop-up on lock screen** | Notification channel importance set to *Low* or *Silent*. | Set the **Medication Reminders** channel to **Urgent / High** with sound and pop-on-screen enabled. |

#### 6. Physical Device Notification Screenshots (Defense Evidence)
> [!NOTE]
> Attach screenshots captured from a physical Android device here before final defense submission:
> - `docs/images/notification_alert_lockscreen.png` — Medication reminder alert appearing on the physical phone lock screen.
> - `docs/images/notification_snooze_15m.png` — Notification action buttons showing **Mark as Taken** and **Snooze (15 min)**.
> - `docs/images/battery_unrestricted_setting.png` — Android App Info showing **Battery: Unrestricted**.

#### 7. Quick Verification Checklist
- [ ] **Notifications:** Enabled in system settings (with sound/vibration).
- [ ] **Alarms & Reminders:** Allowed for exact timing.
- [ ] **Battery Usage:** Set to **Unrestricted**.
- [ ] **Snooze Test:** Tap **Snooze (15 min)** and confirm the follow-up alert fires after 15 minutes.
- [ ] **Test Alert:** Trigger a test reminder in MediRemind (or schedule a dose 1 minute ahead) and lock the screen to confirm the alert fires on time.
