# Data Model — Entity-Relationship Diagram (ERD)

Relational schema documentation for the **Events & Configuration Database** (`PostgreSQL 16`, sole writer = `Backend API` via EF Core / Npgsql).

![Events & Configuration Database ERD](./rendered/erd.svg)

Source: [`erd.puml`](./erd.puml) · Rendered: [`rendered/erd.svg`](./rendered/erd.svg) | [`rendered/erd.png`](./rendered/erd.png)

## Tables

| Table | Purpose | Key Constraints & Delete Semantics |
|---|---|---|
| `cameras` | Configured video sources (`rtsp` or `mp4_file`) | `CHECK source_type IN ('mp4_file','rtsp')`, `CHECK status IN ('connecting','online','offline','failed')`, `CHECK fps_target BETWEEN 1 AND 30` |
| `zones` | Normalized `[0.0–1.0]` ROI polygons per camera (`jsonb`) | `FK camera_id → cameras(camera_id) ON DELETE CASCADE`, index `ix_zones_camera_id` |
| `rules` | Active per-zone detection rules (`fire`, `access`, `housekeeping`) with `jsonb` `parameters` | `FK zone_id → zones(zone_id) ON DELETE CASCADE`, `CHECK service_type IN ('fire','access','housekeeping')`, index `ix_rules_zone_id_service_type` |
| `events` | Canonical 7-field safety alerts (`event_id` UUID PK enforces idempotency; `snapshot_ref` points to backend proxy) | `FK camera_id → cameras(camera_id) ON DELETE RESTRICT`, `FK zone_id → zones(zone_id) ON DELETE RESTRICT`, `CHECK event_type IN ('fire','access','housekeeping')`, indexes `ix_events_timestamp_desc`, `ix_events_zone_id_event_type_timestamp`, `ix_events_camera_id` |
| `event_telemetry` | Isolated `T0`–`T3` latency timestamps (never exposed in `IStandardEvent`) | 1:0..1 with `events` (`FK event_id → events(event_id) ON DELETE CASCADE`) |
| `config_publication_state` | Singleton (`id = 1`) tracking `config_version` and `IConfigSync` push status | `CHECK id = 1`, `CHECK config_version >= 1`, seeded with `id = 1, config_version = 1` |

## Scope Boundaries

- **Deferred from initial schema slice:** `shift_crew_mappings` (per [ADR-003](../../03-decisions/adr-003-config-and-shift-model.md) and [`#126`](https://github.com/AIU-SoftWave/graduation-draft/issues/126)).
- **Excluded from MVP:** `users`/`roles` (`MVP-C14`), `alert_actions` (`MVP-C12`), `video_clips` (`MVP-C13`), and raw JPEG blobs (stored on the private filesystem volume behind `ISnapshotPersistence`, [ADR-002](../../03-decisions/adr-002-evidence-and-privacy.md)).

**Contracts:** [`../openapi.yaml`](../openapi.yaml) · [`../interfaces.md`](../interfaces.md)
