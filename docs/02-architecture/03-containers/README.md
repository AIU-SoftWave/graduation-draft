# Level 1: Container Diagram (UML 2.5)

**Diagram:** [`containers.drawio.svg`](./containers.drawio.svg) *(editable in VS Code Draw.io Integration; renders natively on GitHub)*

![Level 1: Container Diagram — AI Safety & Surveillance Platform](./containers.drawio.svg)

The canonical Level 1 container diagram models the **4-container platform architecture** (`web`, `backend`, `ai-detector`, `postgres`) plus private local stores (`Snapshots`, `Local Buffer`), as accepted in [`ADR-001`](../../03-decisions/adr-001-deployment-topology.md).

**Source of truth:** [`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md). Zooms into the system shown in the [Level 0 System Context diagram](../02-system-context/README.md); Level 2 component internals are documented in [`../04-components/README.md`](../04-components/README.md). Full interface definitions live in [`../interfaces.md`](../interfaces.md) and [`../openapi.yaml`](../openapi.yaml).

## Container Responsibilities

| Container / Store | Stereotype | Responsibility | Contract Trace |
|---|---|---|---|
| **Web UI** (`web`) | `<<webapp>>` | Nginx serves React/Vite/TypeScript/Tailwind SPA and proxies `/api/*` (including non-buffered SSE) for view-only alerts, risk views, and IT configuration. | `IAlertView`, `IRiskView`, `IPlatformConfig`, `IOperatorAPI` |
| **AI Detector** (`ai-detector`) | `<<service>>` | Python, OpenCV, pluggable YOLO/ByteTrack detection, configurable `IRuleEvaluator` rules (`FireRule`, `AccessRule`, `HousekeepingRule`), 1-JPEG capture, and resilient HTTP sync. | `IRtspStream`, `ILocalBuffer`, `IEventSync`, `IConfigSync`, `FR-01`, `FR-02`, `FR-04`, `FR-25`, `FR-26` |
| **Backend API** (`backend`) | `<<service>>` | ASP.NET Core, EF Core/Npgsql; idempotent multipart event ingest (`POST /api/events`), SSE live push, risk aggregation, versioned config CRUD + hot-reload push, private JPEG access, and standard event feed. | `IOperatorAPI`, `IEventSync`, `IStandardEvent`, `IConfigSync`, `FR-07`–`FR-09`, `FR-11`, `FR-12`, `FR-14`, `FR-19` |
| **PostgreSQL** (`postgres`) | `<<database>>` | Structured events, cameras, zones, rules, shift schedules, and isolated `event_telemetry`; Backend API is the sole writer. | `IEventPersistence`, `FR-09` |
| **Snapshots** (private volume) | `<<database>>` | `LocalSnapshotStore` owned by `backend`: strictly 1 annotated alert JPEG per event + 1 static reference JPEG per source. | `ISnapshotPersistence`, `OPR-01`, `ADR-002` |
| **Local Buffer** (SQLite volume) | `<<database>>` | Durable SQLite queue + pending JPEGs owned by `ai-detector` for offline/restart retry with idempotent `event_id` replay. | `ILocalBuffer`, `FR-09.3` |

## People & External Systems

| Element | Interface | Direction | What Crosses | Traces to |
|---|---|---|---|---|
| Supervisor → Web UI | `IAlertView` | in (port) | View-only real-time alerts + 1 JPEG snapshot | `FR-11`, `MVP-C12` |
| Supervisor → Web UI | `IRiskView` | in (port) | Zone, shift, and crew risk views | `FR-12`, `FR-14`, `MVP-C12` |
| IT / Maintenance → Web UI | `IPlatformConfig` | in (port) | Video sources, zone polygons, rule sets, shift schedules | `FR-19`, `Open #6` |
| Existing CCTV / Video Sources → AI Detector | `IRtspStream` | in (port) | Read-only live RTSP streams or authorized local `.mp4` inputs | `MVP-C01`, `FR-01`, `Open #10` |
| Backend API → External Systems | `IStandardEvent` | out (port) | Read-only seven-field JSON event feed; zero autonomous actuation | `FR-08`, `NFR-10`, `MVP-C03` |

## Architectural Rules

- **L0 → L1 → L2 parity:** All five [Level 0 context ports](../02-system-context/system-context.drawio.svg) delegate directly to their L1 owners.
- **No direct AI-to-PostgreSQL access:** All AI↔Backend traffic goes over HTTP (`IEventSync`, `IConfigSync`).
- **No event bus:** Direct HTTP + SSE + durable SQLite retry keeps the stack simple and debuggable (`MVP-C04`).
- **HTTP-decoupled scaling:** Because `ai-detector` talks to `backend` solely over HTTP, deploying `ai-detector` on a dedicated edge GPU node later requires only changing `BACKEND_URL` ([`ADR-001`](../../03-decisions/adr-001-deployment-topology.md)).

## Editing & Validation

Edit [`containers.drawio.svg`](./containers.drawio.svg) directly in VS Code using **Draw.io Integration** (`.vscode/settings.json` preloads the `AIU-SoftWave UML 2.5` library) or export via Draw.io CLI (`--embed-diagram --uncompressed --theme light --optimize-svg`). Run `python3 .github/scripts/check-docs.py` before committing.
