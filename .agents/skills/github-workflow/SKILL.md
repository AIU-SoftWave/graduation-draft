---
name: github-workflow
description: >-
  Guides AI agents on using the GitHub CLI (gh) and repository workflow
  conventions in AIU-SoftWave/graduation-draft: standardized labels, Sprint
  issues with native blocked_by dependencies, PRs, CI hygiene checks, and
  remote-action safety guardrails.
---

# GitHub Workflow & `gh` CLI Skill (`AIU-SoftWave`)

Use this skill whenever creating GitHub Issues, linking native `blocked_by` dependencies, managing labels/milestones, opening Pull Requests, or inspecting CI runs in `AIU-SoftWave/graduation-draft`.

---

## 1. Standard Repository Labels

Apply **one type label**, **one priority label**, and **one squad label** on every issue:

| Group | Labels |
|---|---|
| **Type** | `type:feat`, `type:fix`, `type:docs`, `type:research`, `type:adr`, `type:chore` |
| **Priority** | `priority:p0`, `priority:p1`, `priority:p2` |
| **Squad** | `squad:ai`, `squad:backend`, `squad:ui`, `squad:all` |
| **State** | `blocked` |

---

## 2. Core `gh` Workflows

### 2.1 Weekly Status Snapshot
```bash
gh issue list --state open --json number,title,labels,assignees,milestone
gh pr list --state open --json number,title,headRefName,author
```

### 2.2 Create a Tracked Issue & Link Native `blocked_by` Dependencies
```bash
gh issue create \
  --title "[TASK] <imperative title>" \
  --label "type:chore" --label "priority:p1" --label "squad:backend" \
  --milestone "M1: Factory Validation & ADRs" \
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
1. Run local hygiene checks first:
   ```bash
   python3 .github/scripts/check-docs.py
   gitleaks detect --source . --verbose --redact
   ```
2. Push your issue branch (`<type>/<issue-id>-<short-kebab>`) and create the PR:
   ```bash
   git push -u origin <branch>
   gh pr create --base main --head <branch> --title "<type>(<scope>): <summary>" --body "Closes #<issue>"
   ```

### 2.4 Inspect CI Checks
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
  - Changing repository rulesets or branch protection
  - Force-pushing (`git push --force`) — never force-push `main`
