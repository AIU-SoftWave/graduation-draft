[← Decisions Hub](./README.md) | [Interface Catalog](../02-architecture/interfaces.md)

# ADR-003: Configuration Ownership & Shift/Crew Risk Data Model

| Field | Value |
|---|---|
| **Status** | Accepted (GP1 Direct LAN Fire Rules; Shift Schedules Deferred to GP2) |
| **Owner** | `@AbooSalh` (`squad:software`) |
| **Linked BRD Items** | `Open #5` (Per-crew/per-shift data source), `Open #6` (Config ownership), `FR-14`, `FR-19`, `FR-25`, `BR-05`, `BR-07`, `NFR-09`, `OPR-05`, `MVP-C14` |

## 1. Context
1. Because the MVP excludes RBAC (`MVP-C14`), we must lock who edits cameras, zones, and rule sets (`FR-19`), how config updates reach `ai-detector` without code changes (`NFR-09`), and the exact Fire Rule schema (`IRuleEvaluator` → `FireRule`) for GP1.
2. The Risk Quantification Dashboard (`FR-14`, `CR-04`) aggregates risk by **zone, shift, and crew**, yet the MVP has no worker identity tracking (`MVP-C02`) or ERP/HR integration (`MVP-C05`), and GP1 focuses exclusively on the Fire Detection vertical slice.

## 2. Options Considered
| Area | Option A *(Selected)* | Option B |
|---|---|---|
| **Config Ownership (`Open #6`)** | **IT / Maintenance configures directly** over trusted LAN via `IPlatformConfig`; no approval workflow or RBAC in MVP | Two-step draft/approve workflow (requires RBAC, contradicts `MVP-C14`) |
| **Config Sync (`IConfigSync`)** | **Hybrid push + pull:** Backend pushes `POST /internal/config` on save + AI pulls `GET /api/config/runtime` on startup | Push-only (loses config if AI restarts) or poll-only (adds reload delay) |
| **Shift/Crew Source (`Open #5`)** | Configured **shift-schedule-to-zone table** (`interfaces.md` §6.2) implemented in **GP2**; GP1 degrades gracefully to zone-only risk (`OPR-05`) | Implement full shift/crew UI & scheduler in GP1 (unnecessary scope before Access/Housekeeping) |

## 3. Decision
1. **Direct LAN IT Configuration (`Open #6`, `MVP-C14`):**
   - IT / Maintenance manages cameras/video sources (`/api/cameras`), zones (`/api/zones`), and rules (`/api/rules`) directly on the trusted LAN with **no RBAC and no approval workflow**.
2. **Hybrid Config Sync (`IConfigSync`):**
   - **Push on save:** Whenever IT creates, updates, or deletes a camera, zone, or rule, Backend increments `config_version` and pushes the full `RuntimeConfig` bundle to `ai-detector` via `POST /internal/config`.
   - **Pull on startup:** Whenever `ai-detector` starts or reconnects, it pulls the active `RuntimeConfig` from Backend via `GET /api/config/runtime` so restarts never drift out of sync.
3. **GP1 Fire Rule & Zone Schema (`IRuleEvaluator` → `FireRule`):**
   - **ROI Polygon:** Normalized `[0.0, 1.0]` `[x, y]` coordinate pairs per zone, defaulting to full frame `[[0,0], [1,0], [1,1], [0,1]]` if unset.
   - **Fire Rule (`service_type: "fire"`):** Emits strictly `event_type: "fire"` with configurable `confidence` (default `0.45`), `smoke_policy` (`"ignore" | "corroborate_only" | "separate_threshold"`, default `"corroborate_only"`), `smoke_confidence` (default `0.35`), temporal `debounce` (`{ n: 3, m: 5 }`), and `cooldown_sec` (default `30`). See [`sample-fire-config.json`](../../experiments/fire-detection/samples/sample-fire-config.json).
4. **Shift/Crew Schedules Deferred to GP2 (`Open #5`):**
   - The canonical shift-to-zone schedule table (`shift_id`, `crew_id`, `zone_id`, `start_time`, `end_time`, `days_of_week`) is locked as the MVP data model for **GP2**.
   - In **GP1**, shift-schedule CRUD and crew attribution are explicitly deferred to GP2; `GET /api/risk/summary` aggregates events cleanly by `zone_id` per `OPR-05`.

## 4. Impacted Artifacts
- [x] [`docs/02-architecture/openapi-mvp.yaml`](../02-architecture/openapi-mvp.yaml) (`/api/cameras`, `/api/zones`, `/api/rules`, `/api/config/runtime`, `/internal/config`)
- [x] [`experiments/fire-detection/samples/sample-fire-config.json`](../../experiments/fire-detection/samples/sample-fire-config.json)
- [x] [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md) (sync hybrid `IConfigSync` and GP1 `IRuleEvaluator` / `FireRule` schema)
- [ ] [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md) (close `Open #6`, mark `Open #5` GP2 target)
