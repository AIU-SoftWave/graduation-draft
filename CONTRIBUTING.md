# Contributing Guidelines — AIU-SoftWave

Welcome to the **AI-Powered Industrial Safety & Surveillance System** repository (`CSE493/AIE493`). Follow these guidelines so all 6 team members (1 AI engineer + 5 software engineers) can work in parallel without merge conflicts, broken links, or lost decisions.

---

## 1. Single Source of Truth

| Tool | Authoritative For | Do NOT Put Here |
|---|---|---|
| **GitHub Repo (this repo)** | Final docs, BRDs, UML diagrams, `interfaces.md`, decisions (ADRs), research summaries, meeting notes, wireframes, and code | Large video footage, raw datasets, model weights (`.pt`/`.onnx`), unedited chat dumps |
| **GitHub Issues & Projects** | All tasks, research questions, bugs, owners, and weekly board (`Backlog → Ready → In Progress → In Review → Done`) | Long specs (write them in `docs/` and link from the Issue) |
| **WhatsApp / Discord** | Fast daily coordination, async check-ins, PR review pings | Final decisions *(if it's not merged into `docs/`, it's not decided)* |
| **Google Drive / Cloud** | Factory video clips, labeled datasets, trained checkpoints, heavy media | Markdown docs, architecture specs, meeting decisions |

---

## 2. Workflow & Organization Tooling

Keep one clear tool per job so nothing gets duplicated or lost across platforms:

| Job                          | Tool                                        | How We Use It                                                                                                                                              |
| ---------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tasks & Board**            | **GitHub Projects + Issues**                | Track all tasks, research studies, and ADRs using `.github/ISSUE_TEMPLATE/` and link every PR (`Closes #issue`).                                           |
| **Docs & Knowledge Base**    | **GitHub Markdown + Obsidian**              | All specs, BRDs, ADRs, and notes live in GitHub; Obsidian is an optional local viewer over your repo clone.                                                |
| **Architecture & Diagrams**  | **PlantUML `1.2023+` + Mermaid**            | PlantUML for formal UML 2.x diagrams (`docs/diagrams/`); Mermaid for quick inline flows in Markdown.                                                       |
| **AI Coding Agents**         | **Antigravity · OpenCode · GitHub Copilot** | All agents follow root [`AGENTS.md`](./AGENTS.md) and repo-local skills under `.agents/skills/` so outputs stay aligned with the MVP BRD and naming rules. |
| **Communication & Meetings** | **WhatsApp / Discord + Meeting Folders**    | Fast daily chat & PR review pings in chat; structured `present.md` + `recap.md` inside [`docs/meetings/`](./docs/meetings/README.md).                      |
| **Heavy Media Storage**      | **Google Drive**                            | Raw factory videos, datasets, and model weights live in Drive and are linked from docs (never committed to Git).                                           |
| **Automated Repo Hygiene**   | **GitHub Actions**                          | Runs `python3 .github/scripts/check-docs.py` automatically on every PR to `main` (`.github/workflows/docs-check.yml`).                                     |

### CLI Quick-Reference
- **GitHub CLI (`gh`):** One-time login via `gh auth login`, then use `gh issue list`, `gh issue create`, `gh pr create`, and `gh pr checks --watch` (full label & workflow guide in [`.agents/skills/github-workflow/SKILL.md`](./.agents/skills/github-workflow/SKILL.md)).
- **Local hygiene check:** `python3 .github/scripts/check-docs.py`
- **Fast search:** `rg "FR-25|Open #8"`
- **Export doc for submission:** `pandoc docs/brd/mvp/brd-mvp.md -o brd-mvp.docx`

---

## 3. Repository Naming & Documentation Rules

- **Naming convention:** Use lowercase **`kebab-case`** for all folders and files (e.g., `scope-mvp.md`, `01-use-case/`).
  - **No** spaces, parentheses `( )`, ampersands `&`, uppercase names (except `README.md`, `CONTRIBUTING.md`, `SKILL.md`), or non-ASCII characters in file paths.
- **Every folder needs a `README.md`** acting as its entry point and index.
- **No duplicate or scratch files:** Never commit temporary notes (e.g., files containing only a Google Drive URL) or duplicate `.puml` diagrams. Use Git history to preserve superseded drafts.
- **Relative links only:** Always use clean relative Markdown links between docs and verify zero broken links before opening a PR.
- **UML 2.x diagrams:** Any change to a `.puml` file under [`docs/diagrams/`](./docs/diagrams/README.md) must include re-rendered PNG and SVG outputs under its `rendered/` subfolder using PlantUML `1.2023+`:
  ```bash
  plantuml -tpng -o rendered <file>.puml
  plantuml -tsvg -o rendered <file>.puml
  ```

---

## 4. Git & Branching Workflow

### 4.1 Golden Rules
- **`main` is always clean and reviewable.** Never push directly to `main`.
- **No personal branches** (no `Saleh`, `Hany`, `adham`, `Tabanga`, etc.). Every branch maps to a specific task or GitHub Issue and is deleted once merged.
- Always branch from an up-to-date `main`:
  ```bash
  git checkout main
  git pull origin main
  git checkout -b <type>/<issue-number>-<short-kebab-desc>
  ```

### 4.2 Branch Naming Convention
| Prefix | When to Use | Example |
|---|---|---|
| `docs/` | Documentation, BRDs, diagrams, meeting notes | `docs/80-repo-cleanup-and-contributing` |
| `research/` | Research studies, dataset/model evaluations | `research/84-fire-detection-baseline` |
| `adr/` | Architecture or scope decision records | `adr/85-deployment-topology` |
| `feat/` | New feature, service, API, or UI screen | `feat/92-edge-access-rule` |
| `fix/` | Bug fix or broken-link repair | `fix/95-snapshot-sync-retry` |
| `chore/` | Tooling, CI, templates, repo hygiene | `chore/81-github-templates` |

### 4.3 Commit Messages (Conventional Commits)
Use clear, imperative commit messages — **never** commit vague messages like `._.` or `update`:
```text
<type>(<scope>): <short imperative summary>
```
Examples:
- `docs(brd): consolidate MVP BRD v2.0 and full BRD v1.3 under docs/brd`
- `research(fire): benchmark YOLOv8s false-positive rate on factory footage`
- `adr(deploy): choose edge-cloud split topology (closes Open #8)`
- `feat(api): add idempotent event sync endpoint`
- `fix(docs): repair relative links in market and incidents folders`

### 4.4 One-Time Local Git Setup (All Team Members)
1. **Use one consistent Git identity** so your commits don't split across multiple author names:
   ```bash
   git config --global user.name "Your Full Name"
   git config --global user.email "your-github-email@example.com"
   ```
2. **WSL / Windows NTFS users** (if working under `/mnt/d/` or `/mnt/c/`): disable permission-bit noise so `git status` only shows real edits:
   ```bash
   git config core.filemode false
   ```

---

## 5. Pull Request & Review Process

1. **Keep PRs small and focused** — aim for **1 Issue = 1 PR**, merged within 2–4 days.
2. **Run the hygiene check locally before pushing:**
   ```bash
   python3 .github/scripts/check-docs.py
   ```
3. **Fill out the PR template** (`.github/pull_request_template.md`) completely, including `Closes #<issue>` when applicable.
4. **Required approvals before merging:**
   - Standard docs, research, or code PRs: **at least 1 peer approval**.
   - Changes to [`docs/brd/mvp/brd-mvp.md`](./docs/brd/mvp/brd-mvp.md) or [`docs/diagrams/interfaces.md`](./docs/diagrams/interfaces.md): **at least 2 approvals** (including the affected track owner).
5. **Merge strategy:** Use **Squash and Merge** with a clean Conventional Commit title, then **delete the branch** immediately after merge.

---

## 6. Definition of Done (DoD)

A task or Issue is only **Done** when:
- [ ] All changes are merged into `main` via an approved PR.
- [ ] Related docs, diagrams, or interface specs are updated with zero broken links.
- [ ] Any scope or requirement change is reflected in [`docs/brd/mvp/brd-mvp.md`](./docs/brd/mvp/brd-mvp.md) and [`docs/brd/mvp/changelog.md`](./docs/brd/mvp/changelog.md).
- [ ] Code/scripts run cleanly via documented commands and pass verification checks.
