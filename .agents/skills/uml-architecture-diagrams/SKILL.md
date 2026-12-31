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
- **PlantUML (`.puml` + `rendered/*.{png,svg}`):** Use for 1D/behavioral/data/code views where text-as-code auto-layout excels:
  - `05-code/<container>/<component>.puml` (As-built Level 3 Class diagrams per merged component)
  - `06-data-model/` (Database ERD — JIT inside backend DB PR)
  - `08-sequence/` (Happy-path critical sequence & focused component sync/retry sequences)
  - Selective State Machine diagrams (e.g., debounce/cooldown, offline retry)

## Zero-Clutter Design Rules (Mandatory)

1. **No essays on diagrams:** Never add yellow sticky notes, multi-row legend tables, or parenthetical FR/BR/ADR IDs inside boxes. All prose, guardrails, and requirement traceability belong in the folder's `README.md` and `interfaces.md`.
2. **One canonical diagram per level:** Never maintain parallel prototype vs. full-system duplicates or obsolete `TBD` topologies; explain phased delivery or future scaling in `README.md`.
3. **Max 2–3 short lines per box (L0–L2 structural views):** `<<stereotype>>` + clean Name + optional 1-line tech tag (`[React SPA]`, `[ASP.NET Core]`).
4. **Unified visual palette:**
   - **L0–L2 Structural (Draw.io) & Sequence / ERD / State (PlantUML):**
     - Primary system / actors: `#EFF6FF` fill, `#1D4ED8` border, `#0F172A` text (`#DBEAFE` accent for `<<webapp>>` or active bars).
     - External systems: `#F8FAFC` fill, `#64748B` border.
     - Storage / DB: `#F1F5F9` fill, `#475569` border.
     - Connectors & ports: `#334155` lines (strict 90° orthogonal in Draw.io), white `#FFFFFF` port squares with `#1D4ED8` border, `#1E3A8A` interface labels.
   - **Level 3 Class Diagrams (`05-code/`, PlantUML 6-Stereotype Pastel Palette):**
     - `<<interface>>`: `#E8F5E9` · `<<service>>`: `#F3E5F5` · `<<entity>>`: `#E3F2FD` · `<<enum>>`: `#E0F7FA` · `<<adapter>>`: `#FFE0B2` · `<<external>>`: `#ECEFF1`.
     - Wrap owned classes in `package "<Name> Component"`, keep the provided contract (`abstract class I<Contract> <<interface>>`) + owned DTOs **inside**, and stub consumed boundary interfaces (`interface I<External> <<interface>>`) **outside** with no body.
     - Keep external library wrappers (`<<external>>`) accurately typed (e.g., `ort.ModelMetadata`, never conflating third-party runtime types with internal DTOs).
   - **GitHub Issue/PR Mermaid Blueprints (Dark & Light Mode Safe):**
     - Never use opaque light-mode `rect rgb(...)` fills (unreadable on GitHub Dark Mode); use low-opacity `rect rgba(r, g, b, 0.14)` tints instead.
     - Avoid semicolons (`;`) inside Mermaid `sequenceDiagram` `Note` lines (breaks parsing), wrap long notes with `<br/>`, and use `Optional~T~` instead of `T | None` in Mermaid `classDiagram`.

## Core UML 2.5 Semantics

1. **Port invariant:** Every interface crossing a `<<system>>` or `<<container>>` boundary **must** attach to a port square sitting cleanly on the border.
2. **Lollipop vs. socket direction:**
   - **Provided interface (lollipop `O`):** attached to the provider.
   - **Required interface (socket `(`):** attached to the consumer.
   - **Ball-and-socket assembly connector:** socket `(` faces the requiring side, ball `O` faces the providing side.
3. **Agile cadence ("Stable Top, Evolving Bottom"):** Level 0 & Use Case model the full MVP boundary; clean 5-box Level 2 Component blueprints are drafted right before Sprint coding once contracts lock and updated in place as-built; ERD and selective State/Class diagrams are authored **with or after real code**. Never create diagrams per trivial user story.

## Validation & Rendering

- **Draw.io (`.drawio.svg`):** Must be valid XML with `<svg ... content="...&lt;mxfile...&gt;...">` so GitHub renders it natively and VS Code (*Draw.io Integration*, `hediet.vscode-drawio`) opens it for editing.
  - **Never hand-write the `<svg>` body separately from `<mxfile>`** (causes VS Code vs. GitHub drift). Always edit native Draw.io XML (in VS Code using the repo's preconfigured `AIU-SoftWave UML 2.5` library in `.vscode/settings.json`, or via `.drawio` source) and export natively with Draw.io Desktop CLI:
    ```bash
    drawio -x -f svg --embed-diagram --uncompressed --theme light --optimize-svg --border 12 -o <out>.drawio.svg <in>.drawio
    drawio -x -f png --scale 1.5 --border 12 -o /tmp/preview.png <out>.drawio.svg
    ```
  - Always inspect the exported PNG visually to verify zero label overlaps, clipped text, or wires crossing boxes.
- **PlantUML (`.puml`):** Requires PlantUML `1.2023+` (tested on `1.2026.10`). Render both PNG and SVG:
  ```bash
  plantuml -tpng -o rendered <file>.puml
  plantuml -tsvg -o rendered <file>.puml
  ```
- Always run `python3 .github/scripts/check-docs.py` and visually inspect every created or modified diagram before opening a PR.
- Consult [uml-notation-cheatsheet.md](./references/uml-notation-cheatsheet.md) for Draw.io `.drawio.svg` XML/style tokens and PlantUML syntax, and start behavioral/data diagrams from `./templates/` (`sequence-critical-path.puml`, `erd-schema.puml`, `state-machine.puml`, `level3-class.puml`).
