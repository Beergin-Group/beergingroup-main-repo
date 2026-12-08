# MINUTES OF THE GROUP PROJECT MEETING
**Course:** Application Development and Emerging Technologies  
**Instructor:** Mr. Henzon Paul Dionsay  
**Project:** MediRemind — Cross-Platform Medicine & Prescription Reminder  
**Team Name:** Beergin  
**Repository:** [Beergin-Group/beergingroup-main-repo](https://github.com/Beergin-Group/beergingroup-main-repo)  
**Document Code:** MOM-2026-12-06-04  

---

## Meeting Metadata

| Item | Details |
| :--- | :--- |
| **Date:** | Sunday, December 6, 2026 |
| **Time:** | 2:00 PM – 4:30 PM (PST / GMT+8) |
| **Venue / Medium:** | Face-to-Face Group Session & Discord Call |
| **Meeting Type:** | Phase 4 Closure, Phase 5 QA Defect Resolution Audit & Final Defense Readiness |
| **Roadmap Reference:** | `MediRemind — Project Roadmap & Phases` (Phases 1–4 Completed; Phase 5 Final Defense Prep) |
| **Presiding Officer:** | Jerold Sodusta (Project Manager / Lead) |
| **Minutes Scribe:** | Nove Calasang (QA & Technical Documentation) |

---

## Attendance & Roll Call

| Name | Role | Attendance Status | Remarks |
| :--- | :--- | :---: | :--- |
| **Jerold Sodusta** | Project Manager / Scrum Master | **Present** | Presided over session; led GitHub Project Board & PR merge audit |
| **Francis John Empil** | Back-End Developer / Database Admin | **Present** | Presented #62 stock decrement, #68 DB integrity hardening & #76 `"MediRemind"` schema fix |
| **Jibson Cabilin** | Front-End & Mobile Developer / UI Designer | **Present** | Presented #77 & #78 frontend bugfixes and multi-platform demo readiness |
| **Nove Calasang** | Quality Assurance (QA) & Documentation | **Present** | Recorded minutes; presented QA verification & closure of #62, #68, #76, #77, #78 |

*Quorum status: 100% Attendance (4 / 4 members present).*

---

## Project Roadmap Status (`MediRemind — Project Roadmap & Phases`)

| Phase | Phase Name | Weeks | Roadmap Status | Progress |
| :---: | :--- | :---: | :--- | :---: |
| **Phase 1** | **Inception & Design** | W1–W2 | Completed | **100%** |
| **Phase 2** | **Backend & Web System** | W3–W6 | Completed | **100%** |
| **Phase 3** | **Cross-Platform & Dev Tunnels** | W7–W9 | Completed | **100%** |
| **Phase 4** | **Notifications & Workflow** | W10–W11 | **Completed (Finalized with #62 & #65)** | **100%** |
| **Phase 5** | **QA Polish & Final Defense** | W12–W13 | **In Progress (Hardening Done; Defense Week 13 Ready)** | **90%** |

---

## Meeting Agenda & Objectives

1. **Phase 4 Final Closure Review (Tasks 4.7 & 4.10):**
   - Verify transactional pill inventory decrement (`Issue #62`) and final Notification Settings & Battery Optimization documentation (`Issue #65`).
2. **Phase 5 Database Hardening & Schema Alignment Audit (`Issues #68 & #76`):**
   - Confirm `ON DELETE CASCADE` integrity, `CHECK` constraints, error hardening, and PostgreSQL `"MediRemind"` schema targeting.
3. **QA Regression Defect Review & Closure (`Issues #77 & #78`):**
   - Review frontend modal interaction and duplicate medication alarm bugs caught during Week 12 QA and confirm their verified fixes.
4. **Repository Consolidation & Role-Compliant PR Merges:**
   - Prepare final merges of `feature/phase-3` (PR #79), `feature/phase-4`, `feature/phase-5`, and `Agenda` (PR #80) into `develop` with CI checks and QA approvals intact.
5. **Week 13 Final Defense Readiness (2nd Week of December 2026):**
   - Finalize the live cross-platform demonstration flow (Web + Windows Desktop `.exe` + Android APK via VS Code Dev Tunnel) for Mr. Henzon Paul Dionsay.

---

## Proceedings & Discussion Details

### 1. Call to Order
Project Manager Jerold Sodusta called the meeting to order at 2:00 PM. Jerold emphasized that the team is entering Week 13—the final week before presenting the live system defense to Mr. Henzon Paul Dionsay—so today's goal is verifying that all Phase 4 and Phase 5 engineering tasks, QA defect resolutions, and repository branches are clean and defense-ready.

---

### 2. Agenda Item 1: Phase 4 Closure — Inventory Decrement & Notification Guide
- **Automatic Stock Decrement & Low-Stock Alerts (Francis — Task 4.7 | Issue #62):**
  - Wrapped `TAKEN` dose logging in a database transaction executing `GREATEST(stock_count - 1, 0)` so pill counts decrement by exactly 1 and never go negative.
  - Confirmed updated `stock_count` returns in the API payload and triggers the low-stock warning toast and badge on the client when `stock_count <= 5`.
  - QA (Nove) verified database updates and UI warnings, closing Issue #62.
- **Notification Settings & Battery Optimization Guide (Team — Task 4.10 | Issue #65):**
  - Finalized notification configuration documentation, including Android permission prompts, battery optimization exemption ("Unrestricted") steps, payload format, and 15-minute snooze troubleshooting.

---

### 3. Agenda Item 2: Database Integrity & `"MediRemind"` Schema Hardening
- **Database Integrity & Error Hardening (Francis — Task 5.3 | Issue #68):**
  - Verified `ON DELETE CASCADE` foreign keys across `users`, `dependents`, `medicines`, `schedules`, and `dose_logs` so deleting parent entities leaves zero orphaned rows.
  - Verified `CHECK` constraints for user roles, medicine forms, schedule frequencies, meal timings, and dose statuses, alongside dual-driver fallback and controlled JSON error responses.
- **PostgreSQL `"MediRemind"` Schema Targeting (Francis — Issue #76):**
  - Updated SQL definitions, queries, triggers, functions, and procedures to explicitly target the `"MediRemind"` PostgreSQL schema rather than defaulting to `public`.
  - QA (Nove) confirmed auth, medicine, schedule, caregiver, and dose log endpoints operate cleanly against the `"MediRemind"` schema with zero relation-not-found errors.

---

### 4. Agenda Item 3: Week 12 QA Regression Defects Resolved (`Issues #77 & #78`)
- **Defect #77 — Notification Overlay Blocking Active Modals:**
  - *QA Finding (Dec 1):* Nove reported that when a notification toast appeared over an open modal, the overlay intercepted clicks and disabled all buttons inside the modal.
  - *Resolution:* Adjusted modal/toast overlay layering and pointer-events handling; QA re-tested and verified all modal buttons, inputs, and close actions respond normally (`Issue #77` closed).
- **Defect #78 — Duplicate Medication Alarms & Undismissible Alert Modal:**
  - *QA Finding (Dec 2):* Nove reported that the Dashboard's `"Dose Reminder Alert!"` modal triggered an endless cascade of duplicate `"Medication Alarm"` warning toasts while both `"Dismiss / Snooze"` and the `"X"` close button failed to keep the modal closed.
  - *Resolution:* Stabilized the countdown alarm trigger and toast deduplication so each due dose fires a single notification and both `"Dismiss / Snooze"` and `"X"` close the modal cleanly without re-triggering (`Issue #78` verified and closed Dec 3).

---

### 5. Agenda Item 4: GitHub Branch Consolidation & Final Defense Plan (Week 13)
- **Repository & Role Compliance:**
  - Team agreed to complete all pending PR merges (`feature/phase-3` PR #79, `feature/phase-4`, `feature/phase-5`, and `Agenda` PR #80) into `develop` with green CI (`build`, `lint`, `test`) and proper Quality Assurance review sign-offs.
  - Remaining weekly `MINUTES_OF_MEETING` files (`2026-11-22`, `2026-11-29`, `2026-12-06`) will be pushed to `develop/docs/` for complete documentation auditability.
- **Final Defense Demonstration Script & Setup:**
  1. Start local Node.js backend (`localhost:5000`) connected to PostgreSQL (`"MediRemind"` schema) and enable VS Code Dev Tunnel (Public Visibility).
  2. Demonstrate **Web Client**: register/login, add a prescription, inspect schedule grouping and Caregiver Hub.
  3. Demonstrate **Windows Desktop (`mediremind.exe`)**: confirm instant data sync and 7-day adherence ring updates.
  4. Demonstrate **Physical Android APK**: pull-to-refresh live sync (`TC-SYNC-01`), trigger high-priority reminder notification, mark dose as `Taken`, and confirm automatic stock decrement across all platforms.

---

## Action Items & Responsibility Matrix

| # | Action Item / Deliverable | Assignee | Priority | Target Completion Date | Success Criteria |
| :-: | :--- | :--- | :---: | :---: | :--- |
| **1** | Finalize Task 4.10 Notification & Battery Optimization docs (`#65`) | Jerold / Jibson | **High** | Dec 7, 2026 | Troubleshooting & payload docs committed and Issue #65 closed |
| **2** | Merge `feature/phase-3` (#79), `feature/phase-4`, `feature/phase-5`, and `Agenda` (#80) into `develop` | Jerold & Nove | **High** | Dec 7, 2026 | Clean `develop` branch with all CI checks green and QA reviews completed |
| **3** | Commit `MINUTES_OF_MEETING_2026-11-22.md`, `2026-11-29.md`, and `2026-12-06.md` to `develop/docs/` | Nove Calasang | **High** | Dec 7, 2026 | Complete weekly MOM history archived in `develop/docs/` and Google Classroom |
| **4** | Verify final release builds (`MediRemind_Windows_v1.0.zip` & `MediRemind_Android_v1.0.apk`) | Jibson & Nove | **High** | Dec 8, 2026 | Both standalone packages tested end-to-end with Dev Tunnel active |
| **5** | Conduct full live cross-platform defense rehearsal before final presentation | All Team | **High** | Dec 9–10, 2026 | Smooth 15-minute live demo across Web, Desktop, and Android for Mr. Dionsay |

---

## Identified Risks & Mitigation Strategies

1. **Risk:** Internet or Wi-Fi instability during the live VS Code Dev Tunnel demonstration.
   - *Mitigation:* Pre-test the Dev Tunnel connection 30 minutes prior to defense, keep a mobile hotspot backup ready, and verify dual-driver JSON fallback works if PostgreSQL is temporarily unreachable.
2. **Risk:** Last-minute commits breaking `develop` or `main` right before defense.
   - *Mitigation:* Enforce strict code freeze after December 8; only documentation updates and verified bugfixes may enter via QA-reviewed PRs.
3. **Risk:** Missing weekly documentation artifacts during instructor GitHub audit.
   - *Mitigation:* Consolidate all weekly `MINUTES_OF_MEETING_*.md` files, `USER_MANUAL.md`, and `GITHUB_ISSUES_PROGRESS_TRACKER.md` directly inside `develop/docs/` and sync to `main`.

---

## Adjournment & Next Meeting Schedule

- Having verified all Phase 4 and Phase 5 hardening deliverables and finalized the Week 13 defense plan, the meeting was adjourned at **4:30 PM**.
- **Next Group Session (Final Defense Rehearsal):**
  - **Date:** Wednesday, December 9, 2026
  - **Time:** 2:00 PM – 4:00 PM
  - **Agenda:** Full end-to-end live defense dry run (Web + Windows Desktop + Android Phone via VS Code Dev Tunnel) and slide deck walkthrough ahead of the final defense before Mr. Henzon Paul Dionsay.

---

## Formal Review & Approval Signatures

*We hereby certify that these minutes represent a true, accurate, and faithful record of the discussions, agreements, and decisions reached during the project meeting held on December 6, 2026.*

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
