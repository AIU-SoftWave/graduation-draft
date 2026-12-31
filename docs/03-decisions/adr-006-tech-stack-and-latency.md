[← Decisions Hub](./README.md) | [Tech Stack Spike](../04-research/04-deployment-and-stack/tech-stack-spike.md) | [OpenAPI Contract](../02-architecture/openapi.yaml)

# ADR-006: Tech Stack, Latency Budget & Monorepo Folder Contract

| Field | Value |
|---|---|
| **Status** | Accepted |
| **Owner** | `@AbooSalh` (`squad:software`) |
| **Linked BRD Items** | `Open #2` (Alert latency target), `NFR-01`, `NFR-09`, `NFR-10`, `MVP-C06`, `MVP-C08`, `MVP-C12`, `MVP-C13`, `MVP-C14` |
| **Research Input** | [`tech-stack-spike.md`](../04-research/04-deployment-and-stack/tech-stack-spike.md) |

## 1. Context
Before `T5` (scaffold) and Sprint 2 (`T9`–`T12`) can execute in parallel, the team must lock:
1. End-to-end alert latency budget and telemetry isolation (`Open #2`: `p95 <= 5 s`).
2. Concrete frameworks and storage engines for Backend API, AI Detection Service, Events DB, 1-JPEG Snapshot Store, Operator Web UI, and real-time alert push.
3. Code repository strategy and monorepo folder contract.

## 2. Decisions Locked

### 2.1 Alert Latency Budget & Isolated Telemetry (`Open #2`)
- **Target:** **`p95 <= 5 s`** end-to-end from video frame decode (`T0`) to Operator Web UI display (`T4`).
- **Stage Budgets:**
  - `T0 → T1` (Frame decode + YOLO + ROI filter + `3-of-5` debounce + annotated JPEG encode): `~400–1,200 ms`
  - `T1 → T2` (AI local queue + HTTP POST dispatch): `< 20 ms`
  - `T2 → T3` (ASP.NET Core multipart ingest + PostgreSQL + Snapshot Store + SSE broadcast): `< 50 ms`
  - `T3 → T4` (React `EventSource` receive + alert card render + JPEG fetch): `< 50 ms`
- **Telemetry Isolation Contract:** `ai-detector` attaches `X-Trace-T0`, `X-Trace-T1`, and `X-Trace-T2` (Unix epoch ms) as HTTP headers on `POST /api/events`. Backend records `T3` and persists `(event_id, t0, t1, t2, t3)` in a **separate `event_telemetry` PostgreSQL table**, exposed via `GET /api/telemetry/latency` for `p50`/`p95` benchmarking. Trace timestamps **never leak** into the strict 7-field `IStandardEvent` payload.

### 2.2 Concrete Tech Stack
| Container | Candidate Options | Chosen Stack | Rationale |
|---|---|---|---|
| `AI Detection Service` | Python + Ultralytics YOLO + ByteTrack + OpenCV | **Python + Ultralytics YOLO + ByteTrack + OpenCV** | Direct match for Fire/Hazard benchmarks (`YOLO11s` / `YOLO26s` / `DEIM-D-FINE-S`) and `.mp4` / RTSP decoding |
| `Backend API` | ASP.NET Core (C#) vs. FastAPI (Python) vs. NestJS (TS) vs. Spring Boot (Java) | **ASP.NET Core (C#)** | Low RAM (~80–150 MB), `< 10 ms` latency, strict typing & built-in DI mapping 1-to-1 to UML L2 interfaces (`IEventWriter`, `ISnapshotPersistence`, `IConfigManager`), EF Core + Npgsql + native SSE |
| `Events Database` | PostgreSQL vs. SQLite | **PostgreSQL (Docker)** | Production-ready SQL, concurrent writes for `events` + `event_telemetry`, zero database migration later |
| `Snapshot Store` | Local filesystem volume vs. MinIO CE (archived 2026) vs. RustFS / SeaweedFS | **Local Filesystem Docker Volume (`LocalSnapshotStore`)** | Zero extra containers & ~0 MB idle RAM on Linux/WSL2; avoids archived/unmaintained MinIO CE; isolated behind `ISnapshotPersistence` so S3 storage (RustFS/SeaweedFS) can be swapped in later with zero API/UI changes |
| `Operator Web UI` | React + Vite + Tailwind vs. Next.js vs. Blazor | **React + Vite + TypeScript + Tailwind** | Pure LAN SPA, instant `EventSource` SSE, smooth HTML5 `<canvas>` ROI polygon drawing, zero SSR overhead |
| `Real-Time Push` | SSE vs. WebSockets vs. Short Polling | **Server-Sent Events (`SSE`, `text/event-stream`)** | One-way Server → Browser matches view-only `MVP-C12`; built-in auto-reconnect over plain HTTP |
| `Reverse Proxy` | Dedicated Traefik/Caddy vs. Nginx in `web` container | **Nginx inside `web` container (no extra proxy container)** | Vite dev proxy locally; lightweight Nginx in Docker serves React and proxies `/api/*` with `proxy_buffering off;` for instant SSE |

### 2.3 Code Repository Strategy & Monorepo Folder Contract
- **Chosen Strategy:** **Monorepo inside this repository** (`AIU-SoftWave/graduation-draft`, optionally renameable on GitHub to e.g. `safesite-platform` later without breaking paths). Keeps code, `openapi.yaml`, `interfaces.md`, ADRs, and UML diagrams synchronized in single atomic PRs.
- **Locked Folder Contract (for `T5` scaffold):**
  ```text
  graduation-draft/
  ├── docs/                 # Living requirements, UML, OpenAPI, ADRs, research, runbooks
  ├── experiments/          # AI benchmarks, dataset audits, sample JSON contracts
  ├── data/                 # Gitignored local runtime mounts (weights/, videos/) — never committed
  ├── infra/                # docker-compose.yml, docker-compose.gpu.yml, Postgres init, .env.example
  ├── src/                  # All application source code
  │   ├── backend/          # ASP.NET Core (C#) API + EF Core + LocalSnapshotStore
  │   ├── ai-detector/      # Python YOLO + ByteTrack + OpenCV + Fire rules
  │   └── web/              # React + Vite + TypeScript + Tailwind Operator UI
  └── .github/              # CI workflows, hygiene scripts, issue templates
  ```
- **Hygiene Rule:** Never commit raw videos (`.mp4`/`.avi`), datasets, model weights (`.pt`/`.onnx`), or `.env` secrets to Git; store heavy media on Google Drive.

## 3. Impacted Artifacts
- [x] [`docs/02-architecture/openapi.yaml`](../02-architecture/openapi.yaml)
- [x] [`docs/04-research/04-deployment-and-stack/tech-stack-spike.md`](../04-research/04-deployment-and-stack/tech-stack-spike.md)
- [x] [`experiments/fire-detection/samples/sample-fire-event.json`](../../experiments/fire-detection/samples/sample-fire-event.json)
- [x] [`experiments/fire-detection/samples/sample-fire-config.json`](../../experiments/fire-detection/samples/sample-fire-config.json)
- [ ] [`docs/03-decisions/README.md`](./README.md) & [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md)
- [ ] [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md) (close `Open #2`)
