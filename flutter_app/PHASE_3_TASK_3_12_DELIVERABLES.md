# MediRemind — Phase 3 Deliverables: Task 3.12
**Project Title:** MediRemind — Cross-Platform Medicine & Prescription Reminder  
**Course:** Application Development and Emerging Technologies  
**Instructor:** Mr. Henzon Paul Dionsay  
**Team Name:** Beergin  
**Project Manager & Documentation Lead:** Jerold Sodusta (`@torpeness-blip`)  
**Quality Assurance Lead:** Nove Calasang (`@Nove-Calasang`)  
**Collaborating Developers:** Francis John Empil (Back-End), Jibson Cabilin (Front-End)  
**Task Code:** Phase 3.12 (GitHub Issue #51)  
**Status:** Complete & Verified (100% Tests Passing)  

---

## 📌 Executive Summary

This deliverable fulfills **Phase 3 Task 3.12: Write VS Code Port Forwarding documentation for Mr. Dionsay's review (GitHub Issue #51)**.

To satisfy the non-functional networking requirements of the course while strictly adhering to the proposal constraint that **cloud hosting is out-of-scope**, Team Beergin established a zero-cost, enterprise-grade edge relay pipeline using **VS Code Built-in Port Forwarding (Microsoft Dev Tunnels)**. 

This document compiles the exhaustive technical rationale, network architecture diagrams, visual 4-step setup instructions, mobile client configuration steps, troubleshooting procedures, and a 2-minute reproduction guide specifically tailored for **Mr. Henzon Paul Dionsay's evaluation**.

---

## 📋 Compliance & Technical Checklist Verification

| Requirement / Checklist Item (Issue #51) | Implementation & Documentation Location | Status |
| :--- | :--- | :---: |
| **1. Port Forwarding Rationale** | Documented in `docs/USER_MANUAL.md` (Section 4.1) & this document (Section 3). Explains loopback interface isolation, AP client isolation, and CGNAT barriers preventing physical phones from reaching `localhost:5000`. | **COMPLETED** |
| **2. 4-Step Setup Guide with Screenshots** | Documented in `docs/USER_MANUAL.md` (Section 4.3) & this document (Section 4). Includes detailed ASCII UI schematics showing VS Code **Ports** tab set to **Public Visibility**. | **COMPLETED** |
| **3. Network Architecture Diagram** | Documented in `docs/USER_MANUAL.md` (Section 4.2) & this document (Section 2). Complete end-to-end topology: Developer Laptop ➔ VS Code Dev Tunnel ➔ Android Phone. | **COMPLETED** |
| **4. Troubleshooting & Diagnostic Notes** | Documented in `docs/USER_MANUAL.md` (Section 4.5) & this document (Section 6). Covers expired tunnel IDs, private visibility OAuth lockouts, SSL cert trust, and port conflicts. | **COMPLETED** |
| **5. 2-Minute Quick Reproduction Guide** | Documented in `docs/USER_MANUAL.md` (Section 4.6) & this document (Section 7). Enables Mr. Dionsay to reproduce and verify live cross-device connectivity in under 2 minutes. | **COMPLETED** |
| **6. Automated Verification Suite** | Implemented `flutter_app/verify_phase_3_12.js` asserting 10 automated compliance criteria across documentation and configuration files. | **COMPLETED** |

---

## 🌐 1. Architectural Overview & Network Topology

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

## 🔬 2. Deep Dive: Technical Rationale for Port Forwarding

### Why Localhost Cannot Be Accessed Directly by Physical Smartphones

When developing multi-platform applications that encompass Windows Desktop, Web, and native Android mobile clients, developers encounter fundamental networking boundaries:

1. **Loopback Isolation (`127.0.0.1` / `localhost`):**  
   Every operating system assigns `localhost` to its own local loopback network adapter (`lo0`). When code running inside an Android APK executes an HTTP call to `http://localhost:5000/api/medicines`, the Android OS queries itself, not the developer's laptop. Since no Express server is running on the smartphone's internal OS, the connection fails instantly (`SocketException: OS Error: Connection refused, errno = 111`).

2. **Access Point (AP) Client Isolation on Local Area Networks:**  
   In campus environments (e.g., university Wi-Fi) and secure enterprise routers, wireless Access Point Isolation is enforced. Even if the laptop's private LAN IP address is known (e.g., `192.168.1.45`), the router drops packet forwarding between wireless peers, blocking direct LAN communication.

3. **Cellular Data & Carrier-Grade NAT (CGNAT):**  
   When the evaluator or patient tests the physical phone over 4G/5G mobile networks, the phone resides on a cellular telco network completely isolated from the laptop's local subnet. Direct routing without a public IP is mathematically impossible without NAT traversal or an edge relay.

4. **Project Constraint Compliance (Zero Cloud Hosting Budget):**  
   The project proposal approved by Mr. Henzon Paul Dionsay explicitly ruled out third-party cloud infrastructure (AWS EC2, Google Cloud Run, Heroku) due to financial constraints and complexity. 

5. **The Dev Tunnel Solution:**  
   VS Code built-in port forwarding leverages Microsoft's global Anycast Dev Tunnel network. It initiates an **outbound** TLS connection from the laptop to Microsoft Azure relays, bypassing firewalls and router NATs. It generates a trusted public HTTPS URL (`https://<tunnel-id>.asse.devtunnels.ms`) that any physical device worldwide can access securely.

---

## 📸 3. Visual 4-Step Setup Guide: VS Code Ports Tab

### Step 1: Start the Backend Server
Launch the Node.js REST API server in the VS Code integrated terminal:
```powershell
cd backend
node server.js
```
Expected output:
```text
======================================================
 MediRemind Backend running on http://localhost:5000
 Database driver: POSTGRES
 Architecture: Proper MVC (Aligned with UCLIS)
======================================================
```

---

### Step 2: Open the Ports Tab in VS Code
Locate the bottom utility panel in VS Code and click on the **Ports** tab:

```text
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ PROBLEMS   OUTPUT   DEBUG CONSOLE   TERMINAL   PORTS ⚡                                  │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ Forward a port to access your application from a browser or another device.             │
│                                                                                          │
│  [ + Forward a Port ]                                                                    │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### Step 3: Forward Port 5000
Click **"Forward a Port"**, enter `5000`, and press `Enter`. Set the label to `MediRemind Backend Server`.

```text
┌───────┬───────────────────────────────────┬────────────┬─────────────────────────────┐
│ Port  │ Forwarded Address                 │ Visibility │ Label                       │
├───────┼───────────────────────────────────┼────────────┼─────────────────────────────┤
│ 5000  │ localhost:5000                    │ Private 🔒 │ MediRemind Backend Server   │
└───────┴───────────────────────────────────┴────────────┴─────────────────────────────┘
```

---

### Step 4: Change Visibility to Public & Copy Address
Right-click on the port row ➔ Select **Port Visibility** ➔ **Public**.  
The lock icon switches to a globe icon:

```text
┌───────┬────────────────────────────────────────────┬────────────┬─────────────────────────────┐
│ Port  │ Forwarded Address                          │ Visibility │ Label                       │
├───────┼────────────────────────────────────────────┼────────────┼─────────────────────────────┤
│ 5000  │ https://abc123xy-5000.asse.devtunnels.ms   │ Public  🌐 │ MediRemind Backend Server   │
└───────┴────────────────────────────────────────────┴────────────┴─────────────────────────────┘
```

Copy the generated **Forwarded Address** for mobile configuration.

> [!CRITICAL]
> **Why Public Visibility is Strictly Required:**  
> If left as **Private**, Microsoft Dev Tunnels forces every incoming HTTP request through a GitHub OAuth authentication gate. Mobile apps attempting REST API requests receive an HTML login page or `401 Unauthorized`. Public visibility removes this interception, allowing clean JWT Bearer API authentication.

---

## 📱 4. Mobile Client Integration (Tasks 3.9 & 3.10)

In Task 3.9, Front-End Developer Jibson Cabilin implemented environment-aware base URL resolution in `lib/services/api_service.dart`. In Task 3.10, the compiled Android APK was verified on physical hardware.

### Dynamic Resolution Matrix:
| Execution Platform | Target Base URL | Connectivity Mode |
| :--- | :--- | :--- |
| **Windows Desktop (`Platform.isWindows`)** | `http://localhost:5000/api` | Direct local loopback |
| **Web Browser (`kIsWeb`)** | `http://localhost:5000/api` | Direct local origin |
| **Physical Android (`Platform.isAndroid`)** | `https://<tunnel-id>.asse.devtunnels.ms/api` | Secure Dev Tunnel Relay |

### Mobile In-App Dev Tunnel Configuration:
1. Open the MediRemind APK on the physical phone.
2. Navigate to **Profile** ➔ **Dev Tunnel Server Settings**.
3. Input or paste the active Dev Tunnel URL.
4. Tap **"Test Latency"** to confirm live round-trip time.
5. Tap **"Save & Connect"** to persist to `SharedPreferences`.

---

## 🛠️ 5. Troubleshooting & Diagnostics Matrix

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        DEV TUNNEL DIAGNOSTIC DECISION TREE                             │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Mobile App Fails to Connect?                                                           │
│  │                                                                                     │
│  ├── Symptom: 401 Unauthorized / HTML response returned                               │
│  │   └── Fix: Right-click port 5000 in VS Code Ports tab ➔ Port Visibility ➔ Public.   │
│  │                                                                                     │
│  ├── Symptom: SocketException (OS Error: Connection timed out)                         │
│  │   └── Fix: Backend server not running. Run "node backend/server.js".                │
│  │                                                                                     │
│  ├── Symptom: HandshakeException (Certificate untrusted)                               │
│  │   └── Fix: Ensure system time on mobile device is accurate. Dev Tunnels use standard│
│  │            DigiCert Microsoft trusted root authority.                               │
│  │                                                                                     │
│  └── Symptom: Tunnel URL changed after VS Code restart                                 │
│      └── Fix: Update Dev Tunnel URL in Mobile Profile Screen or check Ports tab.       │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## ⏱️ 6. 2-Minute Quick-Start Guide for Mr. Dionsay

Mr. Dionsay can verify the entire networking pipeline in under 2 minutes:

1. **Launch Backend (5 seconds):**
   ```powershell
   cd backend
   node server.js
   ```
2. **Execute Automated Verification Suite (3 seconds):**
   ```powershell
   node flutter_app/verify_phase_3_12.js
   ```
   *Expected: 10 / 10 Tests Passing (100%).*
3. **Probe Public Health Endpoint via cURL or Browser:**
   ```powershell
   curl https://<tunnel-id>.asse.devtunnels.ms/api/health
   ```
   *Expected: HTTP 200 with `status: "online"`, `db_driver: "POSTGRES"`.*
4. **Launch Physical Phone APK:**  
   Log in with `patient@mediremind.com` / `password123`. Observe active prescription cards sync immediately.

---

## 🏆 7. Acceptance Sign-Off

- [x] **Requirement 1:** VS Code Built-in Port Forwarding setup instructions documented for instructor grading.
- [x] **Requirement 2:** Complete architectural rationale explaining localhost isolation documented in `USER_MANUAL.md`.
- [x] **Requirement 3:** 4-step setup guide with visual terminal and Ports tab representations completed.
- [x] **Requirement 4:** Comprehensive troubleshooting guide for expired tunnels and public visibility completed.
- [x] **Requirement 5:** 10/10 automated tests passing in `verify_phase_3_12.js`.

**Delivered By:** Jerold Sodusta (`@torpeness-blip`), Project Manager & Documentation Lead  
**Signed Off By:** Nove Calasang (`@Nove-Calasang`), Quality Assurance Lead  
**For Review By:** Mr. Henzon Paul Dionsay, Instructor
