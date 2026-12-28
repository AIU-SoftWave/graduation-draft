# GP1 Critical Path — Fire Alert Sequence (UML 2.x)

Source: [`critical-path.puml`](./critical-path.puml) · [PNG](./rendered/critical-path.png) · [SVG](./rendered/critical-path.svg).

The sequence follows the accepted T4 contract ([#119](https://github.com/AIU-SoftWave/graduation-draft/pull/119), ADR-006, ADR-002, ADR-003). The old distributed full-MVP sequence is retained in Git history. GP1 uses a direct authorized local video, one Fire rule, backend-owned persistence and same-device browser. It models intended behavior, not measured runtime results.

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

- Before detection, pull `GET /api/config/runtime`; versioned config changes push `POST /internal/config`. Browser subscribes to `GET /api/events/stream` through Nginx.
- AI creates one annotated JPEG (≤1280×720, Q80) and the seven-field JSON event, persists pending work locally, then sends multipart `POST /api/events` (`event` and `snapshot`).
- Backend returns 201 after new durable acceptance; publishes SSE once. Duplicate `event_id` returns 200 without duplicate SSE; 400 is invalid input (not a transient retry). On transient failures/lost acknowledgement retain the same event and evidence for idempotent retry.
- Browser fetches `GET /api/snapshots/{event_id}.jpg`, renders view-only alert; Supervisor responds outside the platform. The separate static reference frame for IT ROI setup is not part of an alert.
- Traceability: FR-01, FR-07–09, FR-11, FR-19, FR-25, OPR-01, NFR-01, NFR-10, MVP-C03/12/13.

## Render

```bash
plantuml -tpng -o rendered critical-path.puml
plantuml -tsvg -o rendered critical-path.puml
```
