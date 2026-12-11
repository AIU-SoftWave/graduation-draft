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
| [`docs/02-architecture/`](./docs/02-architecture/README.md) | UML 2.x diagrams (`01-use-case/` → `06-deployment/`) + `interfaces.md` | `.puml` + `rendered/*.png` & `*.svg` + `README.md` |
| [`docs/03-decisions/`](./docs/03-decisions/README.md) | Architecture & scope ADRs (`adr-001`–`adr-006`) | `adr-NNN-short-kebab.md` using `TEMPLATE.md` |
| [`docs/04-research/`](./docs/04-research/README.md) | Time-boxed technical spikes (`01-fire-detection/` → `05-datasets-and-validation/`) | Study docs using `TEMPLATE.md`; datasets linked on Drive |
| [`docs/05-team-and-workflow/`](./docs/05-team-and-workflow/README.md) | 6-engineer (`2 AI + 4 SWE`) 3-pair squad playbook & roster | Lowercase `kebab-case` `.md` |
| [`docs/06-runbooks/`](./docs/06-runbooks/README.md) | Local dev, deployment, and validation runbooks | Added alongside implementation PRs |
| `.agents/skills/` | Repo-local agent skills (`uml-architecture-diagrams`, `github-workflow`) | Follow each skill's `SKILL.md` |

---

## 4. Hygiene, Naming & Security Rules

- **Strict numbered `docs/` root:** Only `01-`..`NN-` lowercase kebab-case folders plus `README.md` are allowed at the top level of `docs/`.
- **Strict lowercase `kebab-case`** for all files/folders under `docs/` (except `README.md` and `TEMPLATE.md`). No spaces, parentheses, ampersands, or non-ASCII characters.
- **No non-code clutter or heavy binaries:** Never commit market/business PDFs, slide decks, raw videos (`.mp4`/`.avi`), datasets, model weights (`.pt`/`.onnx`), `.env` files, secrets, or personal emails.
- **Relative Markdown links only** across repo docs.

---

## 5. UML 2.x Diagrams (`docs/02-architecture/`)

1. Follow [`.agents/skills/uml-architecture-diagrams/SKILL.md`](./.agents/skills/uml-architecture-diagrams/SKILL.md).
2. Use native UML 2.x syntax (`skinparam componentStyle uml2`, `portin`/`portout`, `-(0-` ball-and-socket) — zero C4-PlantUML macros.
3. Render with PlantUML `1.2023+`:
   ```bash
   plantuml -tpng -o rendered <file>.puml
   plantuml -tsvg -o rendered <file>.puml
   ```
4. Keep `rendered/*.png`, `rendered/*.svg`, folder `README.md`, and `interfaces.md` in sync.

---

## 6. Verification & GitHub Guardrails

Follow [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`.agents/skills/github-workflow/SKILL.md`](./.agents/skills/github-workflow/SKILL.md):
- **Before opening or updating any PR**, run both verifiers locally:
  ```bash
  python3 .github/scripts/check-docs.py
  gitleaks detect --source . --verbose --redact
  ```
- **GitHub `gh` Guardrails:** Run read-only commands freely; always get explicit user approval before `gh pr merge`, deleting remote branches, changing rulesets, or bulk-closing issues.
