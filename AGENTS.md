# AGENTS.md — AI Agent Guide (`AIU-SoftWave`)

Canonical rules for AI coding and documentation agents working in **AI-Powered Industrial Safety & Surveillance System** (`CSE493/AIE493`).

---

## 1. Source of Truth Hierarchy

1. **Active MVP Requirements:** [`docs/01-requirements/requirements.md`](./docs/01-requirements/requirements.md) — governs all design, diagrams, research, and implementation.
2. **Canonical Architecture & Interface Contracts:** [`docs/02-architecture/interfaces.md`](./docs/02-architecture/interfaces.md) + UML 2.x diagrams in [`docs/02-architecture/`](./docs/02-architecture/README.md).
3. **Binding Technical Decisions (ADRs):** [`docs/03-decisions/`](./docs/03-decisions/README.md) (`ADR-001`–`ADR-006` map to Blocking Open Items `#1`–`#9`).
4. **Team Playbook & Workflow:** [`docs/05-team-and-workflow/team-playbook.md`](./docs/05-team-and-workflow/team-playbook.md) + [`CONTRIBUTING.md`](./CONTRIBUTING.md).

If a request conflicts with `docs/01-requirements/requirements.md`, flag the conflict explicitly rather than silently overriding it.

---

## 2. Strict MVP Guardrails (`MVP-C01`–`MVP-C14`)

- **In Scope (4 Services + Shared Platform):** Fire detection (`FR-25`, validated **first** per `MVP-C09`), Access control (`FR-04`), Housekeeping (`FR-26`), and Risk Quantification Dashboard (`FR-12`, `FR-14`) on one config-driven platform (`MVP-C08`).
- **MVP Users (2 only):** `Supervisor` (view-only alerts + risk views; acts outside the system) and `IT / Maintenance` (direct camera/zone/rule/shift config on trusted LAN).
- **Alert Evidence:** Strictly **1 JPEG snapshot per alert** (`OPR-01`, `snapshot_ref`).
- **Strictly Out of MVP (never add to specs, diagrams, interfaces, or code):**
  - New cameras/sensors, thermal imaging, RFID/UWB/BLE/GPS tags, or face recognition/biometrics (`MVP-C01`, `MVP-C02`).
  - Autonomous access denial, PLC actuation, or machinery shutdown (`MVP-C03`).
  - Live or replay video viewing (`MVP-C13`).
  - In-app alert actions — confirm, dismiss, escalate, or action records (`MVP-C12`).
  - RBAC or user-account management (`MVP-C14`).
  - Audit/regulatory report exports, agentic AI/LLM assistant, multi-site, ERP/WMS, or an event bus (`MVP-C04`, `MVP-C05`).

---

## 3. Clean Repository Map

| Path | Owns | Convention |
|---|---|---|
| [`docs/01-requirements/`](./docs/01-requirements/README.md) | Living MVP spec (`requirements.md`) & factory tour checklist | No version stamps (`v2.1`) or manual changelogs — Git tracks history |
| [`docs/02-architecture/`](./docs/02-architecture/README.md) | UML 2.5 diagrams (`01-use-case/` → `08-sequence/`) + `interfaces.md` | Draw.io `.drawio.svg` (structural) + PlantUML `.puml` + `rendered/*` (behavioral/data) + `README.md` |
| [`docs/03-decisions/`](./docs/03-decisions/README.md) | Architecture & scope ADRs (`adr-001`–`adr-006`) | `adr-NNN-short-kebab.md` using `TEMPLATE.md` |
| [`docs/04-research/`](./docs/04-research/README.md) | Time-boxed technical spikes (`01-fire-detection/` → `05-datasets-and-validation/`) | Study docs using `TEMPLATE.md`; datasets linked on Drive |
| [`docs/05-team-and-workflow/`](./docs/05-team-and-workflow/README.md) | 6-engineer (`3 AI + 3 Software`, flexible) 2-team playbook & roster | Lowercase `kebab-case` `.md` |
| [`docs/06-runbooks/`](./docs/06-runbooks/README.md) | Local dev, deployment, and validation runbooks | Added alongside implementation PRs |
| `.agents/skills/` | Repo-local agent skills (`uml-architecture-diagrams`, `github-workflow`) | Follow each skill's `SKILL.md` |

---

## 4. Hygiene, Naming & Security Rules

- **Strict numbered `docs/` root:** Only `01-`..`NN-` lowercase kebab-case folders plus `README.md` are allowed at the top level of `docs/`.
- **Strict lowercase `kebab-case`** for all files/folders under `docs/` (except `README.md` and `TEMPLATE.md`). No spaces, parentheses, ampersands, or non-ASCII characters.
- **No non-code clutter or heavy binaries:** Never commit market/business PDFs, slide decks, raw videos (`.mp4`/`.avi`), datasets, model weights (`.pt`/`.onnx`), `.env` files, secrets, or personal emails.
- **Relative Markdown links only** across repo docs.

---

## 5. UML 2.5 Diagrams (`docs/02-architecture/`) — Hybrid & Just-In-Time Rule

1. Follow [`.agents/skills/uml-architecture-diagrams/SKILL.md`](./.agents/skills/uml-architecture-diagrams/SKILL.md).
2. **Tool Split (Unified `#1D4ED8` / `#EFF6FF` Palette):**
   - **Draw.io UML 2.5 (`.drawio.svg` with embedded `<mxfile>` XML):** Structural 2D views where boundary ports, lollipop (`O`) & socket (`(`) notation, and strict 90° orthogonal routing matter (`01-use-case`, `02-system-context`, `03-containers`, `04-components`, `07-deployment`). Workspace settings in [`.vscode/settings.json`](./.vscode/settings.json) preconfigure `hediet.vscode-drawio` with the `AIU-SoftWave UML 2.5` custom shape library and light-mode SVG defaults. Never hand-edit the raw `<svg>` layer separately from `<mxfile>` — export natively via Draw.io Desktop CLI and visually inspect a PNG preview:
     ```bash
     drawio -x -f svg --embed-diagram --uncompressed --theme light --optimize-svg --border 12 -o <out>.drawio.svg <in>.drawio
     drawio -x -f png --scale 1.5 --border 12 -o /tmp/preview.png <out>.drawio.svg
     ```
   - **PlantUML (`.puml` + `rendered/*.{png,svg}`):** Behavioral & data views where text-as-code shines (`08-sequence`, ERD, selective State Machine / Class diagrams). Render with PlantUML `1.2023+`:
     ```bash
     plantuml -tpng -o rendered <file>.puml
     plantuml -tsvg -o rendered <file>.puml
     ```
3. **Zero-Clutter Standard:** Keep diagrams strictly visual — **no yellow sticky notes, no legend tables, and no FR-ID essays inside diagrams**. Put boundary rules, architecture notes, and requirement traceability in each folder's `README.md` and [`interfaces.md`](./docs/02-architecture/interfaces.md).
4. **Agile "Stable Top, Evolving Bottom" Cadence:** Maintain **one canonical diagram per high-level view** (L0 Context, Use Case, L1 Containers, Deployment) and **one clean 5-box Level 2 Component blueprint per runtime service** (`04-components/`, drafted right before Sprint coding once contracts lock and updated in place as-built); create **ERD** and selective **State/Class** diagrams **with or after code** — never create diagrams per trivial user story.
5. Keep `.drawio.svg` files, PlantUML `rendered/*.{png,svg}`, folder `README.md`, and `interfaces.md` in sync.

---

## 6. Scrum Board (Project #14), Verification & GitHub Guardrails

Follow [`docs/05-team-and-workflow/team-playbook.md`](./docs/05-team-and-workflow/team-playbook.md), [`CONTRIBUTING.md`](./CONTRIBUTING.md), and [`.agents/skills/github-workflow/SKILL.md`](./.agents/skills/github-workflow/SKILL.md):

- **Delivery Board ([Project #14](https://github.com/orgs/AIU-SoftWave/projects/14)):**
  - Views: `Sprint Board` (filtered `sprint:@current`), `Backlog & Milestones` (grouped by Milestone), `Squad Board` (columns by Squad), `Roadmap`.
  - **Backlog vs. Sprint rule:** Keep `Sprint` **empty** on `Backlog`/blocked issues; assign `Sprint` only when moving unblocked items to `Ready`.
  - **Issue hygiene:** Apply `type:*` + `priority:*` + `squad:*` + active Milestone (`M1`–`M4`), set `Size` (`S`/`M`/`L`), and link blockers natively via GitHub's `blocked_by` API.
- **Branch Protection & Security:** `main` enforces `1` peer approval + passing `Hygiene & Secret Scan` + `Docs & Diagram Hygiene`, Squash-only merges, auto-delete branches, and GitHub Secret Scanning + Push Protection.
- **Before opening or updating any PR**, run both verifiers locally:
  ```bash
  python3 .github/scripts/check-docs.py
  gitleaks detect --source . --verbose --redact
  ```
- **GitHub `gh` Guardrails:** Run read-only commands freely; always get explicit user approval before `gh pr merge`, deleting remote branches, changing rulesets, or bulk-closing issues.
