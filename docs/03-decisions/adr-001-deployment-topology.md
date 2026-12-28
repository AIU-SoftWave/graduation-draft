[← Decisions Hub](./README.md) | [Deployment Diagrams](../02-architecture/06-deployment/README.md)

# ADR-001: Deployment Topology & Pilot Camera Capacity

| Field | Value |
|---|---|
| **Status** | Accepted (GP1 Single-Device Baseline; Edge–Cloud Split for GP2) |
| **Owner** | `@AbooSalh` (`squad:software`) |
| **Linked BRD Items** | `Open #8` (Deployment model), `Open #9` (Concurrent cameras), `Open #10` (Recorded video), `FR-01`, `BR-02`, `MVP-C01`, `MVP-C04` |
| **Research Input** | [`tech-stack-spike.md`](../04-research/04-deployment-and-stack/tech-stack-spike.md) |

## 1. Context
The MVP must run on existing site cameras with no new sensors (`MVP-C01`) and tolerate WAN drops while keeping raw video on-site (`Open #7`). Three candidate topologies are modeled in [`docs/02-architecture/03-containers/`](../02-architecture/03-containers/README.md) and [`docs/02-architecture/06-deployment/`](../02-architecture/06-deployment/README.md): Edge–Cloud split, Fog (Edge/Fog/Cloud), and Cloud-based.

For **GP1 (Jan 21 defense)**, the team must deliver a deterministic, single-device Fire Detection E2E vertical slice (`p95 <= 5 s`) without blocking on live RTSP camera hardware or MediaMTX streaming setup.

## 2. Options Considered
| Option | Pros | Cons |
|---|---|---|
| **A. Edge–Cloud Split (with GP1 Single-Device Instantiation)** *(Selected)* | Raw video stays on-site; lowest WAN bandwidth; offline resilience via `Edge Local Store`; GP1 runs all components on one workstation over loopback HTTP with zero contract changes when split in GP2 | Requires on-site compute PC/GPU per site |
| **B. Fog Computing (3-tier)** | Offloads heavy AI to one shared on-site fog server; motion-gated candidate frames | Extra moving parts (`Edge Capture Agent` + `ICaptureControl`/`ICaptureTelemetry`) |
| **C. Cloud-Based** | Simplest site setup (no on-site compute) | Raw RTSP over WAN; highest bandwidth & latency risk; zero offline resilience |

## 3. Decision
1. **Target MVP Topology (`Open #8`):** Adopt **Edge–Cloud Split**, instantiated in **GP1 as a single-device local deployment** where all services communicate over standard HTTP contracts ([`openapi-mvp.yaml`](../02-architecture/openapi-mvp.yaml)). Splitting `ai-detector` onto a dedicated Edge GPU node in GP2 requires only changing `BACKEND_URL` with zero code changes.
2. **GP1 Single-Device Packaging (4-Container Docker Compose + GPU Override):**
   - `infra/docker-compose.yml` runs **`postgres`**, **`backend`** (persistent volume for snapshots/reference frames), **`web`** (Nginx serving React + `/api/*` SSE proxy), and **`ai-detector`** (CPU-safe default with `shm_size: "2gb"` and `:ro` host mounts for `data/weights/` and `data/videos/`).
   - `infra/docker-compose.gpu.yml` enables NVIDIA GPU acceleration on Linux/WSL2 (`driver: nvidia`, `count: all`); host `.venv` remains optional for quick AI experiments.
   - See [`tech-stack-spike.md` §4.6](../04-research/04-deployment-and-stack/tech-stack-spike.md#46-single-device-packaging--ai-in-docker-trade-offs-linux--wsl2) for the Linux/WSL2 drawbacks, mitigations, and external references.
3. **Explicit GP1 Exception to `FR-01` & `Open #10` (Direct-`.mp4` Video-First Baseline):**
   - In **GP1**, `ai-detector` ingests **1 direct local `.mp4` video file** (`source_type: "mp4_file"`) to guarantee repeatable Fire Detection benchmarks and deterministic E2E latency measurement (`p95 <= 5 s`).
   - **Live RTSP camera feeds (`FR-01`) and MediaMTX RTSP simulation are explicitly deferred to GP2.** The camera configuration schema already supports `source_type: "mp4_file" | "rtsp"` so GP2 activates RTSP without breaking the API contract.
4. **Pilot Camera Capacity (`Open #9`):**
   - **GP1:** `1` concurrent `.mp4` feed validated end-to-end.
   - **GP2:** Multi-camera concurrent 1080p RTSP capacity will be benchmarked and recorded on pilot hardware.

## 4. Impacted Artifacts
- [x] [`docs/02-architecture/openapi-mvp.yaml`](../02-architecture/openapi-mvp.yaml) (`source_type: mp4_file | rtsp`)
- [x] [`docs/04-research/04-deployment-and-stack/tech-stack-spike.md`](../04-research/04-deployment-and-stack/tech-stack-spike.md)
- [ ] [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md) (sync GP1 direct-`.mp4` exception)
- [ ] [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md) (close `Open #8`, note GP1 exception on `Open #10`)
