# Deployment Topology (UML 2.5)

> **Diagram Rebuild Status ([#123](https://github.com/AIU-SoftWave/graduation-draft/issues/123)):** Clean Draw.io UML 2.5 deployment diagram (`deployment-gp1.drawio.svg` for the locked 4-container Docker Compose stack) is scheduled for **Phase 2**. Legacy pre-ADR-001 PlantUML comparison topologies (`cloud`, `edge-cloud`, `fog`, `comparison`) are preserved in Git history.

[`ADR-001`](../../03-decisions/adr-001-deployment-topology.md) accepts **Edge–Cloud split** for the full MVP and instantiates **GP1** as a single-device 4-container Docker Compose stack. Trade-off context from the topology decision is retained below.

## GP1 Single-Device Deployment

The [semester scope](../../01-requirements/requirements.md#11-semester-delivery-scope) and [accepted T4 contracts](https://github.com/AIU-SoftWave/graduation-draft/pull/119) specify exactly four Compose containers:

| Container | Runtime / responsibility | Storage / boundary |
|---|---|---|
| `ai-detector` | Python, OpenCV, YOLO/ByteTrack design; Fire inference/rules; direct input | Read-only `data/videos/` and `data/weights/`, SQLite retry database and pending JPEGs on a dedicated read/write persistent Docker volume mounted into `ai-detector` (survives recreation), `shm_size: 2gb` |
| `backend` | ASP.NET Core, EF Core/Npgsql; event/config endpoints, SSE, zone risk | Private local JPEG volume: `/data/snapshots/{camera_id}/{event_id}.jpg`, `/data/reference-frames/{camera_id}.jpg` |
| `postgres` | PostgreSQL | Persistent database volume; events, config, separate telemetry |
| `web` | Nginx serves React/Vite/TypeScript/Tailwind SPA, proxies `/api/*` and non-buffered SSE | Browser on same workstation, trusted local access |

CPU-safe baseline; optional GPU override `infra/docker-compose.gpu.yml` for NVIDIA Linux/WSL2. This is a design mapping; container availability and throughput require implementation/E2E verification. No MinIO, MediaMTX, RTSP server, extra camera or WAN/cloud dependency in GP1. SQLite retry volume, PostgreSQL data volume, backend evidence volume and browser are not additional containers. Keep the AI retry database and pending JPEGs together on the persistent mount; ordinary container restart/recreation must not discard them. Do not remove the volume while validation data is pending. Delete acknowledged queue entries only after the backend returns 201 or idempotent 200. The final volume name and mount path belong to the implementation. Event and JPEG writes go through backend; retry after backend outages uses the same `event_id`. Optional external consumer polls read-only events, never acts on machinery. Raw video and model weights stay in approved local/Drive storage, not Git.

## Tier split (fog style)

- **Edge (at the cameras):** motion/change gating, keyframe extraction, zone masking, snapshot buffer — no heavy AI.
- **Fog (on-site server):** AI detection (YOLO + ByteTrack) triggered by change, rules + event generation, local store, local site UI.
- **Cloud:** Backend API, events database, snapshot store, operator web UI, external event interface.

## Trade-offs

| Criterion | Edge–cloud | Fog | Cloud-based |
|---|---|---|---|
| WAN bandwidth | Lowest (events only) | Low (candidate frames on change) | Highest (all video) |
| Alert latency | Best | Good | Most exposed to WAN latency (NFR-01, Open #2) |
| On-site compute | Most | Medium | None |
| Operational complexity | Highest (many edge nodes) | Medium | Lowest |
| Offline behaviour | Full (edge keeps working) | Full at site (fog keeps working) | None (loss of WAN stops alerts) |

## Diagram Standard

Authored in **Draw.io UML 2.5 (`.drawio.svg`)** in Phase 2 ([#123](https://github.com/AIU-SoftWave/graduation-draft/issues/123)) using formal 3D UML deployment nodes (`<<device>>`, `<<executionEnvironment>>`) with project-stereotyped `<<container>>` runtime units. Evolves from GP1 1-host Compose to GP2 Edge–Cloud split when distributed edge deployment lands.
