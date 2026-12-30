# UML Interface Catalog & Contract Specification (MVP)

**Project:** AI-Powered Industrial Safety & Surveillance System  
**Source of Truth:** [`requirements.md`](../01-requirements/requirements.md) · **Machine-Readable Contract:** [`openapi-mvp.yaml`](./openapi-mvp.yaml)  
**Companion Diagrams:** [Architecture Index](./README.md) · [Level 0 System Context](./02-system-context/README.md) · [Level 1 Containers](./03-containers/README.md) · [Level 2 Components](./04-components/README.md)

> [!IMPORTANT]
> **MVP Scope & Architectural Guardrails (`requirements.md` §3)**
> Every interface in this specification strictly reflects the **MVP-only** boundary. The following constraints govern all contracts:
> - **View-only alerts (`MVP-C12`):** Supervisors review alerts and act outside the system. No confirm, dismiss, escalate, or action-record endpoints exist in the MVP.
> - **No autonomous actions (`BR-09`, `MVP-C03`):** Outbound integrations emit safety events only — no access denial, relay actuation, or machinery shutdown.
> - **No RBAC (`MVP-C14`):** Single shared platform access; no user-account, role, or approval-workflow interfaces in the MVP (`Open #6`).
> - **No live or replay video viewing (`MVP-C13`, `Open #10`):** Live RTSP streams enter the detection pipeline only; operators see one evidence snapshot per alert (`CR-02`, `Open #4`), never raw video streams or recorded playback.
> - **Existing cameras only (`MVP-C01`, `MVP-C02`):** No new cameras/sensors, no thermal imaging, no RFID/UWB/BLE/GPS tags, and no face recognition or identity tracking (`Open #7`).
> - **No LLM / agentic assistant:** Future scope (§4.3); no LLM API interfaces exist in the MVP.
> - **Single-site, no ERP/WMS (`MVP-C04`, `MVP-C05`):** Multi-site federation and ERP/WMS connectors are out of scope.
> - **Event versioning deferred (`Open #13`) & latency default (`Open #2`):** MVP documents the concrete event fields and defers formal schema versioning; alert latency uses the proposed default `p95 ≤ 5 s` until confirmed during validation.

---

## GP1 Contract Baseline

The locked T4 OpenAPI ([`openapi-mvp.yaml`](./openapi-mvp.yaml)) and accepted ADRs ([`ADR-001`](../03-decisions/adr-001-deployment-topology.md), [`ADR-002`](../03-decisions/adr-002-evidence-and-privacy.md), [`ADR-003`](../03-decisions/adr-003-config-and-shift-model.md), [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md)) from [#119](https://github.com/AIU-SoftWave/graduation-draft/pull/119) govern the GP1 baseline alongside the [semester scope](../01-requirements/requirements.md#11-semester-delivery-scope), [L1 mapping](./03-containers/README.md#gp1-single-device-mapping), [critical path and publication recovery](./05-sequence/README.md), and camera schema below. The distributed topology descriptions remain full-MVP / GP2 references; GP1 uses direct-file input, zone-only risk, four containers, and read-only external event polling.

## 1. Overview & UML 2.5 Reading Guide

All architecture diagrams in this repository follow a **Draw.io UML 2.5 + PlantUML Hybrid** standard (see [`docs/02-architecture/README.md`](./README.md) and [#123](https://github.com/AIU-SoftWave/graduation-draft/issues/123)) across three structural zoom levels:

- **Level 0 — System Context (`02-system-context/system-context.drawio.svg`):** Platform as a single `<<system>>` box showing human actors, `<<external>>` systems, and five UML 2.5 boundary ports with ball-and-socket lollipop/socket interfaces.
- **Level 1 — Container View (`03-containers/containers-mvp.drawio.svg`):** Internal `<<service>>`, `<<webapp>>`, and `<<database>>` containers; [`ADR-001`](../03-decisions/adr-001-deployment-topology.md) locks **Edge–Cloud split** (`Open #8` closed), instantiated in GP1 as a single-device 4-container Docker Compose stack.
- **Level 2 — Component Views (`04-components/`):** Internal `<<component>>` decompositions added just-in-time alongside Sprint 2+ code PRs (`#106`, `#107`).

### UML 2.x Notation Primitives

| Notation | PlantUML Syntax | Semantics |
| --- | --- | --- |
| **Provided Interface (Lollipop `O`)** | `iface -- port` or ball end of `-(0-` | A contract **offered** by a system, container, or component. Always attached to the **provider**. |
| **Required Interface (Socket `(`)** | `actor --( iface` or socket end of `-(0-` | A contract **consumed** by an actor, container, or component. Always attached to the **consumer**. |
| **Assembly Connector** | `consumer -(0- provider : IName` | Binds a consumer's required socket `(` directly to a provider's lollipop `O` under interface `IName`. |
| **Boundary Ports** | `portin " "` / `portout " "` | Explicit interaction points sitting on the edge of a `<<system>>` or `<<container>>` boundary. Every interface crossing a boundary attaches to a port. |

### Port & Interface Consistency Invariant (Level 0 → Level 1 → Level 2)

1. **Level 0 → Level 1 Refinement:** Every boundary interface (`IAlertView`, `IRiskView`, `IPlatformConfig`, `ILocalSiteOps`, `IRtspStream`, `IStandardEvent`) declared on the `<<system>>` box at Level 0 appears identically on the `<<system>>` boundary at Level 1 and delegates cleanly to a specific container inside the boundary.
2. **Level 1 → Level 2 Refinement:** Every inter-container interface touching a container at Level 1 (e.g., `IEventSync`, `IConfigSync`, `IOperatorAPI`, `IEventPersistence`, `ISnapshotPersistence`, `IStandardEvent` for `Backend API`; `IRtspStream`, `ILocalEdgeAPI`, `IConfigSync`, `ILocalBuffer`, `IEventSync` for the Edge Node) appears as a `portin` or `portout` on that container's Level 2 boundary and delegates to the owning internal `<<component>>`.
3. **Strict Tier Isolation:** Edge and Fog containers never access central databases directly (`IEventPersistence`, `ISnapshotPersistence`); all site-to-central traffic flows strictly through `Backend API` via `IEventSync` and `IConfigSync`. No event bus is introduced in the MVP.

---

## 2. Master Interface Summary Matrix

| Interface | Level(s) | Provider | Consumer(s) | Protocol / Transport | BRD Traceability |
| --- | --- | --- | --- | --- | --- |
| `IAlertView` | L0, L1 | Platform (`Operator Web UI`) | `Supervisor` | HTTPS / Web UI (SSE via `IOperatorAPI`) | `FR-11`, `CR-01`, `CR-02`, `MVP-C12`, `Open #4`, `Open #11` |
| `IRiskView` | L0, L1 | Platform (`Operator Web UI`) | `Supervisor` | HTTPS / Web UI | `FR-12`, `FR-14`, `CR-03`, `CR-04`, `BR-05`, `Open #5`, `Open #12` |
| `IPlatformConfig` | L0, L1 | Platform (`Operator Web UI`) | `IT / Maintenance` | HTTPS / Web UI | `FR-01`, `FR-19`, `CR-06`, `CR-08`, `BR-07`, `Open #6` |
| `ILocalSiteOps` | L1 (Edge & Fog) | Platform (`Local Edge UI` / `Local Site UI`) | `IT / Maintenance` (and site staff) | HTTP / Site LAN (offline fallback; Edge & Fog) | `CR-06`, `FR-19`, `Open #6`, `Open #8` |
| `IRtspStream` | L0, L1, L2 | `Existing CCTV / IP Cameras <<external>>` *(GP1: local `.mp4` file per `ADR-001`)* | Platform (`AI Detection Service` / `Ingestion Gateway` / `Edge Capture Agent`) | Direct `.mp4` (`source_type: mp4_file`, GP1) / Live RTSP (`rtsp`, GP2) | `FR-01`, `BR-02`, `MVP-C01`, `Open #10` |
| `IStandardEvent` | L0, L1, L2 | Platform (`Backend API`) | `External Alarm / Dashboard / Reporting Tools <<external>>` | Read-only HTTP/JSON Poll API (`GET /api/events`, GP1) / Webhook (GP2) | `CR-12`, `FR-07`, `FR-08`, `NFR-10`, `BR-09`, `MVP-C03`, `Open #13` |
| `IFrameIngest` | L1 | `AI Detection Service` | `Ingestion Gateway` (Cloud) / `Edge Capture Agent` (Fog) | Internal RPC / Site LAN frame stream | `FR-01`, `FR-02` |
| `IDetectionIngest` | L1, L2 | `Edge Backend` (Edge) / `Fog Backend` (Fog) / `Backend API` (Cloud) | `AI Detection Service` | Local IPC / Internal HTTP/gRPC | `FR-02`, `FR-04`, `FR-25`, `FR-26` |
| `ICaptureControl` | L1 | `Edge Capture Agent` (Fog only) | `Fog Backend` | HTTP/RPC over Site LAN | `FR-01`, `FR-07`, `BR-07` |
| `ICaptureTelemetry` | L1 | `Fog Backend` (Fog only) | `Edge Capture Agent` | HTTP/RPC over Site LAN | `FR-01`, `CR-02`, `FR-07` |
| `ILocalEdgeAPI` | L1, L2 | `Edge Backend` (Edge) / `Fog Backend` (Fog) | `Local Edge UI` / `Local Site UI` | HTTP/JSON over Site LAN | `CR-06`, `FR-19`, `Open #6` |
| `ILocalBuffer` | L1, L2 | `Edge Local Store` / `Fog Local Store` | `Edge Backend` / `Fog Backend` | Local storage / embedded DB / disk queue | `FR-09`, `Open #8` |
| `IEventSync` | L1, L2 | `Backend API` (Central) | `Edge Backend` / `Fog Backend` | HTTPS/JSON + binary snapshot upload (buffered, retryable) | `FR-07`, `FR-09`, `NFR-01`, `Open #2`, `Open #8` |
| `IConfigSync` | L1, L2 | `AI Detection Service` / `Edge Backend` (push) & `Backend API` (pull) | `Backend API` / `AI Detection Service` | Hybrid HTTP/JSON (`POST /internal/config` push on save + `GET /api/config/runtime` startup pull) | `BR-07`, `FR-19`, `NFR-09` |
| `IOperatorAPI` | L1, L2 | `Backend API` (Central) | `Operator Web UI` | HTTPS/JSON + SSE (`text/event-stream`) | `FR-11`, `FR-12`, `FR-14`, `FR-19`, `BR-03` |
| `IEventPersistence` | L1, L2 | `Events Database` | `Backend API` (Central) | DB wire protocol (central-local) | `FR-09`, `FR-14`, `Open #5`, `Open #15` |
| `ISnapshotPersistence` | L1, L2 | `Snapshot Store` | `Backend API` (Central) | Local Docker volume (`LocalSnapshotStore`, GP1) / S3-compatible store (GP2) | `CR-02`, `FR-07`, `FR-09`, `Open #4` |
| `IObjectDetector` | L2 (Edge) | `Object Detector` | `RTSP Ingestion` | In-process / local pipeline call (YOLO) | `FR-02` |
| `IObjectTracker` | L2 (Edge) | `Multi-Object Tracker` | `Object Detector` | In-process / local pipeline call (ByteTrack) | `FR-02` |
| `IAccessRule` | L2 (Edge) | `Access Rule Set` | `Local API & Rule Dispatcher` | In-process rule evaluation interface | `FR-04`, `Open #1` |
| `IHousekeepingRule` | L2 (Edge) | `Housekeeping Rule Set` | `Local API & Rule Dispatcher` | In-process rule evaluation interface | `FR-26` |
| `IFireRule` | L2 (Edge) | `Fire Rule Set` | `Local API & Rule Dispatcher` | In-process rule evaluation interface | `FR-25`, `MVP-C09` |
| `IRuleConfig` | L2 (Edge) | `Config Manager` | `Local API & Rule Dispatcher`, Rule Sets | In-process config lookup / reload | `BR-07`, `MVP-C08`, `NFR-09` |
| `IRiskAggregator` | L2 (API) | `Risk Aggregation Engine` | `Operator API Controller` | In-process service interface | `FR-12`, `FR-14`, `Open #5` |
| `IConfigManager` | L2 (API) | `Config Service` | `Operator API Controller` | In-process service interface | `FR-19`, `BR-07` |
| `IEventQuery` | L2 (API) | `Event Repository` | `Operator API Controller`, `Risk Aggregation Engine`, `Standard Event Publisher` | In-process repository interface | `FR-08`, `FR-09`, `FR-11`, `FR-14` |
| `IEventWriter` | L2 (API) | `Event Repository` | `Event Sync Receiver` | In-process repository interface | `FR-07`, `FR-09` |
| `IConfigRepository` | L2 (API) | `Event Repository` | `Config Service` | In-process repository interface | `FR-19`, `Open #5` |
| `ISnapshotReader` | L2 (API) | `Snapshot Storage Client` | `Operator API Controller` | In-process storage client interface | `CR-02`, `FR-09` |
| `ISnapshotWriter` | L2 (API) | `Snapshot Storage Client` | `Event Sync Receiver` | In-process storage client interface | `CR-02`, `FR-07` |
| `IEventDispatch` | L2 (API) | `Standard Event Publisher` | `Event Sync Receiver` | In-process dispatch interface | `FR-08`, `NFR-10` |

---

## 3. Section A — Level 0 & Level 1 System Boundary Interfaces

Five interfaces cross the deployment-agnostic `<<system>>` boundary in Level 0 ([`02-system-context/system-context.drawio.svg`](./02-system-context/system-context.drawio.svg)) and reappear identically on the outer `<<system>>` boundary of the Level 1 Container view (`03-containers/`); `ILocalSiteOps` activates additionally on the Level 1 boundary in GP2 distributed Edge–Cloud deployment as the on-site offline fallback specialization.

### A.1 `IAlertView`
- **Role:** Provided by Platform (`Operator Web UI`) → Required by `Supervisor` (`portin`).
- **Transport:** Interactive browser session (HTTPS + real-time alert update channel).
- **Contract:** Delivers a real-time, view-only list/stream of detected safety alerts across all enabled MVP services (`access`, `housekeeping`, `fire`). Each alert displays event type, timestamp, camera/zone, source, and **one evidence snapshot** (`CR-02`, `Open #4`).
- **Performance Target:** End-to-end detection-to-alert delivery targets `p95 ≤ 5 s` (proposed default pending validation, `NFR-01`, `Open #2`).
- **MVP Guardrails:**
  - Strictly **view-only** (`MVP-C12`): Supervisor acts outside the system; no confirm/dismiss/escalate controls or action history.
  - No live video player or recorded footage replay (`MVP-C13`).
  - Basic chronological alert list only; filtering and search are deferred (`Open #11`).
  - No role-based access control (`MVP-C14`).
- **Traces to:** `FR-11`, `CR-01`, `CR-02`, `BR-03`, `NFR-01`, `MVP-C12`, `MVP-C13`, `Open #2`, `Open #4`, `Open #11`.

### A.2 `IRiskView`
- **Role:** Provided by Platform (`Operator Web UI`) → Required by `Supervisor` (`portin`).
- **Transport:** Interactive browser session (HTTPS).
- **Contract:** Presents aggregated facility safety risk summaries broken down by **zone**, **shift**, and **crew**, together with directional trend indicators showing whether risk is improving over time (`FR-12`, `FR-14`, `CR-03`, `CR-04`).
- **MVP Guardrails:**
  - Tabular/chart risk by zone without a floor-plan overlay (`Open #12` proposed default).
  - Per-shift and per-crew attribution derived from configured shift-to-zone schedules (`Open #5` proposed default), not individual worker tracking or biometrics (`MVP-C02`).
  - No regulatory/audit report export workflows in MVP.
- **Traces to:** `FR-12`, `FR-14`, `CR-03`, `CR-04`, `BR-03`, `BR-05`, `Open #5`, `Open #12`.

### A.3 `IPlatformConfig`
- **Role:** Provided by Platform (`Operator Web UI`) → Required by `IT / Maintenance` (`portin`).
- **Transport:** Interactive browser session (HTTPS).
- **Contract:** Single configuration surface to register and troubleshoot existing camera feeds (`FR-01`), define monitored zones, configure shift-to-zone schedules (`Open #5`), and edit rule-set parameters for access, housekeeping, and fire services **without code changes** (`FR-19`, `BR-07`, `NFR-09`).
- **MVP Guardrails:**
  - Direct configuration by IT/Maintenance with no approval workflow (`Open #6` proposed default).
  - No RBAC or user-account administration (`MVP-C14`).
  - All four MVP services remain configured on the shared platform; no end-user service enable/disable toggle (`Open #14` proposed default).
- **Traces to:** `FR-01`, `FR-19`, `CR-06`, `CR-08`, `BR-07`, `NFR-09`, `Open #6`, `Open #14`.

### A.4 `ILocalSiteOps`
- **Role:** Provided by Platform (`Local Edge UI` in Edge/Cloud topology; `Local Site UI` in Fog topology; **not present** in Cloud-only topology) → Required by `IT / Maintenance` (and on-site staff) (`portin`).
- **Transport:** HTTP over on-site LAN (operates with zero WAN connectivity).
- **Contract:** Provides an on-site operational fallback when the central server or WAN link is unreachable: displays locally generated view-only safety alerts and permits on-site camera troubleshooting and site configuration.
- **MVP Guardrails:**
  - Same view-only alert constraint (`MVP-C12`) and direct IT configuration model (`Open #6`).
  - Single-site scope only (`MVP-C04`). Active under the selected Edge–Cloud split topology (`ADR-001`, `Open #8` closed; deferred to GP2 Edge deployment).
- **Traces to:** `CR-06`, `FR-19`, `MVP-C04`, `MVP-C12`, `Open #6`, `Open #8`.

### A.5 `IRtspStream`
- **Role:** Provided by `Existing CCTV / IP Cameras <<external>>` → Required by Platform (`portout` / inbound media feed into `AI Detection Service` in Edge, `Ingestion Gateway` in Cloud, or `Edge Capture Agent` in Fog).
- **Transport:** Direct local `.mp4` file (`source_type: "mp4_file"`) in **GP1** per [`ADR-001`](../03-decisions/adr-001-deployment-topology.md); live RTSP video streams (`source_type: "rtsp"`, `H.264`/`H.265` over site LAN in Edge & Fog views; over WAN in Cloud view) in **GP2**.
- **Contract:** Continuous video ingestion from registered sources so the platform can perform real-time object detection and tracking without purchasing new hardware.
- **MVP Guardrails:**
  - Existing cameras only — no new cameras or external sensors (`MVP-C01`, `BR-02`), and no thermal/RFID/UWB/BLE/GPS/face recognition (`MVP-C02`).
  - **GP1 exception (`Open #10`, `ADR-001`):** `ai-detector` ingests 1 direct local `.mp4` file for deterministic GP1 Fire validation; live RTSP (`FR-01`) activates in GP2 using the same camera config schema.
  - In Edge and Fog topologies, raw video **never leaves the site LAN**; only structured events and single alert snapshots cross to central (`Open #7`).
- **Traces to:** `FR-01`, `BR-02`, `CR-06`, `MVP-C01`, `MVP-C02`, `Open #7`, `Open #10`.

### A.6 `IStandardEvent`
- **Role:** Provided by Platform (`Backend API`) → Required by `External Alarm / Dashboard / Reporting Tools <<external>>` (`portout` exposing provided lollipop).
- **Transport:** GP1 read-only HTTP/JSON polling at `GET /api/events` (seven fields per item); webhook/callback remains a GP2 option. Operator SSE is `IOperatorAPI` at `GET /api/events/stream`, not the GP1 external consumer transport.
- **Contract:** Standard outbound safety event stream exposing structured MVP events containing `event_id`, `event_type` (`access` | `housekeeping` | `fire`), `timestamp`, `camera_id`, `zone_id`, `source`, and `snapshot_ref` (see §6.1).
- **MVP Guardrails:**
  - **Outbound safety events only** — strictly forbids autonomous access denial, PLC/machinery shutdown, or closed-loop actuation (`BR-09`, `MVP-C03`).
  - Documented MVP field set only; formal interface versioning is deferred (`Open #13` proposed default).
  - ERP and WMS integrations are explicitly out of scope (`MVP-C05`).
- **Traces to:** `CR-12`, `FR-07`, `FR-08`, `BR-04`, `BR-09`, `NFR-10`, `MVP-C03`, `MVP-C05`, `Open #13`.

---

## 4. Section B — Level 1 Inter-Container Interfaces

These eleven interfaces wire internal containers inside the Level 1 Container architecture (`03-containers/`) and define the boundary contracts for Level 2 Component views.

### B.1 `IFrameIngest`
- **Provider:** `AI Detection Service` · **Consumer:** `Ingestion Gateway` (Cloud) or `Edge Capture Agent` (Fog).
- **Topologies:** Cloud-based, Fog. *(In Edge/Cloud split, `AI Detection Service` ingests `IRtspStream` directly.)*
- **Transport:** Internal network (Cloud) or Site LAN (Fog).
- **Contract:** Delivers decoded video frames (Cloud) or motion-gated, zone-masked candidate frames plus periodic keyframes (Fog) accompanied by `camera_id` and capture timestamp for YOLO + ByteTrack inference.
- **Traces to:** `FR-01`, `FR-02`.

### B.2 `IDetectionIngest`
- **Provider:** `Edge Backend` (Edge), `Fog Backend` (Fog), or `Backend API` (Cloud) · **Consumer:** `AI Detection Service`.
- **Topologies:** Edge/Cloud split, Fog, Cloud-based.
- **Transport:** Local IPC / loopback (Edge, Fog) or internal service call (Cloud).
- **Contract:** Streams real-time structured object detections and ByteTrack multi-object tracks (bounding boxes, class labels for people, fire, and housekeeping hazards, track IDs, confidence scores, frame timestamps, and optional candidate frame reference) into the rule-evaluation host.
- **Traces to:** `FR-02`, `FR-04`, `FR-25`, `FR-26`.

### B.3 `ICaptureControl`
- **Provider:** `Edge Capture Agent` · **Consumer:** `Fog Backend`.
- **Topologies:** Fog only.
- **Transport:** HTTP/RPC over Site LAN.
- **Contract:** Sends two control directives from the Fog tier back to the edge camera-side agent: (1) **alert snapshot trigger** (requesting extraction of the best frame around a detected violation timestamp from the local ring buffer) and (2) **zone-mask / ROI configuration updates** whenever site configuration changes (`BR-07`).
- **Traces to:** `FR-01`, `FR-07`, `BR-07`.

### B.4 `ICaptureTelemetry`
- **Provider:** `Fog Backend` · **Consumer:** `Edge Capture Agent`.
- **Topologies:** Fog only.
- **Transport:** HTTP/RPC over Site LAN.
- **Contract:** Delivers (1) the selected **best-frame alert snapshot** triggered via `ICaptureControl` (one snapshot per alert, `CR-02`, `Open #4`) and (2) periodic **camera health/connectivity status** heartbeats (`FR-01`) to the Fog Backend.
- **Traces to:** `FR-01`, `CR-02`, `FR-07`, `Open #4`.

### B.5 `ILocalEdgeAPI`
- **Provider:** `Edge Backend` (Edge) / `Fog Backend` (Fog) · **Consumer:** `Local Edge UI` / `Local Site UI`.
- **Topologies:** Edge/Cloud split, Fog.
- **Transport:** HTTP/JSON over Site LAN.
- **Contract:** Serves local view-only alerts (with locally buffered snapshots) and local camera/zone/rule configuration endpoints so on-site staff can monitor alerts and troubleshoot cameras even when the central WAN link is down.
- **Traces to:** `CR-06`, `FR-19`, `MVP-C12`, `Open #6`, `Open #8`.

### B.6 `ILocalBuffer`
- **Provider:** `Edge Local Store` (Edge) / `Fog Local Store` (Fog) · **Consumer:** `Edge Backend` / `Fog Backend`.
- **Topologies:** Edge/Cloud split, Fog.
- **Transport:** GP1 SQLite database and pending JPEGs on a persistent read/write AI Docker volume; GP2 local persistent storage / embedded database / durable disk queue.
- **Contract:** Provides durable local append, ordered dequeue, and acknowledgment of structured safety events and their single alert snapshots so zero alerts are lost during central server or WAN outages; supports replay onto `IEventSync` upon reconnection.
- **Traces to:** `FR-09`, `Open #8`.

### B.7 `IEventSync`
- **Provider:** `Backend API` (Central, ASP.NET Core) · **Consumer:** `AI Detection Service` (GP1 single-device) / `Edge Backend` (GP2 Edge) / `Fog Backend` (Fog).
- **Topologies:** GP1 single-device, Edge/Cloud split, Fog.
- **Transport:** Atomic `POST /api/events` as `multipart/form-data` (`event` = 7-field JSON + `snapshot` = 1 annotated JPEG `<=1280x720` Q80; idempotent on `event_id`).
- **Contract:** Synchronizes structured safety events and their single associated evidence snapshot to `Backend API`. Carries optional latency headers `X-Trace-T0`, `X-Trace-T1`, and `X-Trace-T2` (Unix epoch ms), which Backend stores with `T3` in a separate `event_telemetry` table (`GET /api/telemetry/latency`) so trace fields **never leak** into outbound `IStandardEvent` ([`openapi-mvp.yaml`](./openapi-mvp.yaml), [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md)).
- **Traces to:** `FR-07`, `FR-09`, `NFR-01`, `Open #2`, `Open #8`.

### B.8 `IConfigSync`
- **Provider:** `AI Detection Service` / `Edge Backend` (push target) & `Backend API` (startup pull) · **Consumer:** `Backend API` / `AI Detection Service`.
- **Topologies:** GP1 single-device, Edge/Cloud split, Fog.
- **Transport:** Hybrid HTTP/JSON — Backend pushes `POST /internal/config` on every IT config save, and `AI Detection Service` pulls `GET /api/config/runtime` on startup/reconnect ([`openapi-mvp.yaml`](./openapi-mvp.yaml), [`ADR-003`](../03-decisions/adr-003-config-and-shift-model.md)).
- **Contract:** Synchronizes camera/video-source definitions, normalized zone polygons, rule-set parameters (`IFireRule` in GP1), and shift schedules (GP2) without code changes or redeployment (`BR-07`, `NFR-09`).
- **Traces to:** `BR-07`, `FR-19`, `NFR-09`, `Open #6`.

### B.9 `IOperatorAPI`
- **Provider:** `Backend API` (Central, ASP.NET Core) · **Consumer:** `Operator Web UI` (React + Vite + TypeScript + Tailwind).
- **Topologies:** All topologies (GP1 single-device, Edge/Cloud, Cloud, Fog).
- **Transport:** HTTP/JSON + Server-Sent Events (`SSE`, `text/event-stream` at `GET /api/events/stream`).
- **Contract:** Unified central backend API powering the single operator interface (`BR-03`):
  - **Alerts (read-only):** Chronological list (`GET /api/events`), real-time SSE alert stream (`GET /api/events/stream`), and Backend-proxied single JPEG snapshots (`GET /api/snapshots/{event_id}.jpg`) (`FR-11`, `CR-02`, `MVP-C12`).
  - **Risk summaries (read-only):** Aggregated risk metrics (`GET /api/risk/summary`) by zone in GP1, extended to shift and crew in GP2 (`FR-12`, `FR-14`, `Open #5`, [`ADR-003`](../03-decisions/adr-003-config-and-shift-model.md)).
  - **Configuration (read/write):** Manage cameras/sources (`/api/cameras`), zones (`/api/zones`), and rules (`/api/rules`), plus fetch 1 static cached JPEG reference frame (`GET /api/cameras/{id}/reference-frame`, populated by AI via `PUT /internal/cameras/{id}/reference-frame`) for ROI polygon drawing with zero video player (`FR-19`, `CR-08`, `MVP-C13`, `Open #6`).
- **Traces to:** `FR-11`, `FR-12`, `FR-14`, `FR-19`, `BR-03`, `CR-08`, `MVP-C12`, `MVP-C13`, `MVP-C14`.

### B.10 `IEventPersistence`
- **Provider:** `Events Database` (**PostgreSQL**, Docker — locked in [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md)) · **Consumer:** `Backend API` (Central, ASP.NET Core + EF Core / Npgsql).
- **Topologies:** All topologies.
- **Transport:** Central-local PostgreSQL wire protocol.
- **Contract:** Persists and queries structured safety events (idempotent insert by `event_id`, time-range/zone/shift/crew aggregation queries), isolated latency telemetry (`event_telemetry`), and platform configuration entities (cameras, zones, rule sets, GP2 shift schedules). Retention period follows `Open #15` (default: validation and review period).
- **Traces to:** `FR-09`, `FR-14`, `FR-19`, `Open #5`, `Open #15`.

### B.11 `ISnapshotPersistence`
- **Provider:** `Snapshot Store` (**Local Filesystem Docker volume** via `LocalSnapshotStore` in GP1; swappable to maintained S3 such as RustFS/SeaweedFS in GP2 — locked in [`ADR-002`](../03-decisions/adr-002-evidence-and-privacy.md) & [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md)) · **Consumer:** `Backend API` (Central).
- **Topologies:** All topologies.
- **Transport:** Central-local filesystem I/O on a private Docker named volume (never exposed directly to browsers; streamed via `/api/snapshots/{event_id}.jpg` and `/api/cameras/{id}/reference-frame`).
- **Contract:** Writes and retrieves binary JPEG blobs representing alert evidence (**strictly one annotated JPEG `<=1280x720` Q80 per alert**, `/data/snapshots/{camera_id}/{event_id}.jpg`) and static camera reference frames (`/data/reference-frames/{camera_id}.jpg`). On-premise storage is locked (`Open #7`); retention follows `Open #15`.
- **Traces to:** `CR-02`, `FR-07`, `FR-09`, `Open #4`, `Open #7`, `Open #15`.

---

## 5. Section C — Level 2 Internal Component Interfaces

These fourteen internal component interfaces appear inside the Level 2 Component diagrams under `docs/02-architecture/04-components/`.

### C.1 Edge Node / AI Detection Service (Level 2 — JIT with `#106`)

Boundary interfaces exposed/required on the Edge Node container: `IRtspStream` (required in), `ILocalEdgeAPI` (provided), `IConfigSync` (provided), `ILocalBuffer` (required out), `IEventSync` (required out).

| Interface | Consumer → Provider | Responsibility & Contract | BRD Traceability |
| --- | --- | --- | --- |
| `IObjectDetector` | `RTSP Ingestion` → `Object Detector` | Accepts decoded live frames (`camera_id`, timestamp, frame tensor) and returns real-time YOLO detections (bounding boxes, classes, confidences) for people, visible fire, and housekeeping objects. | `FR-02` |
| `IObjectTracker` | `Object Detector` → `Multi-Object Tracker` | Accepts per-frame detections and associates them across frames via ByteTrack, outputting persistent track IDs and trajectories for downstream rule evaluation (`IDetectionIngest`). | `FR-02` |
| `IAccessRule` | `Local API & Rule Dispatcher` → `Access Rule Set` | Evaluates tracked persons against configured restricted-zone polygons/entry points to detect unauthorized presence (detection method `Open #1`; default: presence in restricted zone) and emits `access` events. | `FR-04`, `Open #1` |
| `IHousekeepingRule` | `Local API & Rule Dispatcher` → `Housekeeping Rule Set` | Evaluates detections and track persistence against monitored walkways, egress routes, and floor zones to flag obstructions, spills, and clutter as `housekeeping` events. | `FR-26` |
| `IFireRule` | `Local API & Rule Dispatcher` → `Fire Rule Set` | Evaluates visible fire detections for immediate high-priority alerting (`fire` events); validated first due to highest false-positive risk (`MVP-C09`). | `FR-25`, `MVP-C09` |
| `IRuleConfig` | `Local API & Rule Dispatcher`, `Access Rule Set`, `Housekeeping Rule Set`, `Fire Rule Set` → `Config Manager` | Supplies active camera definitions, zone polygons, and service rule-set parameters at runtime, reloaded dynamically upon `IConfigSync` or local config updates without code changes or core modifications. | `BR-07`, `MVP-C08`, `NFR-09` |

### C.2 Central Backend API (Level 2 — JIT with `#107`)

Boundary interfaces exposed/required on the `Backend API` container: `IOperatorAPI` (provided), `IEventSync` (provided), `IStandardEvent` (provided), `IConfigSync` (required out), `IEventPersistence` (required out), `ISnapshotPersistence` (required out).

| Interface | Consumer → Provider | Responsibility & Contract | BRD Traceability |
| --- | --- | --- | --- |
| `IRiskAggregator` | `Operator API Controller` → `Risk Aggregation Engine` | Computes and returns risk scores, counts, and improvement trends grouped by zone, shift, and crew using stored events and configured shift-to-zone mappings (`Open #5`). | `FR-12`, `FR-14`, `Open #5` |
| `IConfigManager` | `Operator API Controller` → `Config Service` | Validates and persists camera, zone, rule-set, and shift configurations, then triggers outbound `IConfigSync` pushes to the edge/fog backend on save without code changes. | `FR-19`, `BR-07`, `NFR-09` |
| `IEventQuery` | `Operator API Controller`, `Risk Aggregation Engine`, `Standard Event Publisher` → `Event Repository` | Executes read-only queries against persisted structured events for the alert list (`FR-11`), risk aggregation (`FR-14`), and external event polling (`FR-08`). | `FR-08`, `FR-09`, `FR-11`, `FR-14` |
| `IEventWriter` | `Event Sync Receiver` → `Event Repository` | Persists incoming validated structured safety events idempotently (keyed by `event_id`) to `Events Database` via `IEventPersistence`. | `FR-07`, `FR-09` |
| `IConfigRepository` | `Config Service` → `Event Repository` | Persists and loads camera feeds, zone geometries, rule-set definitions, and shift-to-zone schedules in `Events Database` via `IEventPersistence`. | `FR-19`, `Open #5` |
| `ISnapshotReader` | `Operator API Controller` → `Snapshot Storage Client` | Retrieves a signed/internal URL or image payload for an alert's single evidence snapshot by `snapshot_ref` via `ISnapshotPersistence`. | `CR-02`, `FR-09`, `Open #4` |
| `ISnapshotWriter` | `Event Sync Receiver` → `Snapshot Storage Client` | Writes the single alert evidence image blob to `Snapshot Store` via `ISnapshotPersistence` and returns the canonical `snapshot_ref`. | `CR-02`, `FR-07`, `Open #4` |
| `IEventDispatch` | `Event Sync Receiver` → `Standard Event Publisher` | Hands off newly persisted structured events for immediate outbound publication onto `IStandardEvent` (push/poll for external tools; no autonomous actuation). | `FR-08`, `NFR-10`, `BR-09`, `MVP-C03` |

---

## 6. Common Data Payload Reference (MVP Schemas)

Concrete field definitions are grounded directly in `requirements.md` (`FR-07`, `FR-19`, `CR-02`, `BR-07`, `Open #4`, `Open #5`, `Open #13`). Formal schema versioning is deferred for the MVP (`Open #13`).

### 6.1 MVP Structured Safety Event Payload (`IEventSync`, `IEventPersistence`, `IOperatorAPI`, `IStandardEvent`)

| Field | Type | Required | Description | BRD Traceability |
| --- | --- | --- | --- | --- |
| `event_id` | `string` (UUID) | Yes | Globally unique event identifier; guarantees idempotent sync and deduplication across retries. | `FR-07`, `FR-09` |
| `event_type` | `enum` | Yes | Service/violation class: `access` \| `housekeeping` \| `fire`. All MVP services share this single common format (`MVP-C08`). | `FR-04`, `FR-07`, `FR-25`, `FR-26`, `MVP-C08` |
| `timestamp` | `string` (ISO-8601 UTC) | Yes | Exact detection time on the camera feed (`BR-01`); basis for latency measurement (`Open #2`) and shift mapping (`Open #5`). | `BR-01`, `FR-07`, `Open #2`, `Open #5` |
| `camera_id` | `string` | Yes | Identifier of the existing CCTV/IP camera that captured the event. | `FR-01`, `FR-07` |
| `zone_id` | `string` | Yes | Identifier of the configured monitored zone where the condition occurred. | `FR-07`, `FR-12`, `FR-14` |
| `source` | `string` | Yes | Originating rule set / edge or fog node identifier that produced the event. | `FR-07`, `MVP-C08` |
| `snapshot_ref` | `string` (URI/key) | Yes | Reference to the **single** evidence snapshot stored for this alert (`CR-02`, `Open #4`). | `CR-02`, `FR-07`, `FR-09`, `Open #4` |

> [!NOTE]
> **Explicitly omitted from the MVP event schema:** alert action/acknowledgement fields (`MVP-C12`), worker identity or facial-recognition attributes (`MVP-C02`, `Open #7`), video clip references (`MVP-C13`, `Open #10`), latency tracing timestamps (`X-Trace-T0..T2` stay in `event_telemetry`), and schema version envelopes (`Open #13`). Canonical GP1 example: [`sample-fire-event.json`](../../experiments/fire-detection/samples/sample-fire-event.json).

### 6.2 MVP Camera, Zone, Rule-Set & Shift Configuration Payload (`IPlatformConfig`, `IOperatorAPI`, `IConfigSync`, `IRuleConfig`)

GP1 camera fields follow the T4 OpenAPI `CameraUpsert` / `Camera` schemas accepted in [#119](https://github.com/AIU-SoftWave/graduation-draft/pull/119): `name`, `source_type`, `source_uri` are required for upsert; `camera_id` may be supplied or generated; optional `fps_target` is 1–30 (default 5). Returned camera includes `camera_id` and `status` (`connecting`, `online`, `offline`, `failed`). Zones reference `camera_id`, not an extra `zone_ids[]` camera field. The conceptual ERD mirrors these fields.

| Entity | Key Fields | Purpose | BRD Traceability |
| --- | --- | --- | --- |
| **Camera** | `camera_id`, `name`, `source_type` (`mp4_file` in GP1 \| `rtsp` in GP2), `source_uri`, `fps_target`, `status` | Registers direct `.mp4` sources in GP1 ([`ADR-001`](../03-decisions/adr-001-deployment-topology.md)) and existing IP RTSP streams in GP2 (`FR-01`). | `FR-01`, `FR-19`, `MVP-C01` |
| **Zone** | `zone_id`, `name`, `camera_id`, `roi_polygon` (normalized `[0.0–1.0]` `[x, y]` pairs; defaults to full frame), `is_restricted` | Maps camera image regions to logical facility zones without requiring a floor-plan map (`Open #12`) or video player (`MVP-C13`). | `FR-12`, `FR-19`, `BR-07`, `Open #12` |
| **Rule Set** | `rule_id`, `service_type` (`fire` in GP1; `access`\|`housekeeping` in GP2), `zone_id`, `parameters` (`IFireRule`: `confidence`, `smoke_policy` (`ignore`\|`corroborate_only`\|`separate_threshold`), `smoke_confidence`, `debounce: {n, m}`, `cooldown_sec`) | Expresses each MVP service as configuration rather than code (`BR-07`, `MVP-C08`, `NFR-09`). Canonical GP1 sample: [`sample-fire-config.json`](../../experiments/fire-detection/samples/sample-fire-config.json). | `FR-04`, `FR-19`, `FR-25`, `FR-26`, `BR-07`, `NFR-09`, `Open #1`, `Open #3` |
| **Shift / Crew Mapping** *(GP2 per [`ADR-003`](../03-decisions/adr-003-config-and-shift-model.md))* | `shift_id`, `crew_id`, `zone_id`, `start_time`, `end_time`, `days_of_week` | Maps event `(zone_id, timestamp)` to shift and crew for the Risk Quantification Dashboard (`Open #5`); GP1 degrades gracefully to zone-only aggregation (`OPR-05`). | `FR-14`, `CR-04`, `BR-05`, `Open #5` |

> [!NOTE]
> **Explicitly omitted from MVP configuration:** approval workflow states (`Open #6`), user/role RBAC policies (`MVP-C14`), and end-user service enable/disable toggles (`Open #14`).

---

## 7. Cross-Level Consistency & Open Items Mapping

### 7.1 Cross-Level Port & Interface Consistency Checklist

| Level 0 Interface (`02-system-context/`) | Level 1 Delegation (`03-containers/`) | Level 2 Container Port (`04-components/`) | Topologies |
| --- | --- | --- | --- |
| `IAlertView` (`Supervisor` → Platform) | `Operator Web UI` → `IOperatorAPI` → `Backend API` | `Backend API`: `portin` `IOperatorAPI` → `Operator API Controller` (`IEventQuery`, `ISnapshotReader`) | Edge, Fog, Cloud |
| `IRiskView` (`Supervisor` → Platform) | `Operator Web UI` → `IOperatorAPI` → `Backend API` | `Backend API`: `portin` `IOperatorAPI` → `Operator API Controller` (`IRiskAggregator` → `IEventQuery`) | Edge, Fog, Cloud |
| `IPlatformConfig` (`IT` → Platform) | `Operator Web UI` → `IOperatorAPI` → `Backend API` → `IConfigSync` → Site Backend | `Backend API`: `portin` `IOperatorAPI` → `Config Service` (`IConfigRepository`, `portout` `IConfigSync`) · Edge Node: `portin` `IConfigSync` → `Config Manager` (`IRuleConfig`) | Edge, Fog, Cloud *(no `IConfigSync` in Cloud)* |
| `ILocalSiteOps` (`IT` → Platform) | `Local Edge UI` / `Local Site UI` → `ILocalEdgeAPI` → `Edge Backend` / `Fog Backend` | Edge Node: `portin` `ILocalEdgeAPI` → `Local API & Rule Dispatcher` / `Config Manager` | Edge, Fog only |
| `IRtspStream` (`Existing Cameras` → Platform) | Edge: `AI Detection Service` · Cloud: `Ingestion Gateway` (`IFrameIngest`) · Fog: `Edge Capture Agent` (`IFrameIngest`, `ICaptureControl`, `ICaptureTelemetry`) | Edge Node: `portin` `IRtspStream` → `RTSP Ingestion` (`IObjectDetector` → `IObjectTracker`) | Edge, Fog, Cloud |
| `IStandardEvent` (Platform → `External Tools`) | `Backend API` `portout` → `External Alarm / Dashboard / Reporting Tools` | `Backend API`: `Standard Event Publisher` (`IEventDispatch`, `IEventQuery`) → `portout` `IStandardEvent` | Edge, Fog, Cloud |

### 7.2 Open Items Impacting Interfaces (`requirements.md` §8)

| Open # | Topic | Type | Blocking? | Proposed MVP Default | Impacted Interfaces |
| --- | --- | --- | --- | --- | --- |
| **#1** | Detection method for unauthorized presence | Decision | Yes | Presence in a restricted zone (alternatives: vest/uniform colour or outside scheduled hours). | `IAccessRule`, `IRuleConfig`, `IPlatformConfig` |
| **#2** | Alert latency target | TBD value | Yes | `p95 ≤ 5 s` end-to-end until confirmed during validation. | `IEventSync`, `IOperatorAPI`, `IAlertView` |
| **#4** | Alert evidence requirement | Decision | Yes | One snapshot per alert (Must). | `ICaptureTelemetry`, `IEventSync`, `ISnapshotPersistence`, `ISnapshotWriter`, `ISnapshotReader`, `IAlertView`, `IStandardEvent` |
| **#5** | Per-crew and per-shift data source | Decision | Yes | Shift schedule mapped to zones. | `IConfigRepository`, `IEventPersistence`, `IRiskAggregator`, `IOperatorAPI`, `IRiskView` |
| **#6** | Configuration ownership and approval | Decision | Yes | IT (maintenance) configures directly; no approval workflow in MVP. | `IPlatformConfig`, `ILocalSiteOps`, `ILocalEdgeAPI`, `IConfigManager`, `IConfigSync` |
| **#8** | Deployment model | Decision | Yes | Use compute available at pilot site; confirm final topology before validation. | Selects active Level 1 topology (`ILocalSiteOps`, `ILocalEdgeAPI`, `ILocalBuffer`, `IEventSync`, `IConfigSync`, `IFrameIngest`, `ICaptureControl`, `ICaptureTelemetry`) |
| **#10** | Recorded video support | Decision | No | Live camera feeds only for MVP. | `IRtspStream`, `IFrameIngest` |
| **#11** | Alert filtering and search | Decision | No | Basic alert list only; filtering and search deferred. | `IAlertView`, `IOperatorAPI`, `IEventQuery` |
| **#13** | Event interface documentation & versioning | Decision | No | Document concrete MVP fields (§6.1); defer schema versioning. | `IStandardEvent`, `IEventDispatch`, `IEventSync` |
| **#15** | Event and evidence retention period | TBD value | No | Retain for validation and review period. | `IEventPersistence`, `ISnapshotPersistence`, `ILocalBuffer` |
