# Business Requirements Document — MVP

**Project:** AI-Powered Industrial Safety & Surveillance System

| Field | Value |
|---|---|
| Document | BRD-MVP-2026-11 |
| Based on | BRD-2026-Q4-001 (original BRD) |
| Scope source of truth | MVP scope description |
| Status | Draft for review |
| Date | 15 November 2026 |
| Owner | Muhammed Hany Hamdy AboAlia |
| Reviewer | TBD |

---

## 1. Purpose and Basis

### 1.1 Purpose

This document restates the original Business Requirements Document so that it matches the MVP the project has reached. It keeps the original requirement identifiers, removes what the MVP does not deliver, and records every material difference for review. The original BRD is not changed.

### 1.2 Problems the MVP Addresses

The MVP still responds to the three original problems:

| ID | Problem | Consequence |
|---|---|---|
| P1 | Safety monitoring is reactive; footage is reviewed after an incident and safety relies on manual checks, paper logs and spreadsheets. | Violations surface late; regulatory data is hard to produce. |
| P2 | Camera, safety and operational information are not connected. | There is no single view of floor activity or facility risk. |
| P3 | Commercial AI video analytics and AI-ready hardware are expensive and closed. | Small and mid-sized facilities cannot adopt them. |

### 1.3 Reading This Document

- Section 2 defines the MVP users, future users and stakeholder expectations.
- Section 3 restates the business goals, business requirements and success criteria.
- Section 4 lists the customer, functional and non-functional requirements kept for the MVP, the new MVP requirements, and everything deferred.
- Section 5 states what is in and out of scope.
- Section 6 lists the MVP limits and assumptions.
- Section 7 records conflicts and open questions.
- Section 8 summarises the changes from the original BRD.

---

## 2. Users and Stakeholders

The MVP user set follows the project's users and roles definition. The MVP is built around two users: the Supervisor and IT (maintenance).

### 2.1 MVP Users

#### Supervisor

- **Role:** monitors workplace safety day to day. The Supervisor receives alerts, reviews risk summaries and follows up on violations. Configuration changes are requested through administrator approval.
- **Expects from the MVP:**
  - real-time alerts when a monitored condition is detected;
  - one place to review alerts;
  - risk summaries by zone, shift and crew;
  - a way to follow up on violations.
- **MVP limits:** the Supervisor can view alerts but cannot act on them or view live or replay feeds. Alert evidence, filtering and search, report export and configuration approval are not confirmed in the MVP and are marked TBD or deferred.

#### IT (maintenance)

- **Role:** keeps the platform running. IT maintains the platform but does not decide what the system monitors.
- **Expects from the MVP:**
  - deploy on existing infrastructure with no added hardware;
  - connect and troubleshoot cameras;
  - monitor system health across streams, services and storage;
  - handle backups and updates;
  - manage user accounts.
- **MVP limits:** existing cameras and no new sensors are in scope. Deployment, health monitoring, backups, updates and user accounts are not described in the MVP and are marked TBD. Because the MVP has no role-based access, user-account management is not available.

### 2.2 Future Users

| Future user | What the role adds |
|---|---|
| Supervisor (expanded) | Continues as the daily operator of the dashboard and alerts, with fuller configuration rights once approval workflows exist. |
| QA (Safety Operator) | A separate user who owns the safety logic: defines zones, rule types, thresholds and required PPE, and tunes rule effectiveness over time. |
| Factory General Manager | Facility-wide oversight: views the risk overview and trends, receives escalated critical events, approves high-consequence actions, reviews audit and regulatory reports, and oversees privacy and security. |

### 2.3 Stakeholders and What They Expect from the MVP

| Stakeholder (original BRD) | Expectation | MVP position |
|---|---|---|
| Security / control-room operator | See violations as they happen and review alerts with evidence. | Alert viewing sits with the Supervisor in the MVP; there is no separate operator role. Evidence is TBD. |
| Safety / operations manager | One risk picture and reports to prioritise action and evidence compliance. | The risk dashboard is in scope. Reports are deferred. |
| Facility owner | Adopt the system without new cameras or sensors at an affordable cost. | Existing cameras are in scope. Cost and scale are TBD. |
| IT / system administrator | One place to configure cameras, zones, schedules and user access. | Configuration of cameras, zones and rules is in scope. Schedules and user access are TBD. |
| Auditor / regulator | Traceable evidence and reports that fit OSHA, ISO 45001 and Egyptian law. | Events are logged. Reports and export are deferred. |
| Supervisor and examiners (graduation) | A feasible, scoped, demonstrable build. | The shared platform and validated services are the deliverable. The demo is TBD. This role is not the same as the safety Supervisor. |

---

## 3. Business Objectives

### 3.1 Business Goals

| ID | MVP business goal | Status | How it changed |
|---|---|---|---|
| G-01 | Detect access, housekeeping and fire conditions as they happen, instead of at audits or after incidents. | Narrowed | The MVP detects the three MVP service conditions. Missing PPE, work at height and machine proximity are not MVP services. |
| G-02 | Give one unified view of alerts and facility risk. | Narrowed | One operator alert view and one risk dashboard. A live floor view is not available. |
| G-03 | Make AI safety monitoring affordable by reusing existing cameras, with no new cameras or sensors. | Kept | Cost is not quantified in the MVP. |
| G-04 | Produce the data needed for audits and regulatory reporting. | Deferred | The MVP has no audit or regulatory reporting. |

### 3.2 Business Requirements

| ID | MVP business requirement | Status | How it changed |
|---|---|---|---|
| BR-01 | Turn existing camera feeds into structured, timestamped safety events in real time for the MVP services: access control, housekeeping and fire detection. The risk dashboard aggregates those events. | Narrowed | The original four violation types are replaced by the MVP service set. Missing PPE and machine proximity are absent; work at height is future scope. |
| BR-02 | Operate on existing cameras only, with no new cameras or sensors. | Kept | The MVP access-control service explicitly uses existing cameras. |
| BR-03 | Provide one operator interface for alerts and one facility risk view. | Narrowed | The MVP does not include live or replay feeds, alert actions, or a live facility layout. Alerts are view-only. |
| BR-04 | Expose a standard event interface that alerts, dashboards and other tools can consume. | Kept | The MVP names an event interface. Documentation and versioning are TBD. |
| BR-05 | Provide a facility risk picture by zone, shift and crew. | Narrowed | Audit and regulatory reports are deferred. |
| BR-06 | Provide an agentic AI assistant that interprets events, answers questions and drafts reports. | Deferred | The MVP scope is contradictory: one part includes the assistant and another lists it as future. See Open questions. |
| BR-07 | Keep zones and rule sets configurable rather than coded. | Narrowed | Schedules and user access are not stated in the MVP. They are TBD. |
| BR-08 | Deliver the MVP services as configured rule sets on one shared platform, not as separate products. | Narrowed | User-controlled enable or disable of services is not stated in the MVP. It is TBD. |
| BR-09 | Do not take autonomous action; access denial and machinery shutdown stay out of scope. | Narrowed | The operator decision workflow is not in the MVP. Alerts are view-only. |
| BR-10 | Meet privacy and security obligations: role-based access, encryption, redaction and audit logs. | Deferred | The MVP has no role-based access, redaction, encryption or audit log. Legal confirmation is needed. |
| BR-11 | Deliver a working shared platform and validate the MVP services incrementally. | Narrowed | An end-to-end demo and reporting are not described in the MVP. They are TBD. |

### 3.3 Success Criteria

| ID | MVP success criterion | Status | How it changed |
|---|---|---|---|
| S-01 | Access control, housekeeping and fire detection each produce an event during validation; the risk dashboard aggregates them. | Narrowed | Replaces the original four violation types. |
| S-02 | Alerts appear immediately; the numeric latency target is TBD. | Narrowed | The original proposed target of 5 seconds at p95 is not confirmed in the MVP. |
| S-03 | Each MVP service meets the accuracy and false-alert thresholds agreed after validation; targets are TBD. | Narrowed | Fire carries the highest false-positive risk. |
| S-04 | Validation uses footage from existing cameras, with no new cameras or sensors. | Narrowed | A demo is not described in the MVP. It is TBD. |
| S-05 | A new zone or rule is added through configuration without code changes. | Narrowed | Schedules are not stated in the MVP. They are TBD. |
| S-06 | An audit report is generated from stored events and exported. | Deferred | No audit reporting in the MVP. |
| S-07 | The Supervisor and examiners accept the end-to-end demo. | Deferred | No end-to-end demo is described in the MVP. |
| S-08 | The assistant answers representative questions about stored events and cites the events used. | Deferred | The assistant is deferred. |
| S-09 | The assistant drafts a report that a manager reviews and edits before issue. | Deferred | The assistant and report drafting are deferred. |

---

## 4. Requirements

### 4.1 Customer Requirements Kept

| ID | MVP customer requirement | Status | Note |
|---|---|---|---|
| CR-01 | See access, housekeeping and fire alerts as they are detected, without watching raw video all day. | Kept | Reworded for the MVP service set. |
| CR-02 | Get a clear alert for each detected condition so I can decide quickly. | Narrowed | Evidence such as a snapshot or clip is not confirmed in the MVP. It is TBD. |
| CR-03 | See alerts and per-zone risk in one place instead of paper logs and spreadsheets. | Kept | Reworded for the MVP interface and risk dashboard. |
| CR-04 | Measure risk by zone, shift and crew, and see whether it is improving. | Narrowed | The original wording used violation type and period; the MVP uses zone, shift and crew. |
| CR-06 | Adopt the system using existing cameras, without buying new cameras or sensors. | Kept | Cost and deployment model are TBD. |
| CR-08 | Configure cameras, zones and rule sets in one place without code changes. | Narrowed | Schedules and user access are not stated in the MVP. They are TBD. |
| CR-12 | Connect safety events to existing tools through a standard event interface. | Kept | Documentation and versioning are TBD. |

### 4.2 Functional Requirements Kept

| ID | MVP functional requirement | Status | Note |
|---|---|---|---|
| FR-01 | Connect to existing camera feeds. | Narrowed | Recorded video files are not stated in the MVP. They are TBD. |
| FR-02 | Detect people and the objects relevant to each enabled rule in camera feeds in real time. | Kept | Reworded to the MVP services. |
| FR-04 | Detect and log unauthorized presence at monitored entry points and restricted zones. | Narrowed | This is the MVP access-control service. The original requirement was hazardous-zone intrusion. Schedules are not in the MVP. |
| FR-07 | Create a structured event for each detected condition, including type, time, camera or zone, and source. | Narrowed | Evidence is not confirmed in the MVP. It is TBD. |
| FR-08 | Publish events through the standard event interface. | Kept | The MVP names this interface. |
| FR-09 | Store events so the operator interface and risk dashboard can retrieve them. | Narrowed | Evidence and retention are not stated in the MVP. They are TBD. |
| FR-11 | Show detected events as alerts in the operator interface. | Narrowed | Filtering and search are not stated in the MVP. They are TBD. |
| FR-12 | Show risk by zone in the risk dashboard. | Narrowed | A facility layout is not stated in the MVP. It is TBD. |
| FR-14 | Aggregate events into per-zone, per-shift and per-crew risk views and show whether risk is improving. | Kept | Reworded to the MVP dashboard. |
| FR-19 | Configure cameras, zones and rule sets without code changes. | Narrowed | Schedules and user access are not stated in the MVP. They are TBD. |

### 4.3 New Functional Requirements

These requirements have no counterpart in the original BRD. They are marked as new and use the next free identifiers.

| ID | MVP functional requirement | Status | Traces to |
|---|---|---|---|
| FR-25 | Detect visible fire on existing camera feeds and raise an alert immediately. | New — not in original BRD | CR-01, CR-02; BR-01 |
| FR-26 | Detect blocked walkways and egress routes, spills and clutter on camera feeds and raise an alert. | New — not in original BRD | CR-01, CR-02; BR-01 |

FR-03, FR-05 and FR-06 were not generalised into fire and housekeeping because they describe distinct deferred detection types. New identifiers keep the original requirements and their traceability intact.

### 4.4 Non-Functional Requirements Kept

| ID | MVP non-functional requirement | Status | Note |
|---|---|---|---|
| NFR-01 | Deliver alerts in real time. | Narrowed | The numeric latency target is TBD. The original proposed 5 seconds at p95 is not confirmed. |
| NFR-02 | Each MVP service meets the accuracy targets agreed after validation. | Narrowed | Targets are TBD. |
| NFR-03 | False alerts stay below an agreed maximum per camera per hour for each MVP service. | Narrowed | Targets are TBD. Fire carries the highest false-positive risk. |
| NFR-09 | Add a new rule or service through configuration on the shared platform without changing the core. | Kept | Reworded to the MVP platform. |
| NFR-10 | Provide a documented and versioned event interface. | Kept | Documentation and versioning are TBD in the MVP. |

### 4.5 Deferred to Later Phases

| ID | Type | Reason |
|---|---|---|
| BR-06 | Business requirement | The assistant is deferred by project direction; the MVP scope is contradictory. |
| BR-10 | Business requirement | The MVP has no role-based access, redaction, encryption or audit log. |
| CR-05 | Customer requirement | Depends on the assistant. |
| CR-07 | Customer requirement | The MVP does not state user-controlled enable or disable of services. |
| CR-09 | Customer requirement | Audit and regulatory reporting are not in the MVP. |
| CR-10 | Customer requirement | Operators cannot act on alerts and decisions are not recorded in the MVP. |
| CR-11 | Customer requirement | No end-to-end demo or replay is described in the MVP. |
| FR-03 | Functional requirement | Missing PPE is not an MVP service. |
| FR-05 | Functional requirement | Work at height is future scope. |
| FR-06 | Functional requirement | Unsafe machine proximity is not an MVP service. |
| FR-10 | Functional requirement | Live and replay feeds are not available in the MVP. |
| FR-13 | Functional requirement | Operators cannot act on alerts in the MVP. |
| FR-15 | Functional requirement | Audit report generation and export are not in the MVP. |
| FR-16 | Functional requirement | The assistant is deferred. |
| FR-17 | Functional requirement | The assistant is deferred. |
| FR-18 | Functional requirement | The assistant and report drafting are deferred. |
| FR-20 | Functional requirement | Service enable or disable is not stated in the MVP. |
| FR-21 | Functional requirement | The MVP has no role-based access. |
| FR-22 | Functional requirement | The MVP has no audit log. |
| FR-23 | Functional requirement | The MVP has no redaction. |
| FR-24 | Functional requirement | Demo replay is not in the MVP. |
| NFR-04 | Non-functional requirement | Capacity and concurrent camera count are not stated in the MVP. |
| NFR-05 | Non-functional requirement | Stream recovery is not stated in the MVP. |
| NFR-06 | Non-functional requirement | Authentication and encryption are not in the MVP. |
| NFR-07 | Non-functional requirement | Redaction is not in the MVP. |
| NFR-08 | Non-functional requirement | A usability target is not stated in the MVP. |
| NFR-11 | Non-functional requirement | Portability and deployment model are not stated in the MVP. |
| NFR-12 | Non-functional requirement | Compliance report fields and reporting are not in the MVP. |
| S-06 | Success criterion | No audit report or export in the MVP. |
| S-07 | Success criterion | No end-to-end demo is described in the MVP. |
| S-08 | Success criterion | The assistant is deferred. |
| S-09 | Success criterion | The assistant and report drafting are deferred. |

---

## 5. Scope

### 5.1 In Scope

- **Access control:** detect and log unauthorized presence at monitored entry points and restricted zones from existing cameras.
- **Housekeeping:** flag blocked walkways and egress routes, spills, and clutter that create slip, trip and obstruction hazards.
- **Fire detection:** early visual detection of visible fire on camera feeds, with immediate alerting.
- **Risk Quantification Dashboard:** aggregate events into per-zone, per-shift and per-crew risk views so managers can see where risk is concentrated and whether it is improving.
- **Shared platform:** a shared detection and rules capability, a standard event interface, and an operator interface.
- **Event-based delivery:** each MVP service is delivered as a configured rule set over one common event format, not as a separate product.
- **Operator alert viewing:** the operator can view alerts. The MVP does not include actions on alerts or live and replay feeds.
- **Configuration:** cameras, zones and rule sets can be configured without code changes.
- **Existing cameras only:** no new cameras or sensors.
- **Incremental validation:** each service is validated against real site conditions. A service that underperforms is descoped with documented rationale and revisited later.

### 5.2 Out of Scope

From the MVP scope:

- Thermal imaging.
- RFID, UWB, BLE or GPS tags.
- Face recognition.
- Autonomous access denial or machinery shutdown.
- Multi-site deployment.
- ERP or WMS integration.

From the MVP project direction:

- Operator actions on alerts, including confirm, dismiss or escalate.
- Live or replay feed viewing.
- Role-based access.
- Audit and regulatory reports and export.
- Agentic AI assistant.
- Alert evidence such as snapshots or clips (TBD).
- Demo replay mode.

Deferred service capabilities:

- Missing PPE detection.
- Work at height safety.
- Unsafe machine proximity.
- Fire and smoke extension beyond visual fire detection.
- Behavioral or unsafe-act detection.
- Fall detection.
- Worker location tracking across zones.

### 5.3 Future Scope

The MVP scope description lists these as future capabilities, not MVP work:

| Future capability | What it adds |
|---|---|
| Worker location and zones | Tracks workers on camera and maps them to explicit zones, as the foundation for zone-based rules and proximity events. |
| Agentic AI assistant | Explains events, answers safety questions and drafts reports, and can also see camera feeds. |
| Fire and smoke detection | Extends fire detection with smoke-plume recognition. |
| Behavioral and unsafe acts | Detects running, climbing, unsafe positioning and phone use in hazard zones. |
| Work at height safety | Monitors work-at-height zones for missing fall protection and unauthorized presence. |
| Fall detection | Detects worker falls and down-person events with immediate alerting. |

---

## 6. Constraints and Assumptions

### 6.1 MVP Constraints

| ID | Constraint | Source |
|---|---|---|
| MVP-C01 | The system uses existing cameras only; no new cameras or sensors are required. | MVP access control; original BRD |
| MVP-C02 | Thermal imaging, RFID, UWB, BLE or GPS tags, and face recognition are not used. | MVP out-of-scope list |
| MVP-C03 | Autonomous access denial and machinery shutdown are not allowed. | MVP out-of-scope list |
| MVP-C04 | The MVP is for a single site; multi-site deployment is not included. | MVP out-of-scope list |
| MVP-C05 | ERP and WMS integration are not included. | MVP out-of-scope list |
| MVP-C06 | The shared platform is the committed deliverable: detection and rules capability, event interface and operator interface. | MVP feasibility note |
| MVP-C07 | Each MVP service is validated incrementally. A service that underperforms is descoped with documented rationale and revisited later. | MVP feasibility note |
| MVP-C08 | Services are configured rule sets over one common event format, not separate products. | MVP scope description |
| MVP-C09 | Fire detection has the highest false-positive risk and is validated first in conditions closest to the target sites. | MVP feasibility note |
| MVP-C10 | The risk dashboard is the most deterministic service. Access control and housekeeping are well-studied detection classes. | MVP feasibility note |
| MVP-C11 | The MVP set comes from safety problems gathered from a factory, not from a generic feature list. | MVP scope description |
| MVP-C12 | The operator can view alerts but cannot act on them or view live or replay feeds in the MVP. | New — MVP project direction |
| MVP-C13 | There is no role-based access in the MVP. | New — MVP project direction |

### 6.2 Assumptions

| ID | Assumption | Source |
|---|---|---|
| A-01 | Existing cameras provide usable video quality and a stable view of the monitored area. | Original BRD |
| A-02 | The target is one facility or a lab mockup. | Original BRD |
| A-03 | Labelled or sample footage is available for validation. | Original BRD |
| A-04 | Compute and the deployment model are available; the final model is TBD. | Original BRD |
| A-05 | Each MVP service can be validated incrementally against real site conditions. | MVP feasibility note |
| A-06 | An underperforming service can be descoped without blocking the shared platform. | MVP feasibility note |
| A-07 | The MVP operator role is view-only. | MVP project direction |

### 6.3 Items Marked TBD

The MVP scope does not state these items. They are left open for confirmation:

- Alert latency target.
- Accuracy and false-alert thresholds.
- Event and evidence retention period.
- Capacity and number of concurrent cameras.
- Deployment model.
- Cost or affordability target.
- Alert evidence requirement, including snapshots or clips.
- Event interface documentation and versioning.
- Report and export requirements.
- Configuration ownership and approval workflow.
- Privacy and security obligations.
- Start and end dates for MVP validation.

---

## 7. Open Questions

These are conflicts or gaps between the original BRD, the MVP scope description and the project's user definition. They are recorded rather than resolved silently.

| # | Conflict or gap | Current treatment |
|---|---|---|
| Q-01 | The MVP scope includes "the assistant" in its in-scope sentence but lists the agentic AI assistant as a future capability. | The assistant is deferred in this document. Confirm which statement governs. |
| Q-02 | The original BRD's four violation types are missing PPE, hazardous-zone intrusion, work at height and unsafe machine proximity. The MVP services are access control, housekeeping, fire detection and the risk dashboard. | The MVP is followed. Missing PPE and machine proximity are deferred; work at height is future scope; fire, housekeeping and access control are added. Confirm this replacement is intentional. |
| Q-03 | The MVP includes fire detection, while its future scope extends fire detection with smoke recognition. | Visual fire detection is in scope. Smoke detection is future scope. Confirm. |
| Q-04 | The original BRD lists access control as a roadmap item and defines FR-04 as hazardous-zone intrusion. The MVP access-control service covers monitored entry points and restricted zones. | FR-04 is kept and narrowed to the MVP access-control behavior. Confirm that entry-point access is covered by this requirement. |
| Q-05 | Access control uses restricted zones, but worker location and zone tracking are listed as future scope. | Fixed restricted zones are assumed for the MVP. Worker tracking across zones is out of scope. Confirm. |
| Q-06 | The original BRD requires audit and regulatory reports; the MVP provides only a risk dashboard. | Reports and export are deferred. Confirm that the risk dashboard does not need to serve as an audit report. |
| Q-07 | The project's user definition says the Supervisor uses live and recorded feeds, detection overlays, alert filtering, alert follow-up and report export. The MVP direction says alerts are view-only with no live or replay feeds. | The MVP direction is followed. The broader Supervisor expectations are treated as future scope. Confirm the intended MVP experience. |
| Q-08 | The original BRD requires alert evidence such as a snapshot or clip. The MVP scope does not mention evidence. | Evidence is marked TBD and is not claimed as an MVP feature. Confirm whether evidence is required. |
| Q-09 | The original BRD requires role-based access, encryption, redaction and audit logs. The MVP has no role-based access and does not describe the other controls. | These controls are deferred. Confirm that this is acceptable for the MVP, given privacy and legal obligations. |
| Q-10 | The MVP has no role-based access, so it is unclear who configures cameras, zones and rules and who approves changes. | Configuration ownership and approval are TBD. Confirm whether IT (maintenance) configures directly in the MVP. |
| Q-11 | The MVP names an event interface, but the original BRD requires it to be documented and versioned. | Documentation and versioning are kept as requirements but marked TBD. Confirm they are part of the MVP. |
| Q-12 | The project's user definition uses "Supervisor" for the safety user, while the original BRD uses "Supervisor and examiners" for the graduation supervisors. | This document uses "Supervisor" for the MVP safety user and names the graduation role separately. Confirm the naming. |
| Q-13 | The MVP scope gives no numbers for latency, accuracy, false alerts, retention, capacity, cost or dates. | All are marked TBD. Confirm the targets before validation. |

---

## 8. Changes from Original BRD

### 8.1 Users and Stakeholders

- **Narrowed to two MVP users:** Supervisor and IT (maintenance), following the project's users and roles definition.
- **Moved to future users:** QA (Safety Operator), Factory General Manager, and the Supervisor's expanded role once approval workflows exist.
- **Stakeholders retained but not treated as MVP users:** security/control-room operator, safety/operations manager, facility owner, auditor/regulator, and the graduation supervisor and examiners.

### 8.2 Business Objectives

- **Kept:** BR-02, BR-04.
- **Narrowed:** BR-01, BR-03, BR-05, BR-07, BR-08, BR-09, BR-11.
- **Deferred:** BR-06 (assistant), BR-10 (privacy and security).
- **Goals:** G-01 and G-02 narrowed, G-03 kept, G-04 deferred.
- **Success criteria:** S-01 to S-05 narrowed, S-06 to S-09 deferred.

### 8.3 Requirements

- **Customer requirements kept:** CR-01, CR-02, CR-03, CR-04, CR-06, CR-08, CR-12.
- **Customer requirements deferred:** CR-05, CR-07, CR-09, CR-10, CR-11.
- **Functional requirements kept:** FR-01, FR-02, FR-04, FR-07, FR-08, FR-09, FR-11, FR-12, FR-14, FR-19.
- **Functional requirements deferred:** FR-03, FR-05, FR-06, FR-10, FR-13, FR-15, FR-16, FR-17, FR-18, FR-20, FR-21, FR-22, FR-23, FR-24.
- **New functional requirements added:** FR-25 (fire detection) and FR-26 (housekeeping hazards), both marked new and not in the original BRD.
- **Non-functional requirements kept:** NFR-01, NFR-02, NFR-03, NFR-09, NFR-10.
- **Non-functional requirements deferred:** NFR-04, NFR-05, NFR-06, NFR-07, NFR-08, NFR-11, NFR-12.

### 8.4 Scope

- **Moved into the MVP:** access control, housekeeping, fire detection and the risk quantification dashboard.
- **Moved out of the MVP:** missing PPE detection, work at height safety, unsafe machine proximity, the agentic assistant, audit and regulatory reports, role-based access, privacy controls, live and replay feeds, alert actions and demo replay.
- **Added scope sections:** explicit in-scope, out-of-scope and future-scope lists.
- **Added constraints:** view-only alerts with no live or replay feeds, and no role-based access.

### 8.5 Still Open

- The assistant contradiction remains unresolved and is logged in Open questions.
- Evidence, reporting, privacy controls, configuration ownership, event interface documentation, and all numeric targets remain TBD.
