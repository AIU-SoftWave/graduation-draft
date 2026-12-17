[← Deployment & Stack Research](./README.md) | [ADR-001](../../03-decisions/adr-001-deployment-topology.md)

# Research Study: Hardware, Multi-Model & Camera Capacity Sizing (Option A vs. Option B)

## 1. Research Question

How do **model size** (`YOLO11n/s/m/l`), **number of concurrent models** (unified vs. 2–3 specialized models), **input resolution** (`640` vs. `960–1280`), and **concurrent RTSP camera count** (`2` vs. `4+`) affect latency and VRAM on our available hardware (**RTX 3050 4–6 GB** & **RTX 4060 8 GB**), and should we stay on **Option A (Edge AI)** or switch to **Option B (Edge-Gated Cascade → Central Heavy AI)**?

## 2. Linked Requirements & Open Items

- **BRD IDs:** `NFR-01` (`p95 ≤ 5 s`), `FR-01`, `FR-02`, `FR-25`, `FR-04`, `FR-26`, `MVP-C01`, `MVP-C09`, `MVP-C13`
- **Open Items / Target ADR:** `Open #8`, `Open #9` → [`ADR-001`](../../03-decisions/adr-001-deployment-topology.md)

## 3. Options & Baselines Evaluated

1. **Option A — Edge–Central Split (`container-edge.puml`, Provisional Baseline):**
   - **Edge (RTX 4060 / 3050 Laptop):** RTSP ingest + multi-model GPU inference (`YOLO + ByteTrack`) + rules engine + local offline buffer + minimal Local Edge UI.
   - **Central (PC / 2nd Laptop):** Backend API, Events DB, Snapshot Store (MinIO), Operator Web UI.
2. **Option B — Edge-Gated Cascade / Fog (`container-fog.puml` collapsed, Benchmark Candidate):**
   - **Edge (Any Laptop):** Lightweight `Edge Capture Agent` running OpenCV motion gating (MOG2 / frame-diff inside ROI polygons) + **periodic keyframe** (`1 frame / 5 s` so static Housekeeping & slow smoke are never missed) → sends candidate JPEG frames over LAN (`IFrameIngest`, ~11 Mbps for 4 cams @ 5 FPS). *Never sends MP4 video segments, which would violate `p95 ≤ 5 s` and `MVP-C13`.*
   - **Central (RTX 4060 PC):** Runs heavy multi-model AI (`YOLO11m/l` / `RT-DETR`) + rules + Backend API + DB + MinIO + Operator Web UI.

## 4. Analytical Sizing Model & Test Setup

### 4.1 Core Throughput Formula
$$\text{Required Aggregate Inference FPS} = N_{\text{cameras}} \times \text{FPS}_{\text{sampled}} \times M_{\text{models}}$$

Target **≤ 70% sustained GPU/CPU utilization** so RTSP decode, ByteTrack (~0.5–1.5 ms/frame on CPU), and HTTP sync never build stale frame queues (`stream_buffer=False`).

### 4.2 Staggered Per-Service Sampling (Config-Driven)
Instead of running every model at full camera FPS:
- **Access Control (`FR-04`, Person + ByteTrack):** `5 FPS`
- **Fire / Smoke (`FR-25`, custom weights, optional `960–1280` input):** `3–5 FPS`
- **Housekeeping (`FR-26`, static obstructions/spills):** `1 FPS`

Total workload ≈ **10 model passes/sec per camera** (`20/sec` at 2 cameras; `40/sec` at 4 cameras).

### 4.3 Hardware & Multi-Model Reference Estimates (`640×640` unless noted)

| Hardware Tier | Model Stack & Runtime | Est. VRAM | Est. Latency / Pass | Comfortable Camera Count (Staggered FPS) |
|---|---|---:|---:|---|
| **CPU-Only Laptop** (Intel i5/i7, 16 GB RAM) | `1 × YOLO11n` (OpenVINO FP16) | N/A | 15–25 ms | 4–6 cams (1 model); 2 cams (2 models) |
| **RTX 3050 Laptop** (4–6 GB VRAM) | `2 × YOLO11s` (TensorRT FP16) | ~1.5–2.2 GB | 5–8 ms | 4–8 cams (3× `m/l` models risk 4 GB VRAM OOM) |
| **RTX 4060 Laptop / PC** (8 GB VRAM) | `3 × YOLO11m` (PyTorch / TensorRT FP16) | ~3.0–4.0 GB | 4–12 ms | **2 cams (<25% load)**; **4 cams (30–45% load)** |
| **RTX 4060 Laptop / PC** (8 GB VRAM) | `3 × YOLO11m/l` (Fire @ `960–1280` FP16) | ~4.0–5.0 GB | 8–18 ms | **2 cams (35–50% load)**; **4 cams (TensorRT)** |

### 4.4 Empirical Benchmark Protocol (To Run Once `#88` Fire Baseline Exists)
- **Footage:** 2 and 4 concurrent MediaMTX RTSP loops (`720p/1080p, 10 FPS`) using public fire + warehouse clips (stored on team Drive, never committed to Git).
- **Hardware:** Team RTX 4060 (8 GB) and RTX 3050 (4–6 GB) machines.
- **Metrics to record:** End-to-end `p50`/`p95` alert latency (`IRtspStream` → `IOperatorAPI`), peak VRAM/RAM, GPU/CPU %, dropped frames, and idle-scene frame reduction % (Option B).

## 5. Quantitative Results *(Pending Empirical Run)*

| Candidate | Cameras | Model Stack | Peak VRAM (GB) | GPU Util (%) | End-to-End `p95` Latency (s) | Notes |
|---|---:|---|---:|---:|---:|---|
| Option A (Edge AI — RTX 4060) | 2 | TBD (`#88`) | TBD | TBD | TBD | Baseline |
| Option A (Edge AI — RTX 4060) | 4 | TBD (`#88`) | TBD | TBD | TBD | Stress target |
| Option B (Edge-Gated → PC RTX 4060) | 4 | TBD (`#88`) | TBD | TBD | TBD | Motion + 5 s keyframe |

## 6. Failure Modes & Limitations

- **Stale RTSP buffer bloat:** Blocking OpenCV `.read()` loops cause multi-second latency spikes; always decouple RTSP reader threads and drop old frames (`stream_buffer=False`).
- **Motion-only blind spot (Option B):** Pure motion gating misses static housekeeping obstructions and slow smoldering smoke unless paired with a periodic keyframe (`1 frame / 5 s`).
- **4 GB VRAM ceiling:** Loading 3 `m/l` models simultaneously on an RTX 3050 (4 GB) leaves little margin after OS display buffers; use RTX 4060 (8 GB) for multi-model `m/l` stacks or export to TensorRT FP16.

## 7. Recommendation & Next Action

- **Start with Option A (Edge–Central Split)** as locked provisionally in [`ADR-001`](../../03-decisions/adr-001-deployment-topology.md): RTX 4060 Edge laptop running **2 concurrent cameras (accuracy-first baseline)** scaling to **4 cameras (stretch)** with staggered per-service FPS.
- **Next Action:** Execute the empirical **Option A vs. Option B benchmark** as a dedicated research task once `#88` (Fire detection baseline) produces runnable weights, then populate §5 above and either ratify Option A or open an ADR-001 amendment for Option B.
