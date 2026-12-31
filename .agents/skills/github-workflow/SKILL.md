---
name: github-workflow
description: >-
  Guides AI agents on using the GitHub CLI (gh) and repository workflow
  conventions in AIU-SoftWave/graduation-draft: standardized labels, Project #14
  Sprint/Backlog hygiene, native blocked_by dependencies, PR checks (CI Hygiene,
  Docs, Ruff, CI Tests, SonarQube Cloud, Cubic), and remote-action guardrails.
---

# GitHub Workflow & `gh` CLI Skill (`AIU-SoftWave`)

Use this skill whenever creating GitHub Issues, updating **[Project #14](https://github.com/orgs/AIU-SoftWave/projects/14)**, linking native `blocked_by` dependencies, opening Pull Requests, or inspecting CI runs in `AIU-SoftWave/graduation-draft`.

---

## 1. Standard Repository Labels & Issue Templates

Apply **one type label**, **one priority label**, and **one squad label** on every issue:

| Group | Labels |
|---|---|
| **Type** | `type:feat`, `type:fix`, `type:docs`, `type:research`, `type:adr`, `type:chore` |
| **Priority** | `priority:p0`, `priority:p1`, `priority:p2` |
| **Squad** | `squad:ai`, `squad:software`, `squad:all` |
| **State** | `blocked` |

- **Issue Templates (`.github/ISSUE_TEMPLATE/`):** `coding-task.yml`, `research-task.yml`, `deliverable-task.yml`, and `decision-adr.md`.
- **Active Milestone:** Assign the current active milestone (`M1`–`M4` or semester milestone).
- **Project #14 Backlog vs. Sprint Rule:** Keep `Sprint` **empty** on `Backlog`/blocked issues; assign the active `Sprint` only when an unblocked issue moves to `Ready`.

---

## 2. Core `gh` Workflows

### 2.1 Weekly Status Snapshot
```bash
gh issue list --state open --json number,title,labels,assignees,milestone
gh pr list --state open --json number,title,headRefName,author
gh project item-list 14 --owner AIU-SoftWave --limit 50
```

### 2.2 Create a Tracked Issue & Link Native `blocked_by` Dependencies
```bash
gh issue create \
  --title "[TASK] <imperative title>" \
  --label "type:chore" --label "priority:p1" --label "squad:software" \
  --milestone "<active-milestone>" \
  --body "..."
```

Link blocking issues natively via GitHub's issue dependencies API:
```bash
# Mark issue <TARGET> as blocked by issue <BLOCKER>
BLOCKER_ID=$(gh api "repos/AIU-SoftWave/graduation-draft/issues/<BLOCKER>" --jq '.id')
gh api -X POST "repos/AIU-SoftWave/graduation-draft/issues/<TARGET>/dependencies/blocked_by" \
  -F "issue_id=${BLOCKER_ID}"
```

### 2.3 Open a Pull Request
1. Run local quality & hygiene checks first:
   ```bash
   python3 .github/scripts/check-docs.py
   gitleaks detect --source . --verbose --redact
   ruff check . && ruff format --check .
   ```
2. Push your issue branch (`<type>/<issue-id>-<short-kebab>`) and create the PR (`.github/CODEOWNERS` auto-requests squad reviewers for mapped paths; request a reviewer manually for unmapped paths such as `.agents/`. Open WIP PRs as `--draft` so **Cubic** only reviews when ready):
   ```bash
   git push -u origin <branch>
   gh pr create --base main --head <branch> --title "<type>(<scope>): <summary>" --body "Closes #<issue>"
   ```

### 2.4 Inspect CI & Quality Gates
Active PR checks on `main`: `CI Hygiene`, `Docs & Diagram Hygiene`, `Ruff Python Quality`, `CI Tests`, `SonarQube Cloud`, and `cubic · AI code reviewer`.
```bash
gh pr checks <pr-number> --watch
gh run list --limit 5
gh run view <run-id> --log-failed
```

---

## 3. Safety Guardrails for AI Agents

- **Allowed freely (read-only):** `gh auth status`, `gh issue list/view`, `gh pr list/view/checks/diff`, `gh run list/view`, `gh label list`, `gh project view/item-list`.
- **Ask the user first before running:**
  - `gh pr merge` (merging PRs into `main`)
  - Deleting remote branches (`git push origin --delete ...`)
  - Closing or editing Issues in bulk
  - Changing repository rulesets or branch protection
  - Force-pushing (`git push --force`) — never force-push `main`
