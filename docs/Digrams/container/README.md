---
title: "Container Diagrams (C4 Level 2) — MVP"
status: "current"
last_updated: "2026-11-18"
tags:
  - diagrams
  - c4
  - container
  - mvp
---

# Container Diagrams — C4 Level 2 (MVP)

Three views of the same MVP system, one per deployment style. Deployment model is Open item #8 (cloud vs on-premises TBD); these views compare placement, they do not commit to one.

| View | Source | Rendered | Tier split |
|---|---|---|---|
| Edge/cloud split | [`container_edge.puml`](./container_edge.puml) | [`rendered/container_edge.png`](./rendered/container_edge.png) (also SVG) | Edge node (detection, edge backend, local store, local UI) + central server (API, events DB, snapshot store, operator UI) |
| Cloud-based | [`container_cloud.puml`](./container_cloud.puml) | [`rendered/container_cloud.png`](./rendered/container_cloud.png) (also SVG) | All containers in the cloud; cameras stream over the WAN |
| Fog (edge / fog / cloud) | [`container_fog.puml`](./container_fog.puml) | [`rendered/container_fog.png`](./rendered/container_fog.png) (also SVG) | Edge capture agent + on-site fog node (detection, fog backend, store, site UI) + cloud (API, DBs, operator UI) |

**Source of truth:** [`../../BRD_MVP_v2.md`](../../BRD_MVP_v2.md) (BRD-MVP-2026-11 v2.0, 16 Nov 2026). MVP-only — no future elements are drawn. The dashed-bordered lanes are deployment groupings, not committed placement (Open #8). Zooms into the system shown in the [system context diagram](../system_context/README.md); the edge backend's internals are in [`../C&C/edgeComponent.puml`](../C&C/edgeComponent.puml).

## Notation

Follows [c4model.com/diagrams/container](https://c4model.com/diagrams/container):

- One **system boundary** box for the system under design — everything inside it is a container; people and external systems sit outside.
- Solid borders for deployed containers; dashed sub-boxes for the deployment lanes (pending Open #8).
- Relationship labels carry `[technology]` in brackets where relevant; a **legend** (bottom right) names every shape.
- Edge/fog components never talk to the central databases directly: all edge↔central traffic goes through the Backend API.

## View 1 — Edge/cloud split

### Containers

| # | Lane | Container | Type | Responsibility | Traces to |
|---|---|---|---|---|---|
| 1 | Edge | AI detection service | service | Ingests live RTSP feeds and runs self-hosted fine-tuned models: YOLO + ByteTrack | FR-01, FR-02, MVP-C01 |
| 2 | Edge | Edge backend | service | Local API + configured rule sets: access, housekeeping, fire — configuration, not code | FR-04, FR-26, FR-25, BR-07, MVP-C08 |
| 3 | Edge | Edge local store | store | Buffers events + snapshots when the central side is unreachable | Open #8 placement |
| 4 | Edge | Local edge UI | web app | On-site panel: local alerts + site config; works offline | CR-06, Open #6 |
| 5 | Central | Backend API | service | Standard event interface; operator endpoints; risk aggregation; config endpoints | FR-08, NFR-10, FR-11, FR-12, FR-14, FR-19 |
| 6 | Central | Events database | database | Structured events; retention TBD | FR-09, Open #15 |
| 7 | Central | Snapshot store | object store (TBD) | One snapshot per alert | CR-02, FR-07, FR-09 |
| 8 | Central | Operator web UI | web app | Alerts view-only; risk views by zone/shift/crew; config screens — "one place" | FR-11, FR-12, FR-14, FR-19, CR-08, BR-03 |

### Relationships & critical path

| Link | Character | Notes |
|---|---|---|
| cameras → AI detection service | RTSP over site LAN | Raw video stays at the source |
| AI detection service → Edge backend | edge-local | Tracks and detections; no network hop |
| Edge backend → Edge local store | edge-local | Events + snapshots buffered |
| Local edge UI → Edge backend | HTTP / site LAN | Local alerts + site config; works offline |
| Edge backend → Backend API | **buffered sync; tolerates offline** | The only internet-bound hop on the critical path |
| Backend API → Events DB / Snapshot store | central-local | Persist on arrival |
| Operator web UI → Backend API | interactive | Alerts, risk views, config |
| Backend API → Edge backend | config sync on save | Configuration, not code (BR-07) |
| Backend API → external tools | push/poll event interface | Out only; no autonomous actions (MVP-C03, BR-09) |

**Critical path:** detection → edge backend (buffered locally) → Backend API → UI (NFR-01; target TBD, Open #2 — default proposed p95 5 s).

## View 2 — Cloud-based

### Containers

| # | Container | Type | Responsibility | Traces to |
|---|---|---|---|---|
| 1 | Ingestion gateway | service | Connects live RTSP feeds over the WAN; reports source status | FR-01, MVP-C01 |
| 2 | AI detection service | service | Self-hosted fine-tuned models: YOLO + ByteTrack | FR-02 |
| 3 | Backend API | service | Rule sets (access, housekeeping, fire); standard event interface; operator endpoints; risk aggregation; config | FR-04, FR-26, FR-25, FR-08, NFR-10, FR-11, FR-12, FR-14, FR-19 |
| 4 | Events database | database | Structured events; retention TBD | FR-09, Open #15 |
| 5 | Snapshot store | object store (TBD) | One snapshot per alert | CR-02, FR-07, FR-09 |
| 6 | Operator web UI | web app | Alerts view-only; risk views; config screens | FR-11, FR-12, FR-14, FR-19 |

**Trade-off:** simplest to operate, but raw video crosses the WAN — highest bandwidth and the most exposed to alert latency (NFR-01, Open #2). No edge lane: loss of the WAN stops alerts, and there is no local UI fallback.

## View 3 — Fog (edge / fog / cloud)

### Containers by tier

| Tier | Container | Type | Responsibility | Traces to |
|---|---|---|---|---|
| Edge | Edge capture agent | service | Decodes RTSP; motion gating + periodic keyframe; zone masking; snapshot ring buffer; camera health checks | FR-01 |
| Fog | AI detection service | service | YOLO + ByteTrack, run when the scene changes | FR-02 |
| Fog | Fog backend | service | Local API + configured rule sets (access, housekeeping, fire) | FR-04, FR-26, FR-25, BR-07, MVP-C08 |
| Fog | Fog local store | store | Buffers events + snapshots when the cloud is unreachable | Open #8 placement |
| Fog | Local site UI | web app | On-site panel: local alerts + site config; works offline | CR-06, Open #6 |
| Cloud | Backend API | service | Standard event interface; operator endpoints; risk aggregation; config endpoints | FR-08, NFR-10, FR-11, FR-12, FR-14, FR-19 |
| Cloud | Events database | database | Structured events; retention TBD | FR-09, Open #15 |
| Cloud | Snapshot store | object store (TBD) | One snapshot per alert | CR-02, FR-07, FR-09 |
| Cloud | Operator web UI | web app | Alerts view-only; risk views; config screens | FR-11, FR-12, FR-14, FR-19 |

### Relationships

| Link | Character | Notes |
|---|---|---|
| cameras → Edge capture agent | RTSP / site LAN | Raw video stays on site |
| Edge capture agent → AI detection service | site LAN | Candidate frames only (motion-gated, zone-masked) |
| AI detection service → Fog backend | fog-local | Tracks and detections |
| Fog backend → Edge capture agent | site LAN | Alert trigger + zone-mask config |
| Edge capture agent → Fog backend | site LAN | Best snapshot + camera health |
| Fog backend → Fog local store | fog-local | Events + snapshots buffered |
| Local site UI → Fog backend | HTTP / site LAN | Local alerts + site config; works offline |
| Fog backend → Backend API | **buffered sync; tolerates offline** | The only hop to the cloud on the critical path |
| Backend API → Fog backend | config sync on save | Configuration, not code (BR-07) |
| Backend API → Events DB / Snapshot store | cloud-local | Persist on arrival |
| Backend API → external tools | push/poll event interface | Out only; no autonomous actions (MVP-C03, BR-09) |

**Trade-off:** lower bandwidth than cloud-only (only candidate frames cross the site LAN), fewer moving parts than per-camera edge detection, but more on-site infrastructure than the edge/cloud split.

## People & External Systems

| Element | Direction | What crosses | Traces to |
|---|---|---|---|
| Supervisor → Operator web UI | in | Views alerts and risk views | CR-01..CR-04, MVP-C12 |
| IT/maintenance → Operator web UI | in | Connects cameras; configures zones, rule sets | CR-06, CR-08, Open #6 |
| IT/maintenance → Local edge/site UI | in | On-site maintenance and config | CR-06, Open #6 |
| Existing cameras → AI detection service (edge/cloud) or Edge capture agent (fog) | in | Live RTSP streams only | MVP-C01, FR-01, Open #10 |
| Backend API → external tools | out | Standard event interface (documented fields; versioning deferred) | CR-12, FR-08, NFR-10, Open #13 |

## Decisions Locked

- **Three container views, one logical architecture** — placement differs by deployment style; Open #8 picks the winner.
- **Two UIs in the edge and fog views** (decision change): a central Operator web UI (BR-03/CR-08 "one place" for alerts + risk + config) plus a local site UI for on-site work and offline operation. The cloud view has only the operator UI. The BRD wording for BR-03/CR-08 needs updating to reflect this.
- **Edge backend / Fog backend absorbs the rules engine** — one on-site service for local API + rule evaluation.
- **AI detection service absorbs ingestion** — one service for RTSP ingest + YOLO/ByteTrack (the fog view keeps a separate edge capture agent for gating).
- **No event bus** — left out until a concrete need appears.
- **Events database and snapshot store are separate containers** — events are query-heavy rows; snapshots are blobs.
- **Generic technology labels** — only YOLO + ByteTrack are named; the stack (frameworks, DB engine, queue tech) is fixed in Research Round 4.

## Not in the MVP (text only)

- Event bus (explicitly deferred until needed).
- Agentic AI assistant and its external LLM API (future scope).
- Alert actions / action records (FR-13, MVP-C12), live & replay feeds (FR-10, MVP-C13), audit reports (FR-15), RBAC/audit log/redaction (FR-21–23, MVP-C14), demo replay (FR-24, Open #18), user-controlled service toggle (FR-20, Open #14).

## Render

```bash
java -jar /usr/share/plantuml/plantuml.jar -tpng -o rendered container_edge.puml
java -jar /usr/share/plantuml/plantuml.jar -tpng -o rendered container_cloud.puml
java -jar /usr/share/plantuml/plantuml.jar -tpng -o rendered container_fog.puml
```

SVG: same commands with `-tsvg`.
