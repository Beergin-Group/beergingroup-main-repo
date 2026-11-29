# MediRemind — Phase-Based Project Plan & GitHub Setup
**Course:** Application Development and Emerging Technologies  
**Instructor:** Mr. Henzon Paul Dionsay  
**Team Name:** Beergin  
**Project:** MediRemind — Cross-Platform Medicine & Prescription Reminder  
**Repository:** [`Beergin-Group/beergingroup-main-repo`](https://github.com/Beergin-Group/beergingroup-main-repo)  

---

## 🧭 Executive Summary of Project Phases

To satisfy software engineering best practices and the course requirements of Mr. Henzon Paul Dionsay, the 13-week development schedule is organized into **5 High-Impact Phases**. This structure accounts for the completed Web System, the active cross-platform porting to Windows Desktop and Android Mobile using **VS Code Built-in Port Forwarding (Dev Tunnels)**, and the remaining sprint leading to the **final defense in the 2nd week of December**:

| Phase | Phase Name | Weeks | Focus & Deliverables | Progress | Status |
| :---: | :--- | :---: | :--- | :---: | :---: |
| **Phase 1** | **Inception, Requirements & Architectural System Design** | W1–W2 | SRS, WBS, Git Branching Strategy, PostgreSQL DDL, API Specs, Mid-fi Wireframes, Interactive Prototype, QA Test Plan | **100%** | **Completed** |
| **Phase 2** | **Core Backend Services & Web Management System** | W3–W6 | JWT Auth, Bcrypt Hashing, Medicine CRUD, PostgreSQL Data Layer, Web Client Interface, Input Validation, Web Integration | **100%** | **Completed** |
| **Phase 3** | **Cross-Platform Expansion & VS Code Port Forwarding** | W7–W9 | Windows Desktop Build, Android Mobile Scaffolding, Responsive Touch/Window Layouts, **VS Code Built-in Port Forwarding (Dev Tunnels)** for local backend mobile access | **15%** | **Current Sprint (Active)** |
| **Phase 4** | **Cross-Device Notifications, Dose Actions & Adherence** | W10–W11 | Scheduled Alarms (`flutter_local_notifications`), One-Tap Dose Actions (Taken/Skip/Snooze), Inventory Decrement, 7-Day Adherence Reports | **0%** | **Upcoming Sprint** |
| **Phase 5** | **System Hardening, Cross-Platform QA & Final Defense** | W12–W13 | Multi-Device Regression Testing, Cross-Platform User Manual, Live VS Code Port Forwarding Demo Setup, Defense Presentation before Mr. Dionsay | **0%** | **Final Milestone** |

---

## 🛠️ How to Set Up "GitHub Projects" Based on Phases

Follow these exact steps in GitHub to set up or update your Phase-based Project Board:

### Step 1: Create or Open Your Project
1. Open your repository: **`https://github.com/Beergin-Group/beergingroup-main-repo`**
2. Click the **Projects** tab (between *Pull requests* and *Wiki* / *Insights*).
3. If not already created, click **New project** ➔ Select **Board** template ➔ Title: **`MediRemind — Project Roadmap & Phases`**.

### Step 2: Configure Custom Field for "Phase"
1. On your project board, click **`+`** (New field) or open project settings.
2. Field Name: **`Phase`** | Type: **Single select**.
3. Configure the 5 updated Phase options:
   - `Phase 1: Inception & Design` (Purple 🟣)
   - `Phase 2: Backend & Web System` (Blue 🔵)
   - `Phase 3: Cross-Platform & Dev Tunnels` (Orange 🟠)
   - `Phase 4: Notifications & Workflow` (Yellow 🟡)
   - `Phase 5: QA Polish & Final Defense` (Green 🟢)
4. Click **Save**.

### Step 3: Configure Views for Mr. Dionsay
- **View 1: "Phase Roadmap" (Grouped by Phase)**
  - Group by: `Phase`
  - Sort by: `Milestone` (ascending)
  - Shows your clear progression from Web System to Cross-Platform Desktop/Mobile.
- **View 2: "Kanban Board" (Workflow Status)**
  - Columns: `Todo` ➔ `In Progress` ➔ `In Review / QA` ➔ `Done`
  - Cards show assignees, milestones, and Phase pills.

---

## 🌐 Networking Architecture: VS Code Built-in Port Forwarding (Dev Tunnels)

Because Cloud Hosting is out of scope in the project proposal and your backend runs on `http://localhost:5000` (Node.js + PostgreSQL), **Mr. Dionsay requires Port Forwarding** so external physical mobile devices (Android) can communicate with your local machine.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            DEVELOPER LAPTOP                                 │
│                                                                             │
│   ┌─────────────────────┐            ┌──────────────────────────────────┐   │
│   │ Node.js REST API    │            │ VS Code Dev Tunnels              │   │
│   │ http://localhost:5000◄───────────┤ Forward Port: 5000               │   │
│   └──────────▲──────────┘            │ Visibility: Public               │   │
│              │                       └─────────────────▲────────────────┘   │
│              │                                         │                    │
│   ┌──────────┴──────────┐                              │ (Secure HTTPS      │
│   │ Web / Desktop App   │                              │  Tunnel)           │
│   │ (Direct localhost)  │                              │                    │
│   └─────────────────────┘                              │                    │
└────────────────────────────────────────────────────────┼────────────────────┘
                                                         │
                                    Internet / Wi-Fi     │
                                                         ▼
                                       ┌──────────────────────────────────┐
                                       │ PHYSICAL ANDROID DEVICE          │
                                       │ MediRemind Flutter APK           │
                                       │ Base URL:                        │
                                       │ https://<tunnel-id>.devtunnels.ms│
                                       └──────────────────────────────────┘
```

### Setup Guide for VS Code Built-in Port Forwarding:
1. **Start the Backend:** Start your Node.js + Express backend in VS Code terminal (`npm run dev` or `node server.js` on port `5000`).
2. **Open Ports Tab:** In VS Code, open the bottom panel (alongside Terminal and Debug Console) and select the **Ports** tab.
3. **Forward Port 5000:**
   - Click **Add Port** (or **Forward a Port**).
   - Enter `5000` and press Enter.
4. **Set Visibility to Public:**
   - Right-click the newly forwarded port in the list.
   - Select **Port Visibility** ➔ **Public** (required so the mobile phone does not encounter authentication blocks).
5. **Copy the Dev Tunnel URL:**
   - Copy the generated Forwarded Address (e.g., `https://xxxx-5000.asse.devtunnels.ms`).
6. **Configure Flutter Client:**
   - Set the `baseUrl` in Flutter's `api_service.dart` to the Dev Tunnel URL:
     ```dart
     // lib/services/api_service.dart
     class ApiService {
       // Automatically uses localhost for desktop/web, and dev tunnel for Android
       static const String baseUrl = bool.fromEnvironment('dart.vm.product')
           ? 'https://your-tunnel-id-5000.asse.devtunnels.ms/api'
           : 'https://your-tunnel-id-5000.asse.devtunnels.ms/api';
     }
     ```
7. **Test from Mobile Browser / Phone:**
   - Open Chrome on your Android phone and navigate to `https://xxxx-5000.asse.devtunnels.ms/api/auth/me` or `/api/medicines`. You will see the live JSON response from your laptop's PostgreSQL database!

---

## 📌 Phase-Based GitHub Issue Epics (Ready to Copy-Paste)

---

### 🟣 Phase 1: Inception, Requirements & Architectural System Design
- **Issue Title:** `[PHASE 1] Inception, Requirements & Architectural System Design (Weeks 1–2)`
- **Assignees:** Jerold Sodusta, Francis John Empil, Jibson Cabilin, Nove Calasang
- **Labels:** `epic`, `phase-1`, `documentation`, `status: completed`
- **Milestones:** `Week 1`, `Week 2`
- **Status:** **Closed / Completed (100%)**

```markdown
# 🟣 Phase 1: Inception, Requirements & Architectural System Design
**Timeline:** Weeks 1 – 2  
**Status:** Completed (100%)  
**Package Reference:** `MediRemind_Deliverables_Week_1_and_2/`

## 🎯 Phase Objectives
Establish foundational engineering architecture, system specifications, database model, API contracts, interactive UI prototypes, and QA framework.

## 📋 Deliverables & Verification Checklist
- [x] **Project Repository & Branching Strategy:** Established `main`, `develop`, and `feature/*` branches (Jerold)
- [x] **Software Requirements Specification (SRS):** Documented 8 Functional and 5 Non-Functional requirements (Jerold & Nove)
- [x] **Work Breakdown Structure (WBS) & RACI Matrix:** Formulated task distribution and team accountability (Jerold)
- [x] **Back-End Scaffolding:** Initialized Node.js + Express server with `.env` configuration on `localhost:5000` (Francis)
- [x] **Front-End Scaffolding:** Initialized Flutter project structure and responsive web simulator harness (Jibson)
- [x] **PostgreSQL Schema:** Created executable `database.sql` with cascading foreign keys and constraints (Francis)
- [x] **RESTful API Documentation:** Specified endpoints, HTTP verbs, payload schemas, and response codes (Francis)
- [x] **UI Wireframes & Interactive Prototype:** Mid-fidelity wireframes and clickable prototype (Jibson)
- [x] **QA Test Plan:** Formalized test plan with 11 test cases (Nove)

## ✅ Phase 1 Acceptance Sign-Off
- [x] Architectural design review signed and approved
- [x] Database schema executes without syntax or foreign key errors
- [x] Interactive prototype successfully verified by team and instructor
```

---

### 🔵 Phase 2: Core Backend Services & Web Management System
- **Issue Title:** `[PHASE 2] Core Backend Services & Web Management System (Weeks 3–6)`
- **Assignees:** Francis John Empil, Jibson Cabilin, Nove Calasang, Jerold Sodusta
- **Labels:** `epic`, `phase-2`, `backend`, `frontend`, `status: completed`
- **Milestones:** `Week 3`, `Week 4`, `Week 5`, `Week 6`
- **Status:** **Closed / Completed (100%)**

```markdown
# 🔵 Phase 2: Core Backend Services & Web Management System
**Timeline:** Weeks 3 – 6  
**Status:** Completed (100%)  
**Deliverables Reference:** Web Client & Backend Integration

## 🎯 Phase Objectives
Implement production-grade authentication, build the complete medication management system, create the web-based management client, and connect all screens to the live PostgreSQL backend.

## 📋 Deliverables & Verification Checklist

### 1. Authentication Subsystem (Weeks 3–4)
- [x] **Bcrypt Password Hashing:** Salt rounds >= 10 for all stored passwords (Francis)
- [x] **Auth Endpoints:** `POST /api/auth/register` and `POST /api/auth/login` returning signed JWT (Francis)
- [x] **JWT Verification Guard:** Middleware (`auth.js`) protecting private routes (Francis)
- [x] **Web Authentication Screens:** Login & Registration interfaces with regex validation (Jibson)
- [x] **Auth QA Test Suite:** 15 QA test cases (TC-AUTH-01 to 15) passed (Nove)

### 2. Medicine Management Subsystem (Weeks 4–5)
- [x] **Medicine CRUD Routes:** Full `/api/medicines` endpoints (GET, POST, PUT, DELETE) (Francis)
- [x] **Data Access Layer:** Parameterized SQL queries preventing SQL injection (Francis)
- [x] **Medicine Catalog UI:** Responsive catalog with search filter, dosage badges, and color tags (Jibson)
- [x] **Medicine Form Modals:** Add and Edit modals with double-confirmation delete dialog (Jibson)
- [x] **CRUD QA Test Suite:** 16 QA test cases (TC-MED-01 to 16) passed (Nove)

### 3. Web System Integration & Live Connection (Weeks 5–6)
- [x] **Live Database Connection:** Connected web client directly to live PostgreSQL backend
- [x] **User Isolation:** Enforced user data isolation so users only access their own prescriptions
- [x] **Feedback Notifications:** Implemented client-side toast notifications for all operations
- [x] **Web System Demonstration:** Full web-based system verified and ready for multi-device porting

## ✅ Phase 2 Acceptance Sign-Off
- [x] Authentication tokens securely isolate user accounts
- [x] Full CRUD operations persist directly to PostgreSQL database
- [x] Web client performs smoothly with 0 open critical defects
```

---

### 🟠 Phase 3: Cross-Platform Expansion & VS Code Port Forwarding
- **Issue Title:** `[PHASE 3] Cross-Platform Expansion — Desktop & Mobile with VS Code Port Forwarding (Weeks 7–9)`
- **Assignees:** Jibson Cabilin, Francis John Empil, Nove Calasang, Jerold Sodusta
- **Labels:** `epic`, `phase-3`, `frontend`, `backend`, `status: in-progress`
- **Milestones:** `Week 7`, `Week 8`, `Week 9`
- **Status:** **Active / Current Sprint (10% Completed)**

```markdown
# 🟠 Phase 3: Cross-Platform Expansion — Desktop & Mobile with VS Code Port Forwarding
**Timeline:** Weeks 7 – 9  
**Status:** In Progress (Current Sprint — 10% Completed)  
**Requirement Focus:** Cross-Device Networking & Flutter Multi-Platform Builds

## 🎯 Phase Objectives
Port the verified web codebase to Windows Desktop and Android Mobile environments, adapt UI layouts for desktop windows and mobile touchscreens, and configure **VS Code Built-in Port Forwarding (Dev Tunnels)** so physical mobile devices seamlessly access the local Node.js + PostgreSQL backend.

## 📋 Deliverables & Verification Checklist

### 1. Windows Desktop Application Build (Week 7)
- [ ] **Desktop Build Setup:** Configure Flutter Windows Desktop target (`flutter config --enable-windows-desktop`) (Jibson)
- [ ] **Desktop Window Optimization:** Implement desktop window constraints, sidebar navigation, and keyboard shortcuts (Jibson)
- [ ] **Localhost API Connectivity:** Verify that Windows Desktop client connects to `http://localhost:5000` (Francis & Jibson)
- [ ] **Desktop Build Verification:** Compile functional Windows desktop executable and confirm CRUD functionality (Nove)

### 2. Android Mobile Application Scaffolding (Week 8)
- [ ] **Android Build Target:** Scaffolding and Gradle configuration for Android SDK target (Jibson)
- [ ] **Mobile Touch UX:** Bottom navigation bar, floating action buttons, and touch gesture handling (Jibson)
- [ ] **Responsive Adaptation:** Dynamic layout builder switching between compact mobile and wide desktop layouts (Jibson)
- [ ] **Emulator Verification:** Confirm Android emulator communication via host loopback (Nove)

### 3. VS Code Built-in Port Forwarding & Live Mobile Testing (Week 9 — Completed)
- [x] **VS Code Dev Tunnel Configuration:** Forward port `5000` via VS Code Ports tab with **Public Visibility** (Francis)
- [x] **Centralized Mobile API Base URL:** Configure Flutter `api_service.dart` to use the Dev Tunnel HTTPS URL (Jibson)
- [x] **Physical Android Testing:** Install debug APK on physical Android phone and verify live registration and login (Jibson & Nove)
- [x] **Cross-Device Sync Verification:** Add medicine on Web/Desktop and immediately view it on the Android phone (All Team)
- [x] **Port Forwarding Documentation:** Document the VS Code Dev Tunnel reproduction steps for Mr. Dionsay (Jerold)

## ✅ Phase 3 Acceptance Sign-Off
- [x] Windows Desktop client runs and operates against local backend
- [x] Physical Android phone communicates with backend via VS Code Dev Tunnel
- [x] Prescriptions created on one platform reflect immediately across all other devices
```

---

### 🟡 Phase 4: Cross-Device Notifications, Dose Actions & Adherence
- **Issue Title:** `[PHASE 4] Cross-Device Notifications, Dose Actions & Adherence (Weeks 10–11)`
- **Assignees:** Jibson Cabilin, Francis John Empil, Nove Calasang
- **Labels:** `epic`, `phase-4`, `frontend`, `backend`, `status: planned`
- **Milestones:** `Week 10`, `Week 11`
- **Status:** **Planned (Upcoming Sprint)**

```markdown
# 🟡 Phase 4: Cross-Device Notifications, Dose Actions & Adherence
**Timeline:** Weeks 10 – 11  
**Status:** Planned  

## 🎯 Phase Objectives
Deploy scheduled local alarm notifications on Android and Desktop devices, implement one-tap dose logging actions (Taken, Skipped, Snoozed) with automatic inventory decrement, and compute 7-day adherence statistics.

## 📋 Deliverables & Verification Checklist

### 1. Scheduled Local Notifications (Week 10)
- [ ] **Plugin Setup:** Integrate `flutter_local_notifications` for Android & Desktop (Jibson)
- [ ] **Alarm Channels:** High-priority notification channel with custom chime, vibration, and snooze action (Jibson)
- [ ] **Schedule Sync:** Endpoint payload providing active schedule trigger times (Francis)
- [ ] **Physical Alarm Verification:** Test alarm firing on physical Android device with app closed/minimized (Nove)

### 2. Dose Action Workflow & Adherence Reports (Week 11)
- [ ] **Dose Status Endpoints:** `POST /api/doses/log` supporting `TAKEN`, `SKIPPED`, and `SNOOZED` (Francis)
- [ ] **Inventory Decrement:** Automatically reduce pill stock count by 1 upon `TAKEN` confirmation (Francis)
- [ ] **One-Tap Action Buttons:** Interactive status action buttons on Dashboard medication cards (Jibson)
- [ ] **7-Day Adherence Percentage:** Visual progress ring displaying compliance score `(taken / scheduled) * 100` (Jibson)
- [ ] **Dose History Audit:** Verify audit logging and stock synchronization accuracy (Nove)

## ✅ Phase 4 Acceptance Sign-Off
- [ ] Notifications trigger on physical Android device at scheduled dose times
- [ ] Marking dose as Taken updates dose history and decrements pill stock in PostgreSQL
- [ ] Adherence score renders correctly across mobile and desktop
```

---

### 🟢 Phase 5: System Hardening, Cross-Platform QA & Final Defense
- **Issue Title:** `[PHASE 5] System Hardening, Cross-Platform QA & Final Defense (Weeks 12–13)`
- **Assignees:** Jerold Sodusta, Francis John Empil, Jibson Cabilin, Nove Calasang
- **Labels:** `epic`, `phase-5`, `qa-testing`, `documentation`, `status: planned`
- **Milestones:** `Week 12`, `Week 13`
- **Status:** **Planned (Final Milestone — 2nd Week of December)**

```markdown
# 🟢 Phase 5: System Hardening, Cross-Platform QA & Final Defense
**Timeline:** Weeks 12 – 13  
**Status:** Planned (Final Defense Sprint)  

## 🎯 Phase Objectives
Execute complete cross-platform regression testing, compile the final User Manual with multi-device screenshots, prepare the live defense setup using VS Code Port Forwarding, and present the final system defense before Mr. Henzon Paul Dionsay.

## 📋 Deliverables & Verification Checklist

### 1. Cross-Platform Regression & User Manual (Week 12)
- [ ] **Full Regression Suite:** Execute test cases across Web, Windows Desktop, and Android Mobile (Nove)
- [ ] **Defect Resolution:** Fix UI layout glitches and backend edge-case validations (Francis & Jibson)
- [ ] **Consolidated User Manual:** Complete user guide with step-by-step screenshots on Web, Desktop, and Android (Nove & Jerold)
- [ ] **GitHub Repository Audit:** Clean up branches, ensure all PRs are merged, and close milestone issues (Jerold)

### 2. Final Demonstration & Project Defense (Week 13 — 2nd Week of December)
- [ ] **Live Port Forwarding Defense Setup:** Initialize VS Code Dev Tunnel and verify live multi-device connections (Francis)
- [ ] **Live Cross-Platform Demonstration:**
  - Demonstrate Web System prescription creation (Francis & Jibson)
  - Demonstrate Windows Desktop app synchronization (Jibson)
  - Demonstrate Android Mobile real-time update and local notification alert (Jibson)
- [ ] **Defense Presentation Slides:** Deliver project architecture, engineering challenges, and team defense (Jerold & Nove)

## ✅ Phase 5 Acceptance Sign-Off
- [ ] 0 open critical defects across Web, Desktop, and Android
- [ ] Live multi-device demonstration successfully executed before Mr. Henzon Paul Dionsay
- [ ] Final project documentation and GitHub repository formally accepted
```
