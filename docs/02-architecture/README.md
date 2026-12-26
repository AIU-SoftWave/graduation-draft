# Architecture & UML 2.x Diagrams (MVP)

PlantUML diagram sets for the **AI-Powered Industrial Safety & Surveillance System**, ordered from scope and behavioral goals down through UML 2.x structural zoom levels (Levels 0–2), critical-path sequence, and deployment topologies. Each subfolder is self-contained: `.puml` source, rendered PNG + SVG under `rendered/`, and a `README.md` with descriptions and requirement traceability.

**Unified Interface Specification:** [`interfaces.md`](./interfaces.md) — Complete UML 2.x Interface Catalog & Contract Specification covering Level 0 system boundaries, Level 1 inter-container contracts, Level 2 internal component interfaces, MVP event/config payloads, and BRD traceability.

## Diagram Index — MVP Scope

| # | Folder / Doc | Diagram / Artifact | Contents |
|---|---|---|---|
| — | [`interfaces.md`](./interfaces.md) | **UML Interface Catalog & Contract Spec** | Unified contract specification for all Level 0, Level 1, and Level 2 interfaces, MVP payload schemas, and Open Items traceability |
| 01 | [`01-use-case/`](./01-use-case/README.md) | Use Case (Goal Level) | 2 MVP users (Supervisor, IT/Maintenance) + external systems; 4 use cases (`UC-M1`–`UC-M4`); MVP-only |
| 02 | [`02-system-context/`](./02-system-context/README.md) | **Level 0 — System Context (UML 2.x)** | Platform as one `<<system>>` box with boundary ports & provided/required interfaces; cameras in (`IRtspStream`), external tools out (`IStandardEvent`) |
| 03 | [`03-containers/`](./03-containers/README.md) | **Level 1 — Containers (UML 2.x)** | Three deployment views: Edge/Cloud split, Cloud-based, and Fog; events DB, snapshot store, backend, and UIs wired via `-(0-` ball-and-socket connectors |
| 04 | [`04-components/`](./04-components/README.md) | **Level 2 — Components (UML 2.x)** | Internal component decompositions of the Edge Node (`edge-node-components.puml`) and Central Backend API (`backend-api-components.puml`) |
| 05 | [`05-sequence/`](./05-sequence/README.md) | Sequence — Critical Path | Violation-to-alert flow: camera → detection → edge rules → buffer → Backend API → UI, including offline branch (`NFR-01` target pending) |
| 06 | [`06-deployment/`](./06-deployment/README.md) | Deployment Topologies | Edge–cloud, fog computing, and cloud-based topology diagrams plus a one-glance comparison card (Open item #8 TBD) |

**Source of truth for the current set:** [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md). The diagrams draw **MVP-only features** — deferred capabilities (assistant, alert actions, live/replay feeds, audit reports, RBAC, demo replay) are documented in each README as text, not drawn.

## GP1 Physical Mapping — T4 Review Pending

The three existing topology views represent the full MVP design alternatives, not the GP1 as-built system. GP1 runs Fire-only on one local device from one authorized direct-file input. The [container mapping](./03-containers/README.md#gp1-single-device-physical-mapping--draft) and [deployment mapping](./06-deployment/README.md#gp1-single-device-physical-mapping--draft) describe the planned co-location; [timing markers](./05-sequence/README.md#gp1-stage-latency-markers--draft) define the proposed measurement points for review with T4 ([#101](https://github.com/AIU-SoftWave/graduation-draft/issues/101)) and E2E ([#110](https://github.com/AIU-SoftWave/graduation-draft/issues/110)).

The existing canonical L0, L1 and L2 contract names are preserved; RTSP, risk views and shift/crew scheduling are deferred in GP1, rather than renamed or removed from the full-MVP catalog. Update final UML sources and paired PNG/SVG renders after the actual T4 contract lock.

## Conventions & Rendering

- **UML 2.x architecture theme (Levels 0–2):** `skinparam componentStyle uml2`, explicit boundary ports (`portin` / `portout`), ball-and-socket assembly connectors (`-(0-`), `#FFFFFF` background, `#EFF6FF` component fill, `#1D4ED8` component border, `#334155` arrows (light theme). Behavioral & topology diagrams (`01-use-case/`, `05-sequence/`, `06-deployment/`) retain white background with `#607D8B` borders and `#FFF8E1` notes.
- **Render (PlantUML `1.2023+`, tested on `1.2026.10`):**
  ```bash
  plantuml -tpng -o rendered <file>.puml
  plantuml -tsvg -o rendered <file>.puml
  ```
  Requires modern PlantUML (e.g., `~/.local/bin/plantuml` wrapping `plantuml.jar` `1.2026+`) for native `portin`/`portout` support; legacy `/usr/bin/plantuml` `1.2020.02` is unsupported.
- Every diagram element and interface traces to requirement IDs; every subfolder `README.md` and [`interfaces.md`](./interfaces.md) lists the trace.
