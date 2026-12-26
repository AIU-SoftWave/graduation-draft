# Team Playbook — How We Work (6 Engineers)

[← Team Hub](./README.md) | [Team Roster](./roster.md) | [Contributing Guide](../../CONTRIBUTING.md) | [Delivery Board (Project #14)](https://github.com/orgs/AIU-SoftWave/projects/14)

Real engineering teams do not fail because they lack talent — they fail because of unclear ownership, 1-person bottlenecks, undocumented contracts, and giant unreviewable PRs. This playbook is the single guide for how our **6 engineers (3 AI + 3 SWE)** organize, plan, and ship from Sprint 0 through final defense.

---

## 1. Team Structure: 2 Flexible Teams (`3 AI + 3 Software`)

Every team owns a clear vertical slice, and **no one works in a 1-person silo** — your teammates are your primary PR reviewers and backup during exams. The `3 + 3` split is **flexible**: any engineer can cross over between AI and Software when Fire validation or UI integration needs an extra hand.

```mermaid
flowchart LR
    A["AI Team (3)\nRTSP · YOLO · ByteTrack · Rules Engine\nFire (1st) · Access · Housekeeping"]
    B["Software Team (3)\nEvent API · Events DB · Snapshot Store\nRisk Engine · Edge Sync · Docker/CI\nOperator Web UI · E2E QA"]

    A -- "IStandardEvent + JPEG Snapshot" --> B
    B -- "IConfigSync (Cameras/Zones/Rules)" --> A
```

| Team | Size | Core Ownership | Label |
|---|---|---|---|
| **AI Team — Vision & Detection Pipeline** | 3 *(flexible)* | RTSP ingestion, shared YOLO + ByteTrack pipeline, 1 primary owner per detection service — Fire-first validation (`FR-25`), Access (`FR-04`), and Housekeeping (`FR-26`) — plus datasets & benchmarks | `squad:ai` |
| **Software Team — Backend, Infra, UI & QA** | 3 *(flexible)* | Central/Edge API (`IStandardEvent`, `IPlatformConfig`, `IConfigSync`), Events DB, Snapshot Store, Risk Engine (`FR-14`), local offline buffer, Docker Compose & CI, View-only Alert Stream (`FR-11`), Risk Quantification Dashboard (`FR-12`, `FR-14`), IT Config UI (`FR-19`), and E2E QA | `squad:software` |
| **All Teams — Cross-Team Alignment** | 6 | Architecture decisions (`ADR-006`), `interfaces.md`, high-level UML diagrams, factory validation & defense | `squad:all` |

### Lightweight Hats (Not Managers — Everyone Codes 85%+)

| Hat | Responsibilities |
|---|---|
| **Tech Lead / Integrator** | Guards [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md), unblocks cross-squad contract mismatches, keeps CI & Docker Compose green |
| **Product / Factory Liaison** | Guards [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md), tracks factory questions/clips, runs the weekly 30-min planning call on Project #14 |

---

## 2. Scrum on GitHub — How Project #14 Works

Our delivery board is **[AIU-SoftWave — Delivery Board (Project #14)](https://github.com/orgs/AIU-SoftWave/projects/14)**. All 6 members of `Graduation Team` have **Write** access.

### 2.1 Hierarchy (Milestone vs. Sprint vs. Backlog vs. Issue)

| Concept | Meaning | Rule |
|---|---|---|
| **Milestone** (`M1`–`M4`) | Major 2–4 week checkpoint (`M1: Factory Validation & ADRs` → `M2: Core Platform & Fire MVP` → `M3: Full MVP Services & Dashboard` → `M4: Site Validation & Defense`) | Only break down the **active** Milestone into small issues; don't write 50 guessed tasks for future milestones. |
| **Backlog** | Unscheduled or blocked issues belonging to a Milestone | **`Sprint` stays EMPTY** while an item is in `Backlog`. |
| **Sprint** (7-day cycle) | Work the 6 of us commit to finish **this week** | Assign a `Sprint` **only** when an issue is unblocked and moved to `Ready` during weekly Sprint Planning. |
| **Issue** (1–3 days) | One concrete deliverable (`Task`, `ADR`, or `Research Spike`) | Use **1 Issue + checklist** for 1-pair/1-PR work; use **Parent Issue + Sub-issues** for multi-squad epics spanning parallel PRs. |

### 2.2 The 4 Saved Views

| View | URL Tab | When to Use It |
|---|---|---|
| **Sprint Board** *(filtered: `sprint:@current`)* | `views/1` | **Daily work** — shows *only* this week's active sprint cards (`Backlog → Ready → In Progress → In Review → Done`) and rolls over automatically each week. |
| **Backlog & Milestones** *(grouped by `Milestone`)* | `views/2` | **Weekly Sprint Planning** — review unblocked Backlog items, set `Priority`, `Size`, `Squad`, `Assignees`, and assign `Sprint` + move to `Ready`. |
| **Squad Board** *(columns by `Squad`)* | `views/3` | **Balance check** — verify AI Team and Software Team each have balanced work. |
| **Roadmap** | `views/4` | **Timeline check** — track Sprints & Milestones against the defense calendar. |

### 2.3 Board Fields & Automated Workflows

- **Fields:** `Status` (`Backlog`, `Ready`, `In Progress`, `In Review`, `Done`), `Priority` (`P0 - Critical`, `P1 - High`, `P2 - Normal`), `Squad`, `Sprint` (7-day iterations), `Size` (`S (1d)`, `M (2-3d)`, `L (4-5d)`).
- **Native Dependencies:** Link blocking issues via GitHub's `blocked_by` API (never bury blockers in chat).
- **Built-in Automation (Active):**
  - New issues/PRs in this repo → **auto-added** to Project #14 as `Status = Backlog`.
  - Closed issues & merged PRs → **auto-moved** to `Status = Done` (and head branches auto-delete).

---

## 3. Weekly Cadence & Issue-to-Merge Lifecycle

| Ritual | Cadence | Duration | Output |
|---|---|---|---|
| **Sprint Planning & Demo** | Weekly (fixed day) | 30–45 min | Demo what merged to `main` (working code/benchmarks, not slides) → pull next week's unblocked Backlog items into `Ready` + active `Sprint` |
| **Async Check-in** | Twice weekly in chat | 2 min each | 3 bullets: *Merged / Working on `#issue` / Blocked on X* |
| **Mid-Week Unblock** | Only if blocked | 15 min | Resolve API/contract mismatches live |

### Daily Flow for Every Engineer
1. Pick **1** `Ready` issue from **Sprint Board** (max 1–2 `In Progress` per person) → move to **`In Progress`**.
2. Branch off `main` (`<type>/<issue-id>-<short-slug>`), implement, run local checks (`check-docs.py` + `gitleaks`), push, and open a PR with `Closes #<issue-id>`.
3. Move card to **`In Review`** — your squad pair reviews within **24 hours**.
4. Once `1` peer approves and both CI checks (`Hygiene & Secret Scan` + `Docs & Diagram Hygiene`) pass, click **Squash and Merge** → branch deletes, issue closes, and card moves to **`Done`** automatically.

---

## 4. Contract-First Parallel Work & Just-In-Time Diagrams

For GP1, both teams converge on the single-device, one-video-feed Fire demonstrator; full-MVP services and live RTSP are GP2 extensions. Follow the [semester scope](../01-requirements/requirements.md#11-semester-delivery-scope) and the T4 contract/ADR lock before finalizing architecture or implementing stack-specific integrations.

- **Mock across boundaries:** Lock [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md) in `M1` so the AI Team and Software Team code in parallel in `M2` using mock payloads/RTSP loops — never wait for one team to finish before the other starts.
- **Just-In-Time UML diagrams (never Big Design Up Front):**
  - **`M1` (High-Level only):** Update `01-use-case`, `02-system-context` (Level 0), `06-deployment` (winning topology from `ADR-001`), `03-containers` (Level 1), `05-sequence`, and `interfaces.md`.
  - **`M2` & `M3` (Per-Service, alongside code):** Update `04-components` (Level 2) and selective Level 3 Class diagrams (for complex modules like Rules Engine / Risk Aggregator) **in the same PR as the code** so diagrams always match reality. Do not draw UML diagrams for trivial user stories.

---

## 5. Standard Tooling & Boundaries

| Job | Tool | Rule |
|---|---|---|
| **Code, Specs, ADRs, UML, CI** | **GitHub Repo** | Zero secrets, `.env`, videos, datasets, `.pt`/`.onnx` weights, or business PDFs |
| **Tasks, Sprints & Roadmap** | **GitHub Issues + Project #14** | Single source of truth for all tasks — no separate Jira/Trello/Notion |
| **Heavy Media & Archive** | **Google Drive** | Factory clips, datasets, model weights, academic slides, market archive |
| **Daily Coordination** | **One Team Chat** (WhatsApp or Discord) | Fast pings only — if a decision isn't an Issue or merged PR, it isn't final |
| **Recommended Dev Stack Tools** | **MediaMTX + FFmpeg** (mock live RTSP), **MinIO** (local JPEG blob store), **Docker Compose**, **Roboflow / CVAT** (labeling), **W&B / MLflow** (AI benchmarks), **OpenAPI + Bruno** (API testing) | Adopted in `M2` once `ADR-006` locks the tech stack |
