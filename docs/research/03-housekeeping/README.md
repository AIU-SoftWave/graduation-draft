---
title: "Research 03 — Housekeeping Hazards"
status: "active"
last_updated: "2026-11-26"
tags:
  - research
  - housekeeping
  - mvp
---

[← Research Hub](../README.md)

# 03 — Housekeeping Hazards (`FR-26`, `Open #3`)

**Scope:** Flag blocked walkways and egress routes, spills, and clutter that create slip, trip, and obstruction hazards on existing RGB camera feeds.

## Key Questions to Answer
1. **Heuristic-first design:** Because no dominant public factory-housekeeping dataset exists, evaluate static-object persistence / background-subtraction / ROI-occupancy heuristics over YOLO detections for blocked walkways and egress routes.
2. Separate feasibility of **blocked exits/walkways** (high feasibility) vs. **liquid spills** (lighting/reflection-sensitive) and recommend concrete MVP scope boundaries (`MVP-C07`).
3. Define `IHousekeepingRule` configuration parameters (walkway polygon, persistence duration, sensitivity) and target accuracy/FP thresholds (`Open #3`).

## Studies in This Folder
*(Add study files here using [`../TEMPLATE.md`](../TEMPLATE.md).)*
