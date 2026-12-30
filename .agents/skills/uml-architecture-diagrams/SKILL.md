---
name: uml-architecture-diagrams
description: >-
  Guides the creation and maintenance of clean, zero-clutter UML 2.5 architecture
  diagrams across Context, Container, Component, Deployment, Use Case, Sequence,
  ERD, State, and selective Class views using Draw.io (.drawio.svg with native
  UML 2.5 ports, provided lollipops, required sockets, and 90° orthogonal routing)
  paired with PlantUML (.puml) for behavioral and data diagrams.
---

# UML 2.5 Architecture Diagrams (Draw.io + PlantUML Hybrid)

Produce clean, publication-grade UML 2.5 architecture diagrams using a **Hybrid Standard** and **Zero-Clutter Rules**:

- **Draw.io UML 2.5 (`.drawio.svg` with embedded `<mxfile>` XML):** Use for 2D structural views where boundary ports, lollipop (`O`) & socket (`(`) connectors, and strict 90° orthogonal routing matter:
  - `01-use-case/` (Use Case — full MVP)
  - `02-system-context/` (Level 0 — System Context, full MVP boundary)
  - `03-containers/` (Level 1 — Containers, 4-container platform skeleton)
  - `04-components/` (Level 2 — Components, clean 5-box blueprints before Sprint coding, updated in place as-built)
  - `07-deployment/` (Deployment — 3D UML nodes, active topology only)
- **PlantUML (`.puml` + `rendered/*.{png,svg}`):** Use for 1D/behavioral/data views where text-as-code auto-layout excels:
  - `08-sequence/` (Happy-path critical sequence; keep retry/failure flows separate)
  - ERD / Database Schema (JIT inside backend DB PR)
  - Selective State Machine (e.g., debounce/cooldown, offline retry) & selective Level 3 Class diagrams (key patterns only)

## Zero-Clutter Design Rules (Mandatory)

1. **No essays on diagrams:** Never add yellow sticky notes, multi-row legend tables, or parenthetical FR/BR/ADR IDs inside boxes. All prose, guardrails, and requirement traceability belong in the folder's `README.md` and `interfaces.md`.
2. **One canonical diagram per level:** Never maintain parallel GP1 vs. Full-MVP duplicates or obsolete `TBD` topologies; explain GP1 vs. GP2 evolution in `README.md`.
3. **Max 2–3 short lines per box:** `<<stereotype>>` + clean Name + optional 1-line tech tag (`[React SPA]`, `[ASP.NET Core]`).
4. **Unified visual palette across both tools:**
   - Primary system / actors: `#EFF6FF` fill, `#1D4ED8` border, `#0F172A` text (`#DBEAFE` accent for `<<webapp>>` or active bars).
   - External systems: `#F8FAFC` fill, `#64748B` border.
   - Storage / DB: `#F1F5F9` fill, `#475569` border.
   - Connectors & ports: `#334155` lines (strict 90° orthogonal in Draw.io), white `#FFFFFF` port squares with `#1D4ED8` border, `#1E3A8A` interface labels.

## Core UML 2.5 Semantics

1. **Port invariant:** Every interface crossing a `<<system>>` or `<<container>>` boundary **must** attach to a port square sitting cleanly on the border.
2. **Lollipop vs. socket direction:**
   - **Provided interface (lollipop `O`):** attached to the provider.
   - **Required interface (socket `(`):** attached to the consumer.
   - **Ball-and-socket assembly connector:** socket `(` faces the requiring side, ball `O` faces the providing side.
3. **Agile cadence ("Stable Top, Evolving Bottom"):** Level 0 & Use Case model the full MVP boundary; clean 5-box Level 2 Component blueprints are drafted right before Sprint coding once contracts lock and updated in place as-built; ERD and selective State/Class diagrams are authored **with or after real code**. Never create diagrams per trivial user story.

## Validation & Rendering

- **Draw.io (`.drawio.svg`):** Must be valid XML with `<svg ... content="...&lt;mxfile...&gt;...">` so GitHub renders it natively and VS Code (*Draw.io Integration*) opens it for editing.
- **PlantUML (`.puml`):** Requires PlantUML `1.2023+` (tested on `1.2026.10`). Render both PNG and SVG:
  ```bash
  plantuml -tpng -o rendered <file>.puml
  plantuml -tsvg -o rendered <file>.puml
  ```
- Always run `python3 .github/scripts/check-docs.py` and visually inspect every created or modified diagram before opening a PR.
- Consult [uml-notation-cheatsheet.md](./references/uml-notation-cheatsheet.md) for Draw.io `.drawio.svg` XML/style tokens and PlantUML syntax, and start behavioral/data diagrams from `./templates/` (`sequence-critical-path.puml`, `erd-schema.puml`, `state-machine.puml`, `level3-class.puml`).
