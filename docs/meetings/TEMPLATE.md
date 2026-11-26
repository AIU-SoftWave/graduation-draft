---
title: "Meeting Folder Template"
status: "template"
last_updated: "2026-11-26"
tags:
  - meetings
  - template
---

[← Meetings Hub](./README.md)

# Meeting Folder Template (`YYYY-MM-DD-<topic>/`)

Create a folder named `YYYY-MM-DD-<short-kebab-topic>/` with two files:

---

## File 1: `presenter-guide.md`

```markdown
---
title: "Presenter Guide — <Meeting Title> (YYYY-MM-DD)"
status: "ready"
last_updated: "YYYY-MM-DD"
tags: [meetings, agenda]
---

[← Meetings Hub](../README.md) | [Minutes](./minutes.md)

# <Meeting Title> — Presenter Guide (YYYY-MM-DD)

## Before the Meeting (Prep Checklist)
- [ ] Review open PRs and GitHub Projects board.
- [ ] Share the pre-read message below in WhatsApp/Discord at least 2 hours before the call.
- [ ] Open the linked docs in browser/VS Code tabs for smooth screen-sharing.

### Pre-Read Message (Copy-Paste to Team Chat)
> **Meeting Today at HH:MM (45 min) — <Topic>**
> Please skim before joining:
> 1. <Link 1>
> 2. <Link 2>
> Come ready to decide: <Decision 1>, <Decision 2>.

---

## During the Meeting (Timed Talking Points)

### 1. Blockers & Quick Check-In (5 min)
- Ask: *"What is blocking anyone right now?"*

### 2. Progress & Demos (15 min)
- Walk through merged PRs / completed board cards.

### 3. Key Decisions to Lock (15 min)
- **Decision A:** <Question + proposed default>
- **Decision B:** <Question + proposed default>

### 4. Next Week's Owners & Deadlines (10 min)
- Every action item gets **1 owner + 1 due date + 1 GitHub Issue #**.
```

---

## File 2: `minutes.md`

```markdown
---
title: "Minutes — <Meeting Title> (YYYY-MM-DD)"
status: "draft"
last_updated: "YYYY-MM-DD"
tags: [meetings, minutes]
---

[← Meetings Hub](../README.md) | [Presenter Guide](./presenter-guide.md) | [Action Tracker](../action-tracker.md)

# <Meeting Title> — Minutes (YYYY-MM-DD)

- **Date / Duration:** YYYY-MM-DD · 45 min
- **Attendees:** <!-- names -->
- **Scribe:** <!-- rotating name -->

## Decisions Locked
| # | Decision | Linked Open Item / ADR | Follow-Up PR Owner |
|---|---|---|---|
| 1 | | | |

## Action Items
| Action | Owner | Due Date | GitHub Issue |
|---|---|---|---|
| | | | # |

## Next Meeting
- **Date & Focus:** YYYY-MM-DD
```
