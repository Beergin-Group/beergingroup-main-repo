# MINUTES OF THE GROUP PROJECT MEETING
**Course:** Application Development and Emerging Technologies  
**Instructor:** Mr. Henzon Paul Dionsay  
**Project:** MediRemind — Cross-Platform Medicine & Prescription Reminder  
**Team Name:** Beergin  
**Repository:** [Beergin-Group/beergingroup-main-repo](https://github.com/Beergin-Group/beergingroup-main-repo)  
**Document Code:** MOM-2026-11-29-03  

---

## Meeting Metadata

| Item | Details |
| :--- | :--- |
| **Date:** | Sunday, November 29, 2026 |
| **Time:** | 2:00 PM – 4:45 PM (PST / GMT+8) |
| **Venue / Medium:** | Face-to-Face Group Session & Discord Call |
| **Meeting Type:** | Phase 3 Sign-Off, Phase 4 Core Sprint Review & Phase 5 Release Packaging Check |
| **Roadmap Reference:** | `MediRemind — Project Roadmap & Phases` (Phase 3 Completed; Phase 4 Active; Phase 5 Initiated) |
| **Presiding Officer:** | Jerold Sodusta (Project Manager / Lead) |
| **Minutes Scribe:** | Nove Calasang (QA & Technical Documentation) |

---

## Attendance & Roll Call

| Name | Role | Attendance Status | Remarks |
| :--- | :--- | :---: | :--- |
| **Jerold Sodusta** | Project Manager / Scrum Master | **Present** | Presided over session; updated Project Plan, Issue Tracker & User Manual |
| **Francis John Empil** | Back-End Developer / Database Admin | **Present** | Verified Dev Tunnel stability, schedule/dose endpoints & upcoming stock decrement |
| **Jibson Cabilin** | Front-End & Mobile Developer / UI Designer | **Present** | Demonstrated Phase 4 notification engine, dose actions, adherence ring & release builds |
| **Nove Calasang** | Quality Assurance (QA) & Documentation | **Present** | Recorded minutes; verified Phase 3 sync & Phase 4 Tasks 4.1–4.8 + Phase 5.2/5.5 |

*Quorum status: 100% Attendance (4 / 4 members present).*

---

## Project Roadmap Status (`MediRemind — Project Roadmap & Phases`)

| Phase | Phase Name | Weeks | Roadmap Status | Progress |
| :---: | :--- | :---: | :--- | :---: |
| **Phase 1** | **Inception & Design** | W1–W2 | Completed | **100%** |
| **Phase 2** | **Backend & Web System** | W3–W6 | Completed | **100%** |
| **Phase 3** | **Cross-Platform & Dev Tunnels** | W7–W9 | **Completed (Signed Off Today)** | **100%** |
| **Phase 4** | **Notifications & Workflow** | W10–W11 | **In Progress (Core Tasks 4.1–4.8 Verified)** | **85%** |
| **Phase 5** | **QA Polish & Final Defense** | W12–W13 | **In Progress (Tasks 5.2 & 5.5 Initiated Early)** | **40%** |

---

## Meeting Agenda & Objectives

1. **Formal Sign-Off on Phase 3 (Cross-Platform Expansion & VS Code Port Forwarding):**
   - Confirm completion of Dev Tunnel setup, centralized mobile API service, physical Android debug APK testing, and port forwarding documentation (`Tasks 3.8–3.12`).
2. **Phase 4 Sprint Verification (Notifications, Dose Actions & Adherence):**
   - Review and verify implementation of `Tasks 4.1, 4.2, 4.3, 4.5, 4.6, and 4.8` (`Issues #56, #57, #58, #60, #61, #63`).
3. **Early Phase 5 Deliverables Review (UI/UX Polish & Standalone Release Packaging):**
   - Inspect responsive/accessibility polish (`Task 5.2`, `#67`) and standalone Windows `.exe` + Android `.apk` packages (`Task 5.5`, `#70`).
4. **Remaining Sprint Backlog & Week 12 Hardening Plan:**
   - Assign remaining Phase 4 items (`Task 4.7` stock decrement `#62`, `Task 4.10` battery/notification guide `#65`) and Phase 5 database integrity hardening (`Task 5.3`, `#68`).

---

## Proceedings & Discussion Details

### 1. Call to Order
Project Manager Jerold Sodusta called the meeting to order at 2:00 PM. Jerold presented updates to `PHASE_BASED_PROJECT_PLAN.md`, `GITHUB_ISSUES_PROGRESS_TRACKER.md`, and `USER_MANUAL.md`, noting that all Phase 3 deliverables are now complete and that major Phase 4 and Phase 5 artifacts have already been implemented and verified.

---

### 2. Agenda Item 1: Phase 3 Formal Completion Sign-Off (Tasks 3.8–3.12)
- **VS Code Port Forwarding & API Integration (Francis & Jibson):**
  - Port `5000` is configured with Public Visibility via VS Code Dev Tunnels (`Task 3.8`).
  - `api_service.dart` is centralized to support the Dev Tunnel HTTPS URL (`Task 3.9`, `#48`).
  - Debug APK was compiled and sideloaded onto a physical Android device (`Task 3.10`, `#49`).
- **Port Forwarding Documentation & Sync QA (Jerold & Nove):**
  - Step-by-step VS Code Port Forwarding documentation (`Task 3.12`, `#51`) is finalized for Mr. Henzon Paul Dionsay's review.
  - `TC-SYNC-01` verified live cross-platform prescription creation and updates between Web/Desktop and physical Android with zero data loss or token expiration errors.
- **Resolution:** **Phase 3 (Weeks 7–9)** is formally marked **100% Completed**.

---

### 3. Agenda Item 2: Phase 4 Verification (Tasks 4.1–4.3, 4.5–4.6, 4.8)
- **Local Notifications & Android Permissions (Jibson — Tasks 4.1 & 4.2 | Issues #56, #57):**
  - `flutter_local_notifications` and `timezone` (`tz.initializeTimeZones()`) initialize in `lib/main.dart` with `NotificationService.init()` using `@mipmap/ic_launcher` and zero platform exceptions.
  - Added `POST_NOTIFICATIONS` and `SCHEDULE_EXACT_ALARM` in `AndroidManifest.xml`, configured channel `mediremind_doses` ("Medication Reminders") with `Importance.max` and `Priority.high`, and implemented the first-launch permission prompt for Android 13+.
- **Schedule Sync & Daily Alarm Registration (Jibson & Francis — Task 4.3 | Issue #58):**
  - `NotificationService.scheduleDoseNotification(...)` registers recurring daily alarms via `zonedSchedule()` from `GET /api/schedules`, carrying medicine name, dosage, and scheduled time in the payload, and cleanly cancels pending alarms when a schedule is deleted.
- **Interactive Dose Actions & Persistence (Jibson & Francis — Tasks 4.5 & 4.6 | Issues #60, #61):**
  - Added Taken, Skip (with reason dialog), and Snooze (+15 minutes) buttons on Dashboard timeline cards with loading spinners, `"TAKEN at HH:MM"` visual badges, and duplicate-click protection.
  - Connected front-end buttons to `POST /api/doses/log` with JWT validation and verified persistence in `dose_logs` across app restarts and multi-device refreshes.
- **7-Day Adherence Progress Ring & Report UI (Jibson — Task 4.8 | Issue #63):**
  - Built circular adherence progress ring calculating `(Doses Taken / Total Scheduled Doses) * 100`, weekly stat cards (`Total Scheduled`, `Taken`, `Missed/Skipped`), and chronological missed-dose list across mobile and desktop layouts.
- **QA Verification (Nove Calasang):**
  - Executed verification scripts and physical Android device checks across `#56, #57, #58, #60, #61, and #63`; all verified passing with closing QA sign-off.

---

### 4. Agenda Item 3: Early Phase 5 Review — UI/UX Polish & Release Packaging (Tasks 5.2 & 5.5)
- **Final UI/UX Polish & Accessibility Check (Task 5.2 | Issue #67):**
  - Verified zero `RenderFlex` overflow warnings across Android portrait/landscape rotations, standardized color palette and button states, minimum `48x48 dp` touch targets, desktop Tab focus states, and polished empty states (`"No medications scheduled for today"`).
- **Standalone Release Packaging (Task 5.5 | Issue #70):**
  - Built standalone Windows release (`MediRemind_Windows_v1.0.zip` containing `mediremind.exe` and required DLLs) and Android release APK (`MediRemind_Android_v1.0.apk`) stored under `release/`.
  - Nove verified clean extraction and execution on Windows and error-free APK installation on physical Android devices.

---

### 5. Agenda Item 4: Week 12 Hardening & Remaining Tasks Plan
- **Remaining Phase 4 Items:**
  - Francis will implement transactional inventory stock decrement (`GREATEST(stock_count - 1, 0)`) on `TAKEN` doses with low-stock warning alerts when `stock_count <= 5` (`Task 4.7`, `#62`).
  - Team will document Notification Settings, payload formatting, 15-minute snooze behavior, and Android Battery Optimization exemptions (`Task 4.10`, `#65`).
- **Phase 5 Database & Regression Hardening:**
  - Francis will finalize database integrity, `ON DELETE CASCADE` foreign keys, `CHECK` constraints, dual-driver fallback, and error hardening (`Task 5.3`, `#68`).
  - Nove will run full cross-platform QA regression testing across Web, Windows Desktop, and Android Mobile and log any UI or alarm edge-case defects found.

---

## Action Items & Responsibility Matrix

| # | Action Item / Deliverable | Assignee | Priority | Target Completion Date | Success Criteria |
| :-: | :--- | :--- | :---: | :---: | :--- |
| **1** | Implement transactional pill stock decrement on `TAKEN` + low-stock toast/badge (`Task 4.7` / `#62`) | Francis John Empil | **High** | Dec 1, 2026 | `stock_count` decrements atomically by 1 without negative values; warning shows at `<= 5` |
| **2** | Harden database integrity, FK cascading & error handling (`Task 5.3` / `#68`) | Francis John Empil | **High** | Dec 1, 2026 | `ON DELETE CASCADE`, `CHECK` constraints, and safe JSON error responses verified |
| **3** | Conduct full cross-platform QA regression testing (Web, Windows, Android) | Nove Calasang | **High** | Dec 3, 2026 | All regressions, modal interactions, and alarm notifications tested and logged |
| **4** | Document Notification Settings & Android Battery Optimization Guide (`Task 4.10` / `#65`) | Jerold & Jibson | **Medium** | Dec 5, 2026 | Complete troubleshooting and battery exemption guide added to `docs/` |
| **5** | Verify and close Phase 4/5 GitHub issues and keep Kanban board updated | Jerold & Nove | **Medium** | Dec 6, 2026 | All completed issues verified by QA and reflected on `MediRemind — Project Roadmap & Phases` |

---

## Identified Risks & Mitigation Strategies

1. **Risk:** Remaining UI edge cases (e.g., modal overlay stacking or alarm re-trigger loops) appearing during live multi-device testing.
   - *Mitigation:* Dedicate Week 12 (Dec 1–5) exclusively to QA regression testing, immediate defect filing on GitHub, and rapid turnaround fixes.
2. **Risk:** Android OEM battery savers suppressing background medication alarms during defense.
   - *Mitigation:* Document explicit "Unrestricted" battery settings in `Task 4.10` (`#65`) and configure test phones ahead of the defense.
3. **Risk:** Unmerged feature branches causing divergence before final defense week.
   - *Mitigation:* Consolidate `feature/phase-3`, `feature/phase-4`, and `feature/phase-5` into `develop` via reviewed PRs by December 6–7.

---

## Adjournment & Next Meeting Schedule

- With all Phase 3 deliverables signed off and Phase 4 core features verified, the meeting was adjourned at **4:45 PM**.
- **Next Group Session:**
  - **Date:** Sunday, December 6, 2026
  - **Time:** 2:00 PM – 4:30 PM
  - **Agenda:** Final Phase 4 closure, Phase 5 regression QA & bugfix sign-off, branch merge readiness, and final defense rehearsal plan for Week 13.

---

## Formal Review & Approval Signatures

*We hereby certify that these minutes represent a true, accurate, and faithful record of the discussions, agreements, and decisions reached during the project meeting held on November 29, 2026.*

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
