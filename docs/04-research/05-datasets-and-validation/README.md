[← Research Hub](../README.md) | [Fire Detection Protocol](../01-fire-detection/datasets-and-eval-protocol.md)

# 05 — Datasets & Validation Protocol (`S-01`–`S-05`, `A-03`)

**Scope:** Central registry of public datasets, factory/lab validation clips, labeling guidelines, and evaluation scripts used to verify `S-01`–`S-05`, `NFR-02`, and `NFR-03`.

> **Storage Rule:** Never commit raw videos, images, or model weights to Git. Store datasets in the team's shared Google Drive / cloud bucket and record versioned links + split counts in the table below.

## Dataset Registry

| Dataset / Footage | Target Service | Source / Manifest | Clips / Images | Split (Train/Val/Test) | Notes |
|---|---|---|---|---|---|
| **D-Fire** (`CC0-1.0`) | Fire (`FR-25`) | [datasets.yaml](../../../experiments/fire-detection/manifests/datasets.yaml) · [split manifest](../../../experiments/fire-detection/manifests/d-fire-split-manifest.csv) | 21,527 images (`26,557` boxes) | `15,499 / 2,799 / 3,229` (frozen, 0 leaks) | Native `0=smoke, 1=fire` remapped to canonical `0=fire, 1=smoke`; 64.4% fire boxes `< 1%` area |
| **FIRESENSE** (`Zenodo 836749`) | Fire (`FR-25`) | [video-test-suite.yaml](../../../experiments/fire-detection/manifests/video-test-suite.yaml) | 49 videos (24 pos, 25 neg) | Video evaluation only | Zero-shot video `TTFA` and `FA/cam/hr` benchmark |
| **FASDD_CV** *(planned slice)* | Fire (`FR-25`) | [datasets.yaml](../../../experiments/fire-detection/manifests/datasets.yaml) | 3,000–5,000 indoor/CCTV | Generalization test (`#104`) | Planned cross-dataset generalization slice |
| Factory Pilot & Hard-Negative Clips *(planned; duration unverified)* | Fire / Access / Housekeeping | TBD *(private Drive)* | Target: `>= 60 min` | Validation only (pending curation) | Welding sparks, orange hi-vis vests, glare, steam |

## Validation Protocol Checklist
- [x] Fixed, leakage-audited test split frozen for Fire Detection (`d-fire-split-manifest.csv`, `seed=42`, `0` cross-split `dHash` / `AoF*` leaks).
- [x] Canonical evaluation harness implemented (`src/ai-detector/src/ai_detector/eval/`): P/R/F1, `mAP@50`, `mAP@50:95`, small-object `< 1%` recall, `TTFA`, and `FA/cam/hr`.
- [ ] Log precision, recall, F1, false alerts/camera/hour, and p95 latency per fine-tuned candidate (`#104`, `#105`).
- [ ] Record final pass/fail verdict in [`ADR-004`](../../03-decisions/adr-004-fire-detection-baseline.md).
