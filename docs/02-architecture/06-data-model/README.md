# Data Model — Entity-Relationship Diagram (ERD)

Relational schema documentation for the **Events & Configuration Database** (`PostgreSQL`, sole writer = `Backend API`).

> **Status:** Planned with [`#126`](https://github.com/AIU-SoftWave/graduation-draft/issues/126) (`[BE] PostgreSQL Schema, EF Core Migrations & ERD`). The as-built PlantUML ERD (`erd.puml` + `rendered/erd.{png,svg}`) will be committed in this folder directly alongside the EF Core migrations so the diagram matches the real schema 1-to-1.

## Planned GP1 Entities

- `cameras` — Configured video sources (`mp4_file` in GP1, `rtsp` in GP2)
- `zones` — Normalized `[0.0–1.0]` ROI polygons per camera
- `rules` — Active per-zone detection rules (`fire` in GP1; `access` / `housekeeping` in GP2)
- `events` — Canonical 7-field safety alerts (`event_id` unique constraint)
- `event_telemetry` — Isolated `T0`–`T3` latency timestamps (never exposed in public alert payloads)

**Contracts:** [`../openapi-mvp.yaml`](../openapi-mvp.yaml) · [`../interfaces.md`](../interfaces.md)
