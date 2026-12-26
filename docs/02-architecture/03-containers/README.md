# Level 1: Container Diagrams (UML 2.x) — MVP

Three views of the same MVP system, one per deployment style. Deployment model is Open item #8 (cloud vs on-premises TBD); these views compare placement, they do not commit to one.

| View | Source | Rendered | Tier split |
|---|---|---|---|
| Edge/cloud split | [`container-edge.puml`](./container-edge.puml) | [`rendered/container-edge.png`](./rendered/container-edge.png) (also SVG) | Edge node (detection, edge backend, local store, local UI) + central server (API, events DB, snapshot store, operator UI) |
| Cloud-based | [`container-cloud.puml`](./container-cloud.puml) | [`rendered/container-cloud.png`](./rendered/container-cloud.png) (also SVG) | All containers in the cloud; cameras stream over the WAN |
| Fog (edge / fog / cloud) | [`container-fog.puml`](./container-fog.puml) | [`rendered/container-fog.png`](./rendered/container-fog.png) (also SVG) | Edge capture agent + on-site fog node (detection, fog backend, store, site UI) + cloud (API, DBs, operator UI) |

**Source of truth:** [`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md). MVP-only — no future elements are drawn. The tier packages are deployment groupings, not committed placement (Open #8). Zooms into the system shown in the [Level 0 System Context diagram](../02-system-context/README.md); Level 2 component internals are documented in [`../04-components/README.md`](../04-components/README.md). Full interface definitions live in [`../interfaces.md`](../interfaces.md).

## GP1 Single-Device Physical Mapping — Draft

For GP1, all logical responsibilities below execute on **one local device**. This is a physical co-location of the Fire critical path, not a new production topology or a new set of canonical interfaces. The existing rendered variants below remain full-MVP reference designs until T4 ([#101](https://github.com/AIU-SoftWave/graduation-draft/issues/101)) finalizes the contracts.

| Logical role | GP1 physical placement / responsibility | Contract trace |
|---|---|---|
| Video input | One authorized local recorded RGB file read directly by the AI service; no RTSP server, no user-visible playback | FR-01.1 / Open #10 exception; IRtspStream reserved for GP2 |
| Detection + Fire rules | Local AI service, frame inference and configured temporal rule; no tracking-dependent Access or Housekeeping in GP1 | FR-02, FR-25; IDetectionIngest / IRuleConfig logical boundary |
| Durable buffer | Local retry store for the event and evidence until accepted by API | ILocalBuffer, IEventSync; FR-09 |
| Backend API | Local event/config endpoints, schema validation, idempotent event acceptance, local publication | IEventSync, IConfigSync, IOperatorAPI, IStandardEvent |
| Events DB + Snapshot Store | Separate logical stores on the same local device; event rows and one JPEG blob per alert | IEventPersistence, ISnapshotPersistence, FR-07, FR-09 |
| Operator Web UI | Same-device browser: view-only Fire list and trusted IT source/ROI/rule config | IAlertView, IPlatformConfig, IOperatorAPI; FR-11, FR-19 |
| External consumer | Optional local verification consumer; seven event fields only, no commands | IStandardEvent, NFR-10, MVP-C03 |

**L0 → L1 → L2 parity:** Keep the canonical names `IAlertView`, `IPlatformConfig`, `IStandardEvent`, `IEventSync`, `IConfigSync`, `IOperatorAPI`, `IEventPersistence` and `ISnapshotPersistence`. `IRtspStream` and `IRiskView` are full-MVP ports deferred for GP1; a local file is not an RTSP stream. `ILocalSiteOps` and the second site UI apply to distributed full-MVP options, not a separate GP1 UI. Existing L2 views remain reference decompositions; refresh implementation-level component diagrams alongside code after the contract lock. No extra public event fields or direct AI-to-backend-database dependency are introduced.

## Notation

Rendered in strict native **UML 2.x** (`skinparam componentStyle uml2`, PlantUML `1.2023+`, zero C4-PlantUML includes):

- **`<<system>>` boundary component** wraps the system under design; actors and `<<external>>` systems sit outside.
- **Boundary ports (`portin` / `portout`)** appear as navy-bordered white squares on the `<<system>>` boundary — every actor or external system crossing attaches to a port, and internal delegation wires (`--`) connect each port to its owning container.
- **Stereotyped containers:** `<<service>>` for backend/AI services, `<<webapp>>` for browser UIs, `<<database>>` for owned data stores, and `<<external>>` for external systems.
- **Deployment tier packages** group containers by candidate placement tier (pending Open #8).
- **Lollipops (`O`), sockets (`(`), and ball-and-socket assembly connectors (`-(0-` / `-0)-`)** name every canonical interface (see [`../interfaces.md`](../interfaces.md)), with the socket on the requiring (consumer) side and the ball on the providing side.
- Edge/fog containers never talk to the central databases directly: all edge/fog↔central traffic goes through the Backend API (`IEventSync` / `IConfigSync`).

## View 1 — Edge/cloud split

### Containers

| # | Tier | Container | Stereotype | Responsibility | Traces to |
|---|---|---|---|---|---|
| 1 | Edge | AI Detection Service | `<<service>>` | Ingests live RTSP feeds and runs self-hosted fine-tuned models: YOLO + ByteTrack | FR-01, FR-02, MVP-C01 |
| 2 | Edge | Edge Backend | `<<service>>` | Local API + configured rule sets: access, housekeeping, fire — configuration, not code | FR-04, FR-26, FR-25, BR-07, MVP-C08 |
| 3 | Edge | Edge Local Store | `<<database>>` | Buffers events + snapshots when the central side is unreachable | Open #8 placement |
| 4 | Edge | Local Edge UI | `<<webapp>>` | On-site panel: local alerts + site config; works offline | CR-06, Open #6 |
| 5 | Central | Backend API | `<<service>>` | Standard event interface; operator endpoints; risk aggregation; config endpoints | FR-08, NFR-10, FR-11, FR-12, FR-14, FR-19 |
| 6 | Central | Events Database | `<<database>>` | Structured events; retention TBD | FR-09, Open #15 |
| 7 | Central | Snapshot Store | `<<database>>` | Object store (TBD) — one snapshot per alert | CR-02, FR-07, FR-09 |
| 8 | Central | Operator Web UI | `<<webapp>>` | Alerts view-only; risk views by zone/shift/crew; config screens — "one place" | FR-11, FR-12, FR-14, FR-19, CR-08, BR-03 |

### Relationships & critical path

| Link | Interface | Character | Notes |
|---|---|---|---|
| Existing CCTV / IP Cameras → AI Detection Service | `IRtspStream` | RTSP over site LAN | Raw video stays at the source |
| AI Detection Service → Edge Backend | `IDetectionIngest` | edge-local | Tracks and detections; no network hop |
| Edge Backend → Edge Local Store | `ILocalBuffer` | edge-local | Events + snapshots buffered |
| Local Edge UI → Edge Backend | `ILocalEdgeAPI` | HTTP / site LAN | Local alerts + site config; works offline |
| Edge Backend → Backend API | `IEventSync` | **buffered sync; tolerates offline** | The only internet-bound hop on the critical path |
| Backend API → Edge Backend | `IConfigSync` | config sync on save | Configuration, not code (BR-07) |
| Operator Web UI → Backend API | `IOperatorAPI` | interactive | Alerts, risk views, config |
| Backend API → Events Database | `IEventPersistence` | central-local | Persist structured events on arrival |
| Backend API → Snapshot Store | `ISnapshotPersistence` | central-local | Persist alert snapshots on arrival |
| Backend API → External tools | `IStandardEvent` | push/poll event interface | Out only; no autonomous actions (MVP-C03, BR-09) |

**Critical path:** detection → edge backend (buffered locally) → Backend API → UI (NFR-01; target TBD, Open #2 — default proposed p95 5 s).

## View 2 — Cloud-based

### Containers

| # | Container | Stereotype | Responsibility | Traces to |
|---|---|---|---|---|
| 1 | Ingestion Gateway | `<<service>>` | Connects live RTSP feeds over the WAN; reports source status | FR-01, MVP-C01 |
| 2 | AI Detection Service | `<<service>>` | Self-hosted fine-tuned models: YOLO + ByteTrack | FR-02 |
| 3 | Backend API | `<<service>>` | Rule sets (access, housekeeping, fire); standard event interface; operator endpoints; risk aggregation; config | FR-04, FR-26, FR-25, FR-08, NFR-10, FR-11, FR-12, FR-14, FR-19 |
| 4 | Events Database | `<<database>>` | Structured events; retention TBD | FR-09, Open #15 |
| 5 | Snapshot Store | `<<database>>` | Object store (TBD) — one snapshot per alert | CR-02, FR-07, FR-09 |
| 6 | Operator Web UI | `<<webapp>>` | Alerts view-only; risk views; config screens | FR-11, FR-12, FR-14, FR-19 |

### Relationships

| Link | Interface | Character | Notes |
|---|---|---|---|
| Existing CCTV / IP Cameras → Ingestion Gateway | `IRtspStream` | RTSP / WAN | Raw video crosses the WAN |
| Ingestion Gateway → AI Detection Service | `IFrameIngest` | cloud-local | Decoded frames |
| AI Detection Service → Backend API | `IDetectionIngest` | cloud-local | Tracks and detections |
| Operator Web UI → Backend API | `IOperatorAPI` | interactive | Alerts, risk views, config |
| Backend API → Events Database | `IEventPersistence` | cloud-local | Persist structured events |
| Backend API → Snapshot Store | `ISnapshotPersistence` | cloud-local | Persist alert snapshots |
| Backend API → External tools | `IStandardEvent` | push/poll event interface | Out only; no autonomous actions (MVP-C03, BR-09) |

**Trade-off:** simplest to operate, but raw video crosses the WAN — highest bandwidth and the most exposed to alert latency (NFR-01, Open #2). No edge lane: loss of the WAN stops alerts, and there is no local UI fallback (`ILocalSiteOps` is absent in this view).

## View 3 — Fog (edge / fog / cloud)

### Containers by tier

| Tier | Container | Stereotype | Responsibility | Traces to |
|---|---|---|---|---|
| Edge | Edge Capture Agent | `<<service>>` | Decodes RTSP; motion gating + periodic keyframe; zone masking; snapshot ring buffer; camera health checks | FR-01 |
| Fog | AI Detection Service | `<<service>>` | YOLO + ByteTrack, run when the scene changes | FR-02 |
| Fog | Fog Backend | `<<service>>` | Local API + configured rule sets (access, housekeeping, fire) | FR-04, FR-26, FR-25, BR-07, MVP-C08 |
| Fog | Fog Local Store | `<<database>>` | Buffers events + snapshots when the cloud is unreachable | Open #8 placement |
| Fog | Local Site UI | `<<webapp>>` | On-site panel: local alerts + site config; works offline | CR-06, Open #6 |
| Cloud | Backend API | `<<service>>` | Standard event interface; operator endpoints; risk aggregation; config endpoints | FR-08, NFR-10, FR-11, FR-12, FR-14, FR-19 |
| Cloud | Events Database | `<<database>>` | Structured events; retention TBD | FR-09, Open #15 |
| Cloud | Snapshot Store | `<<database>>` | Object store (TBD) — one snapshot per alert | CR-02, FR-07, FR-09 |
| Cloud | Operator Web UI | `<<webapp>>` | Alerts view-only; risk views; config screens | FR-11, FR-12, FR-14, FR-19 |

### Relationships

| Link | Interface | Character | Notes |
|---|---|---|---|
| Existing CCTV / IP Cameras → Edge Capture Agent | `IRtspStream` | RTSP / site LAN | Raw video stays on site |
| Edge Capture Agent → AI Detection Service | `IFrameIngest` | site LAN | Candidate frames only (motion-gated, zone-masked) |
| AI Detection Service → Fog Backend | `IDetectionIngest` | fog-local | Tracks and detections |
| Fog Backend → Edge Capture Agent | `ICaptureControl` | site LAN | Alert trigger + zone-mask config |
| Edge Capture Agent → Fog Backend | `ICaptureTelemetry` | site LAN | Best snapshot + camera health |
| Fog Backend → Fog Local Store | `ILocalBuffer` | fog-local | Events + snapshots buffered |
| Local Site UI → Fog Backend | `ILocalEdgeAPI` | HTTP / site LAN | Local alerts + site config; works offline |
| Fog Backend → Backend API | `IEventSync` | **buffered sync; tolerates offline** | The only hop to the cloud on the critical path |
| Backend API → Fog Backend | `IConfigSync` | config sync on save | Configuration, not code (BR-07) |
| Operator Web UI → Backend API | `IOperatorAPI` | interactive | Alerts, risk views, config |
| Backend API → Events Database | `IEventPersistence` | cloud-local | Persist structured events on arrival |
| Backend API → Snapshot Store | `ISnapshotPersistence` | cloud-local | Persist alert snapshots on arrival |
| Backend API → External tools | `IStandardEvent` | push/poll event interface | Out only; no autonomous actions (MVP-C03, BR-09) |

**Trade-off:** lower bandwidth than cloud-only (only candidate frames cross the site LAN), fewer moving parts than per-camera edge detection, but more on-site infrastructure than the edge/cloud split.

## People & External Systems

| Element | Interface | Direction | What crosses | Traces to |
|---|---|---|---|---|
| Supervisor → Operator Web UI | `IAlertView` | in (`portin`) | Reviews alerts (view-only) | CR-01..CR-04, FR-11, MVP-C12 |
| Supervisor → Operator Web UI | `IRiskView` | in (`portin`) | Reviews risk views by zone, shift, and crew | CR-01..CR-04, FR-12, FR-14, MVP-C12 |
| IT / Maintenance → Operator Web UI | `IPlatformConfig` | in (`portin`) | Connects cameras; configures zones, rule sets | CR-06, CR-08, FR-19, Open #6 |
| IT / Maintenance → Local Edge / Site UI | `ILocalSiteOps` | in (`portin`) | On-site maintenance, local alerts, and offline config (Edge & Fog views) | CR-06, Open #6 |
| Existing CCTV / IP Cameras → AI Detection Service (Edge) / Ingestion Gateway (Cloud) / Edge Capture Agent (Fog) | `IRtspStream` | in (`portin`) | Live RTSP streams only | MVP-C01, FR-01, Open #10 |
| Backend API → External Alarm / Dashboard / Reporting Tools | `IStandardEvent` | out (`portout`) | Standard event interface (documented fields; versioning deferred) | CR-12, FR-08, NFR-10, Open #13 |

## Decisions Locked

- **Three container views, one logical architecture** — placement differs by deployment style; Open #8 picks the winner.
- **Two UIs in the edge and fog views** (decision change): a central Operator Web UI (BR-03/CR-08 "one place" for alerts + risk + config) plus a local site UI for on-site work and offline operation. The cloud view has only the Operator Web UI. The BRD wording for BR-03/CR-08 needs updating to reflect this.
- **Edge Backend / Fog Backend absorbs the rules engine** — one on-site service for local API + rule evaluation.
- **AI Detection Service absorbs ingestion** — one service for RTSP ingest + YOLO/ByteTrack (the fog view keeps a separate Edge Capture Agent for gating, and the cloud view uses an Ingestion Gateway for WAN ingest).
- **No event bus** — left out until a concrete need appears.
- **Events Database and Snapshot Store are separate containers** — events are query-heavy rows; snapshots are blobs.
- **Generic technology labels** — only YOLO + ByteTrack are named; the stack (frameworks, DB engine, queue tech) is fixed in Research Round 4.

## Not in the MVP (text only)

- Event bus (explicitly deferred until needed).
- Agentic AI assistant and its external LLM API (future scope).
- Alert actions / action records (FR-13, MVP-C12), live & replay feeds (FR-10, MVP-C13), audit reports (FR-15), RBAC/audit log/redaction (FR-21–23, MVP-C14), demo replay (FR-24, Open #18), user-controlled service toggle (FR-20, Open #14).

## Render

Requires PlantUML `1.2023+` (for native `portin`/`portout` support):

```bash
plantuml -tpng -o rendered container-edge.puml container-cloud.puml container-fog.puml
plantuml -tsvg -o rendered container-edge.puml container-cloud.puml container-fog.puml
```
