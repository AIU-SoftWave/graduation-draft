---
title: "Diagrams"
status: "index"
last_updated: "2026-11-26"
tags:
  - diagrams
  - index
---

# Diagrams

PlantUML diagram sets for the **AI-Powered Industrial Safety & Surveillance System**. Each folder is self-contained: `.puml` source, rendered PNG + SVG under `rendered/`, and a README with descriptions and requirement traceability.

**Unified Interface Specification:** [`INTERFACES.md`](./INTERFACES.md) — Complete UML 2.x Interface Catalog & Contract Specification covering Level 0 system boundaries, Level 1 inter-container contracts, Level 2 internal component interfaces, MVP event/config payloads, and BRD traceability.

## Current set — MVP scope

| Folder / Doc | Diagram / Artifact | Contents |
|---|---|---|
| [`INTERFACES.md`](./INTERFACES.md) | **UML Interface Catalog & Contract Spec** | Unified contract specification for all Level 0, Level 1, and Level 2 interfaces, MVP payload schemas, and Open Items traceability |
| [`use_case/`](./use_case/README.md) | Use case (goal level) | 2 MVP users (Supervisor, IT/maintenance) + external systems; 4 use cases; MVP-only |
| [`system_context/`](./system_context/README.md) | **Level 0 — System Context (UML 2.x)** | Platform as one `<<system>>` box with boundary ports & provided/required interfaces; cameras in (`IRtspStream`), external tools out (`IStandardEvent`) |
| [`container/`](./container/README.md) | **Level 1 — Containers (UML 2.x)** | Three deployment views: Edge/cloud split, Cloud-based, Fog; events DB, snapshot store, backend, UIs wired via `-(0-` ball-and-socket connectors; MVP-only |
| [`C&C/`](./C&C/) | **Level 2 — Components (UML 2.x)** | Internal component diagrams (`edgeComponent.puml`, `backendApiComponent.puml`), plus `EFC(edgefogcloud).puml` fog container view |
| [`sequence_critical_path/`](./sequence_critical_path/README.md) | Sequence — critical path | Violation-to-alert flow: camera → detection → edge rules → buffer → Backend API → UI; offline branch; NFR-01 target pending |

**Source of truth for the current set:** [`BRD_MVP_v2.md`](../BRD_MVP_v2.md) (BRD-MVP-2026-11 v2.0, 16 Nov 2026). The diagrams draw **MVP-only features** — deferred capabilities (assistant, alert actions, live/replay feeds, audit reports, RBAC, demo replay) are documented in each README as text, not drawn.

## Reference material

| Path | What it is |
|---|---|
| [`DeploymentTopologies/`](./DeploymentTopologies/README.md) + `rendered/` | Three deployment styles compared: edge–cloud, fog computing (edge gates → fog detects → cloud), cloud-based — plus a one-glance comparison card diagram (recommended / fallback / rejected) for the midterm. Deployment model is Open item #8 (TBD); the `container/` diagram's dashed lanes describe the current direction. |
| Git history of `use_case/` and `system_context/` | Previous diagrams built on the formal BRD v1.3 (`docs/brd/`, 13 use cases, 7 actors) — kept as long-form reference, not the current direction. |

## Scope note (deliberate, not silent)

The formal BRD v1.3 and the MVP scoping documents disagree on scope (services, users, assistant). **The MVP direction governs the current diagrams**; the formal BRD remains the long-form requirements reference. This mirrors `BRD_MVP_v2.md` §8 and its open items — when the team resolves the conflicts, update both diagram sets from the winning source.

## Conventions

- **UML 2.x architecture theme (Levels 0–2):** `skinparam componentStyle uml2`, explicit boundary ports (`portin` / `portout`), ball-and-socket assembly connectors (`-(0-`), `#FFFFFF` background, `#EFF6FF` component fill, `#1D4ED8` component border, `#334155` arrows (light theme). Behavioral diagrams (`use_case/`, `sequence_critical_path/`) retain white background with `#607D8B` borders and `#FFF8E1` notes.
- **Render (PlantUML `1.2023+`, tested on `1.2026.10`):** `plantuml -tpng|-tsvg -o rendered <file>.puml` (requires modern PlantUML such as `~/.local/bin/plantuml` or a `1.2026.10` `plantuml.jar` for native `portin`/`portout` support; legacy `/usr/bin/plantuml` `1.2020.02` is unsupported).
- Every diagram element and interface traces to `BRD_MVP_v2.md` requirement IDs; every README and [`INTERFACES.md`](./INTERFACES.md) lists the trace.
