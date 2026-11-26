---
title: "Level 0: System Context Diagram (UML 2.x) — MVP"
status: "current"
last_updated: "2026-11-26"
tags:
  - diagrams
  - uml2
  - level-0
  - system-context
  - mvp
---

# Level 0: System Context Diagram (UML 2.x) — MVP

Source: [`system_context.puml`](./system_context.puml) · Rendered: [`rendered/system_context.png`](./rendered/system_context.png) (also SVG)

> **Migration note:** This native UML 2.x Level 0 System Context diagram replaces the earlier C4 Level 1 view (recoverable in git history).

**Source of truth:** [`../../BRD_MVP_v2.md`](../../BRD_MVP_v2.md) (BRD-MVP-2026-11 v2.0, 16 Nov 2026). The context diagram models the MVP platform as a single `<<system>>` component with explicit boundary ports and UML 2.x provided/required interfaces, answering **what is inside vs. outside, and what crosses the boundary.** MVP-only — no dashed future elements.

## The System Under Design

| Element | Description |
|---|---|
| **`<<system>>` AI Safety & Surveillance Platform (MVP)** | Shared detection and rules capability (access control, housekeeping, fire), standard event interface, operator interface, risk quantification dashboard (MVP-C06, BR-01, BR-03, BR-04, BR-05). |

## Actors (People)

| Actor | Uses the MVP for | MVP limits | Traces to |
|---|---|---|---|
| **Supervisor** | Reviews alerts (view-only) and risk views by zone, shift and crew | Acts outside the system; no action record; no live/replay feeds | CR-01, CR-02, CR-03, CR-04 · MVP-C12, MVP-C13 |
| **IT / Maintenance** | Connects and troubleshoots cameras; configures cameras, zones and rule sets without code changes | No approval workflow (Open #6 default); health, backups, updates TBD; no user-account management (no RBAC) | CR-06, CR-08 · FR-01, FR-19 |

## External Systems

| External System (`<<external>>`) | Direction | What crosses the boundary | Traces to |
|---|---|---|---|
| **Existing CCTV / IP Cameras** | In only (Platform requires `IRtspStream`) | Live RTSP streams (recorded video out of MVP — Open #10) | MVP-C01, FR-01, BR-02 |
| **External Alarm / Dashboard / Reporting Tools** | Out only (Platform provides `IStandardEvent`) | Standard event interface (documented fields; versioning deferred — Open #13) | CR-12, FR-08, NFR-10 |

## Boundary Interfaces

All five system-boundary contracts are cataloged across architecture levels in [`../INTERFACES.md`](../INTERFACES.md).

| Interface | Provider | Consumer | Direction / UML 2.x Wiring | Purpose | BRD Traceability |
|---|---|---|---|---|---|
| `IAlertView` | AI Safety & Surveillance Platform (MVP) | Supervisor | Platform provides (`sup --( IAlertView -- p_alerts`) | View-only safety alerts (access control, housekeeping, fire) with snapshots and metadata; Supervisor acts outside the system | CR-01, CR-02, CR-03, BR-01, BR-03, BR-04, MVP-C12, MVP-C13 |
| `IRiskView` | AI Safety & Surveillance Platform (MVP) | Supervisor | Platform provides (`sup --( IRiskView -- p_risk`) | Risk quantification dashboard views aggregated by zone, shift, and crew (no live/replay video feeds) | CR-04, BR-05, MVP-C06, MVP-C13 |
| `IPlatformConfig` | AI Safety & Surveillance Platform (MVP) | IT / Maintenance | Platform provides (`it --( IPlatformConfig -- p_config`) | Camera connection/troubleshooting, zone setup, and rule-set configuration without code changes (single shared access; no RBAC or approval workflow) | CR-06, CR-08, FR-01, FR-19, MVP-C14, Open #6 |
| `IRtspStream` | Existing CCTV / IP Cameras (`<<external>>`) | AI Safety & Surveillance Platform (MVP) | Platform requires (`p_rtsp -(0- cameras`) | Live RTSP stream ingestion from existing site cameras only; raw video stays on-site (recorded video out of MVP) | MVP-C01, FR-01, BR-02, Open #10 |
| `IStandardEvent` | AI Safety & Surveillance Platform (MVP) | External Alarm / Dashboard / Reporting Tools (`<<external>>`) | Platform provides (`p_events -0)- tools`) | Outbound standard event interface (events and snapshots with documented fields; no autonomous actions; versioning deferred) | CR-12, FR-08, NFR-10, BR-09, MVP-C03, Open #13 |

## Boundary Rules

- **No new cameras or sensors** (MVP-C01); thermal, RFID/UWB/BLE/GPS and face recognition are not used (MVP-C02).
- **No autonomous actions** — no access denial, no machinery shutdown; the system does not act on its own (BR-09, MVP-C03).
- **Alerts are view-only** — the Supervisor reviews and acts outside the system; no action record is kept (MVP-C12).
- **No role-based access in the MVP** (MVP-C14) — single shared access; configuration ownership Open #6; legal/privacy review pending (Open #7).
- **Raw video stays at the source;** only events and snapshots leave the pipeline. Storage default is on-premise (Open #7).
- **Deployment model TBD** (Open #8): use the compute available at the pilot site. Detection is **internal** — self-hosted fine-tuned models on an on-site edge PC; a commodity PC is a valid edge node.
- **No LLM in the MVP.** The agentic assistant is future scope; when built it would use an external LLM API (decided separately).

## Rendering Notes

- Built with **native UML 2.x PlantUML** (`skinparam componentStyle uml2` with `portin` / `portout`, lollipop/socket notation, and ball-and-socket assembly connectors `-(0-` / `-0)-`) — **no C4-PlantUML macros** or external includes.
- Requires **PlantUML `1.2023+`** (verified on **`1.2026.10`** with GraphViz `dot`); legacy `/usr/bin/plantuml` (`1.2020.02`) does not support `portin` / `portout`.
- Visual palette: blue = actors and `<<system>>` under design, slate/gray = `<<external>>` systems, white/navy squares = boundary ports.
- Deployment topology (edge/cloud placement) is intentionally **not** shown here; see [`../deployment_topology.puml`](../deployment_topology.puml) for the reference topology, pending Open item #8.

## Render

```bash
plantuml -tpng -o rendered system_context.puml
plantuml -tsvg -o rendered system_context.puml
```

*(Or, using a standalone JAR of PlantUML `1.2023+` / `1.2026.10`: `java -jar ~/plantuml.jar -tpng -o rendered system_context.puml` and `-tsvg`.)*
