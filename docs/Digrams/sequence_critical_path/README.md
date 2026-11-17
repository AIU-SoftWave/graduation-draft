---
title: "Sequence Diagram — Critical Path (MVP)"
status: "current"
last_updated: "2026-11-17"
tags:
  - diagrams
  - sequence
  - critical-path
  - mvp
---

# Sequence Diagram — Critical Path (MVP)

Source: [`sequence_critical_path.puml`](./sequence_critical_path.puml) · Rendered: [`rendered/sequence_critical_path.png`](./rendered/sequence_critical_path.png) (also SVG)

**Source of truth:** [`../../BRD_MVP_v2.md`](../../BRD_MVP_v2.md) (BRD-MVP-2026-11 v2.0, 16 Nov 2026). Shows the violation-to-alert path from the [container diagram](../container/README.md): camera feed → detection → edge rules → local buffer → Backend API → operator interface, including the offline branch.

## Participants

| Participant | Lane | Role in this flow | Traces to |
|---|---|---|---|
| Existing CCTV / IP cameras | external | Source of live RTSP only; no new hardware | FR-01, MVP-C01 |
| AI detection service | edge | YOLO + ByteTrack detections on site | FR-02 |
| Edge backend | edge | Rule evaluation, event creation, buffered sync | FR-04, FR-26, FR-25, BR-07 |
| Edge local store | edge | Buffers event + snapshot; survives offline periods | FR-07 |
| Local edge UI | edge | Serves alerts on site when the central side is down | CR-06 |
| Backend API | central | Receives sync, persists, serves operator endpoints, publishes events | FR-08, FR-09, FR-11 |
| Events database | central | Structured event storage | FR-09 |
| Snapshot store | central | One snapshot per alert | CR-02, FR-07 |
| Operator web UI | central | Alert list (view-only) | FR-11 |
| Supervisor | person | Reviews alerts and acts outside the system | CR-01, MVP-C12 |

## Steps

| # | Step | Requirement |
|---|---|---|
| 1 | Camera sends live RTSP feed to the AI detection service | FR-01, MVP-C01 |
| 2 | Detection service emits tracks and detections | FR-02 |
| 3 | Edge backend evaluates the configured rule set (access / housekeeping / fire) | FR-04, FR-26, FR-25, BR-07 |
| 4 | Edge backend writes the event + one snapshot to the local store | FR-07, CR-02 |
| 5 | Edge backend syncs the event + snapshot to the Backend API (buffered; tolerates offline) | FR-08 |
| 6 | Backend API persists the snapshot | FR-09 |
| 7 | Backend API persists the event | FR-09 |
| 8 | Operator web UI fetches alerts | FR-11 |
| 9 | Backend API returns alerts + snapshot reference | FR-09, FR-11 |
| 10 | Operator web UI shows the alert; the Supervisor reviews it view-only | CR-01, MVP-C12 |

## Offline branch (`alt`)

When the central side is unreachable:

- Events and snapshots stay in the **Edge local store**; nothing is lost.
- The **Local edge UI** serves alerts on site over the site LAN.
- The Edge backend retries and flushes to the Backend API when the link returns.

This is why the edge lane keeps a local store and a local UI, and why the container diagram routes all edge↔central traffic through the Backend API.

## Notes & assumptions

- **Config is a precondition, not a step:** cameras, zones and rule sets are synced in advance from the Backend API (FR-19, BR-07). Configuration sync is not part of this flow.
- **Latency target:** p95 5 s pending confirmation (NFR-01, Open #2).
- **Logical time order only** — no numeric timing is asserted on the diagram (the target is unconfirmed).
- **No action record:** the Supervisor acts outside the system (MVP-C12); no confirmation/dismissal messages appear.

## Intentionally not in this diagram

- External-tools publication through the standard event interface (FR-08, NFR-10) — a separate integration flow.
- Configuration-sync sequence (FR-19) — precondition shown as a note only.
- Risk dashboard aggregation (FR-14) — separate read path.

## Render

```bash
java -jar /usr/share/plantuml/plantuml.jar -tpng -o rendered sequence_critical_path.puml
java -jar /usr/share/plantuml/plantuml.jar -tsvg -o rendered sequence_critical_path.puml
```
