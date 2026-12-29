# Deployment Topologies

GP1 single-device deployment plus the three original full-MVP deployment styles ([`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md)). ADR-001 accepts Edge–Cloud split for the full MVP and instantiates GP1 on one device. The cloud and fog diagrams remain full-MVP / GP2 architectural references.

| Style | Source | Rendered | Summary |
|---|---|---|---|
| GP1 (locked T4) | [`deployment-gp1.puml`](./deployment-gp1.puml) | [PNG](./rendered/deployment-gp1.png) · [SVG](./rendered/deployment-gp1.svg) | One workstation with four Compose containers; private local storage |
| Edge–cloud (reference) | [`deployment-edge-cloud.puml`](./deployment-edge-cloud.puml) | [`rendered/deployment-edge-cloud.png`](./rendered/deployment-edge-cloud.png) (also SVG) | Detection and rules run on edge nodes at the site; only events and evidence refs go to the cloud. Lowest bandwidth, most on-site compute. |
| Cloud-based | [`deployment-cloud.puml`](./deployment-cloud.puml) | [`rendered/deployment-cloud.png`](./rendered/deployment-cloud.png) (also SVG) | All processing in the cloud; cameras stream over the WAN. Simplest to operate, highest bandwidth, most sensitive to alert latency. |
| Fog computing | [`deployment-fog.puml`](./deployment-fog.puml) | [`rendered/deployment-fog.png`](./rendered/deployment-fog.png) (also SVG) | Three tiers: edge boxes gate on scene change, the on-site fog node runs detection + rules, the cloud stores and presents. Middle ground on bandwidth and complexity. |
| One-glance comparison (slide) | [`deployment-comparison.puml`](./deployment-comparison.puml) | [`rendered/deployment-comparison.png`](./rendered/deployment-comparison.png) (also SVG) | Each style as a self-contained card: verdict badge (recommended / fallback / rejected), mini topology, pros/cons footer. Intended for the midterm design slide. |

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

## Render

```bash
plantuml -tpng -o rendered deployment-gp1.puml deployment-edge-cloud.puml deployment-cloud.puml deployment-fog.puml deployment-comparison.puml
plantuml -tsvg -o rendered deployment-gp1.puml deployment-edge-cloud.puml deployment-cloud.puml deployment-fog.puml deployment-comparison.puml
```
