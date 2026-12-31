# Contributing Guidelines — AIU-SoftWave

Standard workflow for all **6 engineers (3 AI + 3 SWE)** working on `AIU-SoftWave/graduation-draft`. For squad structure and sprint cadence, see [`docs/05-team-and-workflow/team-playbook.md`](./docs/05-team-and-workflow/team-playbook.md).

---

## 1. Golden Rules

1. **Never push directly to `main`.** Every change lands via Pull Request with **at least 1 peer approval** and passing CI (`Hygiene & Secret Scan` + `Docs & Diagram Hygiene`).
2. **Issue first, branch second.** Create or claim a GitHub Issue before coding or writing an ADR/spike. Link blocking relationships natively with GitHub `blocked_by` dependencies.
3. **No personal branches.** Never create branches like `Saleh` or `fekry`. Branch names map to a single issue and are deleted on merge.
4. **Zero secrets or heavy binaries in Git.** Never commit `.env` files (only `.env.example`), API keys, `.pem`/`.key` files, personal emails, raw videos (`.mp4`/`.avi`), datasets, or weights (`.pt`/`.onnx`).
5. **Engineering docs only in `docs/`.** Top-level folders in `docs/` must stay numbered (`01-` through `07-`). `docs/07-deliverables/` is reserved for editable project report and defense-slide Markdown drafts. Business research, finalized slide decks, PDFs, and raw media belong in Google Drive.

---

## 2. Branching & Commit Conventions

Always branch from an up-to-date `main`:

```bash
git checkout main
git pull origin main
git checkout -b <type>/<issue-id>-<short-kebab-slug>
```

| Prefix | Use For | Example |
|---|---|---|
| `feat/` | Feature, service, API, or UI screen | `feat/92-fire-debounce-rule` |
| `fix/` | Bug fix or broken-link repair | `fix/104-rtsp-reconnect` |
| `docs/` | Requirements, architecture, runbooks | `docs/81-factory-tour-updates` |
| `research/` | Time-boxed technical benchmark / spike | `research/86-fire-fp-baseline` |
| `adr/` | Architecture or scope decision record | `adr/83-deployment-topology` |
| `infra/` | Docker, Compose, deployment, CI | `infra/90-compose-stack` |
| `chore/` | Repo hygiene, templates, tooling | `chore/80-clean-repo-reset` |

### Conventional Commits

```text
<type>(<scope>): <short imperative summary>
```

Examples:
- `docs(requirements): lock factory tour camera count and shift model`
- `adr(deploy): select edge-cloud split topology`
- `research(fire): benchmark YOLOv8s false-positive rate on site clips`
- `feat(api): add idempotent safety event ingestion endpoint`

---

## 3. One-Time Local Git Setup

```bash
git config --global user.name "Your Full Name"
git config --global user.email "your-github-noreply-or-work-email"
# WSL / Windows NTFS users only (avoids chmod noise):
git config core.filemode false
```

---

## 4. Local Verification Before Pushing

Run both hygiene checks before opening or updating a PR:

```bash
# 1. Verify docs links, kebab-case naming, numbered docs/ folders, and PlantUML parity
python3 .github/scripts/check-docs.py

# 2. Verify zero secrets (Gitleaks), no tracked .env, ShellCheck, Hadolint, Compose
gitleaks detect --source . --verbose --redact
```

If you edit any **Draw.io** diagram (`.drawio.svg`) under [`docs/02-architecture/`](./docs/02-architecture/README.md), edit it in VS Code with **Draw.io Integration** (`hediet.vscode-drawio` — `.vscode/settings.json` auto-loads the `AIU-SoftWave UML 2.5` shape library, `#1D4ED8` palette, and light-mode SVG output) or export natively via Draw.io Desktop CLI so the embedded `<mxfile>` and `<svg>` stay 100% in sync:

```bash
drawio -x -f svg --embed-diagram --uncompressed --theme light --optimize-svg --border 12 -o <out>.drawio.svg <in>.drawio
```

If you edit any **PlantUML** diagram (`.puml`) under [`docs/02-architecture/`](./docs/02-architecture/README.md), re-render PNG + SVG using PlantUML `1.2023+`:

```bash
plantuml -tpng -o rendered <file>.puml
plantuml -tsvg -o rendered <file>.puml
```

---

## 5. Pull Request & Review Checklist

1. Keep PRs focused (`1 Issue = 1 PR`, target `< 400 lines`).
2. Fill out [`.github/PULL_REQUEST_TEMPLATE.md`](./.github/PULL_REQUEST_TEMPLATE.md) and include `Closes #<issue-number>`.
3. Request your **squad pair** (plus Tech Lead for changes to `requirements.md` or `interfaces.md`).
4. Once `1` peer approves and both CI checks are green, **Squash and Merge** with a clean Conventional Commit title and delete the branch.
