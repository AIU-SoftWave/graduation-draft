# AGENTS.md — AI Agent Guide (`graduation-draft`)

This file gives AI coding and documentation agents the canonical rules for working in **AI-Powered Industrial Safety & Surveillance System** (`AIU-SoftWave` · `CSE493/AIE493`).

---

## 1. Source of Truth Hierarchy

1. **Active MVP Requirements (Governs all current design, diagrams & implementation):** [`docs/brd/mvp/brd-mvp.md`](./docs/brd/mvp/brd-mvp.md) (`BRD-MVP-2026-11` v2.0). Full delta from v1.3 is in [`docs/brd/mvp/changelog.md`](./docs/brd/mvp/changelog.md).
2. **Canonical Architecture & Interface Contracts:** [`docs/diagrams/interfaces.md`](./docs/diagrams/interfaces.md) + UML 2.x diagrams in [`docs/diagrams/`](./docs/diagrams/README.md).
3. **Binding Technical Decisions (ADRs):** [`docs/decisions/`](./docs/decisions/README.md) (`adr-001`–`adr-006` map to the 9 blocking MVP Open Items).
4. **Full-Vision Reference (Historical / Post-MVP):** [`docs/brd/full/README.md`](./docs/brd/full/README.md) (`BRD-2026-Q4-001` v1.3). **Do not** pull deferred v1.3 features into MVP diagrams or specs without an approved ADR + BRD update.

If a user request conflicts with `brd-mvp.md`, flag the conflict explicitly rather than silently overriding it.

---

## 2. Strict MVP Guardrails (`MVP-C01`–`MVP-C14`)

- **In Scope (4 Services + Shared Platform):** Access control (`FR-04`), Housekeeping (`FR-26`), Fire detection (`FR-25`, validated **first** per `MVP-C09`), and Risk Quantification Dashboard (`FR-12`, `FR-14`) on one config-driven platform (`BR-07`, `MVP-C08`).
- **MVP Users (2 only):** `Supervisor` (view-only alerts + risk views; acts outside the system) and `IT / Maintenance` (direct camera/zone/rule config).
- **Alert Evidence:** Strictly **1 JPEG snapshot per alert** (`Open #4`), referenced by `snapshot_ref`.
- **Strictly Out of MVP (never add to MVP diagrams, interfaces, or code):**
  - New cameras/sensors, thermal imaging, RFID/UWB/BLE/GPS tags, or face recognition/biometrics (`MVP-C01`, `MVP-C02`).
  - Autonomous access denial, PLC actuation, or machinery shutdown (`BR-09`, `MVP-C03`).
  - Live or replay video viewing (`MVP-C13`).
  - Alert action workflows — confirm, dismiss, escalate, or action records (`MVP-C12`).
  - Role-based access control (RBAC) or user-account management (`MVP-C14`).
  - Audit/regulatory report exports, agentic AI / LLM assistant, multi-site, ERP/WMS, or an event bus.

---

## 3. Repository Map & File Placement

| Path | Owns | Convention |
|---|---|---|
| [`docs/overview/`](./docs/overview/README.md) | Positioning, pitch, scope, users, problem context | Lowercase `kebab-case` `.md` |
| [`docs/brd/`](./docs/brd/README.md) | `mvp/` (Active v2.0) and `full/` (Reference v1.3) | Never renumber BRD IDs (`FR-25`, `FR-26` are MVP additions) |
| [`docs/diagrams/`](./docs/diagrams/README.md) | Numbered UML 2.x diagrams (`01-use-case/` → `06-deployment/`) + `interfaces.md` | `.puml` + `rendered/*.png` & `*.svg` + `README.md` |
| [`docs/decisions/`](./docs/decisions/README.md) | Architecture & scope ADRs | `adr-NNN-short-kebab.md` using `TEMPLATE.md` |
| [`docs/research/`](./docs/research/README.md) | Research Round 4 (`01-fire-detection/` → `05-datasets-and-validation/`) | Study docs using `TEMPLATE.md`; link Drive for datasets |
| [`docs/meetings/`](./docs/meetings/README.md) | Dated meeting folders (`YYYY-MM-DD-<topic>/`) | Keep simple: only `present.md` + `recap.md` per folder |
| [`docs/market/`](./docs/market/README.md) & [`docs/incidents/`](./docs/incidents/README.md) | Competitive benchmarks, Egypt market, CAPMAS 2024 & injury costs | Cite sources; label vendor figures as reported |
| [`docs/midterm/`](./docs/midterm/README.md) & [`docs/final/`](./docs/final/README.md) | GP1 midterm & GP2 final defense artifacts | Clean ASCII `kebab-case` filenames |
| [`demo/wireframe/`](./demo/wireframe/README.md) | Clickable midterm prototype (10 screens, mock data) | Vanilla HTML/CSS/JS under `window.SS`; zero build/npm deps; works offline |
| `.agents/skills/` | Repo-local agent skills (`uml-architecture-diagrams`, `github-workflow`) | Follow each skill's `SKILL.md` for architecture diagrams & GitHub `gh` workflows |

---

## 4. Naming, Markdown & Media Hygiene

- **File & folder naming:** Strict lowercase **`kebab-case`** everywhere under `docs/` — **no** spaces, parentheses `( )`, ampersands `&`, uppercase names (except `README.md`, `TEMPLATE.md`, `CONTRIBUTING.md`, `AGENTS.md`, `SKILL.md`), or non-ASCII characters.
- **Links:** Use relative Markdown links only. Every folder must have a `README.md` index.
- **No clutter or heavy binaries:** Never commit temporary Google Drive link notes, duplicate `.puml` diagrams, raw videos (`.mp4`/`.avi`), datasets, or model weights (`.pt`/`.onnx`).

---

## 5. UML 2.x Diagrams & PlantUML Rules

When creating or updating architecture diagrams (Levels 0–3):
1. Read and follow [`.agents/skills/uml-architecture-diagrams/SKILL.md`](./.agents/skills/uml-architecture-diagrams/SKILL.md).
2. Use native UML 2.x syntax (`skinparam componentStyle uml2`, explicit `portin`/`portout`, `-(0-` ball-and-socket connectors) — **zero C4-PlantUML macros**.
3. Render with **PlantUML `1.2023+`** (`~/.local/bin/plantuml`, tested on `1.2026.10`; legacy `/usr/bin/plantuml` `1.2020.02` is unsupported):
   ```bash
   plantuml -tpng -o rendered <file>.puml
   plantuml -tsvg -o rendered <file>.puml
   ```
4. Always keep `rendered/*.png`, `rendered/*.svg`, the folder `README.md`, and [`docs/diagrams/interfaces.md`](./docs/diagrams/interfaces.md) in sync.

---

## 6. CLI Toolkit, Git Workflow & Pre-PR Verification

Follow [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`.agents/skills/github-workflow/SKILL.md`](./.agents/skills/github-workflow/SKILL.md):
- **Preferred Workflow CLIs:** `gh` (GitHub Issues, PRs, labels, CI logs), `git`, `rg` (fast cross-repo search for requirement/interface IDs), `plantuml` (`~/.local/bin/plantuml`), `pandoc` (Markdown → `.docx`/`.pdf` exports), and `python3 .github/scripts/check-docs.py`.
- **`gh` Safety Guardrails:** Run read-only `gh` commands (`issue list`, `pr view`, `pr checks`, `run view`) freely; always ask for explicit user confirmation before `gh pr merge`, deleting remote branches, or bulk-closing Issues.
- **Branching & Commits:** Never push directly to `main`; never use personal branches. Branch from `main` using `<type>/<issue-or-short-kebab>` (`docs/`, `research/`, `adr/`, `feat/`, `fix/`, `chore/`) and use Conventional Commits.
- **Before finishing any task, run the automated verifier** (same check executed by GitHub Actions in `.github/workflows/docs-check.yml`):
  ```bash
  python3 .github/scripts/check-docs.py
  ```
  This enforces **0 broken relative links**, **0 non-standard filenames** under `docs/`, and **100% `.puml` ↔ `rendered/*.png` + `*.svg` parity**.
