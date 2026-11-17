---
title: "Container Diagram (C4 Level 2) — MVP"
status: "current"
last_updated: "2026-11-17"
tags:
  - diagrams
  - c4
  - container
  - mvp
---

# Container Diagram — C4 Level 2 (MVP)

Source: [`container_mvp.puml`](./container_mvp.puml) · Rendered: [`rendered/container_mvp.png`](./rendered/container_mvp.png) (also SVG)

**Source of truth:** [`../../BRD_MVP_v2.md`](../../BRD_MVP_v2.md) (BRD-MVP-2026-11 v2.0, 16 Nov 2026). MVP-only — no dashed future elements inside the lanes. The two dashed-bordered **lanes** are deployment groupings, not committed placement (Open item #8: cloud, on-premises, or edge server TBD). Zooms into the system shown in the [system context diagram](../system_context/README.md); component views zoom further later.

## Notation

Follows [c4model.com/diagrams/container](https://c4model.com/diagrams/container):

- One **system boundary** box for the system under design ("AI Safety & Surveillance Platform (MVP)") — everything inside it is a container; people and external systems sit outside.
- Solid borders for deployed containers; dashed sub-boxes for the two lanes, which are deployment groupings pending Open #8, not committed placement.
- Relationship labels carry `[technology]` in brackets where relevant; a **legend** (bottom right) names every shape.
- The dashed edge/central lanes are deliberately nested *inside* the system boundary — placement is TBD (Open #8), but every container shown belongs to the MVP platform.
- Edge components never talk to the central databases directly: all edge↔central traffic goes through the Backend API (Edge backend ⇄ Backend API).

## Containers

### Edge lane — "Edge node · pilot site (commodity PC)"

| # | Container | Type | Responsibility | Traces to |
|---|---|---|---|---|
| 1 | AI detection service | service | Ingests live RTSP feeds and runs self-hosted fine-tuned models: YOLO + ByteTrack (absorbs the former ingestion + detection boxes) | FR-01, FR-02, MVP-C01 |
| 2 | Edge backend | service | Local API + configured rule sets: access (FR-04), housekeeping (FR-26), fire (FR-25) — absorbs the former rules engine; configuration, not code | BR-07, MVP-C08, NFR-09 |
| 3 | Edge local store | store | Buffers events + snapshots when the central side is unreachable | Open #8 placement |
| 4 | Local edge UI | web app | On-site panel: local alerts + site config; works offline (IT/maintenance + site staff) | CR-06, Open #6 |

### Central lane — "Central server · cloud or on-prem (Open #8)"

| # | Container | Type | Responsibility | Traces to |
|---|---|---|---|---|
| 5 | Backend API | service | Standard event interface; operator endpoints; risk aggregation; config endpoints | FR-08, NFR-10, FR-11, FR-12, FR-14, FR-19 |
| 6 | Events database | database | Structured events; retention TBD | FR-09, Open #15 |
| 7 | Snapshot store | object store (TBD) | One snapshot per alert | CR-02, FR-07, FR-09 |
| 8 | Operator web UI | web app | Alerts view-only; risk views by zone/shift/crew; config screens — "one place" | FR-11, FR-12, FR-14, FR-19, CR-08, BR-03 |

## People & External Systems

| Element | Direction | What crosses | Traces to |
|---|---|---|---|
| Supervisor → Operator web UI | in | Views alerts and risk views | CR-01..CR-04, MVP-C12 |
| IT/maintenance → Operator web UI | in | Connects cameras; configures zones, rule sets | CR-06, CR-08, Open #6 |
| IT/maintenance → Local edge UI | in | On-site maintenance and config | CR-06, Open #6 |
| Existing cameras → AI detection service | in | Live RTSP streams only | MVP-C01, FR-01, Open #10 |
| Backend API → external tools | out | Standard event interface (documented fields; versioning deferred) | CR-12, FR-08, NFR-10, Open #13 |

## Relationships & Latency Character

| Link | Character | Notes |
|---|---|---|
| cameras → AI detection service | RTSP over site LAN | Negligible latency; raw video stays at the source |
| AI detection service → Edge backend | edge-local | Tracks and detections; no network hop |
| Edge backend → Edge local store | edge-local | Events + snapshots buffered |
| Local edge UI → Edge backend | HTTP / site LAN | Local alerts + site config; works offline |
| Edge backend → Backend API | **buffered sync; tolerates offline** | The only internet-bound hop on the critical path; the edge never touches the central databases directly |
| Backend API → Events DB / Snapshot store | central-local | Persist on arrival |
| Operator web UI → Backend API | interactive | Alerts, risk views, config |
| Backend API → Edge backend | config sync on save | Configuration, not code (BR-07) |
| Backend API → external tools | push/poll event interface | Out only; no autonomous actions (MVP-C03, BR-09) |

**Critical path:** detection → edge backend (buffered locally) → Backend API → UI = the violation-to-alert path (NFR-01; target TBD, Open #2 — default proposed p95 5 s). This is why detection stays at the edge: no frames cross the network.

## Decisions Locked

- **Two UIs, not one** (decision change): a central Operator web UI (BR-03/CR-08 "one place" for alerts + risk + config) plus a Local edge UI for on-site work and offline operation. The BRD wording for BR-03/CR-08 needs updating to reflect this.
- **Edge backend absorbs the rules engine** — one edge service for local API + rule evaluation.
- **AI detection service absorbs ingestion** — one edge service for RTSP ingest + YOLO/ByteTrack detection.
- **No event bus** — left out until a concrete need appears (e.g., async edge-internal messaging); revisit then.
- **Events database and snapshot store are separate containers** — events are query-heavy rows; snapshots are blobs.
- **Generic technology labels** — only YOLO + ByteTrack are named; the stack (frameworks, DB engine, queue tech) is fixed in Research Round 4.

## Not in the MVP (text only)

- Event bus (explicitly deferred until needed).
- Agentic AI assistant and its external LLM API (future scope).
- Alert actions / action records (FR-13, MVP-C12), live & replay feeds (FR-10, MVP-C13), audit reports (FR-15), RBAC/audit log/redaction (FR-21–23, MVP-C14), demo replay (FR-24, Open #18), user-controlled service toggle (FR-20, Open #14).

## Render

```bash
java -jar /usr/share/plantuml/plantuml.jar -tpng -o rendered container_mvp.puml
java -jar /usr/share/plantuml/plantuml.jar -tsvg -o rendered container_mvp.puml
```
