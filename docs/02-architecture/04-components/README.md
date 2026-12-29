# Level 2: Component Diagrams (UML 2.x) — MVP

Native UML 2.x internal component decompositions for the MVP runtime containers.

| View | Level | Source | Rendered | Scope |
|---|---|---|---|---|
| Edge Node (AI Detection Service + Edge Backend) | Level 2 (Component) | [`edge-node-components.puml`](./edge-node-components.puml) | [`rendered/edge-node-components.png`](./rendered/edge-node-components.png) (also SVG) | Internal components of the on-site AI Detection Service and Edge Backend containers |
| Central Backend API | Level 2 (Component) | [`backend-api-components.puml`](./backend-api-components.puml) | [`rendered/backend-api-components.png`](./rendered/backend-api-components.png) (also SVG) | Internal components of the central Backend API container |

**Source of truth:** [`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md).  
**Canonical interface contracts:** [`../interfaces.md`](../interfaces.md).  
**Parent container views:** [`../03-containers/README.md`](../03-containers/README.md).

## GP1 Responsibility Mapping

The existing Level 2 sources below decompose the full-MVP edge/central design, not four GP1 Docker containers. The [accepted T4 contracts](https://github.com/AIU-SoftWave/graduation-draft/pull/119) and [GP1 L1 view](../03-containers/container-gp1.puml) map those responsibilities as follows; earlier draft placement notes below are historical.

| GP1 interface | L2 responsibility / mapping |
|---|---|
| `IRtspStream` | Ingestion component; direct local file in GP1, live RTSP in GP2 |
| `IAlertView` / `IRiskView` / `IPlatformConfig` | Operator UI delegates to `IOperatorAPI`; Fire alert SSE `GET /api/events/stream` plus recent-list recovery, zone risk and config only |
| `IEventSync` / `ILocalBuffer` | Event Sync Worker and persistent SQLite + pending JPEG volume owned by `ai-detector`; backend Event Sync Receiver accepts multipart event + JPEG idempotently |
| `IConfigSync` | Config Service and AI config manager; push `POST /internal/config`, pull `GET /api/config/runtime` at startup/reconnect |
| `IEventPersistence` | Event Repository → PostgreSQL, backend only; separate telemetry |
| `ISnapshotPersistence` | Snapshot Storage Client → backend `LocalSnapshotStore` private volume |
| `IStandardEvent` | Standard Event Publisher; external read-only `GET /api/events` with seven-field JSON |

The detector, Fire Rule Set and Event Sync Worker are responsibilities within `ai-detector` in GP1; `IDetectionIngest` and `IRuleConfig` become internal handoffs, not new network APIs. Separate site UI/`ILocalSiteOps`, shift/crew, access and housekeeping remain GP2. Implementation-level L2 detail should evolve alongside code; no speculative new L2 diagrams are required for this high-level GP1 deliverable.

## UML 2.x Notation

All diagrams in this directory use native UML 2.x PlantUML notation (`skinparam componentStyle uml2`):

- **Boundary ports (`portin` / `portout`):** Every interface crossing a `<<container>>` boundary attaches to a square port on the container border.
- **Assembly connectors (`-(0-` / `-0)-`):** Ball-and-socket connectors with the socket `(` on the requiring consumer and the lollipop `O` on the providing service or store.
- **Internal delegation (`--`):** Solid lines bind boundary ports directly to the internal components that realize or consume them.
- **Black-box discipline:** Interfaces are modeled as assembly connectors rather than component boxes; owned tables and object collections are listed inside `<<database>>` labels.

---

## 1. Edge Node — `edge-node-components.puml` (Level 2)

Zooms into the **AI Detection Service** and **Edge Backend** containers from the edge/cloud container view ([`../03-containers/container-edge.puml`](../03-containers/container-edge.puml)). Raw RTSP video stays on site; only structured events and single alert snapshots sync upstream.

### AI Detection Service Components

| Component | Responsibility | Internal / Boundary Interfaces | Traces to |
|---|---|---|---|
| **RTSP Ingestion** | Connects to existing live RTSP camera feeds and decodes frames on site; no new cameras or sensors. | Requires `IRtspStream` (via port), requires `IObjectDetector` | FR-01, MVP-C01, Open #10 |
| **Object Detector** | Runs self-hosted fine-tuned YOLO detection on decoded frames for people and rule-relevant objects. | Provides `IObjectDetector`, requires `IObjectTracker` | FR-02 |
| **Multi-Object Tracker** | Maintains object tracks across frames using ByteTrack and forwards tracks and detections to Edge Backend. | Provides `IObjectTracker`, requires `IDetectionIngest` (via port) | FR-02 |

### Edge Backend Components

| Component | Responsibility | Internal / Boundary Interfaces | Traces to |
|---|---|---|---|
| **Local API & Rule Dispatcher** | Receives tracks/detections from AI Detection Service, dispatches them to enabled rule sets, serves local alerts/config to Local Edge UI, and persists events + snapshots to Edge Local Store. | Provides `IDetectionIngest`, `ILocalEdgeAPI` (via ports); requires `IAccessRule`, `IHousekeepingRule`, `IFireRule`, `IRuleConfig`, `ILocalBuffer` | FR-07, CR-06, Open #6, Open #8 |
| **Access Rule Set** | Evaluates unauthorized presence in monitored entry points and restricted zones using active zone/rule configuration. | Provides `IAccessRule`, requires `IRuleConfig` | FR-04, BR-07, MVP-C08, Open #1 |
| **Housekeeping Rule Set** | Evaluates blocked walkways, egress routes, spills, and clutter hazards using active zone/rule configuration. | Provides `IHousekeepingRule`, requires `IRuleConfig` | FR-26, BR-07, MVP-C08 |
| **Fire Rule Set** | Evaluates visible fire detections for immediate alerting using active zone/rule configuration. | Provides `IFireRule`, requires `IRuleConfig` | FR-25, BR-07, MVP-C08, MVP-C09 |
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

## 2. Central Backend API — `backend-api-components.puml` (Level 2)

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

## Render

Requires PlantUML `1.2023+` (e.g., `~/.local/bin/plantuml` `1.2026+`) for native UML 2.x `portin` / `portout` support.

```bash
plantuml -tpng -o rendered edge-node-components.puml backend-api-components.puml
plantuml -tsvg -o rendered edge-node-components.puml backend-api-components.puml
```
