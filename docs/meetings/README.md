---
title: "Team Meetings & Sync Log"
status: "index"
last_updated: "2026-11-26"
tags:
  - meetings
  - coordination
  - index
---

# Team Meetings & Sync Log

Every meeting gets its **own dated folder** (`YYYY-MM-DD-<topic>/`) containing:
- **`presenter-guide.md`** — Pre-meeting checklist, team pre-read message, timed talking points, screen-share links, and exact decisions to lock during the call.
- **`minutes.md`** — Decisions locked, track updates, and action items captured during/after the call.

All open action items across meetings are tracked in **[`action-tracker.md`](./action-tracker.md)**.

## Meeting Cadence

| Meeting | Cadence & Length | Purpose | Required Artifact |
|---|---|---|---|
| **Weekly Team Sync** | 1× / week (45 min, fixed slot) | Blockers, merged PR demos, resolve 1–2 ADRs/Open Items, assign next week's Issues | `YYYY-MM-DD-weekly-sync/` (`presenter-guide.md` + `minutes.md`) |
| **Supervisor Check-In** | Bi-weekly / pre-milestone (30 min) | Present 1-page progress & get formal sign-off on scope/validation targets | `YYYY-MM-DD-supervisor/` |
| **Async Check-In** | 2× / week on WhatsApp/Discord | 3 lines only: **Done** (PR/Issue link) · **Next** · **Blocked by** | None (chat only) |

## Meeting Log

| Date | Folder | Type | Highlights / Key Outcomes |
|---|---|---|---|
| 2026-11-26 | [`2026-11-26-kickoff-sync/`](./2026-11-26-kickoff-sync/presenter-guide.md) | Team Kickoff Sync | New workflow (`CONTRIBUTING.md`), MVP BRD v2.0 alignment, UML 2.x review, Track ownership & Research Round 4 kickoff ([Minutes](./2026-11-26-kickoff-sync/minutes.md)) |

## Starting a New Meeting Folder

1. Create `docs/meetings/YYYY-MM-DD-<short-topic>/`.
2. Copy the structure from [`TEMPLATE.md`](./TEMPLATE.md) into `presenter-guide.md` and `minutes.md`.
3. Add a row to the Meeting Log above and update [`action-tracker.md`](./action-tracker.md) within 24 hours of the meeting.
