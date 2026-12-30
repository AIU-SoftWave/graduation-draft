# Engineering Documentation

This folder holds only **living engineering documentation** tied directly to designing, building, and validating the **AI-Powered Industrial Safety & Surveillance System** (`AIU-SoftWave`).

Every top-level folder is numbered in reading and execution order:

| # | Folder | Purpose |
|---|---|---|
| **01** | [`01-requirements/`](./01-requirements/README.md) | Living MVP specification (GP1/GP2 scope, guardrails, FRs, NFRs, open decisions), [ethics and licensing analysis](./01-requirements/ethics-and-licensing-analysis.md), and the factory tour validation checklist |
| **02** | [`02-architecture/`](./02-architecture/README.md) | UML 2.x architecture views (`01-use-case` → `06-deployment`) and the canonical [`interfaces.md`](./02-architecture/interfaces.md) contract |
| **03** | [`03-decisions/`](./03-decisions/README.md) | Architecture & scope Decision Records (`ADR-001`–`ADR-006`) closing blocking open items |
| **04** | [`04-research/`](./04-research/README.md) | Time-boxed technical spikes (Fire-first validation, Access, Housekeeping, Stack/Edge, Datasets) |
| **05** | [`05-team-and-workflow/`](./05-team-and-workflow/README.md) | 6-person squad structure (`3 AI + 3 SWE`), lightweight roles, sprint cadence, and roster |
| **06** | [`06-runbooks/`](./06-runbooks/README.md) | Operational runbooks for local development, deployment, and validation testing |
| **07** | `07-deliverables/` (planned) | Editable GP1 report and defense-slide Markdown drafts; final PDF/slide exports are kept on Drive |

## What Does NOT Live Here

Business/market benchmarks, CAPMAS injury PDFs, academic slide decks, legacy full-vision drafts, clickable mock wireframes, raw factory videos, datasets, and trained weights (`.pt`/`.onnx`) live in the team's **shared Google Drive** (and pre-reset history is preserved under Git tag `archive/gp1-pre-clean`).
