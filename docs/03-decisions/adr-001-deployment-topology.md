[← Decisions Hub](./README.md) | [Deployment Diagrams](../02-architecture/06-deployment/README.md) | [Hardware & Camera Sizing Study](../04-research/04-deployment-and-stack/hardware-and-camera-sizing.md)

# ADR-001: Deployment Topology & Pilot Camera Capacity

| Field | Value |
|---|---|
| **Status** | Accepted (Provisional — Lab Simulation; Ratify Post-Tour `#83`) |
| **Owner** | Software Team (`squad:software`) & AI Team (`squad:ai`) |
| **Linked BRD Items** | `Open #8` (Deployment model), `Open #9` (Concurrent cameras), `BR-02`, `NFR-01`, `MVP-C01`, `MVP-C04` |
| **Research Input** | [`hardware-and-camera-sizing.md`](../04-research/04-deployment-and-stack/hardware-and-camera-sizing.md) |

---

## 1. Context

The MVP must ingest live RTSP feeds from existing site cameras with no new sensors (`MVP-C01`), tolerate central network drops while keeping raw video on-site (`Open #7`), and deliver alerts within the `p95 ≤ 5 s` latency budget (`NFR-01`, `Open #2`).

Three candidate topologies are modeled in [`docs/02-architecture/03-containers/`](../02-architecture/03-containers/README.md) and [`docs/02-architecture/06-deployment/`](../02-architecture/06-deployment/README.md):
- **Option A — Edge–Central Split** (`container-edge.puml`)
- **Option B — Edge-Gated / Fog Cascade** (`container-fog.puml`)
- **Option C — Cloud-Based** (`container-cloud.puml`)

Because the physical factory tour (`#83`) is pending, the team is locking a **provisional, realistic lab-simulation topology** using available team hardware (**RTX 3050 / RTX 4060 gaming laptops** + **RTX 4060 gaming PC**) so both the AI Team and Software Team can build and integrate immediately, then ratify or amend after `#83`.

---

## 2. Options Considered

| Option | Pros | Cons |
|---|---|---|
| **A. Edge–Central Split** *(Selected Provisional Baseline)* | Raw video never leaves the Edge node (`Open #7`); lowest LAN/WAN traffic (JSON + 1 JPEG snapshot per alert only); full offline alerting via `Edge Local Store` + `Local Edge UI`; fewest moving parts (`no IFrameIngest` frame-shipping protocol) | Requires a GPU-capable Edge node (e.g., RTX 3050/4060 laptop or on-site GPU box) to run multi-model inference |
| **B. Edge-Gated Cascade / Fog** *(Scheduled for Empirical Benchmark)* | Edge laptop only runs lightweight motion-gating + periodic keyframe (`Edge Capture Agent`), offloading heavy multi-model AI (`YOLO11m/l`) to the Central RTX 4060 PC; drops 70–90% of idle frames | Adds `IFrameIngest` / `ICaptureControl` / `ICaptureTelemetry` complexity; AI inference pauses if the Central PC disconnects |
| **C. Cloud-Based** *(Rejected for MVP)* | Simplest site setup (no on-site compute) | Raw RTSP crosses the WAN; highest bandwidth and latency risk; zero offline resilience |

---

## 3. Decision

### 3.1 Deployment Topology (`Open #8`) — Option A: Edge–Central Split
Adopt **Option A (Edge–Central Split)** matching [`container-edge.puml`](../02-architecture/03-containers/container-edge.puml), packaged as two independent Docker Compose stacks so the system runs across **two machines in lab/pilot** or **one machine in solo dev**:

- **Edge Node (`docker-compose.edge.yml` — Gaming Laptop, recommended RTX 4060 8 GB VRAM / minimum RTX 3050 4–6 GB VRAM):**
  - `AI Detection Service`: Ingests live RTSP (`IRtspStream`), drops stale frames (`stream_buffer=False`), and runs GPU-accelerated detection + ByteTrack.
  - `Edge Backend`: Evaluates configured Fire, Access Control, and Housekeeping rules (`MVP-C08`), persists alerts locally, and syncs to Central via `IEventSync` / `IConfigSync`.
  - `Edge Local Store`: Buffers structured events and 1 JPEG snapshot per alert (`OPR-01`) when the Central server is unreachable.
  - `Local Edge UI` (`ILocalSiteOps`): **Minimal single-page status/alert panel served directly by `Edge Backend`** (camera health, local buffered alerts, and Central sync status) — satisfies offline site operations without maintaining a second frontend application.
- **Central Server (`docker-compose.central.yml` — Gaming PC or second laptop):**
  - `Backend API`, `Events Database`, `Snapshot Store` (object store, 1 JPEG per alert), and `Operator Web UI` (view-only alerts, risk dashboard, direct IT config).
- **Mock RTSP Camera Simulation (`mock-cameras` Compose profile on Edge):**
  - Optional **MediaMTX + FFmpeg** containers streaming looping test MP4 clips over localhost/LAN RTSP (plus support for plugging in a live phone/webcam RTSP stream for demos). Raw media files remain outside Git per repository hygiene rules.

### 3.2 Pilot Camera Capacity (`Open #9`) — Accuracy-First Multi-Model Sizing
- **Baseline Target (Accuracy-First):** **2 concurrent RTSP streams @ 720p/1080p, 10 FPS**, supporting multiple higher-accuracy models (e.g., separate `YOLO11m/l` Fire/Smoke, Access Control + ByteTrack, and Housekeeping models) on an RTX 4060 (8 GB VRAM) Edge node.
- **Pilot / Stress Target:** **4 concurrent RTSP streams @ 720p, 10 FPS**, achieved via **staggered config-driven per-service sampling** (e.g., Access `5 FPS`, Fire `3–5 FPS`, Housekeeping `1 FPS`) and FP16 / TensorRT export.

### 3.3 Container Portability & Option A vs. Option B Benchmark
- Keep `AI Detection Service` cleanly containerized with explicit HTTP/JSON contracts (`IDetectionIngest`) so it can be relocated to the Central PC without rewriting core detection or backend logic.
- Track an empirical **Option A (Edge AI) vs. Option B (Edge-Gated Cascade → Central Heavy AI)** benchmark as a dedicated Research Task in [`docs/04-research/04-deployment-and-stack/hardware-and-camera-sizing.md`](../04-research/04-deployment-and-stack/hardware-and-camera-sizing.md) once the Fire baseline (`#88`) is runnable.

---

## 4. Consequences & MVP Guardrail Check

- **Zero MVP guardrail violations:** Strictly respects `MVP-C01` (existing RTSP cameras only), `MVP-C03` (no autonomous actuation), `MVP-C12` (view-only alerts), `MVP-C13` (no live/replay video viewing), and `OPR-01` (1 JPEG snapshot per alert).
- **Strong graduation demo:** Disconnecting the Edge laptop from the Central PC demonstrates live offline detection, local buffering in `Local Edge UI`, and automatic `IEventSync` catch-up on reconnect.
- **Trade-off:** Multi-model `m/l` inference requires an 8 GB VRAM Edge node (RTX 4060); 4 GB VRAM laptops (RTX 3050) should run lighter `n/s` models or 1–2 models simultaneously.

---

## 5. Factory Tour Ratification Checklist (`#83`)

When `#83` (Factory Tour / remote discovery) completes, verify and ratify or amend:
- [ ] Actual NVR/camera brand and availability of `720p` H.264 RTSP sub-streams.
- [ ] Actual pilot camera count (`2–6` cameras) on the factory floor.
- [ ] Whether the factory provides an on-site GPU PC/server or the team deploys its own Edge laptop.
- [ ] Confirm whether Option A stays locked or empirical benchmark results justify amending to Option B (Edge-Gated Cascade).

---

## 6. Impacted Artifacts

- [x] [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md) — updated `Open #8` and `Open #9` provisional defaults.
- [x] [`docs/03-decisions/README.md`](./README.md) — updated `ADR-001` status to `Accepted (Provisional)`.
- [x] [`docs/04-research/04-deployment-and-stack/hardware-and-camera-sizing.md`](../04-research/04-deployment-and-stack/hardware-and-camera-sizing.md) — added hardware/camera sizing model and Option A vs. B benchmark plan.
- [ ] [`docs/02-architecture/03-containers/`](../02-architecture/03-containers/README.md) & [`06-deployment/`](../02-architecture/06-deployment/README.md) — align active diagrams in `#92`.
