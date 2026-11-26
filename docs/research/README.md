---
title: "Research Round 4 — Technical Decisions & Validation"
status: "index"
last_updated: "2026-11-26"
tags:
  - research
  - round-4
  - mvp
  - index
---

# Research Round 4 — Technical Decisions & Validation

Research Round 4 turns the MVP requirements ([`docs/brd/mvp/brd-mvp.md`](../brd/mvp/brd-mvp.md)) and UML 2.x architecture ([`docs/diagrams/`](../diagrams/README.md)) into **concrete, evidence-backed engineering decisions** so Implementation Round 1 can begin without guesswork.

## The 4-Step Research Funnel

1. **Open an Issue** using `.github/ISSUE_TEMPLATE/research-study.md` with a clear question and timebox.
2. **Write the Study** inside the matching folder below using [`TEMPLATE.md`](./TEMPLATE.md).
3. **Close with an ADR** in [`docs/decisions/`](../decisions/README.md) (`adr-001`–`adr-006`).
4. **Update Specs** (`brd-mvp.md` & `interfaces.md`) once approved via PR.

## Folders (Ordered by Feasibility Risk — `MVP-C09`)

| # | Folder | Focus | Linked BRD / ADR | Priority |
|---|---|---|---|---|
| 01 | [`01-fire-detection/`](./01-fire-detection/README.md) | Visual fire detection models, false-positive mitigation & baseline tests | `FR-25`, `MVP-C09`, `Open #3` → [`adr-004`](../decisions/adr-004-fire-detection-baseline.md) | **P0 — Validate FIRST** |
| 02 | [`02-access-control/`](./02-access-control/README.md) | Restricted polygon zone + dwell / schedule unauthorized-presence logic | `FR-04`, `Open #1` → [`adr-005`](../decisions/adr-005-access-control-method.md) | **P1** |
| 03 | [`03-housekeeping/`](./03-housekeeping/README.md) | Heuristic-first blocked walkways, egress routes, spills & clutter | `FR-26`, `Open #3` | **P1** |
| 04 | [`04-deployment-and-stack/`](./04-deployment-and-stack/README.md) | Edge vs. Fog vs. Cloud sizing, tech stack, latency budget & code repo strategy | `Open #2`, `#8`, `#9` → [`adr-001`](../decisions/adr-001-deployment-topology.md), [`adr-006`](../decisions/adr-006-tech-stack-and-latency.md) | **P0 — Week 1** |
| 05 | [`05-datasets-and-validation/`](./05-datasets-and-validation/README.md) | Dataset catalog (external Drive links), factory footage & evaluation protocol | `S-01`–`S-05`, `A-03` | **P0 — Ongoing** |

> **Reminder:** Never commit raw video footage, labeled datasets, or model weights (`.pt`/`.onnx`/`.mp4`) to Git. Store them in the team's shared Drive and link them in `05-datasets-and-validation/README.md`.
