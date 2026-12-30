[← Research Hub](../README.md) | [Target ADR: ADR-004](../../03-decisions/adr-004-fire-detection-baseline.md)

# 01 — Fire Detection (`FR-25`, `MVP-C09`)

**Priority:** **Validate FIRST.** Per `MVP-C09`, visual fire detection carries the highest false-positive risk in industrial settings (high-vis vests, welding sparks, warm industrial lighting, reflections). Per `MVP-C07`, if it cannot meet acceptable false-alert rates after tuning, document the rationale early and descope without blocking the platform.

## Key Questions to Answer
1. Which base model + dataset (e.g., D-Fire + fine-tuned YOLO) achieves the best precision/recall on factory-like RGB footage?
2. What temporal persistence / N-of-M frame debounce rule eliminates single-frame false alarms while staying within the `p95 ≤ 5 s` latency budget (`Open #2`)?
3. What precision, recall, and max false alerts/camera/hour thresholds (`Open #3`, `NFR-02`, `NFR-03`) should we commit to in [`adr-004`](../../03-decisions/adr-004-fire-detection-baseline.md)?

## Studies in This Folder
- [Fire & Smoke Datasets, Leakage Audit & Evaluation Protocol](./datasets-and-eval-protocol.md) (`#98`)
- [Pretrained Fire Baseline, Unified ONNX Adapters & RTX 3060 Hardware Profile](./model-landscape-and-baseline.md) (`#99`)
