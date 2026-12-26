[← Deployment & Stack Research](./README.md) | [Research Hub](../README.md) | [ADR-006](../../03-decisions/adr-006-tech-stack-and-latency.md)

# Research Study: GP1 Tech Stack, Packaging & Real-Time Delivery Spike

## 1. Research Question
Which concrete runtime stack (Backend API, Events DB, 1-JPEG Snapshot Store, Operator Web UI, real-time alert push, and single-device packaging) best delivers the GP1 Fire Detection E2E vertical slice (`p95 <= 5 s`, Jan 21 defense) while scaling cleanly to the GP2 Edge–Cloud RTSP architecture with zero core rewrites?

## 2. Linked Requirements & Open Items
- **BRD IDs:** `FR-07`, `FR-08`, `FR-09`, `FR-11`, `FR-14`, `FR-19`, `CR-02`, `NFR-01`, `NFR-09`, `NFR-10`, `OPR-01`, `MVP-C08`, `MVP-C12`–`MVP-C14`
- **Open Items / Target ADRs:**
  - `Open #2` (Alert latency target `p95 <= 5 s`) & Stack/Repo → [`adr-006-tech-stack-and-latency.md`](../../03-decisions/adr-006-tech-stack-and-latency.md)
  - `Open #4`, `Open #7` (1-JPEG evidence & on-premise privacy) → [`adr-002-evidence-and-privacy.md`](../../03-decisions/adr-002-evidence-and-privacy.md)
  - `Open #8` (Deployment topology) → [`adr-001-deployment-topology.md`](../../03-decisions/adr-001-deployment-topology.md)
- **Machine-Readable Contract:** [`openapi-mvp.yaml`](../../02-architecture/openapi-mvp.yaml)

## 3. Evaluation Criteria
1. **Single-device footprint:** Must run reliably alongside YOLO + ByteTrack on a single developer workstation/laptop during GP1.
2. **Latency overhead:** Backend ingest + persistence + real-time UI push must stay `< 100 ms` so `p95 <= 5 s` headroom belongs to visual detection & temporal debounce.
3. **Architecture fidelity:** Clean 1-to-1 mapping to UML Level 2 interfaces (`IEventWriter`, `ISnapshotPersistence`, `IConfigManager`, `IRiskAggregator`) in [`interfaces.md`](../../02-architecture/interfaces.md).
4. **GP1 → GP2 continuity:** Zero database, storage, or API rewrites when transitioning from direct `.mp4` to live RTSP/MediaMTX and multi-service MVP.
5. **Team velocity:** Easy for a 6-engineer flexible team (`3 AI + 3 Software`) to scaffold in `T5` and build in parallel in Sprint 2 (`T9`–`T12`).

## 4. Component Evaluations & Locked Choices

### 4.1 Backend API
| Option | RAM Footprint | API Latency | Pros | Cons | Verdict |
|---|---|---|---|---|---|
| **ASP.NET Core (C#)** | ~80–150 MB | `< 10 ms` | Strong typing & built-in DI map 1-to-1 to UML L2 interfaces; EF Core + Npgsql + MinIO/S3 SDK + native SSE; enterprise-grade structure for defense | Separate language from Python AI service (mitigated by clean `T5` scaffold & OpenAPI 3.1 contract) | **Selected** |
| **FastAPI (Python)** | ~50–100 MB | `< 15 ms` | Shares Python/Pydantic with AI squad; minimal boilerplate | Looser structural enforcement on larger multi-dev repos | Runner-up |
| **NestJS (TypeScript)** | ~120–200 MB | `< 15 ms` | Shares TS with React UI; modular DI | Extra boilerplate for OpenAPI & multipart uploads | Rejected |
| **Spring Boot (Java)** | ~300–500 MB+ | `< 15 ms` | Mature enterprise ecosystem | Heaviest RAM and startup time on a single-device GP1 machine | Rejected |

### 4.2 Events Database (`IEventPersistence`)
| Option | Pros | Cons | Verdict |
|---|---|---|---|
| **PostgreSQL (Docker)** | Production-ready SQL; concurrent writes for `events` + `event_telemetry`; native time-range & zone/shift/crew aggregations (`IRiskAggregator`); zero GP1→GP2 migration | +1 lightweight Docker container (~50–100 MB RAM) | **Selected** |
| **SQLite (WAL mode)** | Zero-container local file DB | Requires migration to PostgreSQL in GP2; weaker concurrent write & aggregation tooling | Rejected |

### 4.3 1-JPEG Snapshot Store (`ISnapshotPersistence`)
| Option | Pros | Cons | Verdict |
|---|---|---|---|
| **MinIO (Docker, S3-compatible)** | Real on-premise object storage matching UML `Snapshot Store` and team playbook; web console for inspecting alert JPEGs; zero code change if moved to cloud S3; proxied by Backend at `/api/snapshots/{event_id}.jpg` so bucket stays private and URLs never expire | +1 Docker container (~150–250 MB RAM) + one-shot `minio-init` bucket script | **Selected** |
| **Local Filesystem volume** | Zero extra containers; minimal RAM | Tied to single-node disk until swapped to S3/MinIO later | Rejected |

### 4.4 Operator Web UI (`IAlertView`, `IRiskView`, `IPlatformConfig`)
| Option | Pros | Cons | Verdict |
|---|---|---|---|
| **React + Vite + TypeScript + Tailwind** | Pure client-side LAN SPA; instant dev server; native `EventSource` (SSE); smooth HTML5 `<canvas>` ROI polygon drawing over 1 static reference JPEG; highest team familiarity | None for a LAN control-room SPA | **Selected** |
| **Next.js (App Router)** | Fullstack SSR/SEO | Unnecessary SSR/Node runtime and `"use client"` friction for a LAN-only SPA | Rejected |
| **Blazor (C#)** | Shares C# with Backend | Clunkier HTML5 Canvas polygon editor & JS charting interop; lower team familiarity | Rejected |

### 4.5 Real-Time Alert Push (`IOperatorAPI` / `IAlertView`)
| Option | Pros | Cons | Verdict |
|---|---|---|---|
| **Server-Sent Events (`SSE` — `text/event-stream`)** | One-way Server → Browser push matches strictly view-only `MVP-C12`; built-in browser `EventSource` with automatic reconnect; trivial over plain HTTP/1.1 | Unidirectional only (exact fit for view-only alerts) | **Selected** |
| **WebSockets / SignalR** | Bidirectional real-time messaging | Overkill when Supervisors cannot send alert actions (`MVP-C12`) | Rejected |
| **Short Polling** | Simplest server code | Adds polling delay (`1–2 s`) and unnecessary DB/HTTP load | Rejected |

### 4.6 Single-Device Packaging & Reverse Proxy
- **Hybrid Docker Compose (`infra/docker-compose.yml`):** `postgres`, `minio` (+ `minio-init`), `backend` (ASP.NET Core), and `web` (React static build on lightweight Nginx) run in Docker Compose. `ai-detector` runs natively in a host Python `.venv` by default (avoiding laptop CUDA/MPS container issues) with an optional `--profile gpu` container for Linux GPU boxes.
- **No separate reverse-proxy container in GP1:** During local dev, Vite proxies `/api/*` → `http://localhost:5000`. In Docker Compose, the `web` container's lightweight Nginx serves React and proxies `/api/*` → `http://backend:5000` (with `proxy_buffering off;` for instant SSE delivery), keeping PostgreSQL, MinIO, and internal AI endpoints private.

## 5. End-to-End Latency Budget (`Open #2`: `p95 <= 5 s`)

Measured via `X-Trace-T0..T2` HTTP headers on `POST /api/events` plus Backend `T3` persisted in the isolated `event_telemetry` table (`GET /api/telemetry/latency`):

| Stage | Boundary | Target Budget | Notes |
|---|---|---|---|
| `T0 → T1` | Frame decode → YOLO + ROI filter + `3-of-5` debounce + annotated JPEG encode (`≤1280×720` Q80) | `~400–1,200 ms` | Dominated by FPS target (`5 FPS`) and `N-of-M` debounce window |
| `T1 → T2` | AI local queue → `POST /api/events` HTTP dispatch | `< 20 ms` | Loopback / site LAN |
| `T2 → T3` | ASP.NET Core multipart ingest → PostgreSQL + MinIO + SSE broadcast | `< 50 ms` | Async I/O on local Docker network |
| `T3 → T4` | React `EventSource` receive → UI alert card render + JPEG fetch | `< 50 ms` | Local LAN / localhost |
| **Total (`T0 → T4`)** | **End-to-End Alert Latency** | **`~0.5–1.3 s` (target `p95 ≤ 5.0 s`)** | **> 3.5 s headroom for hardware variance** |

## 6. Risks & Mitigations
- **C# / Python language split:** Mitigated by locking [`openapi-mvp.yaml`](../../02-architecture/openapi-mvp.yaml) + JSON samples first and scaffolding clean ASP.NET Core conventions in `T5`.
- **Single-device RAM pressure:** Mitigated by explicit Docker memory limits for `postgres` and `minio` and running `ai-detector` natively on host Python.
- **MinIO bucket initialization race:** Mitigated by a one-shot `minio-init` container in `infra/docker-compose.yml` creating the `snapshots` and `reference-frames` buckets before `backend` starts.

## 7. Recommendation & Next Action
1. Lock the chosen stack, monorepo folder contract (`src/backend`, `src/ai-detector`, `src/web`, `infra/`, `experiments/`), and latency budget in [`adr-006-tech-stack-and-latency.md`](../../03-decisions/adr-006-tech-stack-and-latency.md).
2. Lock the GP1 single-device direct-`.mp4` baseline and Hybrid Docker Compose packaging in [`adr-001-deployment-topology.md`](../../03-decisions/adr-001-deployment-topology.md).
3. Proceed immediately to `T5` monorepo scaffold and Sprint 2 parallel implementation (`T9`–`T12`).
