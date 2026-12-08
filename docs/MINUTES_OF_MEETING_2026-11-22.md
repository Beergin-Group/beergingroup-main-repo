# MINUTES OF THE GROUP PROJECT MEETING
**Course:** Application Development and Emerging Technologies  
**Instructor:** Mr. Henzon Paul Dionsay  
**Project:** MediRemind — Cross-Platform Medicine & Prescription Reminder  
**Team Name:** Beergin  
**Repository:** [Beergin-Group/beergingroup-main-repo](https://github.com/Beergin-Group/beergingroup-main-repo)  
**Document Code:** MOM-2026-11-22-02  

---

## Meeting Metadata

| Item | Details |
| :--- | :--- |
| **Date:** | Sunday, November 22, 2026 |
| **Time:** | 2:00 PM – 4:30 PM (PST / GMT+8) |
| **Venue / Medium:** | Group Working Session & Discord Call |
| **Meeting Type:** | Phase 3 Mid-Sprint Review (Cross-Platform Builds) & Web System Master Bugfix Sign-Off |
| **Roadmap Reference:** | `MediRemind — Project Roadmap & Phases` (Phase 3: Weeks 7–9 Active Sprint) |
| **Presiding Officer:** | Jerold Sodusta (Project Manager / Lead) |
| **Minutes Scribe:** | Nove Calasang (QA & Technical Documentation) |

---

## Attendance & Roll Call

| Name | Role | Attendance Status | Remarks |
| :--- | :--- | :---: | :--- |
| **Jerold Sodusta** | Project Manager / Scrum Master | **Present** | Presided over session; reviewed GitHub Project Board & Phase 3 milestones |
| **Francis John Empil** | Back-End Developer / Database Admin | **Present** | Presented Issue #53 backend/SQL hardening & desktop API connectivity (Task 3.3) |
| **Jibson Cabilin** | Front-End & Mobile Developer / UI Designer | **Present** | Presented Issue #54 React/Vite SPA fixes & Phase 3 Windows/Android targets (Tasks 3.1–3.7) |
| **Nove Calasang** | Quality Assurance (QA) & Documentation | **Present** | Recorded minutes; verified #53/#54 fixes and desktop/mobile responsive tests |

*Quorum status: 100% Attendance (4 / 4 members present).*

---

## Project Roadmap Status (`MediRemind — Project Roadmap & Phases`)

| Phase | Phase Name | Weeks | Roadmap Status | Progress |
| :---: | :--- | :---: | :--- | :---: |
| **Phase 1** | **Inception & Design** | W1–W2 | Completed | **100%** |
| **Phase 2** | **Backend & Web System** | W3–W6 | Completed (Master Bugfix Sweep #53/#54 Merged) | **100%** |
| **Phase 3** | **Cross-Platform & Dev Tunnels** | W7–W9 | **In Progress (Active Sprint)** | **65%** |
| **Phase 4** | **Notifications & Workflow** | W10–W11 | Planned (Next Sprint) | **0%** |
| **Phase 5** | **QA Polish & Final Defense** | W12–W13 | Planned (2nd Week of December Defense) | **0%** |

---

## Meeting Agenda & Objectives

1. **Web System Master Fixes & Stability Review (PR #55, Issues #53 & #54):**
   - Review comprehensive backend/SQL fixes and frontend Vite + React SPA UI/UX improvements.
2. **Phase 3 Sprint Review — Windows Desktop & Android Mobile Builds (Weeks 7–8 Tasks):**
   - Verify Tasks 3.1–3.7 covering Windows Desktop compilation, `http://localhost:5000` CRUD connectivity, Android Gradle configuration, and responsive mobile touch layouts.
3. **Week 9 Execution Plan — VS Code Port Forwarding (Dev Tunnels) & Physical Android Testing:**
   - Align on Tasks 3.8–3.12 so physical Android phones can connect to the local Node.js + PostgreSQL backend.
4. **Early Alignment on Phase 4 (Weeks 10–11):**
   - Preview notification engine, alarm channel, schedule sync, dose logging, and adherence UI tasks ahead of next week's sprint transition.

---

## Proceedings & Discussion Details

### 1. Call to Order
The meeting was called to order at 2:00 PM by Project Manager Jerold Sodusta. Jerold reviewed the `MediRemind — Project Roadmap & Phases` GitHub Project Board to confirm that all Phase 1 and Phase 2 deliverables remain closed and that the team is actively executing Phase 3 (Weeks 7–9) to keep pace for the final defense in the second week of December 2026.

---

### 2. Agenda Item 1: Web System Master Bugfix Review (Issues #53, #54 & PR #55)
- **Back-End & SQL Hardening (Francis John Empil — Issue #53):**
  - Completed comprehensive fixes across `authController.js`, `medicineController.js`, `scheduleController.js`, `doseLogController.js`, `caregiverController.js`, and `database.sql` / `schema.sql`.
  - Added strict auth input validation, deduplication guards on medicine/schedule creation, full schedule and dependent CRUD support, database triggers/functions/procedures, and status guards preventing invalid dose transitions.
- **Front-End UI/UX Refactor (Jibson Cabilin — Issue #54):**
  - Refactored the web frontend into a clean Vite + React SPA architecture (`frontend/src/`) and verified production build output (`frontend/dist/`).
  - Resolved UI/UX issues across authentication flow (`LoginPage.jsx`), `AppShell.jsx` navigation, schedule grouping (`Schedules.jsx`), modals (`Modal.jsx`), top-center toast notifications (`ToastContext.jsx`), Web Audio alarm chimes (`playAlarmSound`), and the Caregiver Hub (`Caregiver.jsx`).
- **QA Sign-Off (Nove Calasang):**
  - Verified PR #55 (`bugfix/found-bugs`) against `feature/web_systems` and confirmed auth, medicine/schedule CRUD, caregiver switching, and dose logging flows operate cleanly.

---

### 3. Agenda Item 2: Phase 3 Progress — Windows Desktop & Android Scaffolding (Tasks 3.1–3.7)
- **Windows Desktop Target & Connectivity (Tasks 3.1–3.4 | Issues #42, #43):**
  - Jibson implemented the responsive desktop layout and enabled the Flutter Windows Desktop target (`Tasks 3.1 & 3.2`) plus Windows release build configuration (`Task 3.4`).
  - Francis verified desktop client connectivity against `http://localhost:5000` (`Task 3.3`), confirming login and medicine CRUD persist directly to the local backend.
- **Android Scaffolding & Responsive Touch Adaptation (Tasks 3.5–3.7 | Issues #44, #45, #46):**
  - Jibson completed Android Gradle target configuration (`Task 3.5`), mobile touch navigation (`Task 3.6`), and the dynamic responsive layout adapter (`Task 3.7`) switching smoothly between compact mobile screens and wide desktop windows.
- **QA Verification (Nove Calasang):**
  - Ran verification checks on desktop window sizing and mobile viewport responsiveness; confirmed zero blocking layout defects on the core screens.

---

### 4. Agenda Item 3: Week 9 Plan — VS Code Dev Tunnels & Physical Device Sync (Tasks 3.8–3.12)
- **Port Forwarding & API Configuration:**
  - Francis will configure VS Code Built-in Port Forwarding for port `5000` with **Public Visibility** (`Task 3.8`) by November 23.
  - Jibson will centralize `api_service.dart` to accept the Dev Tunnel HTTPS URL (`Task 3.9`, Issue #48) and compile the Android debug APK for physical device sideloading (`Task 3.10`, Issue #49) by November 24.
- **Cross-Device Sync & Documentation:**
  - Nove will execute `TC-SYNC-01` across Web/Desktop and a physical Android phone to confirm real-time prescription synchronization without token or schema errors.
  - Documentation for VS Code Port Forwarding (`Task 3.12`, Issue #51) will be prepared for Mr. Henzon Paul Dionsay's review.

---

### 5. Agenda Item 4: Phase 4 Preview (Weeks 10–11)
- Team aligned on the upcoming **Phase 4: Notifications & Workflow** issues (`#56`–`#63`) starting immediately after Phase 3 sign-off:
  - `flutter_local_notifications` & timezone initialization (`Task 4.1`, `#56`)
  - Android high-priority notification channel `mediremind_doses` & runtime permissions (`Task 4.2`, `#57`)
  - Schedule sync & `zonedSchedule()` alarm registration (`Task 4.3`, `#58`)
  - Interactive Taken / Skip / Snooze buttons (`Task 4.5`, `#60`), `POST /api/doses/log` (`Task 4.6`, `#61`), stock decrement (`Task 4.7`, `#62`), and 7-day adherence ring UI (`Task 4.8`, `#63`).

---

## Action Items & Responsibility Matrix

| # | Action Item / Deliverable | Assignee | Priority | Target Completion Date | Success Criteria |
| :-: | :--- | :--- | :---: | :---: | :--- |
| **1** | Configure VS Code Dev Tunnel on port `5000` with Public Visibility (Task 3.8) | Francis John Empil | **High** | Nov 23, 2026 | Active HTTPS tunnel returns valid JSON from `/api/health` and `/api/medicines` |
| **2** | Centralize `api_service.dart` with Dev Tunnel HTTPS URL (Task 3.9 / #48) | Jibson Cabilin | **High** | Nov 24, 2026 | Flutter client switches cleanly between `localhost:5000` and Dev Tunnel URL |
| **3** | Build debug APK and sideload to physical Android phone (Task 3.10 / #49) | Jibson & Nove | **High** | Nov 24, 2026 | App installs on physical Android device and authenticates via Dev Tunnel |
| **4** | Execute cross-device live sync QA test `TC-SYNC-01` (Web/Desktop ↔ Android) | Nove Calasang | **High** | Nov 26, 2026 | Prescriptions created on Web reflect on Android after refresh with zero token errors |
| **5** | Write VS Code Port Forwarding guide for instructor review (Task 3.12 / #51) | Jerold Sodusta | **Medium** | Nov 28, 2026 | Step-by-step Dev Tunnel reproduction guide committed under `docs/` |
| **6** | Begin Phase 4 local notifications & Android channel setup (Tasks 4.1–4.3) | Jibson & Francis | **High** | Nov 29, 2026 | Notification engine, permissions, and schedule sync ready for QA verification |

---

## Identified Risks & Mitigation Strategies

1. **Risk:** Ephemeral VS Code Dev Tunnel URLs expiring between test sessions.
   - *Mitigation:* Standardize centralized base URL configuration in `api_service.dart` and document quick tunnel re-connection steps in `Task 3.12`.
2. **Risk:** Tight transition window between Phase 3 physical device verification and Phase 4 notification deliverables.
   - *Mitigation:* Complete Tasks 3.8–3.10 by November 24 so Phase 4 implementation has full sprint focus through November 29.
3. **Risk:** PR approvals bypassing designated role checks.
   - *Mitigation:* Enforce role-based review discipline on GitHub (`Quality Assurance` and `Project Manager` sign-offs before merging to `develop` or `main`).

---

## Adjournment & Next Meeting Schedule

- Having covered all agenda items, the meeting was adjourned at **4:30 PM**.
- **Next Group Session:**
  - **Date:** Sunday, November 29, 2026
  - **Time:** 2:00 PM – 4:45 PM
  - **Agenda:** Phase 3 formal completion sign-off, Phase 4 Sprint Review (Tasks 4.1–4.8), and Phase 5 UI polish & release packaging check.

---

## Formal Review & Approval Signatures

*We hereby certify that these minutes represent a true, accurate, and faithful record of the discussions, agreements, and decisions reached during the project meeting held on November 22, 2026.*

<br>

| Prepared by: | Approved by: |
| :---: | :---: |
| <br>_________________________________________<br>**NOVE CALASANG**<br>Quality Assurance & Minutes Scribe | <br>_________________________________________<br>**JEROLD SODUSTA**<br>Project Manager / Team Lead |

<br>

| Concurred by: | Concurred by: |
| :---: | :---: |
| <br>_________________________________________<br>**FRANCIS JOHN EMPIL**<br>Back-End Developer / Database Admin | <br>_________________________________________<br>**JIBSON CABILIN**<br>Front-End & Mobile Developer |

<br>

---

### Instructor Acknowledgment & Evaluation

**Course Instructor:** Mr. Henzon Paul Dionsay  
**Status:** [ ] Acknowledged & Approved &nbsp;&nbsp;&nbsp;&nbsp; [ ] For Revision  
**Instructor Comments / Feedback:**  

<br>
<br>

____________________________________________________  
**MR. HENZON PAUL DIONSAY**  
*Course Instructor, Application Development and Emerging Technologies*  
Date: ________________________
