# Team Playbook — How We Work (6 Engineers)

[← Team Hub](./README.md) | [Team Roster](./roster.md) | [Contributing Guide](../../CONTRIBUTING.md) | [Delivery Board (Project #14)](https://github.com/orgs/AIU-SoftWave/projects/14)

Keep our workflow simple, clear, and zero-jargon so all **6 engineers (`3 AI + 3 Software`, flexible)** can code in parallel without stepping on each other.

---

## 1. Team Lanes (`3 AI + 3 Software`, Flexible)

Everyone owns a clear lane and can jump across lanes during exams or integration crunches.

| Squad | Label | Primary Lanes | Repo Folders |
|---|---|---|---|
| **Software (`3`)** | `squad:software` | **SWE 1:** Docker/Infra (`compose.yaml`) + Backend DB & Event Ingest<br>**SWE 2:** Backend SSE Alerts, IT Config Push & Zone Risk<br>**SWE 3:** Web UI (Live Alert Feed, Zone Risk, IT Config / ROI Drawer) | `compose.yaml`, `src/backend/`, `src/frontend/`, `docs/06-runbooks/` |
| **AI (`3`)** | `squad:ai` | **AI 1:** Datasets, Leakage Audit & Hard-Negative Eval<br>**AI 2:** Model Benchmarks & ONNX Detector Adapters<br>**AI 3:** Video Ingestion, Fire Rules, SQLite Buffer & Service Wiring | `src/ai-detector/`, `docs/04-research/`, `notebooks/` |
| **All (`6`)** | `squad:all` | E2E verification, GP1/GP2 reports, defense slides & dry runs | `docs/01-requirements/`, `docs/02-architecture/`, `docs/07-deliverables/` |

---

## 2. How We Scope Issues (No Mega-Tickets, No Slop)

Use **2 levels only**:

- **Epic (`[EPIC]`):** A parent checklist grouping a major service (e.g., `Backend API`, `AI Fire Service`). **Never code an Epic in one PR.**
- **Task (1–3 days = 1 small PR = 1 owner):** One working, testable slice — e.g., **1 endpoint group**, **1 pipeline module**, or **1 UI screen** matching a single box on the Level 2 Component diagram.

### Flexible Issue Shapes (Pick the Form That Fits)

Every **task** issue must fit on **half a screen** in plain English using our 3 task forms (`.github/ISSUE_TEMPLATE/`), and every issue (tasks, ADRs via `decision-adr.md`, and `[EPIC]` parent checklists) must include one `type:*`, `priority:*`, and `squad:*` label, an active Milestone, and a `Size` (`S`/`M`/`L`) on Project #14:

1. **Coding Task (`[BE]` / `[AI]` / `[UI]` / `[INFRA]`):** *What to build (2–3 sentences) · Contract / Folder · Don't build · Done when (3–5 testable checks).*
2. **Research Task (`[RESEARCH]`):** *Question to answer · Experiment setup · Output (1 short report + decision table) · Done when.*
3. **Deliverable / Ops Task (`[REPORT]` / `[SLIDES]` / `[E2E]` / `[OPS]`):** *Goal & Due Date · Checklist · Done when.*

**Just-in-time planning rule:** Only break the **active Milestone** into small 1–3 day tasks. For future work (GP2 services like Access Control, Housekeeping, Shift/Crew Risk, Live RTSP), keep 1-line placeholder Epics in `Backlog` until 1 week before starting.

---

## 3. Daily & Weekly Rules (4 Non-Negotiables)

1. **Max 1 task `In Progress` per person:** Finish, review, and merge before pulling another card from `Ready`.
2. **`openapi-mvp.yaml` is the handshake:** Backend, Frontend, and AI code in parallel using mocks on Day 1. Never change a route or payload field without updating [`docs/02-architecture/openapi-mvp.yaml`](../02-architecture/openapi-mvp.yaml) first.
3. **Small PRs reviewed within 24 hours:** Branch off `main` (`<type>/<issue-id>-<short-slug>`), run local checks (`python3 .github/scripts/check-docs.py` + `gitleaks`), open a PR with `Closes #<id>`, get **1 peer approval** + green CI (`Docs`, `CI Hygiene`, `Ruff`, `SonarCloud`, `Cubic`), then **Squash and Merge**.
4. **One 20-minute weekly sync:** Demo running code merged on `main` (no slides) → move next week's unblocked tasks from `Backlog` to `Ready` on [Project #14](https://github.com/orgs/AIU-SoftWave/projects/14).

### Project #14 Board Rules
- **`Backlog`:** Unscheduled or blocked issues (`Sprint` field stays **empty**).
- **`Ready`:** Unblocked 1–3 day tasks assigned to the active `Sprint`.
- **Dependencies:** Link blockers natively with GitHub's `blocked_by` API — never hide blockers in chat.

---

## 4. Architecture Diagrams Rule ("Design Boundaries First, Refine Internals With Code")

- **Before coding (High-Level & Contracts — DONE):** Use Case, Level 0 Context, Level 1 Containers, Happy-Path Sequence (`T0–T4`), Deployment, and `openapi-mvp.yaml`.
- **Before Sprint 2 coding (Clean 5-Box L2 Maps):** `backend-api-components.drawio.svg` and `ai-detector-components.drawio.svg` map 1-to-1 to Sprint 2 tasks so teammates never collide; update them in place if a module shifts during coding.
- **With code PRs (As-Built Internals):**
  - **ERD (`erd.puml`)** → added in the Backend DB migration PR.
  - **Selective Level 3 Class Diagram** → 1 small PlantUML diagram (~15 lines) drawn at the end of Sprint 2 from real merged Strategy interfaces (`IVideoSource`, `IRuleEvaluator`, `ISnapshotStore`).
- **Never** create separate diagram issues for trivial user stories, CRUD screens, or individual helper modules.

---

## 5. Where Everything Lives

| Need | Tool | Rule |
|---|---|---|
| **Code, Specs, ADRs, UML, CI** | **GitHub Repo** | Never commit secrets, `.env`, videos, datasets, `.pt`/`.onnx` weights, `.docx`, `.pptx`, or `.pdf` |
| **Tasks, Sprints & Dependencies** | **GitHub Issues + Project #14** | Single source of truth — no side spreadsheets or separate trackers |
| **Datasets, Weights, Decks, Reports** | **Google Drive** | Link Drive folders from repo Markdown docs |
| **Fast Daily Pings** | **Team Chat** | Chat is for unblocking — decisions only count once in an Issue or merged PR |
