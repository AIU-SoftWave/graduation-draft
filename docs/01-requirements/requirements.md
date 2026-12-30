# MVP System Requirements

[← Requirements Hub](./README.md) | [Factory Tour Checklist](./factory-tour-checklist.md) | [Interface Contracts](../02-architecture/interfaces.md) | [ADRs](../03-decisions/README.md)

This is the **single living specification** for the **AI-Powered Industrial Safety & Surveillance System** MVP. It governs all architecture diagrams, ADRs, research spikes, and implementation tickets.

---

## 1. Product Goal & Core Problem

Turn a factory's **existing CCTV/IP cameras** into a real-time safety alert stream and a facility risk dashboard **without buying new cameras or external sensors**.

- **Current pain:** CCTV is only reviewed after incidents; safety monitoring relies on manual walkthroughs and spreadsheets; commercial AI safety platforms are closed and expensive for SMEs.
- **MVP deliverable:** One config-driven software platform delivering **4 services** over a shared detection/rules pipeline and a single outbound event schema:
  1. **Fire Detection (`FR-25`)** — visual RGB fire alerting (**validated first** per `MVP-C09`)
  2. **Access Control (`FR-04`)** — non-biometric unauthorized presence in restricted zones
  3. **Housekeeping (`FR-26`)** — blocked walkways/egress routes, spills, and clutter
  4. **Risk Quantification Dashboard (`FR-12`, `FR-14`)** — risk aggregated by zone, shift, and crew

Each detection service is validated incrementally against real site conditions; any underperforming service is descoped with documented rationale without blocking the shared platform (`MVP-C06`, `MVP-C07`).

---

### 1.1 Semester Delivery Scope

The full MVP above remains the product target; **GP1 is a constrained Fire-only demonstrator**, not a claim that the entire MVP is implemented. This semester split governs acceptance without renumbering or deleting full-MVP requirements.

| Capability | GP1 — first semester | GP2 — extension to full MVP |
|---|---|---|
| Deployment | Single local device; four Compose containers (`ai-detector`, `backend`, `postgres`, `web`), one local input, private backend evidence volume and AI-local retry buffer | Accepted Edge–Cloud split; validate existing cameras and compute capacity on-site (ADR-001) |
| Ingestion (`FR-01`, `Open #10`) | Read one authorized recorded RGB `.mp4` directly; no RTSP server/MediaMTX required | Live RTSP/MediaMTX, reconnect/status and concurrent camera validation |
| Detection | Fire (`FR-25`); configurable confidence, temporal debounce, cooldown and smoke policy per locked contract | Extend to Access (`FR-04`), Housekeeping (`FR-26`) and tracking when validated |
| Events and alerts | `FR-07`–`FR-09`, `FR-11`: canonical seven-field `IStandardEvent` with exactly one JPEG, local persistence, view-only UI, safe retry | Same contract; site topology/fault tolerance and broader hazards |
| Config (`FR-19`) | One source, ROI polygon, Fire rule settings, config sync/hot reload; trusted local access | Live camera management, access/housekeeping rule sets, schedules and shift/crew mappings |
| Risk views (`FR-12`, `FR-14`) | Zone-level risk summary (`GET /api/risk/summary`); shift/crew mapping and extended trends deferred | Zone/shift/crew risk views and trends, subject to site validation |
| Evaluation | Authorized Fire and hard-negative clips; measure recall/precision, false alerts, timing, evidence integrity and event schema | Live site verification, all supported hazards and factory sign-off |

**GP1 input-only exception:** Direct-file ingestion is permitted only for GP1 validation and demonstration. Source clips are controlled, local inputs; they are not recorded by the platform, emitted with alerts, committed to Git, or exposed through a live/replay viewer. All privacy and human-response guardrails (`MVP-C02`, `MVP-C03`, `MVP-C12`–`MVP-C14`, `OPR-01`, `OPR-06`) remain binding.

**Decision boundaries:** Sprint 1 T4 ([#101](https://github.com/AIU-SoftWave/graduation-draft/issues/101), accepted contracts in [#119](https://github.com/AIU-SoftWave/graduation-draft/pull/119)) locks the technology choices, APIs, rule fields and deployment mapping. For GP1, the accepted ADRs 001/002/003/006 and OpenAPI contract supersede earlier draft defaults; their implementation remains separately tracked. Final verification is tracked in [#110](https://github.com/AIU-SoftWave/graduation-draft/issues/110). The prototype supplements, never replaces, certified fire protection or human safety procedures. See the [ethics and licensing analysis](./ethics-and-licensing-analysis.md).

---

## 2. MVP Users & Operational Flows

The roles and flows below describe the full MVP; GP1 implements only the Fire alert, zone-risk and configuration subset in §1.1.

Only **2 user roles** exist in MVP:

| User | What They Do in MVP | Boundary |
|---|---|---|
| **Supervisor** | Views real-time safety alerts (with 1 JPEG snapshot each) and reviews risk trends by zone, shift, and crew. | Strictly **view-only** — responds outside the system (radio/floor check). No confirm/dismiss/escalate actions, no live video, no exports. |
| **IT / Maintenance** | Registers existing camera RTSP URIs, draws zone polygons, tunes rule parameters, and maintains shift-to-zone crew schedules without code changes. | Direct configuration access on the trusted factory LAN / control room. No RBAC or approval workflow in MVP. |

### Core Flows
1. **Configure:** IT adds RTSP camera → defines zone polygon → sets rule parameters & shift-crew schedule → saves → config syncs to detection pipeline (`IConfigSync`).
2. **Detect & Alert:** Camera feed breaches rule → temporal debounce & cooldown pass → system creates structured event + **strictly 1 JPEG snapshot** → Supervisor sees alert in real time (`IAlertView`) and external consumers receive it via `IStandardEvent`.
3. **Quantify Risk:** Events aggregate by zone, shift, and crew (`IRiskView`) using `(zone_id, timestamp)` against shift schedules (unmatched events still count at zone level).
4. **Degrade Gracefully:** Offline cameras surface status (`offline`/`failed`) to IT; in Edge/Fog topologies, WAN drops buffer events/snapshots locally and replay idempotently on reconnect.

---

## 3. Hard MVP Guardrails & Business Rules

### 3.1 Constraints (`MVP-C01`–`MVP-C14`)

| ID | Hard Rule |
|---|---|
| **MVP-C01** | Existing cameras only — zero new cameras or external sensors. |
| **MVP-C02** | No thermal imaging, RFID/UWB/BLE/GPS tags, or face recognition/biometrics. |
| **MVP-C03** | No autonomous access denial, PLC actuation, or machinery shutdown (`BR-09`). |
| **MVP-C04** | Single-site deployment only (no multi-site in MVP). |
| **MVP-C05** | No ERP, WMS, audit-report exports, or agentic AI/LLM assistant in MVP. |
| **MVP-C06** | The shared platform (pipeline, event API, operator UI) is the committed deliverable. |
| **MVP-C07** | Each service is validated incrementally; underperforming services are descoped cleanly. |
| **MVP-C08** | All services run as configured rule sets over one common event format (`BR-07`, `BR-08`). |
| **MVP-C09** | Fire detection has the highest false-positive risk and is **validated first**. |
| **MVP-C10** | Risk dashboard is the most deterministic service; access & housekeeping are standard CV/heuristic classes. |
| **MVP-C11** | MVP services come from real factory safety problems, not a generic feature list. |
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

- **S-01 (Full MVP / GP2):** Access, housekeeping, and fire each emit structured events during validation and populate the risk dashboard. GP1 validates Fire events, the view-only alert stream and zone summaries.
- **S-02:** End-to-end alert latency meets target (`NFR-01`, `p95(T4 − T0) ≤ 5 s`).
- **S-03:** Each validated service meets agreed precision/recall and false-alert thresholds (`Open #3`).
- **S-04 (Full MVP / GP2):** Validation runs on existing facility cameras with zero new camera/sensor hardware purchased. GP1 validates authorized existing-camera RGB recordings without purchasing hardware; this is not live-site validation.
- **S-05:** Adding a new zone or rule requires configuration only — zero core code edits.

---

## 4. Functional Requirements

Canonical IDs are preserved across specs and architecture contracts (`interfaces.md`).

### 4.1 MVP Services

GP1 covers Fire (`FR-25`) and zone-only risk (`FR-12`, `FR-14` zone aggregation); `FR-04`, `FR-26`, shift/crew attribution and extended trends are GP2 requirements. Full-MVP priorities and IDs are retained.

#### `FR-25` — Detect Visible Fire (`Must` — Validate First)
- **FR-25.1:** Detect visible fire on RGB camera frames without thermal sensors (`MVP-C02`): direct recorded input in GP1, live RTSP in GP2.
- **FR-25.2:** Apply configurable confidence, smoke policy, normalized ROI, N-of-M debounce and cooldown before raising a `fire` event. T4 defaults: confidence `0.45`, smoke confidence `0.35`, `smoke_policy: corroborate_only`, debounce `n: 3, m: 5`, cooldown `30 s`; these are starting values, not validated thresholds (#105 / Open #3).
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
- **FR-14.1:** Aggregate stored events by **zone** in GP1; extend to **shift** and **crew** in GP2.
- **FR-14.2:** (GP2) Attribute each event to shift and crew by matching `(zone_id, timestamp)` against configured shift schedules (`Open #5`).
- **FR-14.3:** Include unmatched events in zone-level aggregation without failing (`OPR-05`).
- **FR-14.4:** (GP2) Display directional risk trends over time (improving vs. worsening).

#### `FR-12` — Display Zone Risk Layout (`Should` — `Open #12`)
- **FR-12.1:** Display current risk summaries per configured zone in the Risk Quantification Dashboard.
- **FR-12.2:** Support tabular/chart zone views as the MVP default; overlay onto a facility floor-plan only if enabled (`Open #12`).

### 4.2 Shared Platform Capabilities

#### `FR-01` — Ingest Existing Camera Feeds (`Must`)
- **FR-01.1:** Connect to existing IP/CCTV cameras via live RTSP streams (`IRtspStream`, `Open #10`) in GP2. **GP1 exception:** directly ingest one authorized local `.mp4` as a frame source; no RTSP/MediaMTX or user-visible video playback.
- **FR-01.2:** Validate camera URI format and reachability before activating live ingestion (GP2); for GP1 validate the local input is readable and decodable.
- **FR-01.3:** Track and surface camera connectivity status (`connecting`, `online`, `offline`, `failed`) to IT in GP2; GP1 reports input/decoder failures without implying a live connection.

#### `FR-02` — Detect & Track People and Objects (`Must`)
- **FR-02.1:** Run real-time object detection on ingested frames for visible fire in GP1; extend to people and housekeeping hazards in GP2.
- **FR-02.2:** Maintain persistent multi-object track IDs (ByteTrack in the accepted pipeline design) for tracking-dependent services; GP1 Fire uses configurable temporal confirmation without requiring identity tracking.
- **FR-02.3:** Pass class label, bounding box, and confidence score to the rules engine.

#### `FR-07` — Generate Structured Safety Events (`Must`)
- **FR-07.1:** Emit one structured event in the canonical schema ([`interfaces.md` §6.1](../02-architecture/interfaces.md)) per confirmed trigger.
- **FR-07.2:** Include `event_id` (UUID), `event_type` (`access` | `housekeeping` | `fire`), `timestamp` (ISO-8601 UTC), `camera_id`, `zone_id`, `source`, and `snapshot_ref`.
- **FR-07.3:** Attach **strictly 1 annotated JPEG snapshot** per alert (≤1280×720, Q80; `OPR-01`, ADR-002). A separate static reference JPEG per source enables ROI configuration, not another alert snapshot.
- **FR-07.4:** Exclude worker identity, biometric fields, alert-action fields, and video clip references (`MVP-C02`, `MVP-C12`, `MVP-C13`).

#### `FR-08` — Publish Standard Event Interface (`Must`)
- **FR-08.1:** Expose newly persisted events via `IStandardEvent` read-only `GET /api/events` with seven-field JSON in GP1; webhook integration is a GP2 option. Operator real-time SSE belongs to `IOperatorAPI`.
- **FR-08.2:** Validate outgoing payloads against the documented MVP schema (`Open #13`).
- **FR-08.3:** Emit safety events only — never physical actuation commands (`MVP-C03`).

#### `FR-09` — Store Events & Evidence Snapshots (`Must`)
- **FR-09.1:** Persist events idempotently by `event_id` so retries never create duplicates.
- **FR-09.2:** Store each JPEG in the backend's private local filesystem volume, decoupled from the events DB, exposed via `/api/snapshots/{event_id}.jpg` as `snapshot_ref` (ADR-002).
- **FR-09.3:** GP1 buffers pending events and their JPEGs in AI-local durable SQLite on a persistent Docker volume that survives container recreation on transient backend failure; retry the same `event_id` after recovery. GP2 extends buffering to edge connectivity failures.
- **FR-09.4:** Retain events and snapshots on-premise (`Open #7`) for the agreed validation period (`Open #15`).

#### `FR-11` — Display Real-Time Alert Stream (`Must`)
- **FR-11.1:** Render detected safety events in a reverse chronological (newest-first) real-time alert list (`Open #11`); reconcile persisted recent alerts on initial SSE connection, reconnect and periodically, deduplicating by `event_id`.
- **FR-11.2:** Show `event_type`, `timestamp`, camera/zone name, `source`, and the single JPEG snapshot per alert.
- **FR-11.3:** Keep the alert view strictly **view-only** with zero action buttons and zero video players (`MVP-C12`, `MVP-C13`).

#### `FR-19` — Configure Cameras, Zones, Rules & Schedules (`Must`)
- **FR-19.1:** Create, edit and remove cameras without code changes. GP1 uses one `source_type: "mp4_file"` with a local `source_uri`; GP2 enables `source_type: "rtsp"`. `fps_target` is optional (1–30, default 5); source status is `connecting`, `online`, `offline`, or `failed` per the accepted T4 Camera schema.
- **FR-19.2:** Define named zones with normalized [0,1] ROI polygons mapped to cameras using the static reference frame; no live/replay viewer.
- **FR-19.3:** Configure Fire confidence, smoke confidence/policy, debounce and cooldown per zone in GP1; other rule parameters and schedules extend in GP2.
- **FR-19.4 (GP2):** Configure shift-to-zone crew mappings (`shift_id`, `crew_id`, `zone_id`, `start_time`, `end_time`, `days_of_week`).
- **FR-19.5:** Sync saved versioned configuration via push (`POST /internal/config`) and AI startup/reconnect pull (`GET /api/config/runtime`) without redeployment or approval workflows (ADR-003).

---

## 5. Non-Functional Requirements

| ID | Area | Requirement | Target / Default | Verification |
|---|---|---|---|---|
| **NFR-01** | Latency | Capture/decode `T0` to React alert + evidence `T4`; separate server telemetry `T0→T3` | Locked `p95(T4 − T0) ≤ 5 s` (ADR-006); #110 separately targets pipeline p95 < 1 s and labeled visible onset-to-UI p95 ≤ 5 s | Correlate `T0`–`T4` by `event_id`; `/api/telemetry/latency` backend p50/p95; verify onset labels and client clock alignment; no measured results asserted |
| **NFR-02** | Accuracy | Meet agreed precision & recall per validated detection service | Set after baseline (`Open #3`, Fire first) | Evaluation on labelled site/validation clips |
| **NFR-03** | False Alerts | Keep false alerts below an agreed per-camera/hour ceiling | Set after baseline (`Open #3`) | Multi-hour continuous site footage run |
| **NFR-09** | Extensibility | Adding a zone or rule requires config only | `0` core code edits | Live config demo via `IPlatformConfig` (`S-05`) |
| **NFR-10** | API Contract | Documented, validated outbound event schema (`IStandardEvent`) | Concrete MVP fields (`interfaces.md` §6.1) | Automated schema test on webhook/poll consumer |

---

## 6. Conceptual Data Model & External Interfaces

Aligned 1:1 with [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md) (excludes post-MVP `User`/`Role`, `AlertAction`, `VideoClip`, `AuditReport`).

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

| Interface | Direction | Actor / External | Purpose |
|---|---|---|---|
| `IRtspStream` | Inbound | Authorized local file (GP1) / existing cameras (GP2) | Canonical media boundary; direct `.mp4` in GP1, live RTSP in GP2 (`FR-01`) |
| `IAlertView` | Outbound (UI) | Supervisor | View-only real-time alerts + 1 snapshot (`FR-11`) |
| `IRiskView` | Outbound (UI) | Supervisor | Zone summary in GP1; shift/crew in GP2 (`FR-12`, `FR-14`) |
| `IPlatformConfig` | Bidirectional (UI) | IT / Maintenance | Direct source, zone and Fire rule config; shift config in GP2 (`FR-19`) |
| `ILocalSiteOps` | Bidirectional (LAN) | IT / Maintenance *(Edge/Fog)* | Separate local offline alerts & camera status (GP2 only) |
| `IStandardEvent` | Outbound (API) | External Tools | Standard HTTP/JSON safety event stream (`FR-08`) |

---

## 7. Open Decisions (`#1`–`#18`)

### Blocking (`#1`–`#9` — Tracked via ADRs)

| # | Decision / TBD | Status & Binding Rule / Active Default | Tracking ADR |
|---|---|---|---|
| **1** | Access control detection method | *Proposed:* Presence in restricted polygon + dwell + optional schedule (no biometrics) | [`ADR-005`](../03-decisions/adr-005-access-control-method.md) |
| **2** | End-to-end alert latency target | **Closed:** `p95 ≤ 5 s` (`T0→T4`), isolated `event_telemetry` (`T0→T3`) | [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md) |
| **3** | Accuracy & false-alert thresholds | *Proposed:* Lock after Fire-first baseline testing | [`ADR-004`](../03-decisions/adr-004-fire-detection-baseline.md) |
| **4** | Alert evidence format | **Closed:** Strictly 1 annotated JPEG (`<=1280x720` Q80) per alert + 1 static reference JPEG (`MVP-C13`) | [`ADR-002`](../03-decisions/adr-002-evidence-and-privacy.md) |
| **5** | Shift & crew data source | **Closed:** GP1 delivers zone-level risk only; shift-to-zone crew schedule mapping (`FR-14.1–.2`, `FR-19.4`, `OPR-05`) deferred to GP2 | [`ADR-003`](../03-decisions/adr-003-config-and-shift-model.md) |
| **6** | Config ownership & approval | **Closed:** Direct LAN IT configuration, no approval workflow, hybrid `IConfigSync` | [`ADR-003`](../03-decisions/adr-003-config-and-shift-model.md) |
| **7** | On-premise privacy & security | **Closed:** Raw video on-prem only, private local volume behind `ISnapshotPersistence`, zero biometrics, LAN-only config | [`ADR-002`](../03-decisions/adr-002-evidence-and-privacy.md) |
| **8** | Deployment topology | **Closed:** Edge–Cloud split; instantiated in GP1 as single-device 4-container Docker Compose (+ GPU override) | [`ADR-001`](../03-decisions/adr-001-deployment-topology.md) |
| **9** | Concurrent pilot camera count | **GP1 Baseline (`1` `.mp4` feed);** GP2 multi-camera RTSP capacity benchmarked on pilot hardware | [`ADR-001`](../03-decisions/adr-001-deployment-topology.md) |

### Non-Blocking Defaults (`#10`–`#18` — Active Unless Overridden)

| # | Topic | Active MVP Default |
|---|---|---|
| **10** | Recorded video ingestion | Live RTSP for full MVP; **explicit GP1 exception (`ADR-001`):** `ai-detector` ingests 1 direct local `.mp4` file (`source_type: "mp4_file"`) in GP1, with live RTSP (`FR-01`) activated in GP2; file inputs remain offline validation tools, not viewer playback (`MVP-C13`). |
| **11** | Alert filtering & search | Reverse chronological (newest-first) list only; filtering/search post-MVP |
| **12** | Floor-plan overlay | Tabular/chart zone risk view; floor-plan optional |
| **13** | Event API versioning | Documented MVP payload fields; versioning post-MVP |
| **14** | End-user service toggle | Services configured via rule sets; no end-user toggle |
| **15** | Data retention window | Retain for pilot validation & evaluation period |
| **16** | Cost / TCO target | Zero new camera/sensor CapEx (`S-04`) |
| **17** | Pilot schedule | Aligned with academic delivery calendar |
| **18** | Demo mode | GP1 uses the direct-file input exception (Open #10); a user-facing replay/demo video player remains out of scope (`MVP-C13`). |
