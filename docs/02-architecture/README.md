# Architecture & UML 2.5 Diagrams (MVP)

Clean, zero-clutter architecture diagrams for the **AI-Powered Industrial Safety & Surveillance System** (`CSE493/AIE493`), following the **Draw.io UML 2.5 + PlantUML Hybrid** standard and the **"Stable Top, Evolving Bottom"** agile workflow (tracked in [#123](https://github.com/AIU-SoftWave/graduation-draft/issues/123)).

**Unified Interface Specification:** [`interfaces.md`](./interfaces.md) — Canonical UML 2.5 Interface Catalog & Contract Specification covering Level 0 system boundaries, Level 1 inter-container contracts, Level 2 internal component interfaces, MVP event/config payloads, and BRD traceability.  
**Machine-Readable Contract:** [`openapi-mvp.yaml`](./openapi-mvp.yaml) (locked in T4 [#119](https://github.com/AIU-SoftWave/graduation-draft/pull/119) / [#101](https://github.com/AIU-SoftWave/graduation-draft/issues/101)).

---

## Diagram Index — MVP Scope

| # | Folder / Doc | View | Tool | Status | Contents |
|---|---|---|---|---|---|
| — | [`interfaces.md`](./interfaces.md) | **UML Interface Catalog & Contract Spec** | Markdown | **Live** | Unified contracts, schemas, and traceability across all levels |
| 01 | [`01-use-case/`](./01-use-case/README.md) | Use Case (Full MVP) | Draw.io (`.drawio.svg`) | **Live** ([`use-case-mvp.drawio.svg`](./01-use-case/use-case-mvp.drawio.svg)) | 2 MVP actors (`Supervisor`, `IT / Maintenance`) + external systems; `UC-M1`–`UC-M4` |
| 02 | [`02-system-context/`](./02-system-context/README.md) | **Level 0 — System Context (UML 2.5)** | Draw.io (`.drawio.svg`) | **Live** ([`system-context.drawio.svg`](./02-system-context/system-context.drawio.svg)) | Single `<<system>>` box, 5 boundary ports & ball-and-socket lollipop/socket interfaces |
| 03 | [`03-containers/`](./03-containers/README.md) | **Level 1 — Containers (UML 2.5)** | Draw.io (`.drawio.svg`) | **Live** ([`containers-mvp.drawio.svg`](./03-containers/containers-mvp.drawio.svg)) | 4-container platform skeleton (`web`, `backend`, `ai-detector`, `postgres`) + private stores |
| 04 | [`04-components/`](./04-components/README.md) | **Level 2 — Components (UML 2.5)** | Draw.io (`.drawio.svg`) | **Live** ([`ai-detector`](./04-components/ai-detector-components.drawio.svg) · [`backend-api`](./04-components/backend-api-components.drawio.svg)) | GP1 component blueprints mapped 1-to-1 to Sprint 2 tasks (`#106`, `#107`) |
| 05 | [`05-code/`](./05-code/README.md) | **Level 3 — As-Built Class Diagrams** | PlantUML (`.puml`) | **Live** ([`frame-ingestor.puml`](./05-code/ai-detector/frame-ingestor.puml) · [`object-detector.puml`](./05-code/ai-detector/object-detector.puml)) | Per-container Level 3 class diagrams mapping merged code to L2 interfaces |
| 06 | [`06-data-model/`](./06-data-model/README.md) | Data Model — ERD | PlantUML (`.puml`) | **Planned (`#126`)** | As-built PostgreSQL ERD committed alongside Backend EF Core migrations |
| 07 | [`07-deployment/`](./07-deployment/README.md) | Deployment Topology | Draw.io (`.drawio.svg`) | **Live** ([`deployment-gp1.drawio.svg`](./07-deployment/deployment-gp1.drawio.svg)) | GP1 4-container Docker Compose topology (evolves to Edge–Cloud in GP2 per `ADR-001`) |
| 08 | [`08-sequence/`](./08-sequence/README.md) | Sequence — Critical Path | PlantUML (`.puml`) | **Live** ([`critical-path.puml`](./08-sequence/critical-path.puml)) | Happy-path Fire alert flow with locked `T0`–`T4` latency markers |

**Source of truth:** [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md). Diagrams draw **MVP-only capabilities** — deferred capabilities are documented as text in each folder's `README.md`, never drawn.

---

## GP1 Architecture — T4 Contract Lock

T4 was accepted in [#119](https://github.com/AIU-SoftWave/graduation-draft/pull/119) ([#101](https://github.com/AIU-SoftWave/graduation-draft/issues/101)), locking [`ADR-001`](../03-decisions/adr-001-deployment-topology.md), [`ADR-002`](../03-decisions/adr-002-evidence-and-privacy.md), [`ADR-003`](../03-decisions/adr-003-config-and-shift-model.md), [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md), and [`openapi-mvp.yaml`](./openapi-mvp.yaml).

- **One canonical diagram per level:** GP1 (40% Fire vertical slice on one 4-container workstation) shares the exact same Level 0 boundary (`IAlertView`, `IRiskView`, `IPlatformConfig`, `IRtspStream`, `IStandardEvent`) as GP2 (100% MVP). GP1 vs. GP2 differences are documented cleanly in each folder's `README.md`.
- **Legacy PlantUML archive:** Prior pre-reset `.puml` topology explorations are preserved in Git history before [#123](https://github.com/AIU-SoftWave/graduation-draft/issues/123).

---

## Conventions & Validation

- **Tool Split:**
  - **Draw.io UML 2.5 (`.drawio.svg`):** Structural views (`01-use-case`, `02-system-context`, `03-containers`, `04-components`, `07-deployment`) — embeds editable `<mxfile>` XML inside a crisp SVG that renders natively on GitHub and opens directly in VS Code (*Draw.io Integration*).
  - **PlantUML (`.puml` + `rendered/*.{png,svg}`):** Behavioral & data views (`08-sequence`, ERD, selective State Machine / Class) styled with the same `#1D4ED8` / `#EFF6FF` palette and rendered via PlantUML `1.2023+`:
    ```bash
    plantuml -tpng -o rendered <file>.puml
    plantuml -tsvg -o rendered <file>.puml
    ```
- **Zero-Clutter Rules:** No yellow sticky notes, no legend tables, and no FR-ID essays inside diagrams — put all boundary rules and requirement traceability in `README.md` and [`interfaces.md`](./interfaces.md).
- **CI Hygiene:** Run `python3 .github/scripts/check-docs.py` locally before opening any PR.
