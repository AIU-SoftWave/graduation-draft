[← Fire Detection Research](./README.md) | [Target ADR: ADR-004](../../03-decisions/adr-004-fire-detection-baseline.md) | [Tech Stack ADR: ADR-006](../../03-decisions/adr-006-tech-stack-and-latency.md)

# Research Study: Pretrained Fire Baseline, Unified ONNX Adapters & RTX 3060 Hardware Profile

## 1. Research Question

1. Can a unified, MIT-licensed **ONNX Runtime** `FireDetector` adapter run our Day-1 pretrained baseline (`rabahdev/fire-smoke-yolov8n`) and all three fine-tuning candidates (`YOLO11s`, `YOLO26s`, `DEIM-D-FINE-S` COCO-only) cleanly at `640×640` on team laptops (**RTX 3060** `sm_86` / **RTX 4060** `sm_89`) + CPU fallback within the `p95 <= 5 s` latency budget?
2. How well does `rabahdev/fire-smoke-yolov8n` perform **zero-shot** on the leakage-free D-Fire test split and FIRESENSE videos, and does it justify fine-tuning in `#104`?

## 2. Linked Requirements & Open Items

- **BRD IDs:** `FR-25`, `NFR-01`, `NFR-02`, `NFR-03`, `MVP-C07`, `MVP-C09`
- **Issue:** `#99` (Sprint 1 — unblocks `#104`, `#105`, and `#106`)
- **Open Items / Target ADRs:** `Open #2`, `Open #3` → [`ADR-004`](../../03-decisions/adr-004-fire-detection-baseline.md), [`ADR-006`](../../03-decisions/adr-006-tech-stack-and-latency.md)

## 3. Architecture & Models Evaluated

All detectors implement [`FireDetector`](../../../src/ai-detector/src/ai_detector/detector/base.py) (`predict(frame)` / `predict_packet(FramePacket)` → `list[Detection]`):
- **Production runtime:** [`OnnxFireDetector`](../../../src/ai-detector/src/ai_detector/detector/onnx_detector.py) (`onnxruntime-gpu` `CUDAExecutionProvider` FP16 + automatic `CPUExecutionProvider` fallback; per-class `NMSBoxesBatched` so overlapping fire & smoke never suppress each other; zero AGPL-3.0 runtime coupling).
- **Research/export wrappers:** [`UltralyticsFireDetector`](../../../src/ai-detector/src/ai_detector/detector/ultralytics_detector.py) (`yolov8n`, `yolo11s`, `yolo26s`) and [`DetrFireDetector`](../../../src/ai-detector/src/ai_detector/detector/detr_detector.py) (`DEIM-D-FINE-S`, strictly COCO-only Apache-2.0 `ustc-community/dfine-small-coco`, rejecting any `*_obj365` / `*_obj2coco` checkpoints).
- **Provenance & SHA-256 manifest:** [`models.yaml`](../../../experiments/fire-detection/manifests/models.yaml).

## 4. Test Setup

- **Hardware profiled:** NVIDIA GeForce RTX 3060 Laptop GPU (`6 GB VRAM`, compute capability `8.6`, WSL2 Linux), `1280×720` BGR frames resized to `640×640`. *(RTX 4060 `sm_89` rows can be appended directly via [`benchmark_inference.py`](../../../src/ai-detector/src/ai_detector/scripts/benchmark_inference.py).)*
- **Zero-shot image eval:** `3,229` frozen leakage-free D-Fire test images (`seed=42`, `aof_block_size=500`, `max_hamming=3`, `0` cross-split leaks).
- **Zero-shot video eval:** `49` FIRESENSE videos (`24` positive fire/smoke, `25` negative / `14.8 min` negative footage, sampled at `5 FPS`).

## 5. Quantitative Results

### 5.1 RTX 3060 Hardware Latency, Throughput & VRAM (`640×640`)

Raw CSV: [`hardware-latency-profile.csv`](../../../experiments/fire-detection/artifacts/hardware-latency-profile.csv)

| Model | Params | PyTorch FP16 (`p50` / `p95` / FPS) | ONNX CUDA FP16 (`p50` / `p95` / FPS) | ONNX CPU FP32 (`p50` / `p95` / FPS) | Peak VRAM (ONNX CUDA) |
|---|---:|---:|---:|---:|---:|
| **`fire-smoke-yolov8n`** (Day-1 baseline) | 3.01M | 7.34 / 9.41 ms (128 FPS) | **9.42 / 13.14 ms (100 FPS)** | 31.04 / 33.44 ms (32 FPS) | 869 MB |
| **`yolo11s`** | 9.46M | 8.55 / 22.44 ms (100 FPS) | **16.82 / 18.40 ms (59 FPS)** | 78.17 / 81.05 ms (13 FPS) | 1,033 MB |
| **`yolo26s`** | 10.01M | 11.16 / 26.19 ms (76 FPS) | **16.49 / 18.04 ms (59 FPS)** | 69.18 / 71.66 ms (14 FPS) | 1,039 MB |
| **`deim-d-fine-s`** (COCO-only) | 10.31M | 28.40 / 36.77 ms (34 FPS) | **27.77 / 57.45 ms (33 FPS)** | 120.28 / 125.96 ms (8 FPS) | 1,047 MB |

![RTX 3060 Latency, Throughput, and VRAM Profile](./assets/hardware-latency-vram.png)

- **Export parity verified on real image (`bus.jpg`, `1080×810`):** PyTorch FP16, ONNX CUDA FP16, and ONNX CPU FP32 match within `0.001–0.003` confidence and `< 3 px` across `yolo11s`, `yolo26s`, and `deim-d-fine-s`.

### 5.2 Day-1 Pretrained Baseline (`rabahdev/fire-smoke-yolov8n`) Zero-Shot Accuracy

Raw JSON: [`pretrained-baseline-metrics.json`](../../../experiments/fire-detection/artifacts/pretrained-baseline-metrics.json) *(native `{0: smoke, 1: fire}` remapped to canonical `{0: fire, 1: smoke}`)*

| Evaluation Slice | Precision | Recall | F1 | `mAP@50` | `mAP@50:95` | Small-Obj (`<1%`) Recall | Notes |
|---|---:|---:|---:|---:|---:|---:|---|
| **D-Fire Frozen Test (`conf>=0.25`) — Overall** | 78.1% | 77.6% | 77.9% | **81.6%** | 50.2% | 64.9% | `3,229` images (`76 img/s` E2E) |
| **D-Fire Frozen Test (`conf>=0.25`) — Fire** | 71.6% | 71.4% | 71.5% | 73.7% | **38.5%** | 65.0% | Drops to **35.8%** at `conf>=0.50` |
| **D-Fire Frozen Test (`conf>=0.25`) — Smoke** | 87.7% | 86.4% | 87.1% | 89.5% | 62.0% | 63.2% | Stronger than flame on D-Fire |
| **D-Fire Negative Images (`1,159` frames)** | — | — | — | — | — | — | `25/1,159` (**2.16%**) triggered FP @ `conf>=0.25` |

### 5.3 FIRESENSE Unseen Video Evaluation (`49` Clips, `5 FPS`, `conf>=0.25`)

| Policy | Positive Clip Recall | `TTFA p50` | `TTFA p95` | Negative False Alerts (`14.8 min`) | Neg Clips w/ FP | **`FA/cam/hr`** |
|---|---:|---:|---:|---:|---:|---:|
| Raw single-frame (`1-of-1`) | **100.0%** (`24/24`) | `0.00 s` | `1.04 s` | 475 | `17/25` | **1,925.6** |
| **`3-of-5` debounce + 10s cooldown** | **95.8%** (`23/24`) | `0.40 s` | `2.86 s` | **28** (`17×` drop) | `12/25` | **113.5** |

![Zero-Shot False Positives Gallery](./assets/zero-shot-hard-negative-fps.png)

## 6. Failure Modes & Limitations

- **High false-alarm rate on unseen negative videos (`113.5 FA/cam/hr` even with `3-of-5` debounce):** Off-the-shelf `yolov8n` fires frequently on bright lights, reflections, clouds/fog, and warm-colored surfaces.
- **Weak small-flame localization (`Fire AP@50:95 = 38.5%`):** Raising confidence to `0.50` to suppress false positives cuts small-fire recall from `65.0%` down to `35.8%`.
- **Reversed class IDs in community checkpoint:** `rabahdev/fire-smoke-yolov8n` outputs `{0: smoke, 1: fire}`; always apply the manifest class mapping.

## 7. Recommendation & Next Action

1. **Unblock Sprint 2 E2E (`#106`) immediately** with `fire-smoke-yolov8n-640-fp16.onnx` via `OnnxFireDetector` (`100 FPS` CUDA / `32 FPS` CPU, `< 1 GB` VRAM).
2. **Proceed with controlled fine-tuning (`#104`)** of `YOLO11s`, `YOLO26s`, and `DEIM-D-FINE-S` on the leakage-free D-Fire split (`#98`) to close the small-fire recall gap and reduce false alarms on unseen footage.
3. **Tune temporal debounce & smoke policy (`#105`)** on top of the fine-tuned winner before locking final thresholds in [`ADR-004`](../../03-decisions/adr-004-fire-detection-baseline.md).
