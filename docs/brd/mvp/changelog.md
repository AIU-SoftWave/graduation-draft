---
doc_id: "BRD-MVP-Changelog-2026-11"
title: "BRD MVP Changelog (v1.3 Full → v2.0 MVP)"
version: "1.0"
status: "active"
date: "2026-11-16"
last_updated: "2026-11-26"
owners:
  - "Muhammed Hany Hamdy AboAlia"
tags:
  - brd
  - mvp
  - changelog
---

[← BRD Hub](../README.md) | [MVP BRD](./brd-mvp.md) | [Full BRD v1.3](../full/README.md)

# BRD MVP Changelog

**Project:** AI-Powered Industrial Safety & Surveillance System

| Field | Value |
|---|---|
| Document | BRD-MVP-Changelog-2026-11 |
| Version | 1.0 |
| Status | Draft for review |
| Date | 16 November 2026 |
| Owner | Muhammed Hany Hamdy AboAlia |

---

## 1. Purpose

This changelog records every material difference between the original BRD and the MVP BRD. The MVP BRD is standalone and describes only the MVP. This file explains what was kept, narrowed, deferred or added, and why.

---

## 2. Summary

| Area | Result |
|---|---|
| Users | Two MVP users: Supervisor and IT (maintenance). Two new future roles plus the Supervisor's expanded role. Five non-user stakeholders. |
| Goals | Three goals kept or narrowed; one goal deferred. |
| Business requirements | Nine kept or narrowed; two deferred. |
| Customer requirements | Seven kept or narrowed; five deferred. |
| Functional requirements | Ten original requirements kept or narrowed; two new requirements added; fourteen deferred. |
| Non-functional requirements | Five kept or narrowed; seven deferred. |
| Success criteria | Five kept or narrowed; four deferred. |
| Scope | Four MVP services; six explicit out-of-scope items; six future capabilities. |
| Open items | Eighteen open items: nine blocking, nine non-blocking. |

---

## 3. Users and Stakeholders

| Area | Original BRD | MVP BRD | Reason |
|---|---|---|---|
| MVP users | Six stakeholder groups: security/control-room operator, safety/operations manager, facility owner, IT/system administrator, auditor/regulator, graduation supervisor and examiners. | Supervisor and IT (maintenance). | The MVP user set follows the project's user definition. The Supervisor monitors safety day to day; IT keeps the platform running. |
| Dashboard audience | Not specified. | Supervisor. | Decision applied. The Factory General Manager remains a future user. |
| Future users | Not separated from current users. | Factory General Manager, QA (Safety Operator), Supervisor with expanded configuration rights. | These roles need facility-wide oversight, ownership of safety logic or approval workflows beyond the MVP. |
| Stakeholders | Six groups, including IT/system administrator. | Security operator, Safety/operations manager, Facility owner, Auditor/regulator, Graduation supervisor and examiners. | IT is now an MVP user, not a separate stakeholder. The graduation role is renamed to avoid confusion with the safety Supervisor. |
| Supervisor expectation | Follows up on violations. | Follows up outside the system; no action record is kept. | The MVP does not record or perform alert actions. |

Naming changes:
- “Security / control-room operator” is shortened to “Security operator” throughout the MVP BRD.
- “Supervisor and examiners” is renamed “Graduation supervisor and examiners” to distinguish it from the safety Supervisor.
- “Supervisor (expanded)” is shown as “Supervisor” in the future-users table, with the expanded rights described in the row.

---

## 4. Business Objectives

### 4.1 Goals

| ID | Original goal | MVP treatment | Reason |
|---|---|---|---|
| G-01 | Detect safety violations as they happen, instead of at audits or after incidents. | Narrowed | The MVP detects access, housekeeping and fire conditions. Missing PPE, work at height and machine proximity are not MVP services. |
| G-02 | Give one unified view of floor activity and facility risk. | Narrowed | One alert interface and one risk dashboard. A live floor view is not included. |
| G-03 | Make AI safety monitoring affordable by reusing existing cameras, with no new cameras or sensors. | Kept | The MVP uses existing cameras. Cost is not quantified. |
| G-04 | Produce the data needed for audits and regulatory reporting. | Deferred | The MVP has no audit or regulatory reporting. |

### 4.2 Business Requirements

| ID | Original requirement | MVP treatment | Reason |
|---|---|---|---|
| BR-01 | Turn existing feeds into structured, timestamped safety events for four violation types. | Narrowed | The four violation types are replaced by access control, housekeeping and fire detection. The risk dashboard aggregates the events. |
| BR-02 | Use existing cameras only, with no new cameras or sensors. | Kept | Unchanged. |
| BR-03 | Provide one central dashboard with live or replayed feeds, an alert list and a facility-wide view. | Narrowed | The MVP provides one alert interface and one risk view. Live and replay feeds are excluded. Alert actions are not recorded. |
| BR-04 | Expose a standard event stream for alerts, dashboards and external systems. | Kept | The event interface is kept. Documentation and versioning are Open item #13. |
| BR-05 | Provide a facility risk picture and reports for audits and regulatory reporting. | Narrowed | The risk picture is kept. Audit and regulatory reports are deferred. |
| BR-06 | Provide an agentic AI assistant that interprets events, answers questions and drafts reports. | Deferred | The assistant is listed as future in the MVP scope description. |
| BR-07 | Keep zones, schedules and rule types configurable rather than coded. | Narrowed | Zones and rule sets are kept. Schedules and user access are not in the MVP. Ownership is Open item #6. |
| BR-08 | Let a facility adopt any subset of services without affecting the platform core. | Narrowed | Services are configured rule sets on one shared platform. User-controlled enable or disable is not in the MVP. Open item #14. |
| BR-09 | Keep high-consequence decisions with humans; the system recommends. | Narrowed | The system does not act on its own. The Supervisor acts outside the system and no action record is kept. Confirm, dismiss and escalate workflows are deferred. |
| BR-10 | Meet privacy and security obligations: role-based access, encryption, redaction and audit logs. | Deferred | The MVP has no role-based access, encryption, redaction or audit log. Privacy and legal review is Open item #7. |
| BR-11 | Deliver a defendable end-to-end graduation demo across model, pipeline, dashboard and reporting. | Narrowed | The working platform and incremental service validation are kept. The demo is Open item #18. Reporting is not included. |

---

## 5. Requirements

### 5.1 Customer Requirements

| ID | Original requirement | MVP treatment | Reason |
|---|---|---|---|
| CR-01 | See safety violations as they happen without watching raw video all day. | Kept | Reworded for access, housekeeping and fire alerts. |
| CR-02 | Get a clear alert with a snapshot or clip as evidence. | Narrowed | Evidence is now one snapshot per alert and is a Must. Open item #4. |
| CR-03 | See all violations and facility risk in one place instead of paper logs and spreadsheets. | Kept | Reworded for the MVP alert interface and risk dashboard. |
| CR-04 | Measure risk by violation type, zone and period. | Narrowed | The MVP measures risk by zone, shift and crew. The data source is Open item #5. |
| CR-05 | Ask questions in plain language and get draft reports. | Deferred | Depends on the agentic assistant. |
| CR-06 | Adopt the system without new cameras or sensors at an affordable cost. | Kept | Existing cameras are kept. Cost and deployment are Open items #8 and #16. |
| CR-07 | Choose only the safety services the site needs. | Deferred | The MVP does not state user-controlled enable or disable of services. |
| CR-08 | Configure cameras, zones, schedules and user access in one place without code changes. | Narrowed | Cameras, zones and rule sets are kept. Schedules and user access are removed. Ownership is Open item #6. |
| CR-09 | Receive traceable evidence and reports that fit OSHA, ISO 45001 and Egyptian law. | Deferred | Audit and regulatory reporting are not in the MVP. |
| CR-10 | Keep decisions with people and record who decided what. | Deferred | The system does not record or perform alert actions. Decision recording is not in the MVP. |
| CR-11 | See a feasible, scoped, end-to-end demo from detection to report. | Deferred | The demo is Open item #18. Reporting is not included. |
| CR-12 | Connect safety events to existing alarm, dashboard or reporting tools through a stable interface. | Kept | The event interface is kept. Documentation and versioning are Open item #13. |

### 5.2 Functional Requirements

| ID | Original requirement | MVP treatment | Reason |
|---|---|---|---|
| FR-01 | Connect to camera streams and video files. | Narrowed | Existing camera feeds are kept. Recorded video support is Open item #10. |
| FR-02 | Detect people and objects in real time. | Kept | Unchanged. |
| FR-03 | Detect missing PPE. | Deferred | Missing PPE is not an MVP service. |
| FR-04 | Detect hazardous-zone intrusion. | Narrowed | Becomes the access-control behavior at monitored entry points and restricted zones. Schedules are removed. The unauthorized-presence method is Open item #1. |
| FR-05 | Detect unprotected work at height. | Deferred | Work at height is future scope. |
| FR-06 | Detect unsafe person-machine proximity. | Deferred | Machine proximity is not an MVP service. |
| FR-07 | Create structured events with evidence. | Narrowed | Structured events are kept. Evidence is one snapshot per alert. Open item #4. |
| FR-08 | Publish a standardized event stream. | Kept | The event interface is kept. |
| FR-09 | Store events and evidence. | Narrowed | Events and the snapshot are stored. Retention is Open item #15. |
| FR-10 | Display live and recorded feeds. | Deferred | Live and replay feed viewing are excluded by constraint MVP-C13. |
| FR-11 | Display filterable alerts. | Narrowed | The alert list is kept. Filtering and search are Open item #11. |
| FR-12 | Display facility overview. | Narrowed | Risk by zone is kept. A floor-plan layout is Open item #12. Priority remains Should. |
| FR-13 | Review and decide on alerts. | Deferred | The Supervisor acts outside the system. The system does not record or perform actions. |
| FR-14 | Compute facility risk indicators. | Kept | Reworded to per-zone, per-shift and per-crew views. The data source is Open item #5. |
| FR-15 | Generate and export audit reports. | Deferred | Audit and regulatory reporting are not in the MVP. |
| FR-16 | Answer questions about events. | Deferred | The agentic assistant is deferred. |
| FR-17 | Interpret and summarize events. | Deferred | The agentic assistant is deferred. |
| FR-18 | Draft reports for human review. | Deferred | The assistant and report drafting are deferred. |
| FR-19 | Configure cameras, zones, schedules and rules. | Narrowed | Cameras, zones and rule sets are kept. Schedules are removed. Ownership is Open item #6. |
| FR-20 | Enable or disable safety services. | Deferred | User-controlled enable or disable is not in the MVP. Open item #14. |
| FR-21 | Enforce role-based access. | Deferred | Role-based access is excluded by constraint MVP-C14. |
| FR-22 | Maintain an audit log. | Deferred | The MVP has no audit log. |
| FR-23 | Redact faces and identities. | Deferred | The MVP has no redaction. Privacy is Open item #7. |
| FR-24 | Replay demo footage. | Deferred | The demo is Open item #18. |
| FR-25 | Not in the original BRD. | New | Fire detection is an MVP service. |
| FR-26 | Not in the original BRD. | New | Housekeeping hazard detection is an MVP service. |

Note: FR-03, FR-05 and FR-06 were not generalized into fire and housekeeping. New identifiers FR-25 and FR-26 keep the original requirements and their traceability intact.

### 5.3 Non-Functional Requirements

| ID | Original requirement | MVP treatment | Reason |
|---|---|---|---|
| NFR-01 | Deliver a violation event to the dashboard within 5 seconds at p95. | Narrowed | Real-time alerting is kept. The latency target is Open item #2. |
| NFR-02 | Meet precision and recall targets for each of the four violation types. | Narrowed | Accuracy targets apply to the MVP services. Targets are Open item #3. |
| NFR-03 | Keep false alerts below the agreed maximum per camera per hour for each violation type. | Narrowed | False-alert targets apply to the MVP services. Targets are Open item #3. |
| NFR-04 | Process the agreed number of concurrent camera streams. | Deferred | Capacity is Open item #9. |
| NFR-05 | Recover automatically from a dropped camera stream. | Deferred | Stream recovery is not stated in the MVP. |
| NFR-06 | Enforce authentication and role-based authorization; encrypt data in transit and at rest. | Deferred | The MVP has no role-based access, authentication requirement or encryption requirement. |
| NFR-07 | Redact faces or identities before display or export. | Deferred | The MVP has no redaction. Privacy is Open item #7. |
| NFR-08 | Let an operator resolve an alert within 2 minutes without model training. | Deferred | The MVP states no usability target. |
| NFR-09 | Add a new rule type or service with one module and no core changes. | Kept | Configuration over the shared platform is kept. |
| NFR-10 | Expose a documented and versioned event interface. | Kept | The event interface is kept. Documentation and versioning are Open item #13. |
| NFR-11 | Run on the demo deployment and one alternate deployment. | Deferred | The deployment model is Open item #8. |
| NFR-12 | Produce reports with the fields required for audit traceability. | Deferred | Audit and regulatory reporting are not in the MVP. |

---

## 6. Success Criteria

| ID | Original criterion | MVP treatment | Reason |
|---|---|---|---|
| S-01 | Each of the four violation types is detected and raised as an event in the demo. | Narrowed | Access control, housekeeping and fire detection each produce an event. The risk dashboard aggregates them. |
| S-02 | Alerts reach the dashboard within the latency target. | Narrowed | Real-time alerting is kept. The target is Open item #2. |
| S-03 | Detection accuracy and false-alert rates meet the agreed targets. | Narrowed | Targets apply to the MVP services. They are Open item #3. |
| S-04 | The demo runs on camera-style footage with no new cameras or sensors. | Narrowed | Validation uses footage from existing cameras. The demo is Open item #18. |
| S-05 | A new zone, schedule or rule is added through configuration only. | Narrowed | Zone and rule configuration are kept. Schedules are not in the MVP. |
| S-06 | An audit report is generated from stored events and exported. | Deferred | Audit and regulatory reporting are not in the MVP. |
| S-07 | The supervisor and examiners accept the end-to-end demo. | Deferred | The demo is Open item #18. |
| S-08 | The assistant answers representative questions and cites the events used. | Deferred | The agentic assistant is deferred. |
| S-09 | The assistant drafts a report for human review before issue. | Deferred | The assistant and report drafting are deferred. |

---

## 7. Scope Changes

### 7.1 Moved Into the MVP

- Access control.
- Housekeeping.
- Fire detection.
- Risk Quantification Dashboard.

These were roadmap items or absent from the original BRD's current scope. They come from the MVP scope description.

### 7.2 Moved Out or Deferred

- Missing PPE detection.
- Work at height safety.
- Unsafe machine proximity.
- Agentic AI assistant.
- Audit and regulatory reports and export.
- Role-based access.
- Privacy controls, including redaction, encryption and audit logs.
- Live and replay feed viewing.
- Alert actions and decision recording.
- Demo replay.

### 7.3 Scope Boundaries

- The six out-of-scope items are unchanged from the MVP scope description: thermal imaging, RFID/UWB/BLE/GPS tags, face recognition, autonomous access denial or machinery shutdown, multi-site deployment, and ERP/WMS integration.
- The six future capabilities are unchanged from the MVP scope description: worker location and zones, agentic assistant, smoke extension, behavioral and unsafe acts, work at height safety, and fall detection.
- The MVP adds a definition of unauthorized presence: a person who is not one of the workers assigned to that section. The detection method is Open item #1.

---

## 8. Constraints and Assumptions Changes

| Change | Detail |
|---|---|
| Added MVP-C12 | The Supervisor reviews alerts and acts outside the system. The system does not record or perform alert actions, and no action record is kept. Confirm, dismiss and escalate workflows remain deferred. |
| Added MVP-C13 | Live and replay feed viewing is not included. |
| Added MVP-C14 | Role-based access is not included. |
| Removed “view-only” wording | Replaced by “acts outside the system.” |
| Added unauthorized-presence definition | A person who is not one of the workers assigned to that section. |
| Added Open item #5 | Per-crew and per-shift data source; default is a shift schedule mapped to zones; blocking. |
| Added Open item #18 | Demo; default is deferred; non-blocking. |
| Changed Open item #4 | Alert evidence is one snapshot per alert, a Must; blocking. |
| Changed Open item #7 | Privacy default is on-premise storage only, no identity features, and legal review before deployment. |
| Removed previous A-07 | The previous “MVP operator role is view-only” assumption is removed. The behavior is now in MVP-C12. |

Assumptions A-01 to A-04 are kept from the original BRD. A-05 and A-06 are carried from the MVP feasibility note.

---

## 9. Open Item Disposition

| Source item | Disposition |
|---|---|
| Q-01 assistant contradiction | Resolved as deferred. BR-06, CR-05, FR-16 to FR-18 and S-08 to S-09 are recorded in this changelog. |
| Q-02 service-set replacement | Resolved by the MVP scope. See BR-01 and section 7. |
| Q-03 fire versus smoke | Resolved. Visual fire is in the MVP; smoke is a future extension. |
| Q-04 access control versus zone intrusion | Resolved. FR-04 covers monitored entry points and restricted zones. |
| Q-05 fixed zones versus worker tracking | Resolved. Fixed restricted zones are in the MVP; worker tracking is future scope. |
| Q-06 reporting | Deferred. CR-09, FR-15, NFR-12 and S-06 are recorded in this changelog. |
| Q-07 Supervisor experience | Resolved by decision. The Supervisor acts outside the system; no action record is kept; FR-13 is deferred. |
| Q-08 evidence | MVP BRD Open item #4. |
| Q-09 privacy and security | MVP BRD Open item #7. Role-based access is excluded by MVP-C14 and recorded as deferred in this changelog. |
| Q-10 configuration ownership | MVP BRD Open item #6. |
| Q-11 event interface documentation | MVP BRD Open item #13. |
| Q-12 naming | Resolved. “Supervisor” is the safety user; “Graduation supervisor and examiners” is the project role. |
| Q-13 numeric targets | MVP BRD Open items #2, #3, #9, #15, #16 and #17; deployment is Open item #8. |
| New: per-crew and per-shift data source | MVP BRD Open item #5. |
| New: demo | MVP BRD Open item #18. |

---

## 10. Decisions Applied

- **Dashboard audience:** Supervisor for the MVP. The Factory General Manager remains a future user.
- **Unauthorized presence:** a person who is not one of the workers assigned to that section. The detection method is Open item #1; the proposed default is presence in a restricted zone. No individual identification is implied.
- **Supervisor actions:** the Supervisor acts on alerts outside the system. The system does not record or perform alert actions, and no action record is kept. Confirm, dismiss and escalate workflows remain deferred.
- **Alert evidence:** one snapshot per alert, a Must. Open item #4.
- **Privacy:** on-premise storage only, no identity features, and legal review before deployment. Open item #7.
- **Feed access:** live and replay feed viewing is not included. MVP-C13.
- **Access control:** role-based access is not included. MVP-C14.

---

## 11. Traceability Summary

The MVP BRD contains:

- 3 goals: G-01, G-02, G-03.
- 9 business requirements: BR-01, BR-02, BR-03, BR-04, BR-05, BR-07, BR-08, BR-09, BR-11.
- 7 customer requirements: CR-01, CR-02, CR-03, CR-04, CR-06, CR-08, CR-12.
- 12 functional requirements: 10 original or narrowed, plus new FR-25 and FR-26.
- 5 non-functional requirements: NFR-01, NFR-02, NFR-03, NFR-09, NFR-10.
- 5 success criteria: S-01 to S-05.
- 14 constraints: MVP-C01 to MVP-C14.
- 6 assumptions: A-01 to A-06.
- 18 open items: 9 blocking and 9 non-blocking.

Deferred from the MVP BRD:

- 1 goal: G-04.
- 2 business requirements: BR-06, BR-10.
- 5 customer requirements: CR-05, CR-07, CR-09, CR-10, CR-11.
- 14 functional requirements: FR-03, FR-05, FR-06, FR-10, FR-13, FR-15, FR-16, FR-17, FR-18, FR-20, FR-21, FR-22, FR-23, FR-24.
- 7 non-functional requirements: NFR-04, NFR-05, NFR-06, NFR-07, NFR-08, NFR-11, NFR-12.
- 4 success criteria: S-06, S-07, S-08, S-09.

All original identifiers are preserved. No identifier was renumbered or reused. FR-25 and FR-26 are new. FR-12 remains the only Should requirement. All other MVP requirements are Must.

---

## 12. Revision Note: MVP BRD v2.0 → v2.1 (BRD / SRS Separation)

In **v2.1** (26 November 2026), the MVP requirements were cleanly split into a pure business document and a companion software specification without renumbering any requirement IDs:

- **Moved to [`docs/srs/srs-mvp.md`](../../srs/srs-mvp.md) (`SRS-MVP-2026-11` v1.0):** All 12 active High-Level Functional Requirements (`FR-01`–`FR-26` active subset, now with short verb-noun titles), 42 atomic Low-Level Functional Requirements (`FR-xx.y`), all 5 active Non-Functional Requirements (`NFR-01`, `NFR-02`, `NFR-03`, `NFR-09`, `NFR-10`), the Conceptual Data Model (Mermaid ERD), and the `BR → CR → FR/NFR` traceability matrix.
- **Added to `brd-mvp.md` v2.1:** As-Is vs. To-Be Business Processes (§5), Operational Business Rules (`OPR-01`–`OPR-06`, §6), Key MVP Risks (§8.3), Business Domain Glossary (§9.2), and Approval table (§9.3).
- **Consistency fixes applied (zero scope expansion):**
  1. Aligned `BR-07`, `CR-08`, and `FR-19` with `Open #5` by including shift-to-zone schedule configuration.
  2. Aligned `FR-04` and the Domain Glossary with `MVP-C02` (non-biometric zone rules, no individual worker identification).
  3. Scoped `FR-12` (`Should`) cleanly to optional visual floor-plan layout (`Open #12`), eliminating overlap with `FR-14` (`Must`).
  4. Added `OPR-02` (alert deduplication/cooldown) and camera connectivity status (`FR-01.3`) to prevent alert flooding and silent camera drops.
  5. Added `OPR-06` (trusted LAN / control-room boundary for configuration access under `MVP-C14`).
  6. Clarified `G-03` MVP measurability via `S-04` (zero new camera/sensor CapEx), keeping numeric commercial TCO in `Open #16`.

