---
doc_id: SRS-MVP-2026-11
title: Software Requirements Specification — MVP (v1.0)
version: "1.0"
status: active
date: 2026-11-26
last_updated: 2026-11-26
owners:
tags:
  - srs
  - mvp
  - functional-requirements
  - non-functional-requirements
---

[← SRS Hub](./README.md) | [Active MVP BRD](../brd/mvp/brd-mvp.md) | [UML Interface Catalog](../diagrams/interfaces.md)

# Software Requirements Specification — MVP

**Project:** AI-Powered Industrial Safety & Surveillance System

| Field | Value |
|---|---|
| Document ID | `SRS-MVP-2026-11` |
| Version | `1.0` |
| Status | Draft for review |
| Date | 26 November 2026 |
| Owner | Muhammed Hany Hamdy AboAlia |
| Source BRD | [`docs/brd/mvp/brd-mvp.md`](../brd/mvp/brd-mvp.md) (`BRD-MVP-2026-11` v2.1) |
| Architecture & Interfaces | [`docs/diagrams/interfaces.md`](../diagrams/interfaces.md) |
| Decisions (ADRs) | [`docs/decisions/README.md`](../decisions/README.md) (`ADR-001`–`ADR-006`) |

---

## 1. Purpose, Scope & References

This SRS specifies the **software-level Functional Requirements (`FR`)**, **Non-Functional Requirements (`NFR`)**, and **Conceptual Data Model** for the MVP of the AI-Powered Industrial Safety & Surveillance System. Every requirement traces directly to business objectives (`BR-*`) and customer needs (`CR-*`) in [`brd-mvp.md`](../brd/mvp/brd-mvp.md) and aligns with the UML 2.x contracts in [`interfaces.md`](../diagrams/interfaces.md).

**ID Conventions:**
- High-level FRs preserve canonical IDs (`FR-01`–`FR-26` active MVP subset; zero renumbering) with a short **verb-noun title**.
- Low-level FRs use `FR-xx.y`, inherit their parent's priority, and state one atomic, testable behavior (`The system shall ...`).

---

## 2. System Overview & MVP Guardrails

The MVP is a **single config-driven software platform** running on existing CCTV/IP camera streams (`IRtspStream`). A real-time computer-vision pipeline detects and tracks people and hazards; a rules engine evaluates three detection services (**Access Control**, **Housekeeping**, **Fire Detection**) into one shared structured event format; a backend stores events and **1 JPEG snapshot per alert**, publishes events via `IStandardEvent`, and powers a single Operator Web UI for view-only alerts, the **Risk Quantification Dashboard**, and direct IT configuration.

**Hard MVP Guardrails (`brd-mvp.md` §8.1):**
- **Existing cameras only (`MVP-C01`, `MVP-C02`):** No new hardware, thermal sensors, RFID/BLE/UWB/GPS tags, or face recognition.
- **View-only alerts & no actuation (`MVP-C03`, `MVP-C12`):** No confirm/dismiss/escalate actions, no action records, and no autonomous door/PLC actuation.
- **No live/replay video & no RBAC (`MVP-C13`, `MVP-C14`):** Operators see 1 snapshot per alert (never raw video streams); no user-account/RBAC subsystem in MVP.

---

## 3. High-Level Functional Requirements

MVP services appear first, followed by shared platform capabilities.

| ID | High-Level FR Title | Priority | Traces to (CR) | Traces to (BR) | Open Item |
|---|---|---|---|---|---|
| **FR-04** | Detect Unauthorized Presence | Must | `CR-01`, `CR-02`, `CR-08` | `BR-01`, `BR-07` | `Open #1` |
| **FR-26** | Detect Housekeeping Hazards | Must | `CR-01`, `CR-02` | `BR-01` | `Open #3` |
| **FR-25** | Detect Visible Fire | Must | `CR-01`, `CR-02` | `BR-01` | `Open #3` |
| **FR-12** | Display Zone Risk Layout | Should | `CR-03`, `CR-04` | `BR-03` | `Open #12` |
| **FR-14** | Compute Facility Risk Views | Must | `CR-03`, `CR-04` | `BR-05` | `Open #5` |
| **FR-01** | Ingest Existing Camera Feeds | Must | `CR-06`, `CR-08` | `BR-01`, `BR-02` | `Open #10` |
| **FR-02** | Detect & Track People and Objects | Must | `CR-01`, `CR-02` | `BR-01` | `Open #3` |
| **FR-07** | Generate Structured Safety Events | Must | `CR-02`, `CR-12` | `BR-01`, `BR-04` | `Open #4` |
| **FR-08** | Publish Standard Event Interface | Must | `CR-12` | `BR-04` | `Open #13` |
| **FR-09** | Store Events & Evidence Snapshots | Must | `CR-02`, `CR-03` | `BR-04`, `BR-05` | `Open #4`, `#15` |
| **FR-11** | Display Real-Time Alert Stream | Must | `CR-01`, `CR-02`, `CR-03` | `BR-03` | `Open #11` |
| **FR-19** | Configure Cameras, Zones, Rules & Schedules | Must | `CR-08` | `BR-07` | `Open #5`, `#6` |

---

## 4. Low-Level Functional Requirements

### 4.1 MVP Services

#### FR-04 — Detect Unauthorized Presence (`Must`)
| ID | Requirement | CR |
|---|---|---|
| **FR-04.1** | The system shall evaluate tracked persons against configured restricted-zone polygons and monitored entry points using non-biometric rules (`MVP-C02`, `Open #1`). | `CR-01` |
| **FR-04.2** | The system shall require a configurable dwell/persistence duration before raising an `access` event to reduce transient false positives. | `CR-01` |
| **FR-04.3** | When an active schedule window is configured for a restricted zone, the system shall evaluate `access` rules only within that window (`Open #1`). | `CR-08` |
| **FR-04.4** | The system shall suppress duplicate `access` events for the same track and zone within a configured cooldown window (`OPR-02`). | `CR-01` |

#### FR-26 — Detect Housekeeping Hazards (`Must`)
| ID | Requirement | CR |
|---|---|---|
| **FR-26.1** | The system shall detect blocked walkways, obstructed egress routes, spills, and clutter within configured housekeeping zones. | `CR-01` |
| **FR-26.2** | The system shall require configurable temporal persistence before raising a `housekeeping` event so brief normal movement does not trigger alerts. | `CR-01` |
| **FR-26.3** | The system shall suppress duplicate `housekeeping` events for the same zone and hazard condition within a configured cooldown window (`OPR-02`). | `CR-01` |

#### FR-25 — Detect Visible Fire (`Must` — Validated First per `MVP-C09`)
| ID | Requirement | CR |
|---|---|---|
| **FR-25.1** | The system shall detect visible fire on live RGB camera feeds without requiring thermal sensors (`MVP-C02`). | `CR-01` |
| **FR-25.2** | The system shall apply configurable confidence and multi-frame debounce thresholds before emitting a `fire` event (`Open #3`). | `CR-01` |
| **FR-25.3** | Upon confirmation of a fire rule trigger, the system shall emit a high-priority `fire` event immediately without waiting for batch aggregation. | `CR-01`, `CR-02` |
| **FR-25.4** | The system shall suppress duplicate `fire` events for the same camera and zone within a configured cooldown window (`OPR-02`). | `CR-01` |

#### FR-12 — Display Zone Risk Layout (`Should` — `Open #12`)
| ID | Requirement | CR |
|---|---|---|
| **FR-12.1** | The system shall display current risk summaries per configured zone in the Risk Quantification Dashboard. | `CR-03` |
| **FR-12.2** | If a visual facility floor-plan layout is enabled (`Open #12`), the system shall overlay per-zone risk indicators onto the layout; otherwise, tabular/chart zone views satisfy MVP. | `CR-03`, `CR-04` |

#### FR-14 — Compute Facility Risk Views (`Must`)
| ID | Requirement | CR |
|---|---|---|
| **FR-14.1** | The system shall aggregate stored safety events into risk summaries grouped by **zone**, **shift**, and **crew**. | `CR-04` |
| **FR-14.2** | The system shall attribute each event to a shift and crew by matching `(zone_id, timestamp)` against configured shift-to-zone schedules (`Open #5`). | `CR-04` |
| **FR-14.3** | When no shift schedule covers an event's timestamp and zone, the system shall still include the event in zone-level risk aggregation without failing (`OPR-05`). | `CR-04` |
| **FR-14.4** | The system shall compute and display directional risk trends over time so the Supervisor can see whether risk is improving or worsening. | `CR-03`, `CR-04` |

---

### 4.2 Shared Platform Capabilities

#### FR-01 — Ingest Existing Camera Feeds (`Must`)
| ID | Requirement | CR |
|---|---|---|
| **FR-01.1** | The system shall connect to existing IP/CCTV camera feeds via live RTSP streams (`IRtspStream`, `Open #10`). | `CR-06` |
| **FR-01.2** | The system shall validate camera stream configuration (URI reachability and format) before activating ingestion. | `CR-08` |
| **FR-01.3** | The system shall track and surface each configured camera's connectivity status (`connecting`, `online`, `offline`, `failed`) to IT / Maintenance. | `CR-06`, `CR-08` |

#### FR-02 — Detect & Track People and Objects (`Must`)
| ID | Requirement | CR |
|---|---|---|
| **FR-02.1** | The system shall run real-time object detection on ingested frames for people, visible fire, and housekeeping hazard classes. | `CR-01` |
| **FR-02.2** | The system shall maintain persistent multi-object track IDs across consecutive frames for rule evaluation. | `CR-01` |
| **FR-02.3** | The system shall attach class label, bounding box, and confidence score to every detection passed to the rules engine. | `CR-02` |

#### FR-07 — Generate Structured Safety Events (`Must`)
| ID | Requirement | CR |
|---|---|---|
| **FR-07.1** | The system shall create one structured safety event in the common MVP schema (`interfaces.md` §6.1) for each confirmed rule trigger. | `CR-02`, `CR-12` |
| **FR-07.2** | Each event shall include `event_id` (UUID), `event_type` (`access` \| `housekeeping` \| `fire`), `timestamp` (ISO-8601 UTC), `camera_id`, `zone_id`, `source`, and `snapshot_ref`. | `CR-02`, `CR-12` |
| **FR-07.3** | The system shall capture and link **strictly one JPEG snapshot** per alert (`OPR-01`, `Open #4`). | `CR-02` |
| **FR-07.4** | The system shall exclude worker identity, biometric fields, alert-action fields, and video clip references from the MVP event payload (`MVP-C02`, `MVP-C12`, `MVP-C13`). | `CR-02` |

#### FR-08 — Publish Standard Event Interface (`Must`)
| ID | Requirement | CR |
|---|---|---|
| **FR-08.1** | The system shall publish newly persisted safety events via the documented `IStandardEvent` HTTP/JSON interface (webhook push and/or polling). | `CR-12` |
| **FR-08.2** | The system shall validate outgoing event payloads against the documented MVP field schema (`Open #13`). | `CR-12` |
| **FR-08.3** | Outbound publications shall emit safety events only and shall never issue physical control or actuation commands (`OPR-03`, `MVP-C03`). | `CR-12` |

#### FR-09 — Store Events & Evidence Snapshots (`Must`)
| ID | Requirement | CR |
|---|---|---|
| **FR-09.1** | The system shall persist structured events idempotently by `event_id` so retries never create duplicate stored alerts. | `CR-02`, `CR-03` |
| **FR-09.2** | The system shall store each alert's single JPEG snapshot in object/blob storage decoupled from the events database, keyed by `snapshot_ref`. | `CR-02` |
| **FR-09.3** | In Edge/Fog topologies (`Open #8`), the system shall buffer events and snapshots locally during central WAN outages and replay them on reconnection. | `CR-01`, `CR-02` |
| **FR-09.4** | The system shall retain stored events and snapshots for the agreed validation and review period (`Open #15`) on-premise (`Open #7`). | `CR-03` |

#### FR-11 — Display Real-Time Alert Stream (`Must`)
| ID | Requirement | CR |
|---|---|---|
| **FR-11.1** | The system shall display detected safety events in a chronological real-time alert list in the Operator Web UI (`Open #11`). | `CR-01`, `CR-03` |
| **FR-11.2** | Each alert entry shall display `event_type`, `timestamp`, camera/zone name, `source`, and its single JPEG evidence snapshot (`CR-02`). | `CR-02` |
| **FR-11.3** | The alert interface shall be strictly **view-only** — providing no confirm, dismiss, escalate, or action-recording controls, and no live/replay video player (`MVP-C12`, `MVP-C13`). | `CR-01`, `CR-02` |

#### FR-19 — Configure Cameras, Zones, Rules & Schedules (`Must`)
| ID | Requirement | CR |
|---|---|---|
| **FR-19.1** | The system shall allow IT / Maintenance to create, edit, and remove camera definitions (`name`, `rtsp_uri`) without code changes. | `CR-08` |
| **FR-19.2** | The system shall allow IT / Maintenance to define named zones with ROI polygons mapped to cameras without code changes. | `CR-08` |
| **FR-19.3** | The system shall allow IT / Maintenance to configure rule-set parameters (confidence, dwell/persistence, cooldown, optional schedule windows) per zone without code changes. | `CR-08` |
| **FR-19.4** | The system shall allow IT / Maintenance to configure shift-to-zone crew mappings (`shift_id`, `crew_id`, `zone_id`, `start_time`, `end_time`, `days_of_week`) for risk aggregation (`Open #5`). | `CR-08` |
| **FR-19.5** | Upon saving a configuration change, the system shall apply or push (`IConfigSync`) the updated configuration to the detection pipeline without requiring redeployment or approval workflows (`Open #6`). | `CR-08` |

---

## 5. Non-Functional Requirements

| ID | Short Title | Requirement | Target / Proposed Default | Verification Method | Traces to |
|---|---|---|---|---|---|
| **NFR-01** | End-to-End Alert Latency | The system shall deliver detected safety events from camera frame capture to the Operator Web UI in real time. | `p95 ≤ 5 s` (`Open #2`) | End-to-end timestamp delta test (`capture → UI render`) | `BR-01`, `BR-03` |
| **NFR-02** | Service Detection Accuracy | Each MVP detection service shall meet the precision and recall targets agreed after baseline validation. | TBD after baseline testing (`Open #3`; fire validated first) | Evaluation against labelled pilot/validation footage | `BR-01` |
| **NFR-03** | False-Alert Ceiling | Each MVP service shall keep false alerts below an agreed maximum per camera per hour. | TBD after baseline testing (`Open #3`) | Continuous multi-hour validation run on site footage | `BR-01`, `BR-09` |
| **NFR-09** | Config-Driven Extensibility | Adding a new zone, rule parameter, or rule set on the shared platform shall require configuration only, with zero core code changes. | 0 core code edits for new zone/rule | Demo adding a new zone & rule live via `IPlatformConfig` (`S-05`) | `BR-07`, `BR-08` |
| **NFR-10** | Documented Event Contract | The outbound event interface (`IStandardEvent`) shall expose a clearly documented payload contract. | Concrete MVP fields in `interfaces.md` §6.1; versioning deferred (`Open #13`) | Schema validation test against external webhook/poll consumer | `BR-04` |

---

## 6. Conceptual Data Model

Aligned 1:1 with the MVP schemas in [`docs/diagrams/interfaces.md`](../diagrams/interfaces.md) §6. Explicitly excludes post-MVP entities (`User`/`Role`, `AlertAction`, `VideoClip`, `AuditReport`).

```mermaid
erDiagram
    CAMERA ||--o{ ZONE : "monitors"
    CAMERA ||--o{ SAFETY_EVENT : "captures"
    ZONE ||--o{ RULE_SET : "governed by"
    ZONE ||--o{ SHIFT_CREW_MAPPING : "scheduled with"
    ZONE ||--o{ SAFETY_EVENT : "occurs in"
    RULE_SET ||--o{ SAFETY_EVENT : "triggers"
    SAFETY_EVENT ||--|| EVIDENCE_SNAPSHOT : "has strictly one"

    CAMERA {
        string camera_id PK
        string name
        string rtsp_uri
        string status
    }

    ZONE {
        string zone_id PK
        string camera_id FK
        string name
        json roi_polygon
        boolean is_restricted
    }

    RULE_SET {
        string rule_id PK
        string zone_id FK
        string service_type
        json parameters
    }

    SHIFT_CREW_MAPPING {
        string shift_id PK
        string crew_id
        string zone_id FK
        time start_time
        time end_time
        string days_of_week
    }

    SAFETY_EVENT {
        uuid event_id PK
        string event_type
        datetime timestamp
        string camera_id FK
        string zone_id FK
        string source
        string snapshot_ref FK
    }

    EVIDENCE_SNAPSHOT {
        string snapshot_ref PK
        string content_type
        string storage_uri
        datetime created_at
    }
```

---

## 7. External Interface Summary

Full UML 2.x ports, protocols, and payload specifications live in **[`docs/diagrams/interfaces.md`](../diagrams/interfaces.md)**.

| Interface | Direction | External Actor / System | Purpose |
|---|---|---|---|
| `IRtspStream` | Inbound | Existing CCTV / IP Cameras | Live RTSP video ingestion (`FR-01`) |
| `IAlertView` | Outbound (UI) | Supervisor | View-only real-time alerts + 1 snapshot (`FR-11`) |
| `IRiskView` | Outbound (UI) | Supervisor | Per-zone, per-shift, per-crew risk summaries (`FR-12`, `FR-14`) |
| `IPlatformConfig` | Bidirectional (UI) | IT / Maintenance | Direct camera, zone, rule, and shift configuration (`FR-19`) |
| `ILocalSiteOps` | Bidirectional (LAN UI) | IT / Maintenance *(Edge/Fog)* | Offline local alerts & camera troubleshooting (`Open #8`) |
| `IStandardEvent` | Outbound (API) | External Alarm / Dashboard Tools | Standardized HTTP/JSON safety event stream (`FR-08`) |

---

## 8. Traceability Matrix

| BR | CR | High-Level FR | NFR | Success Criterion |
|---|---|---|---|---|
| **BR-01** | `CR-01`, `CR-02` | `FR-01`, `FR-02`, `FR-04`, `FR-25`, `FR-26`, `FR-07` | `NFR-01`, `NFR-02`, `NFR-03` | `S-01`, `S-02`, `S-03` |
| **BR-02** | `CR-06` | `FR-01` | — | `S-04` |
| **BR-03** | `CR-01`, `CR-03` | `FR-11`, `FR-12` | `NFR-01` | `S-02` |
| **BR-04** | `CR-12` | `FR-07`, `FR-08`, `FR-09` | `NFR-10` | `S-01` |
| **BR-05** | `CR-03`, `CR-04` | `FR-09`, `FR-14` | — | `S-01` |
| **BR-07** | `CR-08` | `FR-04`, `FR-19` | `NFR-09` | `S-05` |
| **BR-08** | `CR-08` | `FR-19` | `NFR-09` | `S-05` |
| **BR-09** | `CR-02` | `FR-08`, `FR-11` | `NFR-03` | `S-03` |
| **BR-11** | `CR-06` | `FR-04`, `FR-25`, `FR-26`, `FR-14` | `NFR-02`, `NFR-03` | `S-01`, `S-04` |
