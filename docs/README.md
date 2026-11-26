---
title: "Documentation Hub"
status: "index"
last_updated: "2026-11-26"
tags:
  - documentation
  - index
---

# Documentation Hub

This folder holds all project documentation for the **AI-Powered Industrial Safety & Surveillance System** — an AI-first, camera-only safety platform for small and mid-sized factories in Egypt/MENA. Start with the [root README](../README.md) for the one-page pitch or [`CONTRIBUTING.md`](../CONTRIBUTING.md) for team workflow guidelines.

## Folders

| Folder | Contents |
|---|---|
| [`overview/`](./overview/README.md) | Positioning — one-liner, executive summary, problem context, what we offer & differentiators, scope/MVP/future scope, users & roles. |
| [`brd/`](./brd/README.md) | Unified Requirements Hub — **[Active MVP BRD v2.0](./brd/mvp/brd-mvp.md)** + changelog (`mvp/`) and [Full-Vision Reference BRD v1.3](./brd/full/README.md) (`full/`). |
| [`diagrams/`](./diagrams/README.md) | Ordered UML 2.x architecture & behavioral diagrams (`01-use-case` through `06-deployment`) + **[UML Interface Catalog](./diagrams/interfaces.md)**. |
| [`decisions/`](./decisions/README.md) | Architecture & Scope Decision Records (ADRs) closing the 9 blocking MVP Open Items (`adr-001`–`adr-006`). |
| [`research/`](./research/README.md) | Research Round 4 — per-service validation studies (Fire FIRST, Access, Housekeeping), deployment/stack sizing, and dataset registry. |
| [`meetings/`](./meetings/README.md) | Dated meeting folders (`presenter-guide.md` + `minutes.md`), cadence rules, and cross-meeting [`action-tracker.md`](./meetings/action-tracker.md). |
| [`market/`](./market/README.md) | Market research — provider benchmark (11 companies), Egypt market & adopters, job-listing demand evidence, documented AI safety outcomes. |
| [`incidents/`](./incidents/README.md) | Incident & work-injury evidence — injury cost impact, CAPMAS 2024 analysis, official source bulletin (PDF), and incident sheet. |
| [`midterm/`](./midterm/README.md) | GP1 mid-semester evaluation — presentation template, slide-by-slide talking points, literature/datasets slides, and official evaluation forms. |
| [`final/`](./final/README.md) | GP2 final report, validation benchmarks, and final defense materials (placeholder). |

## Suggested Reading Order

1. [Root README](../README.md) — the pitch in one page
2. [Executive Summary](./overview/executive-summary.md) — problem → solution narrative
3. [Scope, MVP & Future Scope](./overview/scope-mvp.md) — what we commit to vs. defer
4. [Active MVP BRD (v2.0)](./brd/mvp/brd-mvp.md) — formal MVP requirements, constraints & open items
5. [UML 2.x Diagrams](./diagrams/README.md) & [Interface Catalog](./diagrams/interfaces.md) — system context, containers, components & contracts
6. [Market Research](./market/README.md) & [Incidents Evidence](./incidents/README.md) — evidence behind the business case

## Conventions

- Every folder has a `README.md` as its entry point.
- All folders and files use lowercase `kebab-case` (no spaces, parentheses, or special characters).
- Key documents carry YAML frontmatter (`title`, `status`, `last_updated`, `tags`).
- Evidence claims link back to their sources; vendor-reported figures are labeled as reported, not independently verified.
