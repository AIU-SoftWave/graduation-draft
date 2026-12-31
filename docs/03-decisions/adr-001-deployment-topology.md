[← Decisions Hub](./README.md) | [Deployment Diagram](../02-architecture/07-deployment/README.md)

# ADR-001: Deployment Topology & Pilot Camera Capacity

| Field | Value |
|---|---|
| **Status** | Accepted |
| **Owner** | `@AbooSalh` (`squad:software`) |
| **Linked Items** | `Open #8` (Deployment model), `Open #9` (Concurrent cameras), `Open #10` (Recorded video), `FR-01`, `BR-02`, `MVP-C01`, `MVP-C04` |
| **Research Input** | [`tech-stack-spike.md`](../04-research/04-deployment-and-stack/tech-stack-spike.md) |

## 1. Context
The platform must run on existing site cameras with no new sensors (`MVP-C01`), keep raw video on-premise (`Open #7`), and tolerate transient backend or network interruptions without losing alerts (`FR-09.3`). We need a simple, deterministic deployment topology that works on a single on-site Linux host (CPU or NVIDIA GPU) while keeping clean HTTP boundaries if compute is split across nodes later.

## 2. Options Considered
| Option | Pros | Cons |
|---|---|---|
| **A. Single-Host 4-Container Docker Compose (HTTP-Decoupled)** *(Selected)* | Raw video stays on-site; simplest deployment & ops; deterministic local E2E verification; offline resilience via AI-local SQLite buffer; clean HTTP contracts allow splitting `ai-detector` onto a separate edge GPU node later with zero code changes | Single host must size CPU/GPU for concurrent cameras |
| **B. Fog Computing (3-tier)** | Offloads heavy AI to one shared on-site fog server; motion-gated candidate frames | Extra moving parts (`Edge Capture Agent`, extra control/telemetry contracts) |
| **C. Cloud-Based** | Simplest site setup (no on-site compute) | Raw RTSP over WAN; highest bandwidth & latency risk; zero offline resilience |

## 3. Decision
1. **Canonical Deployment Topology (`Open #8`):** Adopt a **single-host 4-container Docker Compose** stack where all runtime services communicate over standard HTTP contracts ([`openapi.yaml`](../02-architecture/openapi.yaml)):
   - `infra/docker-compose.yml` runs **`postgres`**, **`backend`** (private persistent volume for snapshots/reference frames), **`web`** (Nginx serving React + `/api/*` SSE proxy), and **`ai-detector`** (CPU-safe default with `shm_size: "2gb"`, AI-local SQLite retry buffer volume, and `:ro` host mounts for `data/weights/` and `data/videos/`).
   - `infra/docker-compose.gpu.yml` enables NVIDIA GPU acceleration on Linux/WSL2 (`driver: nvidia`, `count: all`).
   - **Future multi-node scaling:** Because `ai-detector` communicates with `backend` solely over HTTP (`IEventSync`, `IConfigSync`) and owns its own SQLite retry buffer, moving `ai-detector` to a dedicated on-site Edge GPU host requires only changing `BACKEND_URL` with zero application code changes.
2. **Dual Video Input Support (`FR-01`, `Open #10`):**
   - `ai-detector` supports both live RTSP camera feeds (`source_type: "rtsp"`) and authorized local `.mp4` files (`source_type: "mp4_file"`) through the same `IFrameStream` contract, enabling deterministic benchmarks and demos without violating `MVP-C13` (no user-facing video player).
3. **Pilot Camera Capacity (`Open #9`):**
   - Multi-camera concurrent 1080p capacity is benchmarked and recorded on target pilot hardware.

## 4. Impacted Artifacts
- [x] [`docs/02-architecture/openapi.yaml`](../02-architecture/openapi.yaml) (`source_type: mp4_file | rtsp`)
- [x] [`docs/02-architecture/07-deployment/deployment.drawio.svg`](../02-architecture/07-deployment/deployment.drawio.svg)
- [x] [`docs/04-research/04-deployment-and-stack/tech-stack-spike.md`](../04-research/04-deployment-and-stack/tech-stack-spike.md)
- [x] [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md)
- [x] [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md)
