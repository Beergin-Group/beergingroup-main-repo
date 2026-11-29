# MediRemind — GitHub Issues & Progress Tracking Guide
**Course:** Application Development and Emerging Technologies  
**Instructor:** Mr. Henzon Paul Dionsay  
**Team Name:** Beergin  
**Project:** MediRemind — Cross-Platform Medicine & Prescription Reminder  
**Repository:** [`Beergin-Group/beergingroup-main-repo`](https://github.com/Beergin-Group/beergingroup-main-repo)  

---

## 👥 Team Members & Roles
- **Jerold Sodusta** (`@jerold`) — Project Manager
- **Francis John Empil** (`@francis`) — Back-End Developer
- **Jibson Cabilin** (`@jibson`) — Front-End Developer
- **Nove Calasang** (`@nove`) — Quality Assurance (QA)

---

## 🏷️ Recommended GitHub Labels to Create
Before creating the issues, go to **Issues > Labels > New label** in your GitHub repository:

| Label Name | Color | Description |
| :--- | :--- | :--- |
| `epic` | `#3E4B9E` | High-level roadmap tracking issue |
| `milestone` | `#0E8A16` | Weekly milestone package |
| `backend` | `#1D76DB` | Node.js, Express, PostgreSQL, REST API |
| `frontend` | `#7057FF` | Flutter, UI screens, Multi-platform client |
| `qa-testing` | `#E99695` | Test cases, cross-device verification, defect reports |
| `documentation` | `#0075CA` | SRS, ERD, API specs, User manual |
| `networking` | `#D93F0B` | Port forwarding, VS Code Dev Tunnels, mobile sync |
| `status: completed` | `#0E8A16` | Deliverables finalized and verified |
| `status: in-progress` | `#FBCA04` | Currently being developed / integrated |
| `status: planned` | `#C5DEF5` | Scheduled for future weeks |

---

# 📌 Issue #1: [EPIC] MediRemind 13-Week Master Progress & Milestone Tracker
*(Tip: Pin this issue to the top of your GitHub Issues tab so Mr. Dionsay can review your overall progress in one click!)*

**Title:** `[EPIC] MediRemind — 13-Week Master Progress & Milestone Tracking`  
**Assignees:** Jerold Sodusta  
**Labels:** `epic`, `documentation`, `status: in-progress`  
**Milestone:** All Milestones  

### Issue Body:
```markdown
# 🏥 MediRemind: 13-Week Master Progress Tracker

**Course:** Application Development and Emerging Technologies  
**Instructor:** Mr. Henzon Paul Dionsay  
**Team:** Beergin  
**Repository:** [Beergin-Group/beergingroup-main-repo](https://github.com/Beergin-Group/beergingroup-main-repo)  

---

## 👥 Team Roles & Responsibilities
- **Project Manager:** Jerold Sodusta
- **Back-End Developer:** Francis John Empil
- **Front-End Developer:** Jibson Cabilin
- **Quality Assurance:** Nove Calasang

---

## 📊 Project Progress Overview
- **Completed Milestones:** Weeks 1–6 (6 / 13 — **~46% Completed**)
  - Full PostgreSQL Database Architecture & RESTful API Endpoints (MVC UCLIS Standard)
  - Complete Web Management System (Auth, Medicine CRUD, Schedules, Doses, Live PostgreSQL Connection)
- **Current Sprint (Mid-November):** **Phase 3 (Weeks 7–9): Cross-Platform Client Porting — Windows Desktop & Android Mobile via VS Code Dev Tunnels**
- **Upcoming Sprints (Final Push to December 2nd Week Defense):**
  - Week 10: Scheduled Local Notifications (Android & Desktop)
  - Week 11: Dose Action Workflow & Adherence Reports
  - Week 12: Cross-Device Regression QA & Consolidated User Manual
  - Week 13: Final Live System Defense (Web + Desktop + Mobile) before Mr. Henzon Paul Dionsay

---

## 🗓️ 13-Week Deliverable Roadmap

### 🏁 Phase 1: Planning, Design & Architectural Foundations (Completed)
- [x] **Week 1: Requirements and Planning**
  - [x] Initial Node.js + Express backend setup on `localhost:5000` (Francis)
  - [x] Flutter project scaffolding and cross-platform structure (Jibson)
  - [x] SRS document (8 Functional, 5 Non-Functional requirements), WBS, and RACI matrix (Jerold & Nove)
- [x] **Week 2: System Design and Prototypes**
  - [x] PostgreSQL ERD, DDL database schema, and RESTful API specifications (Francis)
  - [x] Mid-fidelity wireframes and interactive web prototype (Jibson)
  - [x] Architecture design sign-off and 11-case QA test plan (Nove & Jerold)

---

### 🌐 Phase 2: Core Backend Services & Web Management System (Completed)
- [x] **Week 3: Authentication Module**
  - [x] Registration and login endpoints with bcrypt hashing and JWT bearer tokens (Francis)
  - [x] Web login and registration interfaces with email regex and password strength meter (Jibson)
  - [x] 15 QA authentication test cases (TC-AUTH-01–15) passed (Nove & Jerold)
- [x] **Week 4: Medicine Management CRUD**
  - [x] Medicine CRUD endpoints (`/api/medicines`), PostgreSQL data access layer (Francis)
  - [x] Medicine catalog screen, add/edit modal dialogs, search filter, and delete modal (Jibson)
  - [x] 16 QA CRUD test cases (TC-MED-01–16) passed (Nove & Jerold)
- [x] **Week 5: Medicine Management Completion & Web Integration**
  - [x] Server-side validation and standardized API error formatting (Francis)
  - [x] Connect web management client directly to live PostgreSQL backend (Jibson)
  - [x] Toast notifications and user feedback for all CRUD operations (Jibson & Francis)
- [x] **Week 6: Web Dashboard & Schedule Foundation**
  - [x] Schedule data models and endpoints for prescription recurrence frequencies (Francis)
  - [x] Web dashboard showing registered medicines, dosage schedules, and status (Jibson)
  - [x] Integration sign-off confirming full Web System functionality (Nove & Jerold)

---

### 💻 Phase 3: Cross-Platform Expansion & VS Code Port Forwarding (Current Sprint)
- [ ] **Week 7: Windows Desktop Application Build**
  - [ ] Enable and configure Flutter Windows Desktop target (`flutter config --enable-windows-desktop`) (Jibson)
  - [ ] Desktop window constraints, navigation rail, and local API connectivity (`localhost:5000`) (Jibson & Francis)
  - [ ] Windows executable build verification and CRUD testing (Nove)
- [ ] **Week 8: Android Mobile Application Scaffolding**
  - [ ] Configure Android build target, Gradle scripts, and mobile viewports (Jibson)
  - [ ] Mobile touch UX: bottom navigation, touch cards, and responsive layout adapter (Jibson)
  - [ ] Android emulator UI verification and touch action tests (Nove)
- [x] **Week 9: Mobile API Integration via VS Code Built-in Port Forwarding (Completed)**
  - [x] Forward port `5000` using VS Code Ports tab (Dev Tunnels) with **Public Visibility** (Francis)
  - [x] Configure Flutter `api_service.dart` with Dev Tunnel HTTPS URL (Jibson)
  - [x] Deploy debug APK to physical Android device and verify login against laptop's PostgreSQL (Jibson)
  - [x] Verify cross-device data consistency (create on Web/Desktop, view on Android) (All Team)
  - [x] Document VS Code Port Forwarding setup instructions for instructor grading (Jerold)

---

### ⏰ Phase 4: Cross-Device Notifications & Dose Workflow (Weeks 10–11)
- [ ] **Week 10: Scheduled Local Notifications & Alarms**
  - [ ] Integrate `flutter_local_notifications` on Android and Desktop (Jibson)
  - [ ] Background high-priority notification channel with chime audio and vibration (Jibson)
  - [ ] Sync active medication reminder schedules from backend (Francis)
  - [ ] Verify alarm trigger on physical Android phone with app closed/minimized (Nove)
- [ ] **Week 11: Dose Action Workflow & Adherence Reports**
  - [ ] Dose action logging endpoint `POST /api/doses/log` (Taken, Skipped, Snoozed) (Francis)
  - [ ] Decrement medicine stock count by 1 upon `TAKEN` confirmation (Francis)
  - [ ] Interactive Taken/Skip buttons on mobile and desktop timeline cards (Jibson)
  - [ ] 7-Day adherence percentage progress ring and basic compliance report (Jibson)
  - [ ] QA test verification of dose timestamps and inventory decrement (Nove)

---

### 🏆 Phase 5: System Hardening, User Manual & Final Defense (Weeks 12–13)
- [ ] **Week 12: Cross-Platform Regression & Completed User Manual**
  - [ ] End-to-end regression testing across Web, Windows Desktop, and Android (Nove)
  - [ ] Fix any layout glitches and network timeout fallbacks (Jibson & Francis)
  - [ ] Finalize consolidated User Manual with step-by-step screenshots across all platforms (Nove & Jerold)
  - [ ] Clean up GitHub repository: merge branches, audit closed issues, and verify README (Jerold)
- [ ] **Week 13: Final Project Demonstration & Defense (December 2nd Week)**
  - [ ] Live VS Code Dev Tunnel initialization and multi-device connection setup (Francis)
  - [ ] Deliver live cross-platform demonstration before Mr. Henzon Paul Dionsay (All Team)
  - [ ] Present defense slides, architecture review, and final project handover (Jerold & Team)
```

---

# 📦 Individual Weekly Issues (Ready to Copy & Paste)

---

### Issue #2: Week 1 — Requirements and Planning
**Title:** `[Milestone] Week 1: Requirements and Planning`  
**Assignees:** Jerold Sodusta, Francis John Empil, Jibson Cabilin, Nove Calasang  
**Labels:** `milestone`, `documentation`, `status: completed`  
**Milestone:** `Week 1: Requirements & Planning`  
**State:** `Closed`

```markdown
## 🎯 Week 1 Objective
Establish the project foundation, define the scope of work, set up development environments, and formulate development workflows and timelines.

### 📋 Role Deliverables Breakdown
- [x] **Back-End (Francis):** Initialize Node.js and Express backend repository on `http://localhost:5000`
- [x] **Front-End (Jibson):** Initialize Flutter project structure and responsive web harness
- [x] **QA & PM (Jerold & Nove):** Finalize SRS (8 FR, 5 NFR), WBS, RACI matrix, and Git branching rules

### ✅ Acceptance Criteria
- [x] Backend and frontend scaffolding runs cleanly without build errors
- [x] Team roles and weekly deliverables agreed and signed off
```

---

### Issue #3: Week 2 — System Design and Prototypes
**Title:** `[Milestone] Week 2: System Design and Prototypes`  
**Assignees:** Francis John Empil, Jibson Cabilin, Nove Calasang, Jerold Sodusta  
**Labels:** `milestone`, `backend`, `frontend`, `documentation`, `status: completed`  
**Milestone:** `Week 2: System Design & Prototypes`  
**State:** `Closed`

```markdown
## 🎯 Week 2 Objective
Design the system architecture, produce the PostgreSQL relational schema, document REST API specifications, and develop interactive clickable prototypes.

### 📋 Role Deliverables Breakdown
- [x] **Back-End (Francis):** Visual ERD and executable PostgreSQL DDL schema (`database.sql`)
- [x] **Back-End (Francis):** RESTful API endpoint specifications (`API_DOCUMENTATION.md`)
- [x] **Front-End (Jibson):** Mid-fidelity wireframes and interactive prototype
- [x] **QA & PM (Nove & Jerold):** Architecture review sign-off and 11-case QA test plan

### ✅ Acceptance Criteria
- [x] PostgreSQL database schema executes successfully without syntax or constraint errors
- [x] UI prototypes match user flow and design specifications
```

---

### Issue #4: Week 3 — Authentication Module
**Title:** `[Milestone] Week 3: Authentication Module`  
**Assignees:** Francis John Empil, Jibson Cabilin, Nove Calasang  
**Labels:** `milestone`, `backend`, `frontend`, `qa-testing`, `status: completed`  
**Milestone:** `Week 3: Authentication`  
**State:** `Closed`

```markdown
## 🎯 Week 3 Objective
Implement secure user registration, login, and JWT-based session authorization across the backend API and client applications.

### 📋 Role Deliverables Breakdown
- [x] **Back-End (Francis):** `POST /api/auth/register` and `/api/auth/login` with bcrypt (>= 10 rounds) and JWT signing
- [x] **Back-End (Francis):** JWT Bearer verification middleware (`auth.js`)
- [x] **Front-End (Jibson):** Login and Registration screens with validation and token storage
- [x] **QA & PM (Nove & Jerold):** 15 QA test cases (TC-AUTH-01–15) passed

### ✅ Acceptance Criteria
- [x] Protected endpoints return 401 when unauthorized
- [x] Passwords are encrypted with bcrypt
```

---

### Issue #5: Week 4 — Medicine Management CRUD
**Title:** `[Milestone] Week 4: Medicine Management CRUD`  
**Assignees:** Francis John Empil, Jibson Cabilin, Nove Calasang  
**Labels:** `milestone`, `backend`, `frontend`, `qa-testing`, `status: completed`  
**Milestone:** `Week 4: Medicine Management`  
**State:** `Closed`

```markdown
## 🎯 Week 4 Objective
Develop the complete Medicine Management module allowing users to view, add, update, search, and delete medications.

### 📋 Role Deliverables Breakdown
- [x] **Back-End (Francis):** Full CRUD `/api/medicines` endpoints and parameterized SQL data access
- [x] **Front-End (Jibson):** Medicine catalog screen, Add/Edit modal dialogs, and delete modal
- [x] **QA & PM (Nove & Jerold):** 16 QA test cases (TC-MED-01–16) executed and passed

### ✅ Acceptance Criteria
- [x] User can create, read, update, and delete prescriptions
- [x] Prescriptions are isolated per user account
```

---

### Issue #6: Week 5 — Medicine Management Completion & Web Integration
**Title:** `[Milestone] Week 5: Medicine Management Completion & Web Integration`  
**Assignees:** Francis John Empil, Jibson Cabilin, Nove Calasang  
**Labels:** `milestone`, `backend`, `frontend`, `qa-testing`, `status: completed`  
**Milestone:** `Week 5: Medicine Completion`  
**State:** `Closed`

```markdown
## 🎯 Week 5 Objective
Refine input validation, polish error handling, and connect web client screens directly to the running backend API.

### 📋 Role Deliverables Breakdown
- [x] **Back-End (Francis):** Server-side input validation and standardized error payloads
- [x] **Front-End (Jibson):** Connect web client directly to PostgreSQL backend; add toast feedback
- [x] **QA & PM (Nove & Jerold):** Integrated end-to-end verification and defect resolution report

### ✅ Acceptance Criteria
- [x] Medicine CRUD operations persist directly to PostgreSQL database
- [x] Clear error messages displayed upon network or validation failures
```

---

### Issue #7: Week 6 — Web Dashboard & Schedule Foundation
**Title:** `[Milestone] Week 6: Web Dashboard & Schedule Foundation`  
**Assignees:** Francis John Empil, Jibson Cabilin, Nove Calasang  
**Labels:** `milestone`, `backend`, `frontend`, `status: completed`  
**Milestone:** `Week 6: Web Dashboard`  
**State:** `Closed`

```markdown
## 🎯 Week 6 Objective
Finalize the Web Management System with daily medication overview, dosage schedule data structures, and complete web workflow verification.

### 📋 Role Deliverables Breakdown
- [x] **Back-End (Francis):** Data models and endpoints for prescription recurrence frequencies
- [x] **Front-End (Jibson):** Web dashboard displaying active prescriptions, schedule times, and quick status
- [x] **QA & PM (Nove & Jerold):** Full Web System verification and sign-off before multi-platform porting

### ✅ Acceptance Criteria
- [x] Web System functions reliably as the central administration interface
- [x] Codebase prepared for multi-target compilation
```

---

### Issue #8: Week 7 — Windows Desktop Application Build
**Title:** `[Milestone] Week 7: Windows Desktop Application Build`  
**Assignees:** Jibson Cabilin, Francis John Empil, Nove Calasang  
**Labels:** `milestone`, `frontend`, `backend`, `status: in-progress`  
**Milestone:** `Week 7: Desktop Build`  
**State:** `Open` *(Active)*

```markdown
## 🎯 Week 7 Objective
Port the Flutter client to Windows Desktop, adapt navigation and window dimensions, and verify local backend connectivity.

### 📋 Role Deliverables Breakdown
- [ ] **Front-End (Jibson):** Enable Windows Desktop build target (`flutter config --enable-windows-desktop`)
- [ ] **Front-End (Jibson):** Implement desktop window minimum constraints and sidebar navigation rail
- [ ] **Back-End (Francis):** Verify desktop client communication with `http://localhost:5000`
- [ ] **QA (Nove):** Execute Windows desktop build and verify medicine CRUD functionality

### ✅ Acceptance Criteria
- [ ] Application compiles to a native Windows executable (`.exe`)
- [ ] Desktop client performs all authentication and medication CRUD tasks
```

---

### Issue #9: Week 8 — Android Mobile Application Scaffolding
**Title:** `[Milestone] Week 8: Android Mobile Application Scaffolding`  
**Assignees:** Jibson Cabilin, Nove Calasang, Jerold Sodusta  
**Labels:** `milestone`, `frontend`, `qa-testing`, `status: planned`  
**Milestone:** `Week 8: Mobile Scaffolding`  
**State:** `Open`

```markdown
## 🎯 Week 8 Objective
Scaffold the Android mobile application, implement mobile-responsive layouts, bottom navigation, and touch-optimized controls.

### 📋 Role Deliverables Breakdown
- [ ] **Front-End (Jibson):** Configure Android Gradle settings, permissions, and app icon assets
- [ ] **Front-End (Jibson):** Build mobile bottom navigation bar and touch-friendly card layouts
- [ ] **Front-End (Jibson):** Implement responsive layout switcher (compact mobile view vs wide desktop view)
- [ ] **QA (Nove):** Verify application rendering on Android emulator viewports

### ✅ Acceptance Criteria
- [ ] Application builds successfully for Android target
- [ ] UI elements comfortably fit mobile touch screens
```

---

### Issue #10: Week 9 — Mobile Integration & VS Code Built-in Port Forwarding (Completed)
**Title:** `[Milestone] Week 9: Mobile Integration & VS Code Port Forwarding`  
**Assignees:** Francis John Empil, Jibson Cabilin, Nove Calasang, Jerold Sodusta  
**Labels:** `milestone`, `networking`, `backend`, `frontend`, `status: completed`  
**Milestone:** `Week 9: Port Forwarding & Mobile Sync`  
**State:** `Closed`

```markdown
## 🎯 Week 9 Objective
Configure **VS Code Built-in Port Forwarding (Dev Tunnels)** to expose the local Node.js backend (`localhost:5000`), connect a physical Android phone, and achieve real-time cross-device data consistency.

### 📋 Role Deliverables Breakdown

#### ⚙️ Back-End & Networking (Francis John Empil)
- [x] Forward port `5000` in VS Code's **Ports** tab and set **Port Visibility** to **Public**
- [x] Verify generated Dev Tunnel URL (`https://<tunnel-id>.devtunnels.ms/api`) responds to GET requests
- [x] Monitor incoming mobile request logs during cross-device operations

#### 🎨 Front-End (Jibson Cabilin)
- [x] Configure Flutter `api_service.dart` to use the Dev Tunnel HTTPS base URL
- [x] Generate debug APK (`flutter build apk --debug`) and install on physical Android phone
- [x] Verify physical phone performs user login and fetches medicine list over Wi-Fi / mobile data

#### 📋 QA & Project Management (Nove Calasang & Jerold Sodusta)
- [x] Test cross-device synchronization: Add a medicine on Web/Desktop and confirm instant appearance on the Android phone
- [x] Write step-by-step VS Code Port Forwarding reproduction guide for Mr. Dionsay's review

### ✅ Acceptance Criteria
- [x] Physical Android phone communicates with local PostgreSQL backend via VS Code Dev Tunnel
- [x] Data created on one platform immediately displays across all other active platforms
- [x] Clear documentation on how to start port forwarding in VS Code
```

---

### Issue #11: Week 10 — Local Notifications & Cross-Device Reminders
**Title:** `[Milestone] Week 10: Local Notifications & Reminders`  
**Assignees:** Jibson Cabilin, Francis John Empil, Nove Calasang  
**Labels:** `milestone`, `frontend`, `qa-testing`, `status: planned`  
**Milestone:** `Week 10: Notifications`  
**State:** `Open`

```markdown
## 🎯 Week 10 Objective
Implement scheduled local notifications using `flutter_local_notifications` on Android and Desktop to alert users when a dose is due.

### 📋 Role Deliverables Breakdown
- [ ] **Front-End (Jibson):** Integrate `flutter_local_notifications` for Android and Windows
- [ ] **Front-End (Jibson):** Configure high-priority alarm notification channel with chime audio and vibration
- [ ] **Back-End (Francis):** Provide lightweight active schedule endpoint returning reminder timestamps
- [ ] **QA (Nove):** Test alarm firing on physical Android phone with app closed/minimized

### ✅ Acceptance Criteria
- [ ] Notification triggers at scheduled time with medicine name and dosage instructions
- [ ] Tapping the notification launches the app directly to today's dose prompt
```

---

### Issue #12: Week 11 — Dose Logging, Inventory Decrement & Adherence
**Title:** `[Milestone] Week 11: Dose Logging & Adherence`  
**Assignees:** Francis John Empil, Jibson Cabilin, Nove Calasang  
**Labels:** `milestone`, `backend`, `frontend`, `status: planned`  
**Milestone:** `Week 11: Dose Workflow`  
**State:** `Open`

```markdown
## 🎯 Week 11 Objective
Implement one-tap dose logging actions (Taken, Skipped, Snoozed), automatically decrement medicine stock count, and display 7-day adherence statistics.

### 📋 Role Deliverables Breakdown
- [ ] **Back-End (Francis):** Endpoint `POST /api/doses/log` with status handlers (`TAKEN`, `SKIPPED`, `SNOOZED`)
- [ ] **Back-End (Francis):** Auto-decrement medicine inventory stock count by 1 upon `TAKEN` confirmation
- [ ] **Front-End (Jibson):** Add quick-action status buttons on medication timeline cards
- [ ] **Front-End (Jibson):** Implement visual 7-day adherence percentage progress ring
- [ ] **QA (Nove):** Verify stock reduction and dose log persistence in PostgreSQL

### ✅ Acceptance Criteria
- [ ] Marking dose as Taken updates the UI status and reduces inventory stock count in the database
- [ ] Adherence score accurately calculates compliance percentage
```

---

### Issue #13: Week 12 — Cross-Platform Integration, QA Hardening & User Manual
**Title:** `[Milestone] Week 12: QA Hardening & User Manual`  
**Assignees:** Nove Calasang, Francis John Empil, Jibson Cabilin, Jerold Sodusta  
**Labels:** `milestone`, `qa-testing`, `documentation`, `status: planned`  
**Milestone:** `Week 12: QA & Hardening`  
**State:** `Open`

```markdown
## 🎯 Week 12 Objective
Perform comprehensive cross-platform regression testing, fix outstanding UI/network defects, and compile the final User Manual with multi-device screenshots.

### 📋 Role Deliverables Breakdown
- [ ] **QA (Nove):** Execute full regression test suite across Web, Windows Desktop, and Android
- [ ] **Back-End & Front-End (Francis & Jibson):** Resolve any layout glitches and network retry edge cases
- [ ] **QA & PM (Nove & Jerold):** Complete User Manual featuring side-by-side screenshots (Web, Desktop, Android)
- [ ] **PM (Jerold):** GitHub repository audit: verify all PRs merged, clean branches, and complete commit history

### ✅ Acceptance Criteria
- [ ] 0 critical or major defects open across all three platforms
- [ ] Completed User Manual ready for instructor submission
```

---

### Issue #14: Week 13 — Final Multi-Platform Demonstration & Defense
**Title:** `[Milestone] Week 13: Final Demonstration & Project Defense`  
**Assignees:** Jerold Sodusta, Francis John Empil, Jibson Cabilin, Nove Calasang  
**Labels:** `milestone`, `documentation`, `status: planned`  
**Milestone:** `Week 13: Final Defense`  
**State:** `Open` *(Target: 2nd Week of December)*

```markdown
## 🎯 Week 13 Objective
Conduct the live system defense and multi-device demonstration for instructor Mr. Henzon Paul Dionsay.

### 📋 Role Deliverables Breakdown
- [ ] **Back-End (Francis):** Initialize live VS Code Port Forwarding Dev Tunnel and demonstrate PostgreSQL data flow
- [ ] **Front-End (Jibson):** Demonstrate live synchronized application across Web, Windows Desktop, and physical Android phone
- [ ] **PM & QA (Jerold & Nove):** Deliver defense slide presentation, architecture highlights, and submit final repository

### ✅ Acceptance Criteria
- [ ] Flawless live demonstration showing prescription created on one device and alerting on Android phone
- [ ] Complete GitHub repository history and phase milestones verified by Mr. Henzon Paul Dionsay
```
