---
title: "System Context Diagram (C4 Level 1) — MVP"
status: "current"
last_updated: "2026-11-17"
tags:
  - diagrams
  - c4
  - system-context
  - mvp
---

# System Context Diagram — C4 Level 1 (MVP)

Source: [`system_context.puml`](./system_context.puml) · Rendered: [`rendered/system_context.png`](./rendered/system_context.png) (also SVG)

**Source of truth:** [`../../BRD_MVP_v2.md`](../../BRD_MVP_v2.md) (BRD-MVP-2026-11 v2.0, 16 Nov 2026). The context diagram shows the MVP platform as a single box and answers: **what is inside vs outside, and what crosses the boundary.** MVP-only — no dashed future elements. The BRD-v1.3-based version is recoverable in git history.

## The System Under Design

| Element | Description |
|---|---|
| **AI Safety & Surveillance Platform (MVP)** | Shared detection and rules capability (access control, housekeeping, fire), standard event interface, operator interface, risk quantification dashboard (MVP-C06, BR-01, BR-03, BR-04, BR-05). |

## People

| Person | Uses the MVP for | MVP limits | Traces to |
|---|---|---|---|
| Supervisor | Reviews alerts (view-only) and risk views by zone, shift and crew | Acts outside the system; no action record; no live/replay feeds | CR-01, CR-02, CR-03, CR-04 · MVP-C12, MVP-C13 |
| IT / maintenance | Connects and troubleshoots cameras; configures cameras, zones and rule sets without code changes | No approval workflow (Open #6 default); health, backups, updates TBD; no user-account management (no RBAC) | CR-06, CR-08 · FR-01, FR-19 |

## External Systems

| System | Direction | What crosses the boundary | Traces to |
|---|---|---|---|
| Existing CCTV / IP cameras | In only | Live RTSP streams (recorded video out of MVP — Open #10) | MVP-C01, FR-01, BR-02 |
| External alarm / dashboard / reporting tools | Out only | Standard event interface (documented fields; versioning deferred — Open #13) | CR-12, FR-08, NFR-10 |

## Boundary Rules

- **No new cameras or sensors** (MVP-C01); thermal, RFID/UWB/BLE/GPS and face recognition are not used (MVP-C02).
- **No autonomous actions** — no access denial, no machinery shutdown; the system does not act on its own (BR-09, MVP-C03).
- **Alerts are view-only** — the Supervisor reviews and acts outside the system; no action record is kept (MVP-C12).
- **No role-based access in the MVP** (MVP-C14) — single shared access; configuration ownership Open #6; legal/privacy review pending (Open #7).
- **Raw video stays at the source;** only events and snapshots leave the pipeline. Storage default is on-premise (Open #7).
- **Deployment model TBD** (Open #8): use the compute available at the pilot site. Detection is **internal** — self-hosted fine-tuned models on an on-site edge PC; a commodity PC is a valid edge node.
- **No LLM in the MVP.** The agentic assistant is future scope; when built it would use an external LLM API (decided separately).

## Rendering Notes

- Built with the PlantUML C4 standard library (`C4_Context.puml`): blue = people and system under design, gray = external systems.
- Deployment topology (edge/cloud placement) is intentionally **not** shown here; see [`../deployment_topology.puml`](../deployment_topology.puml) for the reference topology, pending Open item #8.

## Render

```bash
java -jar ~/plantuml.jar -tpng -o rendered system_context.puml
java -jar ~/plantuml.jar -tsvg -o rendered system_context.puml
```
