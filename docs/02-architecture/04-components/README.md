# Level 2: Component Diagrams (UML 2.5)

Clean Draw.io UML 2.5 component blueprints for the two core runtime services. Update these diagrams in place as internal modules evolve during implementation.

| Container | Diagram (`.drawio.svg`) | Source Folder |
|---|---|---|
| **AI Detection Service** | [`ai-detector-components.drawio.svg`](./ai-detector-components.drawio.svg) | `src/ai-detector/` |
| **Backend API** (ASP.NET Core) | [`backend-api-components.drawio.svg`](./backend-api-components.drawio.svg) | `src/backend/` |

**Source of truth:** [`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md) · **Canonical interfaces:** [`../interfaces.md`](../interfaces.md) · **OpenAPI:** [`../openapi.yaml`](../openapi.yaml) · **Parent view:** [`../03-containers/README.md`](../03-containers/README.md).

---

## 1. AI Detection Service

![Level 2: AI Detection Service Components](./ai-detector-components.drawio.svg)

`Pipeline Runner` orchestrates the runtime loop by consuming five decoupled provider contracts: `IFrameStream` (`Frame Ingestor`), `IObjectDetector` (`Object Detector`), `IRuleEvaluator` (`Rules Engine`), `IRuleConfig` (`Config Manager`), and `IAlertEmit` (`Event Publisher`).

| Component | Responsibility | Interfaces | Traces to |
|---|---|---|---|
| **Frame Ingestor** | Connects to live RTSP streams or authorized local `.mp4` files, decodes frames, reports `SourceHealth`, and captures on-demand static reference JPEGs (`MVP-C13`). | Requires `IRtspStream` (port); provides `IFrameStream` | `FR-01`, `MVP-C01`, `Open #10` |
| **Object Detector** | Runs pluggable self-hosted detection models (e.g., YOLO) and returns class labels, bounding boxes, and confidence scores (multi-object tracking such as ByteTrack runs downstream for tracking-dependent rules per `FR-02.2`). | Provides `IObjectDetector` | `FR-02` |
| **Pipeline Runner** | Orchestrates frame loop, detector execution, rule evaluation, and alert emission without coupling components. | Requires `IFrameStream`, `IObjectDetector`, `IRuleEvaluator`, `IRuleConfig`, `IAlertEmit` | `MVP-C08` |
| **Rules Engine** | Executes pluggable `IRuleEvaluator` rule sets (`FireRule`, `AccessRule`, `HousekeepingRule`) with ROI polygons, temporal debounce/persistence, cooldown suppression, and strictly 1 annotated JPEG capture (`<= 1280x720`, Q80) on alert confirmation. | Provides `IRuleEvaluator` | `FR-04`, `FR-25`, `FR-26`, `OPR-01`, `OPR-02` |
| **Event Publisher** | Receives confirmed alerts with their 1 annotated JPEG, buffers pending events in durable SQLite on failures, and syncs idempotently via multipart `POST /api/events`. | Provides `IAlertEmit`; requires `IEventSync`, `ILocalBuffer` (ports) | `FR-07`, `FR-09`, `OPR-01` |
| **Config Manager** | Receives hot-reload config pushes (`POST /internal/config`), pulls active config on startup/reconnect (`GET /api/config/runtime`), and serves reference JPEGs. | Provides `IConfigSync` (port), provides `IRuleConfig` | `FR-19`, `NFR-09`, `ADR-003` |

---

## 2. Backend API (ASP.NET Core)

![Level 2: Backend API Components](./backend-api-components.drawio.svg)

All operator queries, upstream event sync, downstream config push, database writes, and external event feeds terminate in the Backend API.

| Component | Responsibility | Interfaces | Traces to |
|---|---|---|---|
| **Alerts & SSE API** | Exposes view-only alert lists, live SSE stream (`GET /api/events/stream`), snapshot proxy (`GET /api/snapshots/{event_id}.jpg`), and read-only external feed (`GET /api/events`). | Provides `IOperatorAPI`, `IStandardEvent` (ports), provides `IAlertBroadcast`; requires `IEventQuery`, `ISnapshotReader` | `FR-08`, `FR-11`, `MVP-C12`, `MVP-C13` |
| **Event Ingest Receiver** | Accepts idempotent multipart `POST /api/events` (event JSON + 1 JPEG), persists event & snapshot, and triggers live SSE broadcast. | Provides `IEventSync` (port); requires `IEventWriter`, `ISnapshotWriter`, `IAlertBroadcast` | `FR-07`, `FR-09`, `OPR-01` |
| **Config & Risk Service** | Manages cameras, zones, rules, and shift schedules over trusted LAN, pushes hot-reload config (`POST /internal/config`), and computes zone/shift/crew risk summaries. | Realizes `IOperatorAPI` config/risk routes; requires `IConfigRepo`, `IConfigSync` (port) | `FR-12`, `FR-14`, `FR-19`, `ADR-003` |
| **EF Core Repository** | Abstracts PostgreSQL read/write persistence for events, cameras, zones, rules, shift schedules, and isolated `event_telemetry`. | Provides `IEventQuery`, `IEventWriter`, `IConfigRepo`; requires `IEventPersistence` (port) | `FR-09`, `ADR-006` |
| **Snapshot Client** | Abstracts write/read access to private local alert JPEGs and static reference frames (`LocalSnapshotStore`). | Provides `ISnapshotWriter`, `ISnapshotReader`; requires `ISnapshotPersistence` (port) | `FR-07`, `FR-09`, `ADR-002` |

---

## UML 2.5 Notation & Validation

Authored in **Draw.io UML 2.5 (`.drawio.svg`)** using boundary ports, ball-and-socket lollipop (`O`) / socket (`(`) connectors, and 90° orthogonal routing. Edit in VS Code with **Draw.io Integration** (`.vscode/settings.json`) or export via Draw.io CLI (`--embed-diagram --uncompressed --theme light --optimize-svg`). Run `python3 .github/scripts/check-docs.py` before committing.
