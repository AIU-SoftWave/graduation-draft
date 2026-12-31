# Deployment Topology (UML 2.5)

**Diagram:** [`deployment.drawio.svg`](./deployment.drawio.svg) *(editable in VS Code Draw.io Integration; renders natively on GitHub)*

![Deployment Topology Diagram](./deployment.drawio.svg)

[`ADR-001`](../../03-decisions/adr-001-deployment-topology.md) defines the canonical **single-host 4-container Docker Compose** deployment (with an optional NVIDIA GPU override) where application services (`web`, `backend`, `ai-detector`) communicate over HTTP ([`../openapi.yaml`](../openapi.yaml)) and `backend` connects to `postgres` over the PostgreSQL wire protocol (`IEventPersistence`).

## Runtime Containers & Volumes

| Container | Runtime / Responsibility | Storage / Boundary |
|---|---|---|
| `ai-detector` | Python, OpenCV, YOLO/ByteTrack inference, pluggable rules, RTSP or local `.mp4` ingestion | Read-only `data/videos/` and `data/weights/`, dedicated persistent volume (`ai-buffer`) for durable SQLite retry queue + pending JPEGs, `shm_size: 2gb` |
| `backend` | ASP.NET Core, EF Core/Npgsql; event/config APIs, SSE live push, risk summary, external read-only feed | Private persistent volumes: `snapshots` (`/data/snapshots/{camera_id}/{event_id}.jpg`) and `reference-frames` (`/data/reference-frames/{camera_id}.jpg`) |
| `postgres` | PostgreSQL 16 | Persistent `pgdata` volume; events, config, shift schedules, isolated `event_telemetry` |
| `web` | Nginx serving React/Vite/TypeScript/Tailwind SPA and proxying `/api/*` (including non-buffered SSE) | Operator browser on trusted factory LAN |

- **CPU-safe default + GPU override:** Root [`compose.yaml`](../../../compose.yaml) runs on CPU by default; `infra/docker-compose.gpu.yml` enables NVIDIA GPU acceleration on Linux/WSL2.
- **Future multi-node scaling:** Because `ai-detector` communicates with `backend` solely over HTTP (`IEventSync`, `IConfigSync`) and owns its own durable SQLite retry buffer, splitting `ai-detector` onto a dedicated on-site Edge GPU host requires only updating `BACKEND_API_URL` with zero code changes.
- **Privacy & storage hygiene:** Raw video and model weights stay on approved local/Drive storage (never committed to Git). All event and JPEG writes go through `backend`; external tools poll read-only `GET /api/events` and never actuate machinery (`MVP-C03`).

## Editing & Validation

Edit [`deployment.drawio.svg`](./deployment.drawio.svg) directly in VS Code using **Draw.io Integration** (`.vscode/settings.json` preloads the `AIU-SoftWave UML 2.5` library) or export via Draw.io CLI (`--embed-diagram --uncompressed --theme light --optimize-svg`). Run `python3 .github/scripts/check-docs.py` before committing.
