[← Fire Detection Research](./README.md) | [Datasets & Validation Hub](../05-datasets-and-validation/README.md) | [Target ADR: ADR-004](../../03-decisions/adr-004-fire-detection-baseline.md)

# Research Study: Fire & Smoke Datasets, Leakage Audit & Evaluation Protocol

## 1. Research Question

How do we establish a **leakage-free, reproducible image + video evaluation foundation** for GP1 Fire & Smoke detection (`FR-25`, `MVP-C09`, `ADR-004`) so that `YOLO11s`, `YOLO26s`, and `DEIM-D-FINE-S` (`#104`) and temporal debounce rules (`#105`) are measured honestly without train/test contamination?

## 2. Linked Requirements & Open Items

- **BRD IDs:** `FR-25`, `NFR-02`, `NFR-03`, `MVP-C07`, `MVP-C09`
- **Issue:** `#98` (Sprint 1 — unblocks `#104` and `#105`)
- **Open Item / Target ADR:** `Open #3` → [`ADR-004`](../../03-decisions/adr-004-fire-detection-baseline.md)

## 3. Canonical Class Mapping & Evaluation Harness

All datasets and models are normalized to one canonical schema in [`schema.py`](../../../src/ai-detector/src/ai_detector/eval/schema.py):

| Canonical ID | Class | D-Fire Native ID | Notes |
|---:|---|---:|---|
| `0` | `fire` | `1` | Remapped explicitly via `DFIRE_NATIVE_TO_CANONICAL` |
| `1` | `smoke` | `0` | Remapped explicitly via `DFIRE_NATIVE_TO_CANONICAL` |

The evaluation harness ([`metrics.py`](../../../src/ai-detector/src/ai_detector/eval/metrics.py), [`run_image_eval.py`](../../../src/ai-detector/src/ai_detector/eval/run_image_eval.py), [`run_video_eval.py`](../../../src/ai-detector/src/ai_detector/eval/run_video_eval.py)) computes:
- **Image-level:** Overall & per-class Precision, Recall, F1, `mAP@50`, `mAP@50:95`, and **small-object (`< 1%` image area) recall**.
- **Video-level:** Clip-level recall, **Time To First Alarm (`TTFA` `p50`/`p95`)**, and **False Alerts per Camera per Hour (`FA/cam/hr`)**.

## 4. Datasets Audited & Test Setup

- **D-Fire (`CC0-1.0`):** `21,527` images (`26,557` boxes; `0` corrupt), mirrored from `gaiasd/DFireDataset` via `Stevebirth/fire-ulm-dfire` (`SHA-256: a128a072...51663`). Recorded in [`datasets.yaml`](../../../experiments/fire-detection/manifests/datasets.yaml).
- **FIRESENSE (`Zenodo 836749`):** `49` video clips (`24` positive fire/smoke + `25` negative = `29.2 min` total, `14.8 min` negative). Recorded in [`video-test-suite.yaml`](../../../experiments/fire-detection/manifests/video-test-suite.yaml).
- **Planned additions (`#104`/`#105`):** Stratified 3k–5k indoor/CCTV `FASDD_CV` generalization slice + `>= 60 min` curated industrial hard-negative pack (welding sparks, orange hi-vis vests, warehouse glare, steam/dust) on Team Drive.

## 5. Quantitative Audit Results

Raw JSON summary: [`dataset-audit-summary.json`](../../../experiments/fire-detection/artifacts/dataset-audit-summary.json) · Frozen split manifest: [`d-fire-split-manifest.csv`](../../../experiments/fire-detection/manifests/d-fire-split-manifest.csv) (`seed=42`).

### 5.1 Leakage Audit (Original D-Fire Splits vs. Frozen Audited Splits)

| Audit Metric | Original D-Fire Splits | Frozen Audited Splits (`seed=42`) |
|---|---:|---:|
| Total images scanned | 21,527 (`0` corrupt) | 21,527 |
| Unique 64-bit `dHash` values | 17,389 | 17,389 |
| Repeated 64-bit `dHash` perceptual matches | **4,138 (19.2%)** | Grouped into same split (`22,063` near-dup pairs `<= 3` bits merged) |
| Cross-split `dHash` leaks | **839** | **0** |
| Cross-split `AoF*` 500-frame surveillance-block leaks | **14** | **0** |
| Split sizes (`train / val / test`) | `15,499 / 1,722 / 4,306` | `15,499 / 2,799 / 3,229` |

![D-Fire Split Leakage Audit](./assets/leakage-audit-summary.png)

### 5.2 Class Composition & Bounding-Box Size Distribution

- **Image composition (`21,527`):** `9,838` background negatives (`45.7%`), `5,867` smoke-only (`27.3%`), `4,658` fire + smoke (`21.6%`), `1,164` fire-only (`5.4%`).
- **Small-object prevalence (`26,557` boxes):** **`44.64%`** of all boxes (`11,856`) — and **`64.40%` of all fire boxes (`14,692`)** — occupy **`< 1%` of total image area** (median box area = `1.406%`).

![D-Fire Image Composition and Frozen Splits](./assets/dataset-class-distribution.png)

![D-Fire Bounding-Box Area Distribution](./assets/bbox-size-distribution.png)

## 6. Failure Modes & Limitations

- **Original D-Fire split contamination:** Because D-Fire randomly split consecutive `AoF*` surveillance frames and duplicate web images across `train`/`val`/`test`, reporting accuracy on the original split artificially inflates mAP. All `#104` experiments **must** use `d-fire-split-manifest.csv`.
- **Outdoor domain skew:** Both D-Fire and FIRESENSE contain many outdoor wildfire/brush-fire clips. Industrial indoor confounders (welding arcs, orange hi-vis vests, warm ceiling fixtures) require the curated hard-negative pack in `#105`.
- **Legacy `.avi` headers in FIRESENSE:** Some 2010-era FIRESENSE `.avi` clips crash OpenCV's bundled FFmpeg decoder; PyAV (`av`) decodes all 49 clips cleanly.

## 7. Recommendation & Next Action

- **Go (Lock Protocol):** Freeze [`d-fire-split-manifest.csv`](../../../experiments/fire-detection/manifests/d-fire-split-manifest.csv) (`seed=42`, `0` leaks) as the canonical train/val/test split for `#104`, and track **Fire small-object (`< 1%`) recall** alongside `mAP@50`, `TTFA`, and `FA/cam/hr` in [`ADR-004`](../../03-decisions/adr-004-fire-detection-baseline.md).
- **Verification:** `pytest src/ai-detector/tests/test_metrics.py` passes cleanly; reproducible audit notebook at [`01-fire-datasets-eda-and-audit.ipynb`](../../../notebooks/01-fire-datasets-eda-and-audit.ipynb).
