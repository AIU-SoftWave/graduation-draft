# Level 2: Component Diagrams (UML 2.5) — GP1 Blueprints

Clean Draw.io UML 2.5 component blueprints for the two GP1 runtime services, mapped 1-to-1 to Sprint 2 tasks under [`#106`](https://github.com/AIU-SoftWave/graduation-draft/issues/106) and [`#107`](https://github.com/AIU-SoftWave/graduation-draft/issues/107). Update these diagrams in place inside `#129` / `#132` if any internal module shifts during implementation.

| Container | Diagram (`.drawio.svg`) | Parent Epic & Tasks |
|---|---|---|
| **AI Detection Service** (`src/ai-detector/`) | [`ai-detector-components.drawio.svg`](./ai-detector-components.drawio.svg) | `#106` (`#100`, `#99`, `#130`–`#132`) |
| **Backend API** (`src/backend/`, ASP.NET Core) | [`backend-api-components.drawio.svg`](./backend-api-components.drawio.svg) | `#107` (`#126`–`#129`) |

### AI Detection Service

![Level 2: AI Detection Service Components](./ai-detector-components.drawio.svg)

`Pipeline Runner` orchestrates the runtime loop by consuming five decoupled provider contracts: `IFrameStream` (`Frame Ingestor`), `IObjectDetector` (`Object Detector`), `IRuleEvaluator` (`Rules Engine`), `IRuleConfig` (`Config Manager`), and `IAlertEmit` (`Event Publisher`).

### Backend API (ASP.NET Core — GP1)

![Level 2: Backend API Components](./backend-api-components.drawio.svg)

**Source of truth:** [`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md).  
**Canonical interface contracts:** [`../interfaces.md`](../interfaces.md).  
**Parent container view:** [`../03-containers/README.md`](../03-containers/README.md).

## GP1 Responsibility Mapping

The reference tables below summarize full-MVP component responsibilities across Edge and Central tiers. The [accepted T4 contracts](https://github.com/AIU-SoftWave/graduation-draft/pull/119) and [Level 1 container mapping](../03-containers/README.md#gp1-single-device-mapping) map those responsibilities onto the GP1 4-container stack:

| GP1 interface | L2 responsibility / mapping |
|---|---|
| `IRtspStream` | Ingestion component; direct local file in GP1, live RTSP in GP2 |
| `IAlertView` / `IRiskView` / `IPlatformConfig` | Operator UI delegates to `IOperatorAPI`; Fire alert SSE `GET /api/events/stream` plus recent-list recovery, zone risk and config only |
| `IEventSync` / `ILocalBuffer` | Event Sync Worker and persistent SQLite + pending JPEG volume owned by `ai-detector`; backend Event Sync Receiver accepts multipart event + JPEG idempotently |
| `IConfigSync` | Config Service and AI config manager; push `POST /internal/config`, pull `GET /api/config/runtime` at startup/reconnect |
| `IEventPersistence` | Event Repository → PostgreSQL, backend only; separate telemetry |
| `ISnapshotPersistence` | Snapshot Storage Client → backend `LocalSnapshotStore` private volume |
| `IStandardEvent` | Standard Event Publisher; external read-only `GET /api/events` with seven-field JSON |

The detector, Rules Engine (`IRuleEvaluator` → `FireRule`) and Event Sync Worker are responsibilities within `ai-detector` in GP1; `IDetectionIngest` and `IRuleConfig` become internal handoffs, not new network APIs. Separate site UI/`ILocalSiteOps`, shift/crew, access and housekeeping remain GP2. Implementation-level L2 detail should evolve alongside code; no speculative new L2 diagrams are required for this high-level GP1 deliverable.

## UML 2.5 Notation

Diagrams in this directory follow the **Draw.io UML 2.5 (`.drawio.svg`)** standard — drafted as clean pre-Sprint blueprints right before Sprint coding (once contracts are locked) and updated in place as-built inside `#129` / `#132` (and GP2 service epics):

- **Boundary ports:** Every interface crossing a `<<container>>` boundary attaches to a white/blue port square on the container border.
- **Assembly connectors:** Ball-and-socket lollipop (`O`) / socket (`(`) connectors with the socket on the requiring consumer and the lollipop on the providing service or store, using strict 90° orthogonal routing.
- **Internal delegation:** Solid orthogonal lines bind boundary ports directly to the internal components that realize or consume them.
- **Black-box discipline:** Interfaces are modeled as ball-and-socket connectors rather than fake component boxes; owned tables and object collections are listed inside `<<database>>` labels.

---

## 1. Edge Node / AI Detection Service Reference (Level 2)

Zooms into the **AI Detection Service** and GP2 **Edge Backend** from the [Level 1 container view](../03-containers/README.md). Raw video stays on site; only structured events and single alert snapshots sync upstream.

> **GP1 vs. GP2 ownership:** The two tables below document the full-MVP **GP2 Edge–Cloud split** (where **Edge Backend** runs as a separate container). In **GP1**, there is no separate Edge Backend — all six components in [`ai-detector-components.drawio.svg`](./ai-detector-components.drawio.svg) (including `Pipeline Runner`, `Rules Engine` with `FireRule`, `Config Manager`, and `Event Publisher`) run inside `ai-detector` (`src/ai-detector/`).

### AI Detection Service Components (GP2 Edge–Cloud Split)

| Component | Responsibility | Internal / Boundary Interfaces | Traces to |
|---|---|---|---|
| **RTSP Ingestion** | Connects to existing live RTSP camera feeds and decodes frames on site; no new cameras or sensors. | Requires `IRtspStream` (via port), requires `IObjectDetector` | FR-01, MVP-C01, Open #10 |
| **Object Detector** | Runs self-hosted fine-tuned YOLO detection on decoded frames for people and rule-relevant objects. | Provides `IObjectDetector`, requires `IObjectTracker` | FR-02 |
| **Multi-Object Tracker** | Maintains object tracks across frames using ByteTrack and forwards tracks and detections to Edge Backend. | Provides `IObjectTracker`, requires `IDetectionIngest` (via port) | FR-02 |

### Edge Backend Components (GP2 Edge–Cloud Split; Co-Located in `ai-detector` for GP1)

| Component | Responsibility | Internal / Boundary Interfaces | Traces to |
|---|---|---|---|
| **Local API & Rule Dispatcher** | Receives tracks/detections from AI Detection Service, dispatches them to enabled `IRuleEvaluator` plug-ins, serves local alerts/config to Local Edge UI, and persists events + snapshots to Edge Local Store. | Provides `IDetectionIngest`, `ILocalEdgeAPI` (via ports); requires `IRuleEvaluator`, `IRuleConfig`, `ILocalBuffer` | FR-07, CR-06, Open #6, Open #8 |
| **Access Rule (`AccessRule`)** | Evaluates unauthorized presence in monitored entry points and restricted zones using active zone/rule configuration (GP2 plug-in). | Provides `IRuleEvaluator`, requires `IRuleConfig` | FR-04, BR-07, MVP-C08, Open #1 |
| **Housekeeping Rule (`HousekeepingRule`)** | Evaluates blocked walkways, egress routes, spills, and clutter hazards using active zone/rule configuration (GP2 plug-in). | Provides `IRuleEvaluator`, requires `IRuleConfig` | FR-26, BR-07, MVP-C08 |
| **Fire Rule (`FireRule`)** | Evaluates visible fire detections for immediate alerting using active zone/rule configuration (implemented in `ai-detector` Rules Engine for GP1; moves to Edge Backend under GP2 Edge–Cloud split). | Provides `IRuleEvaluator`, requires `IRuleConfig` | FR-25, BR-07, MVP-C08, MVP-C09 |
| **Config Manager** | Receives camera, zone, and rule-set updates from Central Backend API and serves active configuration to the dispatcher and rule sets (configuration, not code). | Provides `IConfigSync` (via port), provides `IRuleConfig` | BR-07, FR-19, NFR-09, MVP-C08 |
| **Event Sync Worker** | Reads buffered events and pending snapshots from Edge Local Store and syncs them to Central Backend API when connectivity is available (offline-tolerant). | Requires `ILocalBuffer`, `IEventSync` (via ports) | FR-07, FR-09, NFR-01, Open #8 |

### Edge Node Boundary Interfaces

See [`../interfaces.md`](../interfaces.md) for full contract definitions.

| Interface | Provider | Consumer | Purpose |
|---|---|---|---|
| `IRtspStream` | Existing CCTV / IP Cameras | AI Detection Service (`p_det_rtsp`) | Live RTSP camera streams over site LAN (MVP-C01, FR-01) |
| `IDetectionIngest` | Edge Backend (`p_eb_det`) | AI Detection Service (`p_det_out`) | Edge-local handoff of tracks and detections (FR-02) |
| `ILocalEdgeAPI` | Edge Backend (`p_eb_ui`) | Local Edge UI | On-site alerts and offline site configuration (CR-06, Open #6) |
| `IConfigSync` | Edge Backend (`p_eb_cfg`) | Backend API (Central) | Pushes saved camera, zone, and rule-set configuration (BR-07, FR-19) |
| `ILocalBuffer` | Edge Local Store | Edge Backend (`p_eb_store`) | Local persistence of `local_events`, `pending_snapshots`, and `active_config` |
| `IEventSync` | Backend API (Central) | Edge Backend (`p_eb_sync`) | Offline-tolerant buffered sync of events and alert snapshots |

---

## 2. Central Backend API Reference (Level 2)

Zooms into the central **Backend API** container shared across the edge/cloud, cloud, and fog container views. Edge/fog nodes never access central databases directly; all upstream event sync, downstream config push, operator queries, and external event feeds terminate here.

### Central Backend API Components

| Component | Responsibility | Internal / Boundary Interfaces | Traces to |
|---|---|---|---|
| **Operator API Controller** | Exposes view-only alert lists, per-zone/shift/crew risk views, and camera/zone/rule configuration endpoints for Operator Web UI (no alert action workflows in MVP). | Provides `IOperatorAPI` (via port); requires `IRiskAggregator`, `IConfigManager`, `IEventQuery`, `ISnapshotReader` | FR-11, FR-12, FR-19, CR-01..CR-04, CR-08, BR-03, MVP-C12 |
| **Event Sync Receiver** | Accepts buffered events and alert snapshots from Edge / Fog Backend, persists them to the central stores, and dispatches newly ingested events for external publishing. | Provides `IEventSync` (via port); requires `IEventWriter`, `ISnapshotWriter`, `IEventDispatch` | FR-07, FR-09, CR-02, Open #4 |
| **Standard Event Publisher** | Publishes structured safety events to external alarm, dashboard, and reporting tools via the documented standard event interface (out-only; no autonomous actions). | Provides `IStandardEvent` (via port), provides `IEventDispatch`; requires `IEventQuery` | FR-08, CR-12, BR-04, BR-09, NFR-10, MVP-C03, Open #13 |
| **Risk Aggregation Engine** | Aggregates structured safety events into per-zone, per-shift, and per-crew risk views and trend indicators. | Provides `IRiskAggregator`; requires `IEventQuery` | FR-12, FR-14, CR-03, CR-04, BR-05, MVP-C10, Open #5, Open #12 |
| **Config Service** | Manages cameras, zones, and rule sets without code changes, persists configuration changes, and pushes updates to Edge / Fog Backend. | Provides `IConfigManager`; requires `IConfigRepository`, `IConfigSync` (via port) | FR-19, CR-08, BR-07, NFR-09, Open #6 |
| **Event Repository** | Abstracts read/write persistence for structured events, zones, cameras, rule sets, and shift schedules against the Events Database. | Provides `IEventQuery`, `IEventWriter`, `IConfigRepository`; requires `IEventPersistence` (via port) | FR-09, Open #5, Open #15 |
| **Snapshot Storage Client** | Abstracts write/read access to single-snapshot-per-alert objects (`alert_snapshots`) in the Snapshot Store. | Provides `ISnapshotReader`, `ISnapshotWriter`; requires `ISnapshotPersistence` (via port) | CR-02, FR-07, FR-09, Open #4 |

### Central Backend API Boundary Interfaces

See [`../interfaces.md`](../interfaces.md) for full contract definitions.

| Interface | Provider | Consumer | Purpose |
|---|---|---|---|
| `IOperatorAPI` | Backend API (`p_op_api`) | Operator Web UI | View-only alerts, risk views, and configuration management (FR-11, FR-12, FR-14, FR-19) |
| `IEventSync` | Backend API (`p_event_sync`) | Edge / Fog Backend | Buffered ingest of structured events and alert snapshots (FR-07, FR-09) |
| `IStandardEvent` | Backend API (`p_std_event`) | External Alarm / Dashboard / Reporting Tools | Standard outbound event feed; no autonomous control (FR-08, CR-12, NFR-10, MVP-C03) |
| `IConfigSync` | Edge / Fog Backend (Config Target) | Backend API (`p_cfg_sync`) | Pushes saved camera, zone, and rule-set configuration on save (FR-19, BR-07) |
| `IEventPersistence` | Events Database (`events`, `zones`, `cameras`, `rule_sets`, `shifts`) | Backend API (`p_events_db`) | Structured event and configuration persistence (FR-09, Open #15) |
| `ISnapshotPersistence` | Snapshot Store (`alert_snapshots`) | Backend API (`p_snap_store`) | Object persistence for one snapshot per alert (CR-02, FR-07, FR-09) |

---

## Diagram Standard

Authored in **Draw.io UML 2.5 (`.drawio.svg`)** as concise pre-Sprint blueprints once contracts lock, then kept in sync as-built inside implementation PRs (`#129`, `#132`, and GP2 service epics) using native boundary ports and ball-and-socket connectors.
