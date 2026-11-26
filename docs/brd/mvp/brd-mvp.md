---
doc_id: "BRD-MVP-2026-11"
title: "Business Requirements Document — MVP (v2.1)"
version: "2.1"
status: "active"
date: "2026-11-26"
last_updated: "2026-11-26"
owners:
  - "Muhammed Hany Hamdy AboAlia"
tags:
  - brd
  - mvp
  - requirements
---

[← BRD Hub](../README.md) | [MVP Index](./README.md) | [Changelog](./changelog.md) | [Companion MVP SRS](../../srs/srs-mvp.md)

# Business Requirements Document — MVP

**Project:** AI-Powered Industrial Safety & Surveillance System

| Field | Value |
|---|---|
| Document ID | `BRD-MVP-2026-11` |
| Version | `2.1` |
| Status | Draft for review |
| Date | 26 November 2026 |
| Owner | Muhammed Hany Hamdy AboAlia |
| Reviewer | To be assigned |
| Companion SRS | [`docs/srs/srs-mvp.md`](../../srs/srs-mvp.md) (`SRS-MVP-2026-11` v1.0) |

> [!NOTE]
> **Document Boundary:** This BRD defines **business objectives, users, scope, processes, business rules, customer needs (`CR`), constraints, and open decisions**. Software-level Functional Requirements (`FR`), Non-Functional Requirements (`NFR`), and the Conceptual Data Model live in the companion **[MVP SRS](../../srs/srs-mvp.md)** and **[UML Interface Catalog](../../diagrams/interfaces.md)**.

---

## 1. Executive Summary & Problem Statement

The MVP proves that existing factory camera feeds can be turned into a usable real-time safety alert stream and a facility risk view **without buying new cameras or sensors**. It delivers four services — **access control**, **housekeeping**, **fire detection**, and a **risk quantification dashboard** — as configured rule sets on one shared platform. Each service is validated incrementally against real site conditions; any underperforming service is descoped with a documented reason and revisited later.

| ID | Business Problem | Operational Consequence |
|---|---|---|
| **P1** | Safety monitoring is reactive; CCTV is reviewed after incidents and safety relies on manual checks, paper logs, and spreadsheets. | Violations surface late; compliance and risk data are hard to produce. |
| **P2** | Camera, safety, and operational information are disconnected. | Supervisors have no unified view of floor hazards or facility risk. |
| **P3** | Commercial AI video analytics and AI-ready hardware are closed and expensive. | Small and mid-sized factories cannot adopt them. |

---

## 2. Business Objectives & Success Criteria

### 2.1 Business Goals

| ID | Goal | How MVP Measures It |
|---|---|---|
| **G-01** | Detect access, housekeeping, and fire conditions as they happen instead of after incidents or audits. | `S-01`, `S-02`, `S-03` |
| **G-02** | Provide one unified view of safety alerts and facility risk. | `S-01` |
| **G-03** | Keep AI safety monitoring affordable by reusing existing cameras with zero new camera or sensor CapEx. | `S-04` *(commercial TCO target: Open #16)* |

### 2.2 Business Requirements

| ID | Business Requirement |
|---|---|
| **BR-01** | Convert existing camera feeds into structured, timestamped safety events in real time for access control, housekeeping, and fire detection, and aggregate those events into the risk dashboard. |
| **BR-02** | Operate strictly on existing cameras with no new cameras or external sensors. |
| **BR-03** | Provide one operator interface for alerts and one facility risk view. |
| **BR-04** | Expose a standard outbound event interface that alerts, dashboards, and external tools can consume (`Open #13`). |
| **BR-05** | Provide a facility risk picture by zone, shift, and crew (`Open #5`). |
| **BR-07** | Keep cameras, zones, rule sets, and shift-to-zone schedules configurable without code changes (`Open #5`, `Open #6`). |
| **BR-08** | Deliver all MVP services as configured rule sets on one shared platform rather than separate products (`Open #14`). |
| **BR-09** | Keep high-consequence actions strictly with humans; the system never acts autonomously. |
| **BR-11** | Deliver a working shared platform and validate each MVP service incrementally. |

### 2.3 Success Criteria

| ID | Success Criterion | Traces to |
|---|---|---|
| **S-01** | Access control, housekeeping, and fire detection each produce structured events during validation, and the risk dashboard aggregates them. | `BR-01`, `BR-05` |
| **S-02** | Alerts reach the operator interface in real time within the agreed latency target (`Open #2`). | `BR-01`, `BR-03` |
| **S-03** | Each MVP service meets the accuracy and false-alert thresholds agreed after baseline testing (`Open #3`). | `BR-01`, `BR-09` |
| **S-04** | Validation runs on existing facility cameras with zero new cameras or sensors purchased. | `BR-02`, `BR-11` |
| **S-05** | A new zone or rule is added through configuration alone without code changes. | `BR-07` |

---

## 3. Stakeholders & User Personas

### 3.1 MVP Users

| Persona | Core Needs | Current Pains | MVP Value & Boundary |
|---|---|---|---|
| **Supervisor** | See access, housekeeping, and fire alerts as they happen; track risk by zone, shift, and crew. | Reviews footage after incidents; relies on paper logs and spreadsheets; lacks a single risk picture. | Gets real-time view-only alerts (1 snapshot each) and risk summaries. **Acts outside the system** — no alert action records, live video, or exports in MVP (`MVP-C12`, `MVP-C13`). |
| **IT / Maintenance** | Connect and troubleshoot existing cameras; maintain zones, rules, and shift mappings without coding. | Fragmented tools; high maintenance effort; commercial systems require new hardware or vendor lock-in. | Gets one shared platform on existing cameras and direct configuration access (`Open #6`). No RBAC or user-account management in MVP (`MVP-C14`). |

### 3.2 Future Users (Post-MVP)

| Role | What the Role Adds Beyond MVP |
|---|---|
| **Factory General Manager** | Facility-wide risk oversight, escalated critical events, approval of high-consequence actions, audit/regulatory reports, privacy/security oversight. |
| **QA (Safety Operator)** | Owns safety logic (zones, rule types, thresholds, required PPE) and tunes rule effectiveness over time. |
| **Supervisor (Expanded)** | Fuller configuration rights and in-app alert workflows once approval and RBAC exist. |

### 3.3 Non-User Stakeholders

| Stakeholder | Key Expectation |
|---|---|
| **Security operator** | Sees violations as they happen and reviews alerts. |
| **Safety / operations manager** | Single risk picture to prioritize corrective action. |
| **Facility owner** | Affordable adoption on existing cameras with no new hardware. |
| **Auditor / regulator** | Traceable evidence and compliance reporting *(post-MVP)*. |
| **Graduation supervisor & examiners** | Feasible, cleanly scoped, demonstrable engineering build. |

---

## 4. Scope & Boundaries

### 4.1 In Scope (MVP)

- **Access control:** Detect and log unauthorized presence at monitored entry points and restricted zones using non-biometric, camera-only rules (`Open #1`).
- **Housekeeping:** Flag blocked walkways/egress routes, spills, and clutter that create slip, trip, or obstruction hazards.
- **Fire detection:** Early visual detection of visible fire on existing camera feeds with immediate alerting (validated **first** per `MVP-C09`).
- **Risk Quantification Dashboard:** Aggregate events into per-zone, per-shift, and per-crew risk views and show whether risk is improving (`Open #5`).
- **Shared platform:** Common detection/rules pipeline, standard outbound event interface, and single operator web interface.
- **Configuration without code:** IT configures cameras, zones, rule sets, and shift-to-zone schedules directly (`Open #6`).
- **Incremental validation:** Each service is validated against real site conditions; underperforming services are descoped with documented rationale (`MVP-C07`).

### 4.2 Out of Scope (Strictly Excluded from MVP)

- New cameras or external sensors, thermal imaging, RFID/UWB/BLE/GPS tags, and face recognition/biometrics (`MVP-C01`, `MVP-C02`).
- Autonomous access denial, PLC actuation, or machinery shutdown (`BR-09`, `MVP-C03`).
- Live or replay video viewing (`MVP-C13`).
- In-app alert actions (confirm, dismiss, escalate) or action records (`MVP-C12`).
- Role-based access control (RBAC) or user-account management (`MVP-C14`).
- Audit/regulatory report exports, multi-site deployment, and ERP/WMS integration (`MVP-C04`, `MVP-C05`).

### 4.3 Future Scope (Post-MVP Roadmap)

| Capability | Business Value Added |
|---|---|
| **Worker location & zones** | Tracks workers across zones as they move for dynamic zone and proximity rules. |
| **Agentic AI assistant** | Explains events, answers safety questions, drafts reports, and inspects camera feeds. |
| **Smoke detection extension** | Adds smoke-plume detection to fire monitoring for earlier warning. |
| **Behavioral & unsafe acts** | Detects running, climbing, unsafe positioning, and phone use in hazard zones. |
| **Work at height safety** | Monitors scaffolding/ladders for missing fall protection and unauthorized presence. |
| **Fall detection** | Detects worker falls / down-person events with immediate alerting. |

---

## 5. Business Processes (As-Is vs. To-Be)

| Dimension | As-Is (Current Factory) | To-Be (With MVP) |
|---|---|---|
| **Hazard detection** | Manual walkthroughs; CCTV checked only after an incident. | Continuous automated detection on existing camera feeds. |
| **Alerting & proof** | Verbal radio calls; no structured timestamped proof. | Real-time structured alert with 1 JPEG snapshot in one view. |
| **Risk tracking** | Paper logs and manual spreadsheets updated periodically. | Automated per-zone, per-shift, and per-crew risk dashboard. |
| **Rule changes** | Requires vendor intervention or manual SOP memos. | IT updates zones, rules, and shift mappings via config UI. |

### Core MVP Operational Flows

1. **Site Onboarding & Configuration:** IT registers existing camera RTSP URIs → defines monitored zones → configures rule parameters and shift-to-zone schedules → saves without code changes → platform pushes config to detection pipeline.
2. **Real-Time Hazard Alerting:** Camera feed detects a rule breach (Access, Housekeeping, or Fire) → cooldown/debounce check passes → system creates structured event + 1 JPEG snapshot → alert appears on Supervisor's view-only feed (and publishes to `IStandardEvent`) → Supervisor responds externally (radio, floor check, emergency protocol).
3. **Risk Review:** Supervisor opens Risk Quantification Dashboard → reviews aggregated incident counts and improvement trends by zone, shift, and crew → prioritizes floor follow-up outside the system.
4. **Failure & Fallback Handling:**
   - *Camera offline:* Platform surfaces camera status (`offline`/`failed`) to IT so blind spots on monitored zones are visible.
   - *WAN/central outage (Edge/Fog topologies):* Local site store buffers events/snapshots and serves on-site fallback UI (`ILocalSiteOps`), syncing automatically upon reconnect.
   - *Service underperformance:* If a service fails validation thresholds (starting with Fire), it is descoped with documented rationale without blocking the shared platform (`MVP-C07`).

---

## 6. Business Rules

| ID | Rule Name | Rule Statement | Traces to |
|---|---|---|---|
| **OPR-01** | Single-Snapshot Evidence | Every generated safety alert must carry **strictly one** JPEG snapshot (`snapshot_ref`); raw video clips are never stored or exposed in MVP. | `CR-02`, `MVP-C13`, `Open #4` |
| **OPR-02** | Alert Deduplication & Cooldown | Repeat detections of the same hazard in the same zone within a configurable cooldown window must be suppressed to prevent alert flooding on the view-only list. | `BR-01`, `MVP-C09`, `MVP-C12` |
| **OPR-03** | Human-Only Response | The platform informs humans only; it must never trigger physical locks, relays, PLCs, or machinery shutdowns, and records no alert actions in MVP. | `BR-09`, `MVP-C03`, `MVP-C12` |
| **OPR-04** | Fire-First Validation Gate | Visual fire detection is validated first against site-representative footage; any service failing agreed accuracy/false-alert thresholds is descoped with documented rationale. | `BR-11`, `MVP-C07`, `MVP-C09` |
| **OPR-05** | Shift-to-Zone Attribution | Per-shift and per-crew risk is attributed by matching event `(zone_id, timestamp)` against configured shift schedules; if no schedule matches, the event degrades gracefully to zone-only risk. | `BR-05`, `Open #5` |
| **OPR-06** | On-Premise Privacy & LAN Control | Video remains on-premise with zero biometric/identity fields (`MVP-C02`); because RBAC is excluded (`MVP-C14`), configuration access must be restricted to the trusted factory LAN / control room. | `MVP-C02`, `MVP-C14`, `Open #7` |

---

## 7. Customer Requirements

| ID | Short Title | Customer Need | Priority | Traces to |
|---|---|---|---|---|
| **CR-01** | Real-Time Safety Alerts | See access, housekeeping, and fire alerts as they are detected without watching raw video all day. | Must | `BR-01`, `BR-03` |
| **CR-02** | Snapshot Alert Evidence | Receive a clear alert with one JPEG snapshot per alert to judge the situation quickly (`Open #4`). | Must | `BR-01`, `BR-09` |
| **CR-03** | Unified Safety View | See alerts and per-zone risk in one interface instead of paper logs and spreadsheets. | Must | `BR-03`, `BR-05` |
| **CR-04** | Risk Trends by Dimension | Measure risk by zone, shift, and crew and see whether safety is improving (`Open #5`). | Must | `BR-05` |
| **CR-06** | Existing-Camera Adoption | Adopt the platform on existing cameras without buying new cameras or sensors (`Open #8`, `Open #16`). | Must | `BR-02` |
| **CR-08** | No-Code Site Configuration | Configure cameras, zones, rule sets, and shift-to-zone schedules in one place without code changes (`Open #5`, `Open #6`). | Must | `BR-07` |
| **CR-12** | Standard Event Integration | Connect safety events to external alarm, dashboard, or reporting tools through a standard event interface (`Open #13`). | Must | `BR-04` |

*(Software-level `FR-01`–`FR-26` and `NFR-01`–`NFR-10` derived from these `CR`s are specified in [`docs/srs/srs-mvp.md`](../../srs/srs-mvp.md).)*

---

## 8. Constraints, Assumptions & Key Risks

### 8.1 Constraints (`MVP-C01`–`MVP-C14`)

| ID | Constraint |
|---|---|
| **MVP-C01** | Existing cameras only; no new cameras or external sensors. |
| **MVP-C02** | No thermal imaging, RFID/UWB/BLE/GPS tags, or face recognition/biometrics. |
| **MVP-C03** | No autonomous access denial or machinery shutdown. |
| **MVP-C04** | Single-site deployment only; multi-site is out of scope. |
| **MVP-C05** | No ERP or WMS integration. |
| **MVP-C06** | The shared platform (detection/rules pipeline, event interface, operator interface) is the committed deliverable. |
| **MVP-C07** | Each MVP service is validated incrementally; underperforming services are descoped with documented rationale. |
| **MVP-C08** | Services are configured rule sets over one common event format, not separate products. |
| **MVP-C09** | Fire detection has the highest false-positive risk and is validated first in site-representative conditions. |
| **MVP-C10** | The risk dashboard is the most deterministic service; access control and housekeeping are well-studied detection classes. |
| **MVP-C11** | The MVP service set comes from factory-gathered safety problems, not a generic feature list. |
| **MVP-C12** | Supervisor reviews alerts and acts outside the system; no confirm, dismiss, escalate, or action records exist in MVP. |
| **MVP-C13** | Live and replay video viewing are excluded. |
| **MVP-C14** | Role-based access control (RBAC) is excluded; configuration access is protected at the network/control-room boundary (`OPR-06`). |

### 8.2 Assumptions

| ID | Assumption |
|---|---|
| **A-01** | Existing cameras provide usable video quality and a stable view of monitored areas. |
| **A-02** | The target deployment is one factory pilot or a lab mockup. |
| **A-03** | Representative or labelled footage is available for service validation. |
| **A-04** | Compute is available at the pilot site; final deployment topology is pending (`Open #8`). |
| **A-05** | Each MVP service can be validated incrementally against real site conditions. |
| **A-06** | An underperforming service can be descoped without blocking the shared platform. |

### 8.3 Key MVP Risks

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| **R-01** | Fire false positives (glare, welding sparks, orange vests) | Alert fatigue; supervisors ignore alerts (`MVP-C12`). | Validate fire first (`MVP-C09`), apply temporal debounce & cooldown (`OPR-02`), descope if thresholds fail (`MVP-C07`). |
| **R-02** | Poor lighting, camera angle, or stream drops | Missed hazards or silent blind spots. | Surface camera status (`offline`/`failed`) to IT; define minimum camera guidance during validation. |
| **R-03** | Privacy or worker-trust concerns | Blocked pilot approval. | On-premise storage, zero biometrics (`MVP-C02`), 1 snapshot per alert (`OPR-01`), legal sign-off (`Open #7`). |
| **R-04** | Unbounded scope vs. academic schedule | Core platform misses defense deadline. | Lock MVP guardrails (`MVP-C01`–`MVP-C14`); ship shared platform first (`MVP-C06`). |
| **R-05** | Unauthorized config edits without RBAC | Accidental misconfiguration of safety rules. | Restrict platform/config access to factory LAN / control room (`OPR-06`). |

---

## 9. Open Items, Domain Glossary & Approval

### 9.1 Open Items (`#1`–`#18`)

| # | Open Item | Type | Blocking? | Proposed Default | Tracking ADR |
|---|---|---|---|---|---|
| **1** | Detection method for unauthorized presence | Decision | **Yes** | Presence in a restricted zone + dwell (optional schedule window; no biometrics) | [`ADR-005`](../../decisions/adr-005-access-control-method.md) |
| **2** | Alert latency target | TBD value | **Yes** | `p95 ≤ 5 s` end-to-end until confirmed in validation | [`ADR-006`](../../decisions/adr-006-tech-stack-and-latency.md) |
| **3** | Accuracy & false-alert thresholds | TBD value | **Yes** | Agree after baseline testing (fire validated first) | [`ADR-004`](../../decisions/adr-004-fire-detection-baseline.md) |
| **4** | Alert evidence requirement | Decision | **Yes** | Strictly 1 JPEG snapshot per alert (`Must`) | [`ADR-002`](../../decisions/adr-002-evidence-and-privacy.md) |
| **5** | Per-crew and per-shift data source | Decision | **Yes** | Configured shift-to-zone schedule table (`OPR-05`) | [`ADR-003`](../../decisions/adr-003-config-and-shift-model.md) |
| **6** | Configuration ownership & approval | Decision | **Yes** | IT configures directly; no approval workflow in MVP | [`ADR-003`](../../decisions/adr-003-config-and-shift-model.md) |
| **7** | Privacy and security obligations | Decision | **Yes** | On-premise only, zero biometrics, LAN control, legal review pre-pilot | [`ADR-002`](../../decisions/adr-002-evidence-and-privacy.md) |
| **8** | Deployment model | Decision | **Yes** | Use compute available at pilot site; lock Edge/Fog/Cloud before validation | [`ADR-001`](../../decisions/adr-001-deployment-topology.md) |
| **9** | Capacity & concurrent cameras | TBD value | **Yes** | Match pilot-site cameras; record exact count during validation | [`ADR-001`](../../decisions/adr-001-deployment-topology.md) |
| **10** | Recorded video support | Decision | No | Live RTSP feeds only for MVP | — |
| **11** | Alert filtering and search | Decision | No | Basic chronological alert list; filtering/search post-MVP | — |
| **12** | Facility layout on dashboard | Decision | No | Tabular/chart risk by zone without floor-plan overlay | — |
| **13** | Event interface docs & versioning | Decision | No | Document concrete MVP fields (`interfaces.md` §6.1); defer versioning | — |
| **14** | User-controlled service toggle | Decision | No | All 4 services configured on shared platform; no end-user toggle | — |
| **15** | Event & snapshot retention period | TBD value | No | Retain for validation and review period | — |
| **16** | Cost / affordability target | TBD value | No | Zero new hardware CapEx for MVP (`S-04`); numeric TCO post-MVP | — |
| **17** | Validation start and end dates | TBD value | No | Follow academic schedule; confirm with graduation supervisor | — |
| **18** | Demo mode | Decision | No | Deferred | — |

### 9.2 Business Domain Glossary

| Term | MVP Definition |
|---|---|
| **Unauthorized Presence** | A person detected inside a configured restricted zone or monitored entry point violating non-biometric zone rules (default: presence + dwell, optionally bounded by hours — `Open #1`). Does **not** imply individual worker identification (`MVP-C02`). |
| **Zone** | A named logical area of a facility mapped to a region of interest (ROI polygon) on an existing camera feed. |
| **Safety Event** | A structured, timestamped record emitted when a configured rule triggers (`access`, `housekeeping`, or `fire`), paired with 1 JPEG snapshot. |
| **Alert** | The real-time, view-only presentation of a Safety Event in the Supervisor's operator interface. |
| **Shift / Crew Mapping** | A configured schedule linking a `zone_id` and time window to a `shift_id` and `crew_id` for risk aggregation (`Open #5`). |

### 9.3 Approval & Sign-Off

| Role | Name | Status | Date |
|---|---|---|---|
| Document Owner | Muhammed Hany Hamdy AboAlia | Drafted | 2026-11-26 |
| Technical Reviewer | TBD | Pending | — |
| Graduation Supervisor | TBD | Pending | — |
