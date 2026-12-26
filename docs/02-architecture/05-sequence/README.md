# Sequence Diagram — Critical Path (MVP)

Source: [`critical-path.puml`](./critical-path.puml) · Rendered: [`rendered/critical-path.png`](./rendered/critical-path.png) (also SVG)

**Source of truth:** [`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md). Shows the violation-to-alert path from the [container diagram](../03-containers/README.md): camera feed → detection → edge rules → local buffer → Backend API → operator interface, including the offline branch.

## GP1 Stage Latency Markers — Draft

The existing diagram represents the distributed full-MVP path. For GP1 the proposed path is one local file → Fire inference → rule/evidence preparation → local event ingest/persistence → local operator UI. Confirm the instrumentation semantics with T4 ([#101](https://github.com/AIU-SoftWave/graduation-draft/issues/101)) and the E2E verification owner ([#110](https://github.com/AIU-SoftWave/graduation-draft/issues/110)) before changing the final diagram.

| Marker | Proposed measurement boundary (same event_id correlation key) | Interval |
|---|---|---|
| `t0` | Capture/decode of the frame associated with the confirmed Fire trigger | Start of system pipeline; preserve independently labelled visible onset |
| `t1` | Inference result for that frame available to the Fire rule | `t1 - t0`: capture/decoding-to-inference |
| `t2` | Rule confirms Fire and the one JPEG is prepared for atomic ingest | `t2 - t1`: rule evaluation + evidence preparation |
| `t3` | Backend accepts and durably persists the event and snapshot; event becomes available to UI | `t3 - t2`: API, DB and snapshot persistence (including retry if measured) |
| `t4` | Operator UI has rendered the alert with its evidence | `t4 - t3`: publication/delivery and UI render |

Report `t4 - t0` as the proposed system-pipeline measure and `t4 - onset` as full visible-onset-to-UI latency, with separately labelled onset mapped to playback time. Do not omit the temporal debounce wait from onset latency. Targets from #110: pipeline p95 < 1 s and full onset-to-UI p95 ≤ 5 s; they are acceptance targets, not measurements. Define clock-domain alignment (especially UI/client timestamps), event ID correlation and retry classification before collecting results. Keep trace timing in separate telemetry, not in the seven-field outbound `IStandardEvent`; T4 specifies exact headers and storage.

Once the contract is locked, update `critical-path.puml` and both rendered formats together; no actual timing results are asserted by the current source or this draft.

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
plantuml -tpng -o rendered critical-path.puml
plantuml -tsvg -o rendered critical-path.puml
```
