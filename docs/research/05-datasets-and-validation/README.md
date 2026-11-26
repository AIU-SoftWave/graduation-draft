---
title: "Research 05 — Datasets & Validation Protocol"
status: "active"
last_updated: "2026-11-26"
tags:
  - research
  - datasets
  - validation
  - mvp
---

[← Research Hub](../README.md) | [Midterm Datasets Slide](../../midterm/literature-and-datasets-slides.md)

# 05 — Datasets & Validation Protocol (`S-01`–`S-05`, `A-03`)

**Scope:** Central registry of public datasets, factory/lab validation clips, labeling guidelines, and evaluation scripts used to verify `S-01`–`S-05`, `NFR-02`, and `NFR-03`.

> **Storage Rule:** Never commit raw videos, images, or model weights to Git. Store datasets in the team's shared Google Drive / cloud bucket and record versioned links + split counts in the table below.

## Dataset Registry

| Dataset / Footage | Target Service | Source / Drive Link | Clips / Images | Split (Train/Val/Test) | Notes |
|---|---|---|---|---|---|
| D-Fire *(candidate)* | Fire (`FR-25`) | TBD | TBD | TBD | Watch for indoor industrial domain gap |
| Factory Pilot Clips | Access / Housekeeping / Fire | TBD *(private Drive)* | TBD | Validation only | Ground truth for `S-04` |

## Validation Protocol Checklist
- [ ] Fixed test split per service (never tune thresholds on the final test set).
- [ ] Log precision, recall, F1, false alerts/camera/hour, and p95 latency per run.
- [ ] Record final pass/fail verdict in the corresponding ADR (`docs/decisions/`).
