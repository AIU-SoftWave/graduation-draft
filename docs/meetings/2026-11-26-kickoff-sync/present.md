---
title: "Present Guide — Kickoff Sync (2026-11-26)"
status: "ready"
last_updated: "2026-11-26"
tags:
  - meetings
  - present
---

[← Meetings](../README.md) | [Recap](./recap.md)

# Kickoff Sync — Present Guide (2026-11-26)

## Before the Meeting
- Open tabs: [`README.md`](../../../README.md), [`CONTRIBUTING.md`](../../../CONTRIBUTING.md), [`brd-mvp.md`](../../brd/mvp/brd-mvp.md), [`docs/diagrams/`](../../diagrams/README.md), [`interfaces.md`](../../diagrams/interfaces.md).
- Send to team chat before joining:
  > **Meeting today — Workflow, MVP BRD & Diagrams.** Please skim `CONTRIBUTING.md`, `docs/brd/mvp/brd-mvp.md`, and `docs/diagrams/README.md` before we start.

---

## Points to Talk About (in Order)

### 1. New Repo & Workflow (`CONTRIBUTING.md`)
- Show the cleaned repo structure (`docs/overview`, `docs/brd`, `docs/diagrams`, `docs/decisions`, `docs/research`, `docs/meetings`).
- **Rules to agree on:**
  - Pull fresh `main` today; no more personal branches (`Saleh`, `Hany`, `adham`, etc.).
  - Branch per task (`docs/`, `research/`, `adr/`, `feat/`, `fix/`), clear commit messages (no `._.`), merge via PR.
  - Decisions only count once written into `docs/decisions/` or `recap.md` (not lost in chat).
  - Big videos/datasets/weights go on Drive, never Git.

### 2. MVP BRD v2.0 (`docs/brd/mvp/brd-mvp.md`)
- Clarify split: `docs/brd/mvp/` is what we **build**; `docs/brd/full/` is the v1.3 reference.
- Confirm the **4 MVP services**: Access control, Housekeeping, Fire detection, Risk Dashboard.
- Confirm **MVP limits**: view-only alerts + 1 snapshot, no live/replay video, no RBAC, no assistant, no new hardware.
- **Quick decisions to lock now (§8 Open Items):**
  - **#4 Evidence:** 1 snapshot per alert?
  - **#5 Shift/crew risk:** Shift-to-zone schedule table?
  - **#6 Config:** IT configures directly (no approval flow)?
  - **#7 Privacy:** On-premise storage, no face recognition?
  - **#1 Unauthorized presence:** Restricted polygon zone + dwell time?

### 3. UML 2.x Diagrams & Interfaces (`docs/diagrams/`)
- Quick walk-through: `01-use-case` → `02-system-context` → `03-containers` → `04-components` → `05-sequence` → `06-deployment`.
- Show [`interfaces.md`](../../diagrams/interfaces.md): locking these API/event payloads lets Backend, Edge, and UI build in parallel without waiting for AI training.
- **Discuss & decide (or assign):**
  - **#8 Deployment:** Edge–Cloud split vs. Fog vs. Cloud?
  - **Tech stack & code repo:** Monorepo here vs. separate code repo?

### 4. Who Owns What Next (Research Round 4)
- Split the 6 members across 5 tracks: **AI/CV** (*Fire Detection FIRST* per `MVP-C09`), **Edge/Rules**, **Backend API/DB**, **Web UI**, **DevOps/Integration**.
- Pick a fixed **weekly sync day/time** and confirm next week's tasks in [`recap.md`](./recap.md).
