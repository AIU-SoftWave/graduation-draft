# System Requirements

[← Requirements Hub](./README.md) | [Factory Tour Checklist](./factory-tour-checklist.md) | [Interface Contracts](../02-architecture/interfaces.md) | [ADRs](../03-decisions/README.md)

This is the **single living specification** for the **AI-Powered Industrial Safety & Surveillance System**. It governs all architecture diagrams, ADRs, research spikes, and implementation tickets. Semester milestones and sprint sequencing are tracked separately in [`docs/05-team-and-workflow/team-playbook.md`](../05-team-and-workflow/team-playbook.md) and GitHub Milestones.

---

## 1. Product Goal & Core Problem

Turn a factory's **existing CCTV/IP cameras** into a real-time safety alert stream and a facility risk dashboard **without buying new cameras or external sensors**.

- **Current pain:** CCTV is only reviewed after incidents; safety monitoring relies on manual walkthroughs and spreadsheets; commercial AI safety platforms are closed and expensive for SMEs.
- **Core deliverable:** One config-driven software platform delivering **4 services** over a shared detection/rules pipeline and a single outbound event schema:
  1. **Fire Detection (`FR-25`)** — visual RGB fire alerting (**validated first** per `MVP-C09`)
  2. **Access Control (`FR-04`)** — non-biometric unauthorized presence in restricted zones
  3. **Housekeeping (`FR-26`)** — blocked walkways/egress routes, spills, and clutter
  4. **Risk Quantification Dashboard (`FR-12`, `FR-14`)** — risk aggregated by zone, shift, and crew

Each detection service is validated incrementally against real site conditions; any underperforming service is descoped with documented rationale without blocking the shared platform (`MVP-C06`, `MVP-C07`). The platform supplements, never replaces, certified fire protection or human safety procedures. See the [ethics and licensing analysis](./ethics-and-licensing-analysis.md).

---

## 2. Users & Operational Flows

Only **2 user roles** exist in the core platform:

| User | What They Do | Boundary |
|---|---|---|
| **Supervisor** | Views real-time safety alerts (with 1 JPEG snapshot each) and reviews risk trends by zone, shift, and crew. | Strictly **view-only** — responds outside the system (radio/floor check). No confirm/dismiss/escalate actions, no live video, no exports. |
| **IT / Maintenance** | Registers camera/video sources (RTSP URIs or local validation clips), draws zone polygons, tunes rule parameters, and maintains shift-to-zone crew schedules without code changes. | Direct configuration access on the trusted factory LAN / control room. No RBAC or approval workflow. |

### Core Flows
1. **Configure:** IT registers a video source → defines zone polygon on a static reference JPEG → sets rule parameters & shift-crew schedule → saves → config syncs to detection pipeline (`IConfigSync`).
2. **Detect & Alert:** Video feed breaches rule → temporal debounce & cooldown pass → system creates structured event + **strictly 1 JPEG snapshot** → Supervisor sees alert in real time (`IAlertView`) and external consumers receive it via `IStandardEvent`.
3. **Quantify Risk:** Events aggregate by zone, shift, and crew (`IRiskView`) using `(zone_id, timestamp)` against shift schedules (unmatched events still count at zone level).
4. **Degrade Gracefully:** Offline/unreadable video sources surface status (`offline`/`failed`) to IT; transient backend or network failures buffer events and snapshots locally in durable SQLite and replay idempotently on recovery.

---

## 3. Hard Guardrails & Business Rules

### 3.1 Constraints (`MVP-C01`–`MVP-C14`)

| ID | Hard Rule |
|---|---|
| **MVP-C01** | Existing cameras only — zero new cameras or external sensors. |
| **MVP-C02** | No thermal imaging, RFID/UWB/BLE/GPS tags, or face recognition/biometrics. |
| **MVP-C03** | No autonomous access denial, PLC actuation, or machinery shutdown (`BR-09`). |
| **MVP-C04** | Single-site deployment only (no multi-site). |
| **MVP-C05** | No ERP, WMS, audit-report exports, or agentic AI/LLM assistant. |
| **MVP-C06** | The shared platform (pipeline, event API, operator UI) is the committed deliverable. |
| **MVP-C07** | Each service is validated incrementally; underperforming services are descoped cleanly. |
| **MVP-C08** | All services run as configured rule sets over one common event format (`BR-07`, `BR-08`). |
| **MVP-C09** | Fire detection has the highest false-positive risk and is **validated first**. |
| **MVP-C10** | Risk dashboard is the most deterministic service; access & housekeeping are standard CV/heuristic classes. |
| **MVP-C11** | Platform services come from real factory safety problems, not a generic feature list. |
| **MVP-C12** | Supervisor alerts are **view-only** — no confirm, dismiss, escalate, or action records. |
| **MVP-C13** | Live and replay video viewing are excluded (1 JPEG snapshot per alert only). |
| **MVP-C14** | No RBAC or user-account management; protect config access at the LAN / control-room boundary. |

### 3.2 Operational Business Rules (`OPR-01`–`OPR-06`)

- **OPR-01 (Single Snapshot):** Every alert carries **strictly 1 JPEG snapshot** (`snapshot_ref`); raw video clips are never stored or served.
- **OPR-02 (Deduplication & Cooldown):** Repeat triggers of the same hazard in the same zone within a configurable cooldown window are suppressed.
- **OPR-03 (Human-Only Response):** The platform informs humans only and never triggers physical hardware or records alert actions.
- **OPR-04 (Fire-First Gate):** Visual fire detection is validated first against site-representative footage before expanding service complexity.
- **OPR-05 (Graceful Shift Attribution):** Shift/crew attribution matches `(zone_id, timestamp)` to configured schedules; missing schedules degrade to zone-only risk.
- **OPR-06 (On-Premise Privacy & LAN Control):** Video stays on-premise with zero biometric/identity fields; config access stays within the trusted factory LAN.

### 3.3 Success Criteria (`S-01`–`S-05`)

- **S-01:** Access, housekeeping, and fire each emit structured events during validation and populate the risk dashboard.
- **S-02:** End-to-end alert latency meets target (`NFR-01`, `p95(T4 − T0) ≤ 5 s`).
- **S-03:** Each validated service meets agreed precision/recall and false-alert thresholds (`Open #3`).
- **S-04:** Validation runs on existing facility cameras (or authorized existing-camera RGB recordings) with zero new camera/sensor hardware purchased.
- **S-05:** Adding a new zone or rule requires configuration only — zero core code edits.

---

## 4. Functional Requirements

Canonical IDs are preserved across specs and architecture contracts ([`interfaces.md`](../02-architecture/interfaces.md)).

### 4.1 Core Services

#### `FR-25` — Detect Visible Fire (`Must` — Validate First)
- **FR-25.1:** Detect visible fire on RGB camera frames without thermal sensors (`MVP-C02`).
- **FR-25.2:** Apply configurable confidence, smoke policy, normalized ROI, N-of-M debounce and cooldown before raising a `fire` event. Initial contract defaults: confidence `0.45`, smoke confidence `0.35`, `smoke_policy: corroborate_only`, debounce `n: 3, m: 5`, cooldown `30 s` (calibrated via `#105` / `Open #3`).
- **FR-25.3:** Emit confirmed `fire` events immediately as high-priority alerts without batch delay.
- **FR-25.4:** Suppress duplicate `fire` events per camera/zone within a configurable cooldown (`OPR-02`).

#### `FR-04` — Detect Unauthorized Presence (`Must`)
- **FR-04.1:** Evaluate tracked persons against configured restricted-zone polygons and monitored entry points using non-biometric rules (`Open #1`).
- **FR-04.2:** Require configurable dwell/persistence duration before raising an `access` event.
- **FR-04.3:** When a zone has an active schedule window, evaluate `access` rules only within that window.
- **FR-04.4:** Suppress duplicate `access` events for the same track and zone within a configurable cooldown (`OPR-02`).

#### `FR-26` — Detect Housekeeping Hazards (`Must`)
- **FR-26.1:** Detect blocked walkways, obstructed egress routes, spills, and clutter within configured housekeeping zones.
- **FR-26.2:** Require configurable temporal persistence before raising a `housekeeping` event so normal walking/passing does not alert.
- **FR-26.3:** Suppress duplicate `housekeeping` events per zone and hazard condition within a configurable cooldown (`OPR-02`).

#### `FR-14` — Compute Facility Risk Views (`Must`)
- **FR-14.1:** Aggregate stored events by **zone**, **shift**, and **crew**.
- **FR-14.2:** Attribute each event to shift and crew by matching `(zone_id, timestamp)` against configured shift schedules (`Open #5`).
- **FR-14.3:** Include unmatched events in zone-level aggregation without failing (`OPR-05`).
- **FR-14.4:** Display directional risk trends over time (improving vs. worsening).

#### `FR-12` — Display Zone Risk Layout (`Should` — `Open #12`)
- **FR-12.1:** Display current risk summaries per configured zone in the Risk Quantification Dashboard.
- **FR-12.2:** Support tabular/chart zone views as the default; overlay onto a facility floor-plan only if enabled (`Open #12`).

### 4.2 Shared Platform Capabilities

#### `FR-01` — Ingest Existing Camera Feeds (`Must`)
- **FR-01.1:** Connect to existing IP/CCTV cameras via live RTSP streams (`source_type: "rtsp"`) or ingest authorized local recorded RGB video files (`source_type: "mp4_file"`) for offline validation and demos (`IRtspStream`, `Open #10`); never expose live/replay playback to operators (`MVP-C13`).
- **FR-01.2:** Validate camera URI format and reachability (or local file readability/decodability) before activating ingestion.
- **FR-01.3:** Track and surface source connectivity/decoder status (`connecting`, `online`, `offline`, `failed`) to IT.

#### `FR-02` — Detect & Track People and Objects (`Must`)
- **FR-02.1:** Run real-time object detection on ingested frames for configured hazard classes (fire/smoke, people, and housekeeping hazards).
- **FR-02.2:** Maintain persistent multi-object track IDs (ByteTrack) for tracking-dependent services (`FR-04`, `FR-26`); fire detection uses configurable temporal confirmation without requiring identity tracking.
- **FR-02.3:** Pass class label, bounding box, and confidence score to the rules engine.

#### `FR-07` — Generate Structured Safety Events (`Must`)
- **FR-07.1:** Emit one structured event in the canonical schema ([`interfaces.md` §4](../02-architecture/interfaces.md)) per confirmed trigger.
- **FR-07.2:** Include `event_id` (UUID), `event_type` (`access` | `housekeeping` | `fire`), `timestamp` (ISO-8601 UTC), `camera_id`, `zone_id`, `source`, and `snapshot_ref`.
- **FR-07.3:** Attach **strictly 1 annotated JPEG snapshot** per alert (`<= 1280x720`, Q80; `OPR-01`, ADR-002). A separate static reference JPEG per source enables ROI configuration, not another alert snapshot.
- **FR-07.4:** Exclude worker identity, biometric fields, alert-action fields, and video clip references (`MVP-C02`, `MVP-C12`, `MVP-C13`).

#### `FR-08` — Publish Standard Event Interface (`Must`)
- **FR-08.1:** Expose newly persisted events via `IStandardEvent` read-only `GET /api/events` (seven-field JSON) with optional outbound webhook delivery. Operator real-time SSE belongs to `IOperatorAPI`.
- **FR-08.2:** Validate outgoing payloads against the documented schema (`Open #13`, [`openapi.yaml`](../02-architecture/openapi.yaml)).
- **FR-08.3:** Emit safety events only — never physical actuation commands (`MVP-C03`).

#### `FR-09` — Store Events & Evidence Snapshots (`Must`)
- **FR-09.1:** Persist events idempotently by `event_id` so retries never create duplicates.
- **FR-09.2:** Store each JPEG in the backend's private local filesystem volume, decoupled from the events DB, exposed via `/api/snapshots/{event_id}.jpg` as `snapshot_ref` (ADR-002).
- **FR-09.3:** Buffer pending events and their JPEGs in AI-local durable SQLite on a persistent volume that survives container restarts or transient backend/network outages, retrying the same `event_id` after recovery.
- **FR-09.4:** Retain events and snapshots on-premise (`Open #7`) for the agreed validation period (`Open #15`).

#### `FR-11` — Display Real-Time Alert Stream (`Must`)
- **FR-11.1:** Render detected safety events in a reverse chronological (newest-first) real-time alert list (`Open #11`); reconcile persisted recent alerts on initial SSE connection, reconnect, and periodically, deduplicating by `event_id`.
- **FR-11.2:** Show `event_type`, `timestamp`, camera/zone name, `source`, and the single JPEG snapshot per alert.
- **FR-11.3:** Keep the alert view strictly **view-only** with zero action buttons and zero video players (`MVP-C12`, `MVP-C13`).

#### `FR-19` — Configure Cameras, Zones, Rules & Schedules (`Must`)
- **FR-19.1:** Create, edit, and remove video sources (`source_type: "rtsp" | "mp4_file"`, `source_uri`, optional `fps_target` 1–30 default 5) without code changes.
- **FR-19.2:** Define named zones with normalized `[0, 1]` ROI polygons mapped to cameras using the static reference frame; no live/replay viewer.
- **FR-19.3:** Configure per-zone rule parameters (e.g., Fire confidence, smoke confidence/policy, debounce, cooldown; Access dwell/schedule; Housekeeping persistence) without code changes.
- **FR-19.4:** Configure shift-to-zone crew mappings (`shift_id`, `crew_id`, `zone_id`, `start_time`, `end_time`, `days_of_week`).
- **FR-19.5:** Sync saved versioned configuration via push (`POST /internal/config`) and AI startup/reconnect pull (`GET /api/config/runtime`) without redeployment or approval workflows (ADR-003).

---

## 5. Non-Functional Requirements

| ID | Area | Requirement | Target / Default | Verification |
|---|---|---|---|---|
| **NFR-01** | Latency | Capture/decode `T0` to React alert + evidence `T4`; separate server telemetry `T0→T3` | Locked `p95(T4 − T0) ≤ 5 s` (ADR-006) | Correlate `T0`–`T4` by `event_id`; `/api/telemetry/latency` backend p50/p95 |
| **NFR-02** | Accuracy | Meet agreed precision & recall per validated detection service | Set after baseline (`Open #3`, Fire first) | Evaluation on labelled site/validation clips |
| **NFR-03** | False Alerts | Keep false alerts below an agreed per-camera/hour ceiling | Set after baseline (`Open #3`) | Multi-hour continuous site footage run |
| **NFR-09** | Extensibility | Adding a zone or rule requires config only | `0` core code edits | Live config demo via `IPlatformConfig` (`S-05`) |
| **NFR-10** | API Contract | Documented, validated outbound event schema (`IStandardEvent`) | Concrete fields ([`interfaces.md` §4](../02-architecture/interfaces.md)) | Automated schema test on consumer |

---

## 6. Conceptual Data Model & External Interfaces

Aligned 1:1 with [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md) (excludes out-of-scope `User`/`Role`, `AlertAction`, `VideoClip`, `AuditReport`).

```mermaid
erDiagram
    CAMERA ||--o{ ZONE : "monitors"
    CAMERA ||--o{ SAFETY_EVENT : "captures"
    ZONE ||--o{ RULE_SET : "governed by"
    ZONE ||--o{ SHIFT_CREW_MAPPING : "scheduled with"
    ZONE ||--o{ SAFETY_EVENT : "occurs in"
    SAFETY_EVENT ||--|| EVIDENCE_SNAPSHOT : "has strictly one"
    SAFETY_EVENT ||--o| EVENT_TELEMETRY : "measured by"

    CAMERA {
        string camera_id PK
        string name
        string source_type
        string source_uri
        float fps_target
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
        string zone_id PK,FK
        string crew_id
        time start_time
        time end_time
        string[] days_of_week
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
    EVENT_TELEMETRY {
        uuid event_id PK,FK
        bigint t0_ms
        bigint t1_ms
        bigint t2_ms
        bigint t3_ms
    }
    CONFIG_PUBLICATION_STATE {
        int id PK
        int config_version
        datetime updated_at
        int last_synced_version
        datetime last_synced_at
        string last_sync_error
    }
```

| Interface | Direction | Actor / External | Purpose |
|---|---|---|---|
| `IRtspStream` | Inbound | Existing CCTV / Video Sources | Read-only video ingestion (`rtsp` or local `mp4_file`, `FR-01`) |
| `IAlertView` | Outbound (UI) | Supervisor | View-only real-time alerts + 1 snapshot (`FR-11`) |
| `IRiskView` | Outbound (UI) | Supervisor | Zone, shift, and crew risk views (`FR-12`, `FR-14`) |
| `IPlatformConfig` | Bidirectional (UI) | IT / Maintenance | Direct source, zone, rule, and shift config (`FR-19`) |
| `IStandardEvent` | Outbound (API) | External Tools | Standard HTTP/JSON safety event stream (`FR-08`) |

---

## 7. Open Decisions (`#1`–`#18`)

### Blocking (`#1`–`#9` — Tracked via ADRs)

| # | Decision / TBD | Status & Binding Rule / Active Default | Tracking ADR |
|---|---|---|---|
| **1** | Access control detection method | *Proposed:* Presence in restricted polygon + dwell + optional schedule (no biometrics) | [`ADR-005`](../03-decisions/adr-005-access-control-method.md) |
| **2** | End-to-end alert latency target | **Closed:** `p95 ≤ 5 s` (`T0→T4`), isolated `event_telemetry` (`T0→T3`) | [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md) |
| **3** | Accuracy & false-alert thresholds | *Proposed:* Lock after Fire-first baseline testing | [`ADR-004`](../03-decisions/adr-004-fire-detection-baseline.md) |
| **4** | Alert evidence format | **Closed:** Strictly 1 annotated JPEG (`<= 1280x720` Q80) per alert + 1 static reference JPEG (`MVP-C13`) | [`ADR-002`](../03-decisions/adr-002-evidence-and-privacy.md) |
| **5** | Shift & crew data source | **Closed:** Shift-to-zone crew schedule table (`FR-14.1–.2`, `FR-19.4`, `OPR-05`); degrades cleanly to zone-only risk when unconfigured | [`ADR-003`](../03-decisions/adr-003-config-and-shift-model.md) |
| **6** | Config ownership & approval | **Closed:** Direct LAN IT configuration, no approval workflow, hybrid `IConfigSync` | [`ADR-003`](../03-decisions/adr-003-config-and-shift-model.md) |
| **7** | On-premise privacy & security | **Closed:** Raw video on-prem only, private local volume behind `ISnapshotPersistence`, zero biometrics, LAN-only config | [`ADR-002`](../03-decisions/adr-002-evidence-and-privacy.md) |
| **8** | Deployment topology | **Closed:** Single-host 4-container Docker Compose (+ GPU override); HTTP contracts allow splitting `ai-detector` to a dedicated edge node later | [`ADR-001`](../03-decisions/adr-001-deployment-topology.md) |
| **9** | Concurrent pilot camera count | **Open:** Benchmark concurrent 1080p stream capacity on target pilot hardware | [`ADR-001`](../03-decisions/adr-001-deployment-topology.md) |

### Non-Blocking Defaults (`#10`–`#18` — Active Unless Overridden)

| # | Topic | Active Default |
|---|---|---|
| **10** | Recorded video ingestion | Support both live RTSP (`source_type: "rtsp"`) and local `.mp4` validation files (`source_type: "mp4_file"`); file inputs remain offline validation/demo tools, never user-facing video playback (`MVP-C13`). |
| **11** | Alert filtering & search | Reverse chronological (newest-first) list only; advanced filtering/search deferred |
| **12** | Floor-plan overlay | Tabular/chart zone risk view; floor-plan optional |
| **13** | Event API versioning | Documented schema fields in [`openapi.yaml`](../02-architecture/openapi.yaml); versioning deferred |
| **14** | End-user service toggle | Services configured via rule sets; no end-user toggle |
| **15** | Data retention window | Retain for pilot validation & evaluation period |
| **16** | Cost / TCO target | Zero new camera/sensor CapEx (`S-04`) |
| **17** | Pilot schedule | Aligned with academic delivery calendar |
| **18** | Demo mode | Local `.mp4` source ingestion (`Open #10`); a user-facing replay/demo video player remains out of scope (`MVP-C13`). |
