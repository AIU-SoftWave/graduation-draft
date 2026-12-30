[← Deployment & Stack Research](./README.md) | [Research Hub](../README.md) | [Interface Catalog](../../02-architecture/interfaces.md) | [OpenAPI Contract](../../02-architecture/openapi-mvp.yaml)

# Research Study: Single-Feed Video Ingestion Abstraction (GP1 Direct `.mp4`)

## 1. Research Question

How should GP1 ingest a single camera feed from local `.mp4` files so that:
1. Offline accuracy benchmarks (`T1`/`T8`) are 100% reproducible,
2. Live-like real-time looping runs across `>= 5` consecutive EOF wraps with zero stalls, bounded frame latency under slower AI inference, and flat memory,
3. IT ROI polygon configuration stays strictly compliant with `MVP-C13` and `openapi-mvp.yaml` (single `<= 1280x720`, quality `80` JPEG reference frame, no live video stream), and
4. GP2 can swap in `RtspFrameSource` (`IRtspStream` / MediaMTX) with **zero rewrite** to downstream YOLO, ByteTrack, or rules modules?

## 2. Linked Requirements & Open Items

- **Requirements:** `FR-01` (`FR-01.1`, `FR-01.3`), `FR-02`, `NFR-01` (`p95 <= 5 s`), `MVP-C01`, `MVP-C13`
- **Issue:** `#100` (Sprint 1 — unblocks `#106` Fire Detection AI Service)
- **Open Items / Target ADRs:** `Open #2` (latency budget) & `Open #8`/`#9` → [`ADR-001`](../../03-decisions/adr-001-deployment-topology.md), [`ADR-006`](../../03-decisions/adr-006-tech-stack-and-latency.md)

## 3. Architecture & Options Evaluated

### 3.1 Clean `IFrameStream` Abstraction (`src/ai-detector/` per `ADR-006 §2.3`)

All downstream AI components consume only [`IFrameStream`](../../../src/ai-detector/src/ai_detector/ingest/frame_source.py), [`FramePacket`](../../../src/ai-detector/src/ai_detector/ingest/frame_source.py), and [`SourceHealth`](../../../src/ai-detector/src/ai_detector/ingest/health.py):

- **`FramePacket(frame, timestamp_utc, frame_idx, source_id)`** — immutable-contract packet carrying read-only BGR uint8 frame, timezone-aware UTC timestamp, zero-based monotonic frame index, and camera/source ID (plus monotonic `capture_perf_s` for sub-millisecond latency profiling).
- **`SourceState`** (`connecting`, `online`, `offline`, `failed`) and **`SourceHealth`** — thread-safe connectivity and throughput/drop/loop counters matching `Camera.status` in [`openapi-mvp.yaml`](../../02-architecture/openapi-mvp.yaml) verbatim (`FR-01.3`).
- **`VideoFileSource`** ([`video_file_source.py`](../../../src/ai-detector/src/ai_detector/ingest/video_file_source.py)) implements two modes:
  - **`IngestMode.OFFLINE`:** synchronous sequential decode producing exact reproducible `frame_idx` (`0..N-1`) and deterministic `timestamp_utc = base_timestamp_utc + frame_idx / native_fps`.
  - **`IngestMode.REALTIME_LOOP`:** background reader thread paced via `time.perf_counter()` to `target_fps`, writing into a **single-slot latest-frame dropper** (overwriting unread stale frames) and rewinding at EOF (`CAP_PROP_POS_FRAMES = 0` with automatic capture reopen fallback).
- **`capture_reference_jpeg(max_width=1280, max_height=720, quality=80)`:** returns a single aspect-preserving JPEG (`<= 1280x720`, quality `80`, never upscaled) from either the latest buffered read-only frame (when running) or a one-shot frame-0 grab (when closed), enforcing `MVP-C13` and matching [`openapi-mvp.yaml`](../../02-architecture/openapi-mvp.yaml).

### 3.2 Buffering Strategies Benchmarked

1. **Option A — Single-Slot Latest-Frame Dropper (`VideoFileSource`, Chosen):** Holds at most 1 unread `FramePacket`. When AI inference runs slower than source FPS, unread frames are dropped immediately and `frames_dropped` increments.
2. **Option B — 48-Frame FIFO Queue (Control Baseline):** Typical multithreaded OpenCV producer pushing frames into a 48-slot FIFO queue consumed at AI inference speed.

## 4. Dataset & Test Setup

- **Footage Source:** Lightweight synthetic `1280x720 @ 30 FPS` (45 frames = `1.5 s`/loop, 927.9 KB) and `1920x1080 @ 30 FPS` (10 frames, 401.4 KB) `.mp4` clips generated at runtime in a temporary directory inside [`03-single-feed-video-ingestion-profile.ipynb`](../../../notebooks/03-single-feed-video-ingestion-profile.ipynb) (never committed to Git).
- **Hardware & Runtime:** Linux `7.0.0-48-generic` (`x86_64`), 12 logical CPU cores, Python `3.12.16`, OpenCV `4.14.0` (`opencv-python-headless`), NumPy `2.5.5`.
- **Workload:** 6 full playback passes (**5 consecutive EOF loop wraps**, 270 source frames) per strategy, comparing a fast consumer (`~2 ms`/frame) and a simulated slow AI inference consumer (`~65 ms`/frame ≈ `15 FPS` on a `30 FPS` feed).
- **Raw Data:** [`experiments/fire-detection/artifacts/ingestion-latency-profile.csv`](../../../experiments/fire-detection/artifacts/ingestion-latency-profile.csv) (593 measured consumer reads).

## 5. Quantitative Results

### 5.1 Offline Determinism & Reference JPEG (`MVP-C13`)

| Check | Measured Result | Status |
|---|---|---|
| Offline reproducibility (2 runs, 45 frames) | Exact match on all `frame_idx` and `timestamp_utc` values | Pass |
| Offline decode latency (720p) | `p50 = 1.52 ms`, `p95 = 1.84 ms`, `max = 2.62 ms` (`686.9 FPS`) | Pass |
| `capture_reference_jpeg()` on closed 1080p source | `1280x720` JPEG (`quality=80`), `53.1 KB`, `40.12 ms`, source stayed `offline` | Pass |

### 5.2 Real-Time Looping (5 Consecutive EOF Wraps, 720p @ 30 FPS)

| Strategy | Samples | EOF Wraps | Frame Age p50 | Frame Age p95 | Frame Age Max | Max Wrap Gap | Dropped | RSS Δ (Post-Warmup) | Heap Δ (`tracemalloc`) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `single_slot_realtime` (fast consumer) | 270 | 5 | `0.14 ms` | `0.20 ms` | `0.27 ms` | `39.53 ms` | 0 | `+3.35 MB` | `+0.15 MB` |
| `single_slot_slow_consumer` (~15 FPS AI) | 138 | 5 | `17.53 ms` | `31.46 ms` | `34.35 ms` | `66.01 ms` | 132 | `-0.16 MB` | `-2.56 MB` |
| `fifo_queue_slow_consumer` (48-slot FIFO, ~15 FPS AI) | 185 | 5 | `2984.60 ms` | `3137.25 ms` | `3141.82 ms` | `65.46 ms` | 84 | `+81.63 MB` | `-26.27 MB` |

![Video Pacing vs. Buffer Latency and Memory Stability](./assets/video-pacing-vs-buffer-latency.png)

### Key Findings

- **~100× lower p95 frame staleness under slow AI inference:** Under a `~15 FPS` inference load on a `30 FPS` feed, `VideoFileSource`'s single-slot dropper keeps `p95` frame age at **`31.46 ms`** (strictly bounded within one frame interval) vs. **`3137.25 ms`** for a 48-frame FIFO queue—leaving `> 99%` of the `NFR-01` `p95 <= 5 s` latency budget available for YOLO, temporal debounce, snapshot persistence, and UI delivery.
- **Zero EOF loop-wrap stalls:** On the `30 FPS` (`33.33 ms` target interval) fast-consumer run, all 5 consecutive EOF wrap boundaries completed with a maximum inter-read gap of **`39.53 ms`** (`+6.2 ms` over target interval).
- **Flat O(1) memory across wraps:** Steady-state memory remained flat across all 5 wraps (`-0.16 MB` RSS and `-2.56 MB` traced heap on slow consumer; `+3.35 MB` initial FFmpeg/OpenCV decoder warmup settling immediately after `t ≈ 0.35 s` on fast consumer, then flat), whereas the 48-frame FIFO baseline climbed by **`+81.63 MB`** RSS holding queued 720p frames.

## 6. Failure Modes & Limitations

- **Codec seek quirks:** Some `.mp4` containers/codecs do not cleanly honor `cv2.CAP_PROP_POS_FRAMES = 0` at EOF. `VideoFileSource` mitigates this with an automatic release-and-reopen fallback in `_rewind_capture_local()`.
- **OS timer jitter:** Python `Event.wait()` pacing exhibits `~1–5 ms` jitter under CPU load; `next_deadline = max(next_deadline + frame_interval, now)` prevents burst catch-up after transient stalls.
- **Single-camera scope:** GP1 profiles a single camera stream per process; multi-camera CPU/memory scaling will be measured in GP2 once `ADR-001` locks pilot camera count (`Open #9`).

## 7. Recommendation & GP2 `RtspFrameSource` Migration Path

- **Recommendation (Go):** Adopt `IFrameStream` + `VideoFileSource` (offline + single-slot `realtime_loop` modes) under `src/ai-detector/` for all GP1 benchmarks (`T1`/`T8`) and the Sprint 2 Fire Detection service (`#106`).
- **GP2 Drop-In Plan (`RtspFrameSource`):**
  1. Subclass `IFrameStream` in `src/ai-detector/src/ai_detector/ingest/rtsp_source.py` emitting the exact same `FramePacket` and `SourceHealth` types.
  2. Configure FFmpeg/OpenCV with TCP RTSP transport (`rtsp_transport;tcp`) over MediaMTX or factory NVR sub-streams (`IRtspStream`, `FR-01`).
  3. Reuse the single-slot latest-frame dropper and add bounded exponential-backoff reconnection mapping directly onto `SourceState` (`connecting → online → offline → failed`).
  4. Verify downstream AI services (`YOLO + ByteTrack + Rules`) require **zero code edits** when switching `VideoFileSource` → `RtspFrameSource` via config.

**Verification Suite:** [`src/ai-detector/tests/test_frame_source.py`](../../../src/ai-detector/tests/test_frame_source.py)
