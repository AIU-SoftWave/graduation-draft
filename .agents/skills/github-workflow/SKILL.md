---
name: github-workflow
description: >-
  Guides AI agents (Antigravity, OpenCode, GitHub Copilot) on using the GitHub
  CLI (gh) and repository workflow conventions in graduation-draft: standard
  labels, turning meeting recaps into GitHub Issues, opening PRs, inspecting CI
  checks, and observing remote-action safety guardrails.
---

# GitHub Workflow & `gh` CLI Skill (`AIU-SoftWave`)

Use this skill whenever creating GitHub Issues, managing labels/milestones, opening Pull Requests, checking GitHub Actions CI, or preparing weekly sync snapshots for `AIU-SoftWave/graduation-draft`.

---

## 1. Standard Repository Labels

Always apply **one type label** and (when relevant) **one track label**:

| Label | Color | Description |
|---|---|---|
| `task` | `#0E8A16` | General documentation, diagram, or engineering task |
| `research` | `#1D76DB` | Time-boxed Research Round 4 study or benchmark |
| `decision` | `#5319E7` | Architecture or scope decision record (ADR / BRD Open Item) |
| `track:ai` | `#D93F0B` | AI / CV pipeline (YOLO, ByteTrack, fire/access/housekeeping models) |
| `track:edge` | `#FBCA04` | Edge runtime, rule sets, local buffer, and local edge UI |
| `track:backend` | `#006B75` | Central Backend API, Events DB, Snapshot Store, and OpenAPI spec |
| `track:ui` | `#C5DEF5` | Operator Web UI (view-only alerts, risk dashboard, config screens) |
| `track:devops` | `#BFD4F2` | Deployment topology, Docker/CI, latency testing, and project ops |

### Ensure Labels Exist (Idempotent Setup)
```bash
gh label create "task"          --color "0E8A16" --description "Documentation, diagram, or engineering task" --force
gh label create "research"      --color "1D76DB" --description "Time-boxed Research Round 4 study or benchmark" --force
gh label create "decision"      --color "5319E7" --description "Architecture or scope decision (ADR / BRD Open Item)" --force
gh label create "track:ai"      --color "D93F0B" --description "AI / CV pipeline and model validation" --force
gh label create "track:edge"    --color "FBCA04" --description "Edge runtime, rule sets, local store, and local UI" --force
gh label create "track:backend" --color "006B75" --description "Central Backend API, Events DB, and Snapshot Store" --force
gh label create "track:ui"      --color "C5DEF5" --description "Operator Web UI (alerts, risk dashboard, config)" --force
gh label create "track:devops"  --color "BFD4F2" --description "Deployment, CI, latency testing, and project ops" --force
```

---

## 2. Core `gh` Workflows

### 2.1 Pre-Meeting Status Snapshot
```bash
gh issue list --state open --json number,title,labels,assignees
gh pr list --state open --json number,title,headRefName,author
```

### 2.2 Turn a Meeting `recap.md` Into GitHub Issues
For each unchecked action item in `docs/meetings/YYYY-MM-DD-<topic>/recap.md`:
```bash
gh issue create \
  --title "[TASK] <imperative title>" \
  --label "task" --label "track:<track>" \
  --assignee "<github-username>" \
  --body "Source: docs/meetings/YYYY-MM-DD-<topic>/recap.md ..."
```
Match the prefixes in `.github/ISSUE_TEMPLATE/`: `[TASK]`, `[RESEARCH]`, or `[ADR]`.

### 2.3 Open a Pull Request
1. Run the local hygiene gate first:
   ```bash
   python3 .github/scripts/check-docs.py
   ```
2. Push your branch (`<type>/<issue-or-short-kebab>`) and create the PR following `.github/pull_request_template.md`:
   ```bash
   git push -u origin <branch>
   gh pr create --base main --head <branch> --title "<type>(<scope>): <summary>" --body "..."
   ```

### 2.4 Check CI Status & Debug Failed Runs
```bash
gh pr checks <pr-number> --watch
gh run list --limit 5
gh run view <run-id> --log-failed
```

---

## 3. Safety Guardrails for AI Agents

- **Allowed freely (read-only):** `gh auth status`, `gh issue list/view`, `gh pr list/view/checks/diff`, `gh run list/view`, `gh label list`.
- **Ask the user first before running:**
  - `gh pr merge` (merging PRs into `main`)
  - Deleting remote branches (`git push origin --delete ...`)
  - Closing or editing Issues in bulk
  - Force-pushing (`git push --force`) — never force-push `main`
