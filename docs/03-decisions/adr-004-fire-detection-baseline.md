[← Decisions Hub](./README.md) | [Fire Detection Research](../04-research/01-fire-detection/README.md)

# ADR-004: Fire Detection Model, Debounce & False-Alert Baseline

| Field | Value |
|---|---|
| **Status** | Proposed |
| **Linked BRD Items** | `Open #3` (Accuracy & false-alert thresholds), `FR-25`, `NFR-02`, `NFR-03`, `MVP-C07`, `MVP-C09` |
| **Research Input** | [`docs/04-research/01-fire-detection/`](../04-research/01-fire-detection/README.md) |

## 1. Context
Per `MVP-C09`, visual fire detection carries the **highest false-positive risk** (orange vests, welding sparks, industrial lamps, reflections) and **must be validated first** in conditions closest to target factory sites. Per `MVP-C07`, if it underperforms after tuning, it is descoped with documented rationale without blocking the shared platform.

## 2. Evaluation Plan (Fill During Research Round 4)
| Candidate | Precision | Recall | False Alerts / Cam / Hr | Inference FPS | Notes |
|---|---|---|---|---|---|
| Baseline 1 (e.g., YOLO fine-tuned on D-Fire) | TBD | TBD | TBD | TBD | |
| Baseline 2 (+ temporal persistence / N-of-M frames) | TBD | TBD | TBD | TBD | |

## 3. Decision (Pending Baseline Testing)
- **Model & Rule Parameters:** `TBD`
- **Agreed Thresholds (`NFR-02`, `NFR-03`):** Precision ≥ `TBD`, Recall ≥ `TBD`, Max false alerts/cam/hr ≤ `TBD`.
- **Go / Descope Verdict (`MVP-C07`):** `TBD`

## 4. Impacted Artifacts
- [ ] [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md) (record fire thresholds under Open #3)
- [ ] [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md) (`IRuleEvaluator` / `FireRule` parameters)
