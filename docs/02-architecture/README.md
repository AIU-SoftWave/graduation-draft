# Architecture & UML 2.x Diagrams (MVP)

PlantUML diagram sets for the **AI-Powered Industrial Safety & Surveillance System**, ordered from scope and behavioral goals down through UML 2.x structural zoom levels (Levels 0–2), critical-path sequence, and deployment topologies. Each subfolder is self-contained: `.puml` source, rendered PNG + SVG under `rendered/`, and a `README.md` with descriptions and requirement traceability.

**Unified Interface Specification:** [`interfaces.md`](./interfaces.md) — Complete UML 2.x Interface Catalog & Contract Specification covering Level 0 system boundaries, Level 1 inter-container contracts, Level 2 internal component interfaces, MVP event/config payloads, and BRD traceability.

## Diagram Index — MVP Scope

| # | Folder / Doc | Diagram / Artifact | Contents |
|---|---|---|---|
| — | [`interfaces.md`](./interfaces.md) | **UML Interface Catalog & Contract Spec** | Unified contract specification for all Level 0, Level 1, and Level 2 interfaces, MVP payload schemas, and Open Items traceability |
| 01 | [`01-use-case/`](./01-use-case/README.md) | Use Case (Goal Level) | 2 MVP users (Supervisor, IT/Maintenance) + external systems; 4 use cases (`UC-M1`–`UC-M4`); MVP-only |
| 02 | [`02-system-context/`](./02-system-context/README.md) | **Level 0 — System Context (UML 2.x)** | Platform as one `<<system>>` box with boundary ports & provided/required interfaces; cameras in (`IRtspStream`), external tools out (`IStandardEvent`) |
| 03 | [`03-containers/`](./03-containers/README.md) | **Level 1 — Containers (UML 2.x)** | GP1 single-device view plus three full-MVP topology references: Edge/Cloud split, Cloud-based, and Fog; events DB, snapshot store, backend, and UIs wired via `-(0-` ball-and-socket connectors |
| 04 | [`04-components/`](./04-components/README.md) | **Level 2 — Components (UML 2.x)** | Internal component decompositions of the Edge Node (`edge-node-components.puml`) and Central Backend API (`backend-api-components.puml`) |
| 05 | [`05-sequence/`](./05-sequence/README.md) | Sequence — Critical Path | GP1 Fire alert: local video → detection → durable ingest → SSE → UI; locked T0–T4 latency markers |
| 06 | [`06-deployment/`](./06-deployment/README.md) | Deployment Topologies | GP1 four-container deployment; accepted Edge–Cloud full-MVP reference and cloud/fog alternatives |

**Source of truth for the current set:** [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md). The diagrams draw **MVP-only features** — deferred capabilities (assistant, alert actions, live/replay feeds, audit reports, RBAC, demo replay) are documented in each README as text, not drawn.

## GP1 Architecture — T4 Contract Lock

T4 was accepted in [#119](https://github.com/AIU-SoftWave/graduation-draft/pull/119) ([#101](https://github.com/AIU-SoftWave/graduation-draft/issues/101)), locking [`ADR-001`](../03-decisions/adr-001-deployment-topology.md), [`ADR-002`](../03-decisions/adr-002-evidence-and-privacy.md), [`ADR-003`](../03-decisions/adr-003-config-and-shift-model.md), [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md), and [`openapi-mvp.yaml`](./openapi-mvp.yaml). The GP1 views follow those accepted T4 decisions and OpenAPI contract. The GP1 scope is Fire-only, one direct local RGB file and zone-only risk, with four Compose containers on one workstation. These are design artifacts, not an as-built or performance claim.

- [L0 GP1 context](./02-system-context/system-context-gp1.puml), [PNG](./02-system-context/rendered/system-context-gp1.png), [SVG](./02-system-context/rendered/system-context-gp1.svg).
- [L1 GP1 containers](./03-containers/container-gp1.puml), [PNG](./03-containers/rendered/container-gp1.png), [SVG](./03-containers/rendered/container-gp1.svg).
- [GP1 critical path](./05-sequence/README.md) with T0–T4; E2E results belong to [#110](https://github.com/AIU-SoftWave/graduation-draft/issues/110).
- [GP1 deployment](./06-deployment/deployment-gp1.puml), [PNG](./06-deployment/rendered/deployment-gp1.png), [SVG](./06-deployment/rendered/deployment-gp1.svg).

The canonical L0/L1 boundary ports remain identical: `IAlertView`, `IRiskView`, `IPlatformConfig`, `IRtspStream` (logical name; direct file in GP1), `IStandardEvent`. The existing L2 decompositions are full-MVP references, not separate GP1 services; see the [L1 mapping](./03-containers/README.md#gp1-single-device-mapping) and [L2 mapping](./04-components/README.md#gp1-responsibility-mapping). Live RTSP, shift/crew risk and distributed local site operations remain GP2. The distributed topology diagrams remain full-MVP / GP2 references.

## Conventions & Rendering

- **UML 2.x architecture theme (Levels 0–2):** `skinparam componentStyle uml2`, explicit boundary ports (`portin` / `portout`), ball-and-socket assembly connectors (`-(0-`), `#FFFFFF` background, `#EFF6FF` component fill, `#1D4ED8` component border, `#334155` arrows (light theme). Behavioral & topology diagrams (`01-use-case/`, `05-sequence/`, `06-deployment/`) retain white background with `#607D8B` borders and `#FFF8E1` notes.
- **Render (PlantUML `1.2023+`, tested on `1.2026.10`):**
  ```bash
  plantuml -tpng -o rendered <file>.puml
  plantuml -tsvg -o rendered <file>.puml
  ```
  Requires modern PlantUML (e.g., `~/.local/bin/plantuml` wrapping `plantuml.jar` `1.2026+`) for native `portin`/`portout` support; legacy `/usr/bin/plantuml` `1.2020.02` is unsupported.
- Every diagram element and interface traces to requirement IDs; every subfolder `README.md` and [`interfaces.md`](./interfaces.md) lists the trace.
