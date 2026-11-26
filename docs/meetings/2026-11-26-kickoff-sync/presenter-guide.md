---
title: "Presenter Guide — Team Kickoff Sync (2026-11-26)"
status: "ready"
last_updated: "2026-11-26"
tags:
  - meetings
  - kickoff
  - presenter-guide
---

[← Meetings Hub](../README.md) | [Fill Minutes Sheet](./minutes.md) | [Action Tracker](../action-tracker.md)

# Team Kickoff Sync (2026-11-26) — Presenter Guide

**Goal of this 60-minute meeting:** Align all 6 team members on the new repository & Git workflow, lock agreement on the **Active MVP BRD v2.0**, walk through the **UML 2.x Architecture Diagrams & Interface Catalog**, close the easy P0 Open Items live, and assign owners for **Research Round 4**.

---

## Before the Meeting (5-Minute Prep Checklist)

- [ ] Open these 5 tabs in advance so you can screen-share smoothly without searching:
  1. [`README.md`](../../../README.md) & [`CONTRIBUTING.md`](../../../CONTRIBUTING.md)
  2. [`docs/brd/mvp/brd-mvp.md`](../../brd/mvp/brd-mvp.md)
  3. [`docs/diagrams/README.md`](../../diagrams/README.md) & [`docs/diagrams/interfaces.md`](../../diagrams/interfaces.md)
  4. [`docs/decisions/README.md`](../../decisions/README.md)
  5. [`minutes.md`](./minutes.md) (open side-by-side for the scribe to fill live)
- [ ] Pick a **scribe** for today's call to record decisions and owners in [`minutes.md`](./minutes.md).
- [ ] Send the pre-read message below to the team chat 1–2 hours before the call.

### Pre-Read Message (Copy-Paste to WhatsApp / Discord)

> **Team Sync Today — 60 min (Workflow, MVP BRD & Architecture Review)**
> The repo is now cleaned and organized on `main` (PR #78 merged). Before we jump on the call, please skim:
> 1. `CONTRIBUTING.md` (new branching, commit & PR rules — no more personal branches!)
> 2. `docs/brd/mvp/brd-mvp.md` (especially §4 Scope and §8 Open Items)
> 3. `docs/diagrams/README.md` (our UML 2.x diagrams + `interfaces.md`)
>
> **We will decide live today:** Track ownership (who owns AI, Edge, Backend, UI, DevOps), closing P0 Open Items (#4–#7), deployment topology direction (#8), and our fixed weekly sync time.

---

## During the Meeting — Timed Talking Points (60 min)

### Section 1 — Repo Cleanup & New Team Workflow (10 min)
**Screen-share:** [`README.md`](../../../README.md) → [`docs/README.md`](../../README.md) → [`CONTRIBUTING.md`](../../../CONTRIBUTING.md)

**What to say:**
- *"We reorganized the whole repo so nothing is frustrating to find anymore: 0 broken links, clean `kebab-case` names, one unified `docs/brd/` hub, and numbered UML 2.x diagrams under `docs/diagrams/`."*
- **Walk through the 4 non-negotiable workflow rules in `CONTRIBUTING.md`:**
  1. **Single Source of Truth:** GitHub owns all final docs, decisions, and code. WhatsApp/Discord is for fast chat only — *if a decision isn't merged into `docs/`, it doesn't exist*. Raw videos/datasets/weights go to Drive, never Git.
  2. **Branching:** No more personal branches (`Saleh`, `Hany`, `adham`, etc.). Always branch from fresh `main` using `<type>/<issue#>-<short-kebab-desc>` (`docs/`, `research/`, `adr/`, `feat/`, `fix/`).
  3. **Commits & PRs:** Use Conventional Commits (no `._.` commits). Every change goes through a PR with 1 peer approval (2 approvals for `brd-mvp.md`, `interfaces.md`, or blocking ADRs). Squash & Merge + delete branch.
  4. **One-time setup today:** Everyone pulls fresh `main`, sets one Git `user.name`/`user.email`, and runs `git config core.filemode false` if on WSL.

**Ask the team:**
- *"Does anyone have unmerged work we still need from the remaining old remote branches, or are we all clean to start fresh from `main`?"*

---

### Section 2 — Active MVP BRD v2.0 Review & Quick Decisions (15 min)
**Screen-share:** [`docs/brd/mvp/brd-mvp.md`](../../brd/mvp/brd-mvp.md) & [`docs/brd/mvp/changelog.md`](../../brd/mvp/changelog.md)

**What to say:**
- *"We now have a clean split: `docs/brd/full/` is the v1.3 full-vision reference, and `docs/brd/mvp/brd-mvp.md` (v2.0) is our **active source of truth** governing all diagrams and what we actually build."*
- **Re-confirm the 4 MVP services & strict guardrails (`MVP-C12`–`MVP-C14`):**
  - 4 services on 1 shared platform: **Access Control (`FR-04`)**, **Housekeeping (`FR-26`)**, **Fire Detection (`FR-25`)**, **Risk Quantification Dashboard (`FR-12`, `FR-14`)**.
  - 2 MVP users only: **Supervisor** (view-only alerts + 1 snapshot; acts outside the system) and **IT / Maintenance** (direct config).
  - Explicitly **out of MVP**: live/replay video, alert confirm/dismiss/escalate, RBAC, audit reports, agentic AI assistant, face recognition, new hardware.

**Decisions to lock LIVE right now (from §8 Open Items):**
1. **Open #4 (Alert evidence):** Confirm **1 JPEG snapshot per alert (`Must`)**? → Record in `adr-002`.
2. **Open #5 (Per-shift/crew data source):** Confirm **configured shift-schedule-to-zone mapping**? → Record in `adr-003`.
3. **Open #6 (Config ownership):** Confirm **IT configures directly with no approval workflow in MVP**? → Record in `adr-003`.
4. **Open #7 (Privacy):** Confirm **on-premise storage only, zero identity/face features, legal/site review before pilot**? → Record in `adr-002`.
5. **Open #1 (Unauthorized presence):** Confirm default **restricted polygon zone + dwell** (optional schedule window) or assign quick study? → Record in `adr-005`.

---

### Section 3 — UML 2.x Architecture Diagrams & Interface Catalog (15 min)
**Screen-share:** [`docs/diagrams/README.md`](../../diagrams/README.md) → `rendered/*.png` → [`docs/diagrams/interfaces.md`](../../diagrams/interfaces.md)

**What to say:**
- Walk top-to-bottom in zoom order:
  1. [`01-use-case/`](../../diagrams/01-use-case/README.md) — 4 goal-level MVP use cases (`UC-M1`–`UC-M4`).
  2. [`02-system-context/`](../../diagrams/02-system-context/README.md) — Level 0 `<<system>>` box with 5 boundary interfaces (`IAlertView`, `IRiskView`, `IPlatformConfig`, `IRtspStream`, `IStandardEvent`).
  3. [`03-containers/`](../../diagrams/03-containers/README.md) — Level 1 views comparing **Edge–Cloud split**, **Fog**, and **Cloud**. Emphasize strict tier isolation: edge/fog never touches central DBs directly — everything crosses `IEventSync` and `IConfigSync`.
  4. [`04-components/`](../../diagrams/04-components/README.md) — Level 2 internals of `Edge Node` (`RTSP Ingestion` → `Object Detector` → `Multi-Object Tracker` → `Local API & Rule Dispatcher` + 3 rule sets + `Config Manager` + `Event Sync Worker`) and `Backend API`.
  5. [`05-sequence/`](../../diagrams/05-sequence/README.md) — Critical path (violation → alert) + offline buffering branch.
  6. [`06-deployment/`](../../diagrams/06-deployment/README.md) — One-glance comparison card (`deployment-comparison.png`).
- **Highlight [`interfaces.md`](../../diagrams/interfaces.md):** *"This contract catalog is how all 6 of us will code in parallel. Once we turn `IOperatorAPI`, `IEventSync`, `IConfigSync`, and `IStandardEvent` into concrete JSON/OpenAPI schemas in Week 1, Backend, Edge, and UI don't have to wait on AI model training."*

**Decisions to discuss / assign:**
- **Open #8 (Deployment Topology — `adr-001`):** Are we aligning on **Edge–Cloud split** (with single-box on-prem pilot) as our primary target?
- **Tech Stack & Code Repo (`adr-006`):** Do we want implementation code **inside `graduation-draft`** (monorepo) or in a **separate code repo** under `AIU-SoftWave`? What backend/DB/UI stack does the team prefer?

---

### Section 4 — Team Track Assignments & Research Round 4 (15 min)
**Screen-share:** [`docs/decisions/README.md`](../../decisions/README.md) & [`docs/research/README.md`](../../research/README.md)

**What to say:**
- *"Research Round 4 is strictly time-boxed and ends in ADRs — no endless reading. And per `MVP-C09`, **Fire Detection is validated FIRST** because it has the highest false-positive risk."*
- **Assign each of the 6 team members to a clear owning track:**
  - **Track 1 — AI / CV Pipeline (1 AI Engineer):** `AI Detection Service` + `01-fire-detection/` (FIRST!) + `02-access-control/` + `03-housekeeping/` + `05-datasets-and-validation/`.
  - **Track 2 — Edge Runtime & Rules Engine (1–2 SWEs):** `Edge Backend` (3 rule sets, `Config Manager`, `Event Sync Worker`), `Edge Local Store`, `Local Edge UI`.
  - **Track 3 — Central Backend API & Storage (1–2 SWEs):** `Backend API`, `Events DB`, `Snapshot Store`, OpenAPI contract from `interfaces.md`.
  - **Track 4 — Operator Web UI & Risk Dashboard (1 SWE):** `Operator Web UI` (view-only alerts + snapshot, Risk Dashboard, Config screens).
  - **Track 5 — Integration, DevOps, QA & Project Ops (1 SWE / Lead):** Docker/deployment (`adr-001`), latency benchmark `p95 ≤ 5 s` (`adr-006`), GitHub Projects board, PR hygiene.

**Lock team rhythm:**
- Fixed **Weekly Sync** day & time (45 min/week): `TBD`
- **2×/week Async Check-In** days on WhatsApp/Discord (3 lines: Done / Next / Blocked): `TBD`

---

### Section 5 — Wrap-Up & Next 7 Days Commitments (5 min)
- Read back every decision recorded in [`minutes.md`](./minutes.md).
- Confirm **3–5 concrete deliverables for next week**, each with **1 owner + 1 due date**, and agree to open their GitHub Issues right after the call.

---

## After the Meeting (10-Minute Wrap-Up)
- [ ] Clean up [`minutes.md`](./minutes.md) and update [`../action-tracker.md`](../action-tracker.md).
- [ ] Update any closed ADRs in [`docs/decisions/`](../../decisions/README.md) via PR.
- [ ] Post the 5-bullet summary + action items link in team WhatsApp/Discord.
