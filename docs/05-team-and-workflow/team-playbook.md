# Team Playbook — How We Work (6 Engineers)

[← Team Hub](./README.md) | [Team Roster](./roster.md) | [Contributing Guide](../../CONTRIBUTING.md)

Real engineering teams do not fail because they lack talent — they fail because of unclear ownership, 1-person bottlenecks, undocumented contracts, and giant unreviewable PRs. This playbook sets the simple rules we follow from Sprint 0 through final defense.

---

## 1. Mini-Team Structure: 3 Pairs (`2 + 2 + 2`)

We organize our **6 engineers (2 AI + 4 SWE)** into **3 two-person squads**. Every squad owns a clear vertical slice, and **no one works in a 1-person silo** — your pair is your primary reviewer and backup during exams.

```mermaid
flowchart LR
    A["Squad A: AI & Vision Pipeline (2)\nRTSP · YOLO · ByteTrack · Rules Engine\nFire (1st) · Access · Housekeeping"]
    B["Squad B: Backend, Data & DevOps (2)\nEvent API · Events DB · Snapshot Store\nRisk Engine · Edge Sync · Docker/CI"]
    C["Squad C: Operator Web UI & E2E QA (2)\nAlert Stream · Risk Dashboard\nIT Config UI · E2E Integration Tests"]

    A -- "IStandardEvent + JPEG Snapshot" --> B
    B -- "IConfigSync (Cameras/Zones/Rules)" --> A
    B -- "IAlertView · IRiskView · IPlatformConfig" --> C
```

| Squad | Size | Core Ownership | Primary Labels |
|---|---|---|---|
| **Squad A — AI & Vision Pipeline** | 2 | RTSP frame ingestion, shared YOLO + ByteTrack pipeline, Fire-first validation (`FR-25`), Access (`FR-04`) & Housekeeping (`FR-26`) rule engines, datasets & benchmark metrics | `squad:ai` |
| **Squad B — Backend, Data & DevOps** | 2 | Central/Edge API (`IStandardEvent`, `IPlatformConfig`, `IConfigSync`), Events DB, Snapshot Blob Store, Risk Aggregation (`FR-14`), local offline buffer, Docker Compose & CI | `squad:backend` |
| **Squad C — Operator Web UI & E2E QA** | 2 | Supervisor view-only Alert Stream (`FR-11`), Risk Quantification Dashboard (`FR-12`, `FR-14`), IT Config UI (`FR-19` — camera/zone polygon editor, rules, shifts), E2E smoke tests | `squad:ui` |

> **Why pairs work:** Everyone learns across boundaries, every PR has an immediate knowledgeable reviewer, and all 3 squads ship in parallel once [`interfaces.md`](../02-architecture/interfaces.md) is locked.

---

## 2. Lightweight Hats (Not Managers — Everyone Codes 85%+)

Two people wear a lightweight coordination hat on top of their squad work (~10–15% time):

| Hat | Responsibilities | What They Do NOT Do |
|---|---|---|
| **Tech Lead / Integrator** | Guards [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md), unblocks cross-squad contract mismatches, maintains CI/Docker Compose health, runs weekly integration check | Does not micromanage code or write everyone's features |
| **Product / Factory Liaison** | Guards [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md), tracks factory questions/clips, keeps GitHub Milestones & Project Board clean, runs the 30-min weekly planning call | Does not take meeting notes nobody reads — converts decisions directly into GitHub Issues |

---

## 3. Contract-First Parallel Development

Do **not** wait for Squad A's real AI model before Squad B and Squad C start coding:
1. **Lock [`interfaces.md`](../02-architecture/interfaces.md) in Sprint 0** (exact JSON payloads for `SafetyEvent`, `Camera`, `Zone`, `RuleSet`, `ShiftCrewMapping`, and REST/WebSocket endpoints).
2. **Mock across boundaries in Sprint 1:**
   - Squad A pushes synthetic/real events to a tiny mock endpoint or directly to Squad B's OpenAPI spec.
   - Squad B provides a seed script emitting realistic mock alerts + sample JPEG snapshots.
   - Squad C builds the entire Alert Stream, Risk Dashboard, and Config UI against Squad B's mocked API from Day 1.
3. **Integrate every week:** Every Friday/weekend, run the full Docker Compose stack end-to-end so integration bugs never pile up before the defense.

---

## 4. Weekly Engineering Cadence (1-Week Sprints)

Keep meetings short and predictable:

| Ritual | When | Duration | Output |
|---|---|---|---|
| **Sprint Planning & Demo** | Weekly (pick fixed day) | 30–45 min | Demo what merged to `main` (working software/benchmarks only, not slides) → close completed issues → assign next week's issues on the GitHub Project Board |
| **Async Check-in** | Twice a week in team chat | 2 min each | 3 bullets: *Merged / Working on `#issue` / Blocked on X* |
| **Mid-Week Unblock** | Optional (only if blocked) | 15 min | Resolve contract/API mismatches live |

---

## 5. Task Lifecycle (GitHub Projects + Issues)

1. **No untracked work:** Every non-trivial doc, research spike, ADR, or feature starts as a GitHub Issue (`type:*` + `priority:*` + `squad:*` + active Milestone).
2. **Track dependencies explicitly:** If Issue `#B` cannot finish until `#A` lands, link them with GitHub's native `blocked_by` dependency (never bury blockers in WhatsApp).
3. **Board columns:** `Backlog → Ready → In Progress → In Review → Done`. Each person holds at most **1–2 issues `In Progress`** at a time.
4. **Small PRs, fast reviews:**
   - Target `< 400 lines` per PR, linked with `Closes #<issue>`.
   - **Review SLA:** Pair partner reviews within **24 hours**.
   - **Merge rule:** `1` peer approval + green `Hygiene & Secret Scan` + green `Docs & Diagram Hygiene` → **Squash and Merge** → delete branch.

---

## 6. Tool Boundaries (Single Source of Truth)

| Tool | Owns | Never Put Here |
|---|---|---|
| **GitHub Repo** | Code, `docs/01`–`06`, UML diagrams, ADRs, CI, runbooks | Videos, datasets, `.pt`/`.onnx` weights, `.env` secrets, market PDFs, slide decks |
| **GitHub Issues & Project Board** | All tasks, research spikes, bugs, milestones, blockers | Long specifications (write in `docs/` and link from the issue) |
| **Google Drive** | Factory footage, labeled datasets, model checkpoints, academic slides/reports, business/market archive | Active source code or engineering specs |
| **WhatsApp / Discord** | Quick syncs, PR review pings, logistics | Decisions or tasks (if it's not an Issue or merged PR, it doesn't exist) |
