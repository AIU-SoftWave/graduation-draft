# Interface Catalog & Contract Cheat Sheet

**Machine-Readable API Contract:** [`openapi.yaml`](./openapi.yaml) · **Requirements:** [`requirements.md`](../01-requirements/requirements.md) · **Diagrams:** [Architecture Hub](./README.md) · **Decisions:** [`ADR-001`](../03-decisions/adr-001-deployment-topology.md), [`ADR-002`](../03-decisions/adr-002-evidence-and-privacy.md), [`ADR-003`](../03-decisions/adr-003-config-and-shift-model.md), [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md)

Every UML 2.5 interface shown on our Draw.io diagrams maps 1-to-1 to a row below. For exact HTTP status codes, headers, and JSON schemas, treat [`openapi.yaml`](./openapi.yaml) as canonical.

**Hard Guardrails (`MVP-C01`–`MVP-C14`):** View-only alerts (no confirm/dismiss/escalate) · Strictly **1 JPEG per alert** (no live/replay video player) · Existing cameras only (no biometrics/thermal/RFID) · Outbound events only (no PLC/access actuation) · Single shared LAN access (no RBAC) · No event bus or LLM.

---

## 1. System Boundary Interfaces (Level 0 & Level 1)

Shown on [`system-context.drawio.svg`](./02-system-context/system-context.drawio.svg) and delegated on [`containers.drawio.svg`](./03-containers/containers.drawio.svg).

| Interface | Provider → Consumer | Transport / Route | Behavior & Contract |
|---|---|---|---|
| `IAlertView` | `Web UI` → `Supervisor` | HTTPS + SSE (`GET /api/events/stream`) | View-only safety alerts (Fire, Access, Housekeeping) + 1 JPEG snapshot (`p95 <= 5 s`) |
| `IRiskView` | `Web UI` → `Supervisor` | HTTPS (`GET /api/risk/summary`) | Risk counts & trends by zone, shift, and crew (`ADR-003`; degrades to zone-only if unconfigured) |
| `IPlatformConfig` | `Web UI` → `IT / Maintenance` | HTTPS (`/api/cameras`, `/api/zones`, `/api/rules`) | Direct LAN source, ROI polygon (on 1 static JPEG), rule, and shift configuration |
| `IRtspStream` | `Existing CCTV` → `AI Detector` | Live RTSP LAN / Local `.mp4` | Read-only video source (`source_type: rtsp \| mp4_file`), stays on-premise |
| `IStandardEvent` | `Backend API` → `External Tools` | HTTP/JSON (`GET /api/events`) | Read-only 7-field poll API + optional webhook push (zero autonomous actuation) |

---

## 2. Inter-Container Interfaces (Level 1)

Shown inside [`containers.drawio.svg`](./03-containers/containers.drawio.svg). `AI Detector` never connects directly to `PostgreSQL` or `Snapshots` — all central persistence flows through `Backend API`.

| Interface | Provider → Consumer | Protocol / Routes | Key Contract Rule |
|---|---|---|---|
| `IOperatorAPI` | `Backend API` → `Web UI` | HTTP/JSON + SSE (`GET /api/events`, `/api/events/stream`, `/api/snapshots/{event_id}.jpg`, `/api/risk/summary`, `/api/cameras`, `/api/zones`, `/api/rules`) | View-only alerts; static reference frame via `GET /api/cameras/{id}/reference-frame` |
| `IEventSync` | `Backend API` → `AI Detector` | Atomic `multipart/form-data` `POST /api/events` (`event` JSON + 1 JPEG `<=1280x720` Q80) | Idempotent on `event_id` (`201` new, `200` duplicate); optional `X-Trace-T0..T2` headers stored only in `event_telemetry` |
| `IConfigSync` | `AI Detector` ↔ `Backend API` | Push `POST /internal/config` on save + startup pull `GET /api/config/runtime` | Live hot-reload with zero container restarts (`BR-07`) |
| `ILocalBuffer` | `Local Buffer` → `AI Detector` | Persistent SQLite DB + pending JPEGs on AI volume | Retains unacknowledged events across `backend` outages; deletes only after `201`/`200` |
| `IEventPersistence` | `PostgreSQL` → `Backend API` | PostgreSQL wire (EF Core / Npgsql) | Sole writer = `backend`; stores events, config, shift schedules, separate `event_telemetry`, and publication state |
| `ISnapshotPersistence` | `Snapshots` → `Backend API` | Private Docker volume (`LocalSnapshotStore`, `ADR-002`) | Stores `/data/snapshots/{camera_id}/{event_id}.jpg` & static reference frames; never exposed directly to browsers |

---

## 3. Internal Component Interfaces (Level 2)

### AI Detection Service ([`ai-detector-components.drawio.svg`](./04-components/ai-detector-components.drawio.svg))

| Interface | Consumer → Provider | Role |
|---|---|---|
| `IFrameStream` | `Pipeline Runner` → `Frame Ingestor` | Yields decoded `FramePacket` + `T0` timestamp and static reference JPEGs (`rtsp` or local `mp4_file`) |
| `IObjectDetector` | `Pipeline Runner` → `Object Detector` | Pluggable object detection contract (ONNX Runtime adapter loading configured `.onnx` models → `list[Detection]`) |
| `IRuleEvaluator` | `Pipeline Runner` → `Rules Engine` | Generalized plug-in rule interface (`FireRule` defined in `openapi.yaml` v0.1.0; `AccessRule` and `HousekeepingRule` plug-in schemas extend `openapi.yaml` when added) |
| `IAlertEmit` | `Pipeline Runner` → `Event Publisher` | Passes confirmed hazard + 1 annotated JPEG to SQLite retry buffer & `IEventSync` |
| `IRuleConfig` | `Pipeline Runner` → `Config Manager` | Thread-safe in-memory camera/ROI/rule lookup reloaded on `IConfigSync` |

### Backend API ([`backend-api-components.drawio.svg`](./04-components/backend-api-components.drawio.svg))

| Interface | Consumer → Provider | Role |
|---|---|---|
| `IAlertBroadcast` | `Event Ingest Receiver` → `Alerts & SSE API` | Pushes newly committed 7-field events to live SSE subscribers (`GET /api/events/stream`) |
| `IEventQuery` | `Alerts & SSE API`, `Config & Risk Service` → `EF Core Repository` | Read-only event history, risk aggregation, and external `GET /api/events` queries |
| `IEventWriter` | `Event Ingest Receiver` → `EF Core Repository` | Idempotent `event_id` insert + isolated `event_telemetry` write |
| `IConfigRepo` | `Config & Risk Service` → `EF Core Repository` | Persists & reads cameras, normalized ROI zones, rules, and shift schedules |
| `ISnapshotWriter` / `ISnapshotReader` | `Event Ingest Receiver`, `Alerts & SSE API` → `Snapshot Client` | Validates/writes 1 evidence JPEG on ingest and streams private JPEGs via `GET /api/snapshots/{event_id}.jpg` |

---

## 4. Canonical Payloads (Quick Reference)

### Structured Safety Event (`IEventSync`, `IOperatorAPI`, `IStandardEvent`)

Strictly **7 fields** — never include alert-action fields, biometrics, video clips, or `X-Trace-*` latency markers (sample: [`sample-fire-event.json`](../../experiments/fire-detection/samples/sample-fire-event.json)):

```json
{
  "event_id": "uuid",
  "event_type": "fire | access | housekeeping",
  "timestamp": "2026-12-30T09:00:00Z",
  "camera_id": "cam-01",
  "zone_id": "zone-a",
  "source": "fire-rule-v1",
  "snapshot_ref": "/api/snapshots/<event_id>.jpg"
}
```

### Configuration Entities (`IPlatformConfig`, `IConfigSync`)

Full JSON schemas live in [`openapi.yaml`](./openapi.yaml) (sample: [`sample-fire-config.json`](../../experiments/fire-detection/samples/sample-fire-config.json)):

| Entity | Key Fields | Notes |
|---|---|---|
| **Camera** | `camera_id`, `name`, `source_type` (`mp4_file` \| `rtsp`), `source_uri`, `fps_target` (`1–30`), `status` | Supports both live `rtsp` cameras and local `mp4_file` inputs (`ADR-001`) |
| **Zone** | `zone_id`, `name`, `camera_id`, `roi_polygon` (normalized `[0.0–1.0]` pairs), `is_restricted` | Drawn over 1 static reference JPEG (no video player) |
| **Rule** | `rule_id`, `service_type` (`fire` \| `access` \| `housekeeping`), `zone_id`, `parameters` | Fire params: `confidence`, `smoke_policy`, `smoke_confidence`, `debounce: {n, m}`, `cooldown_sec` |
| **Shift** | `shift_id`, `crew_id`, `zone_id`, `start_time`, `end_time`, `days_of_week` | Matches `(zone_id, timestamp)` for shift/crew risk (`ADR-003`); unconfigured zones degrade to zone-only risk |
