---
doc_id: "BRD-MVP-2026-11"
title: "Business Requirements Document — MVP (v2.0)"
version: "2.0"
status: "active"
date: "2026-11-16"
last_updated: "2026-11-26"
owners:
  - "Muhammed Hany Hamdy AboAlia"
tags:
  - brd
  - mvp
  - requirements
---

[← BRD Hub](../README.md) | [MVP Index](./README.md) | [Changelog vs Full BRD](./changelog.md)

# Business Requirements Document — MVP

**Project:** AI-Powered Industrial Safety & Surveillance System

| Field | Value |
|---|---|
| Document | BRD-MVP-2026-11 |
| Version | 2.0 |
| Status | Draft for review |
| Date | 16 November 2026 |
| Owner | Muhammed Hany Hamdy AboAlia |
| Reviewer | To be assigned |

---

## 1. Purpose and MVP Goal

The MVP proves that existing camera feeds can be turned into a usable safety alert stream and a facility risk view without buying new cameras or sensors. It delivers four services — access control, housekeeping, fire detection and a risk quantification dashboard — on one shared platform. Each service is validated incrementally; a service that does not perform is descoped with a documented reason and revisited later.

| ID | Problem | Consequence |
|---|---|---|
| P1 | Safety monitoring is reactive; footage is reviewed after an incident and safety relies on manual checks, paper logs and spreadsheets. | Violations surface late; regulatory data is hard to produce. |
| P2 | Camera, safety and operational information are not connected. | There is no single view of floor activity or facility risk. |
| P3 | Commercial AI video analytics and AI-ready hardware are expensive and closed. | Small and mid-sized facilities cannot adopt them. |

---

## 2. Users and Stakeholders

### 2.1 MVP Users

| Role | What they do | What they get from the MVP |
|---|---|---|
| Supervisor | Monitors workplace safety day to day; reviews alerts and risk summaries; follows up outside the system. | Real-time alerts for access, housekeeping and fire; one interface to review alerts; risk views by zone, shift and crew. |
| IT (maintenance) | Keeps the platform running; connects and troubleshoots cameras; maintains the deployment. | A working shared platform on existing cameras; one place to configure cameras, zones and rules. |

The system does not record or perform alert actions. No action record is kept in the MVP.

### 2.2 Future Users

| Future user | What the role adds |
|---|---|
| Factory General Manager | Facility-wide risk oversight, escalated critical events, approval of high-consequence actions, audit and regulatory reports, privacy and security oversight. |
| QA (Safety Operator) | Owns the safety logic: zones, rule types, thresholds and required PPE; tunes rule effectiveness over time. |
| Supervisor | Fuller configuration rights once approval workflows exist. |

The Supervisor is an MVP user today; the future row describes how the role expands once approval workflows exist.

### 2.3 Stakeholders

| Stakeholder | Expectation |
|---|---|
| Security operator | Sees violations as they happen and reviews alerts. |
| Safety/operations manager | One risk picture and reports to prioritise action. |
| Facility owner | Adoption without new cameras or sensors at an affordable cost. |
| Auditor/regulator | Traceable evidence and reports for compliance. |
| Graduation supervisor and examiners | A feasible, scoped, demonstrable build. |

---

## 3. Business Objectives

### 3.1 Goals

| ID | Goal |
|---|---|
| G-01 | Detect access, housekeeping and fire conditions as they happen, instead of at audits or after incidents. |
| G-02 | Give one unified view of alerts and facility risk. |
| G-03 | Make AI safety monitoring affordable by reusing existing cameras, with no new cameras or sensors. |

### 3.2 Business Requirements

| ID | Requirement |
|---|---|
| BR-01 | Turn existing camera feeds into structured, timestamped safety events in real time for access control, housekeeping and fire detection. The risk dashboard aggregates those events. |
| BR-02 | Operate on existing cameras only, with no new cameras or sensors. |
| BR-03 | Provide one operator interface for alerts and one facility risk view. |
| BR-04 | Expose a standard event interface that alerts, dashboards and other tools can consume (see Open item #13). |
| BR-05 | Provide a facility risk picture by zone, shift and crew (see Open item #5). |
| BR-07 | Keep zones and rule sets configurable rather than coded (see Open item #6). |
| BR-08 | Deliver the MVP services as configured rule sets on one shared platform, not as separate products (see Open item #14). |
| BR-09 | Keep high-consequence actions with people; the system does not act on its own. |
| BR-11 | Deliver a working shared platform and validate the MVP services incrementally. |

---

## 4. Scope

### 4.1 In Scope

- **Access control:** detect and log unauthorized presence at monitored entry points and restricted zones from existing cameras. “Unauthorized presence” means a person who is not one of the workers assigned to that section; the detection method is Open item #1.
- **Housekeeping:** flag blocked walkways and egress routes, spills, and clutter that create slip, trip and obstruction hazards.
- **Fire detection:** early visual detection of visible fire on camera feeds, with immediate alerting.
- **Risk Quantification Dashboard:** aggregate events into per-zone, per-shift and per-crew risk views and show whether risk is improving.
- **Shared platform:** a detection and rules capability, a standard event interface, and an operator interface.
- **Event-based delivery:** each service is a configured rule set over one common event format, not a separate product.
- **Alert review:** the Supervisor reviews alerts in the operator interface and acts outside the system; no action record is kept.
- **Configuration:** cameras, zones and rule sets can be configured without code changes.
- **Existing cameras:** the MVP works with the cameras already on site.
- **Incremental validation:** each service is validated against real site conditions; an underperforming service is descoped with a documented reason and revisited later.

### 4.2 Out of Scope

- Thermal imaging.
- RFID, UWB, BLE or GPS tags.
- Face recognition.
- Autonomous access denial or machinery shutdown.
- Multi-site deployment.
- ERP or WMS integration.

### 4.3 Future Scope

| Capability | What it adds |
|---|---|
| Worker location and zones | Tracks workers on camera and maps them to explicit zones, following workers as they move. |
| Agentic AI assistant | Explains events, answers safety questions and drafts reports, and can also see camera feeds. |
| Smoke detection extension | Adds smoke-plume recognition to the MVP fire service for earlier warning in more conditions. |
| Behavioral and unsafe acts | Detects running, climbing, unsafe positioning and phone use in hazard zones. |
| Work at height safety | Monitors work-at-height zones for missing fall protection and unauthorized presence. |
| Fall detection | Detects worker falls and down-person events with immediate alerting. |

---

## 5. Requirements

### 5.1 Customer Requirements

| ID | Requirement | Priority | Traces to (BR) | Origin |
|---|---|---|---|---|
| CR-01 | See access, housekeeping and fire alerts as they are detected, without watching raw video all day. | Must | BR-01, BR-03 | Original |
| CR-02 | Get a clear alert for each detected condition, with one snapshot per alert, so I can decide quickly (see Open item #4). | Must | BR-01, BR-09 | Narrowed |
| CR-03 | See alerts and per-zone risk in one place instead of paper logs and spreadsheets. | Must | BR-03, BR-05 | Original |
| CR-04 | Measure risk by zone, shift and crew, and see whether it is improving (see Open item #5). | Must | BR-05 | Narrowed |
| CR-06 | Adopt the system using existing cameras, without buying new cameras or sensors (cost and deployment: see Open items #8 and #16). | Must | BR-02 | Original |
| CR-08 | Configure cameras, zones and rule sets in one place without code changes (ownership: see Open item #6). | Must | BR-07 | Narrowed |
| CR-12 | Connect safety events to existing tools through a standard event interface (documentation: see Open item #13). | Must | BR-04 | Original |

### 5.2 Functional Requirements

Service requirements appear first, followed by platform requirements.

| ID | Requirement | Priority | Traces to (BR) | Origin |
|---|---|---|---|---|
| FR-04 | Detect and log unauthorized presence at monitored entry points and restricted zones. “Unauthorized” means a person who is not one of the workers assigned to that section (detection method: see Open item #1). | Must | BR-01, BR-07 | Narrowed |
| FR-26 | Detect blocked walkways and egress routes, spills and clutter on camera feeds and raise an alert. | Must | BR-01 | New |
| FR-25 | Detect visible fire on existing camera feeds and raise an alert immediately. | Must | BR-01 | New |
| FR-12 | Show risk by zone in the risk dashboard (facility layout: see Open item #12). | Should | BR-03 | Narrowed |
| FR-14 | Aggregate events into per-zone, per-shift and per-crew risk views and show whether risk is improving (data source: see Open item #5). | Must | BR-05 | Original |
| FR-01 | Connect to existing camera feeds (recorded video: see Open item #10). | Must | BR-01, BR-02 | Narrowed |
| FR-02 | Detect people and the objects relevant to each enabled rule in camera feeds in real time. | Must | BR-01 | Original |
| FR-07 | Create a structured event for each detected condition, including type, time, camera or zone, and source, with one snapshot per alert (see Open item #4). | Must | BR-01, BR-04 | Narrowed |
| FR-08 | Publish events through the standard event interface. | Must | BR-04 | Original |
| FR-09 | Store events and the snapshot so the operator interface and risk dashboard can retrieve them (retention: see Open item #15; evidence: see Open item #4). | Must | BR-04, BR-05 | Narrowed |
| FR-11 | Show detected events as alerts in the operator interface (filtering and search: see Open item #11). | Must | BR-03 | Narrowed |
| FR-19 | Configure cameras, zones and rule sets without code changes (ownership: see Open item #6). | Must | BR-07 | Narrowed |

### 5.3 Non-Functional Requirements

| ID | Requirement | Priority | Traces to (BR) | Origin |
|---|---|---|---|---|
| NFR-01 | Deliver alerts in real time (latency target: see Open item #2). | Must | BR-01, BR-03 | Narrowed |
| NFR-02 | Each MVP service meets the accuracy targets agreed after validation (targets: see Open item #3). | Must | BR-01 | Narrowed |
| NFR-03 | False alerts stay below an agreed maximum per camera per hour for each MVP service (targets: see Open item #3). | Must | BR-01, BR-09 | Narrowed |
| NFR-09 | Add a new rule or service through configuration on the shared platform without changing the core. | Must | BR-07, BR-08 | Original |
| NFR-10 | Provide a documented and versioned event interface (documentation: see Open item #13). | Must | BR-04 | Original |

---

## 6. Success Criteria

| ID | Criterion | Traces to |
|---|---|---|
| S-01 | Access control, housekeeping and fire detection each produce an event during validation; the risk dashboard aggregates them. | BR-01, BR-05 |
| S-02 | Alerts appear in real time (target: see Open item #2). | BR-01, BR-03 |
| S-03 | Each MVP service meets the accuracy and false-alert thresholds agreed after validation (targets: see Open item #3). | BR-01, BR-09 |
| S-04 | Validation uses footage from existing cameras, with no new cameras or sensors. | BR-02, BR-11 |
| S-05 | A new zone or rule is added through configuration without code changes. | BR-07 |

---

## 7. Constraints and Assumptions

### 7.1 Constraints

| ID | Constraint |
|---|---|
| MVP-C01 | The system uses existing cameras only; no new cameras or sensors. |
| MVP-C02 | Thermal imaging, RFID, UWB, BLE or GPS tags, and face recognition are not used. |
| MVP-C03 | Autonomous access denial and machinery shutdown are not allowed. |
| MVP-C04 | The MVP is for a single site; multi-site deployment is not included. |
| MVP-C05 | ERP and WMS integration are not included. |
| MVP-C06 | The shared platform is the committed deliverable: detection and rules capability, event interface and operator interface. |
| MVP-C07 | Each MVP service is validated incrementally; an underperforming service is descoped with a documented reason and revisited later. |
| MVP-C08 | Services are configured rule sets over one common event format, not separate products. |
| MVP-C09 | Fire detection has the highest false-positive risk and is validated first in conditions closest to the target sites. |
| MVP-C10 | The risk dashboard is the most deterministic service; access control and housekeeping are well-studied detection classes. |
| MVP-C11 | The MVP set comes from safety problems gathered from a factory, not from a generic feature list. |
| MVP-C12 | The Supervisor reviews alerts in the operator interface and acts on them outside the system. The system does not record or perform alert actions, and no action record is kept in the MVP. Confirm, dismiss and escalate workflows remain deferred. |
| MVP-C13 | Live and replay feed viewing is not included. |
| MVP-C14 | Role-based access is not included. |

### 7.2 Assumptions

| ID | Assumption |
|---|---|
| A-01 | Existing cameras provide usable video quality and a stable view of the monitored area. |
| A-02 | The target is one facility or a lab mockup. |
| A-03 | Labelled or sample footage is available for validation. |
| A-04 | Compute is available; the deployment model is not fixed. |
| A-05 | Each MVP service can be validated incrementally against real site conditions. |
| A-06 | An underperforming service can be descoped without blocking the shared platform. |

---

## 8. Open Items

| # | Item | Type | Blocking for MVP? | Proposed default |
|---|---|---|---|---|
| 1 | Detection method for “unauthorized presence” | Decision needed | Yes | Presence in a restricted zone; alternatives are vest/uniform colour or presence outside scheduled hours. |
| 2 | Alert latency target | TBD value | Yes | Use the original proposed p95 target of 5 seconds until confirmed. |
| 3 | Accuracy and false-alert thresholds | TBD value | Yes | Agree after baseline testing; no numeric threshold assumed. |
| 4 | Alert evidence requirement | Decision needed | Yes | One snapshot per alert (Must). |
| 5 | Per-crew and per-shift data source | Decision needed | Yes | Shift schedule mapped to zones. |
| 6 | Configuration ownership and approval | Decision needed | Yes | IT (maintenance) configures directly; no approval workflow in the MVP. |
| 7 | Privacy and security obligations | Decision needed | Yes | On-premise storage only; no identity features; legal review before deployment. |
| 8 | Deployment model | Decision needed | Yes | Use the compute available at the pilot site; confirm the final model before validation. |
| 9 | Capacity and concurrent cameras | TBD value | Yes | Use the cameras available at the pilot site; record the count during validation. |
| 10 | Recorded video support | Decision needed | No | Live camera feeds only for the MVP. |
| 11 | Alert filtering and search | Decision needed | No | Basic alert list only; filtering and search later. |
| 12 | Facility layout on the dashboard | Decision needed | No | Risk by zone without a floor-plan layout. |
| 13 | Event interface documentation and versioning | Decision needed | No | Document the event fields the MVP uses; defer versioning. |
| 14 | User-controlled service enable or disable | Decision needed | No | All four services configured on the shared platform; no end-user toggle. |
| 15 | Event and evidence retention period | TBD value | No | Keep events for the validation and review period. |
| 16 | Cost or affordability target | TBD value | No | No numeric cost target for the MVP. |
| 17 | Validation start and end dates | TBD value | No | Follow the academic schedule; confirm dates with the supervisor. |
| 18 | Demo | Decision needed | No | Deferred. |
