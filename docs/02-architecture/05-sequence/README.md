# GP1 Critical Path — Fire Alert Sequence (UML 2.5)

> **Diagram Rebuild Status ([#123](https://github.com/AIU-SoftWave/graduation-draft/issues/123)):** Clean happy-path PlantUML sequence diagram (`critical-path.puml` + `rendered/*.{png,svg}`, styled to match the Draw.io `#1D4ED8` palette) is scheduled for **Phase 2**. The legacy multi-branch sequence diagram is preserved in Git history.

The sequence follows the accepted T4 contract ([#119](https://github.com/AIU-SoftWave/graduation-draft/pull/119), ADR-006, ADR-002, ADR-003). GP1 uses a direct authorized local video, one Fire rule, backend-owned persistence and same-device browser. It models intended behavior, not measured runtime results.

## Timing Markers (ADR-006)

| Marker | Locked boundary | Stage budget |
|---|---|---|
| T0 | Frame capture/decode | T0→T1 ~400–1200 ms |
| T1 | Fire confirmed after temporal debounce and JPEG encoded | T1→T2 <20 ms |
| T2 | AI sends HTTP POST | T2→T3 <50 ms |
| T3 | Backend durably accepts event + JPEG and broadcasts SSE | T3→T4 <50 ms |
| T4 | React EventSource receives event, renders alert card and fetches evidence | End of critical path |

**NFR-01:** p95(T4−T0) ≤5 s. Optional `X-Trace-T0`, `X-Trace-T1`, `X-Trace-T2` headers carry Unix epoch milliseconds. Backend stores timing separately in `event_telemetry` and reports T0→T3 p50/p95 via `GET /api/telemetry/latency`; T4 is client-side, correlated by `event_id`. These headers/telemetry are not public event fields.

[#110](https://github.com/AIU-SoftWave/graduation-draft/issues/110) separately targets pipeline p95 <1 s and independently labelled visible-onset-to-UI p95 ≤5 s. Map video onset to playback time, include debounce wait, align clock domains, report retries and missing trace timestamps separately. Stage budgets and targets are not observations.

## Contract & Failure Paths

- Before detection, pull `GET /api/config/runtime`; versioned config changes push `POST /internal/config`. Browser subscribes to `GET /api/events/stream` through Nginx, then reads `GET /api/events?limit=200` to reconcile persisted alerts.
- AI creates one annotated JPEG (≤1280×720, Q80) and the seven-field JSON event, persists pending work locally, then sends multipart `POST /api/events` (`event` and `snapshot`).
- Backend returns 201 after new durable acceptance and SSE broadcast. Duplicate `event_id` returns 200 for the same stored event without another event row or JPEG. A 400 is invalid input (not a transient retry). On transient failures/lost acknowledgement retain the same event and evidence for idempotent retry.
- **Publication recovery (internal design, no API changes):** commit a pending-publication marker in PostgreSQL in the same transaction as the accepted event and trace metadata, once its one JPEG is durable. Serialize publication attempts for each `event_id` in the backend. Broadcast the existing seven-field event; mark it dispatched and record T3 once only after successful server-side dispatch. Failed dispatch leaves the marker pending. On startup, retry, or stream reconnect recover only pending notifications. A duplicate of an already-dispatched event does not trigger a new publication. A crash after a broadcast but before its marker is committed can cause a repeated SSE frame; delivery is not exactly-once. React upserts by `event_id`, so events, evidence and visible alert cards are not duplicated. The marker records server publication, not client receipt; it is internal and never in the seven-field payload. No broker or additional container is introduced.
- **Missed-delivery reconciliation:** the UI also reads `GET /api/events?limit=200` after subscribing, on reconnect and periodically, even if SSE remains connected. Merge SSE and polling results by `event_id`, retain the chronological view and fetch missing evidence. The locked API exposes only the recent 200 items, not an unlimited replay history; verify the expected alert rate/outage window in #110. Recovery timing and fault cases are measured separately; do not synthesize T3/T4 or claim healthy-path targets for recovered alerts.
- Browser fetches `GET /api/snapshots/{event_id}.jpg`, renders view-only alert; Supervisor responds outside the platform. The separate static reference frame for IT ROI setup is not part of an alert.
- **Acceptance scenarios for backend/web implementation and #110:** crash after commit before broadcast; crash after send before marking; lost 201 then duplicate 200; browser SSE reconnect and an open stream missing a notification; exactly one persisted event, one JPEG and one visible card for a given `event_id`. These are design/test requirements, not executed integration results.
- Traceability: FR-01, FR-07–09, FR-11, FR-19, FR-25, OPR-01, NFR-01, NFR-10, MVP-C03/12/13.

## Render (Phase 2)

> `critical-path.puml` is scheduled for Phase 2 of [#123](https://github.com/AIU-SoftWave/graduation-draft/issues/123). Once added, render both PNG and SVG with PlantUML `1.2023+`:

```bash
plantuml -tpng -o rendered critical-path.puml
plantuml -tsvg -o rendered critical-path.puml
```
