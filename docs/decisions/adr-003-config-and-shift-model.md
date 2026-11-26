---
adr_id: "ADR-003"
title: "Configuration Ownership & Shift/Crew Risk Data Model"
status: "Proposed"
date: "2026-11-26"
owners:
  - "TBD"
linked_open_items:
  - "Open #5"
  - "Open #6"
tags:
  - adr
  - configuration
  - risk-dashboard
  - mvp
---

[← Decisions Hub](./README.md) | [Interface Catalog](../diagrams/interfaces.md)

# ADR-003: Configuration Ownership & Shift/Crew Risk Data Model

| Field | Value |
|---|---|
| **Status** | Proposed |
| **Linked BRD Items** | `Open #5` (Per-crew/per-shift data source), `Open #6` (Config ownership), `FR-14`, `FR-19`, `BR-05`, `BR-07`, `MVP-C14` |

## 1. Context
1. The Risk Quantification Dashboard (`FR-14`, `CR-04`) aggregates risk by **zone, shift, and crew**, yet the MVP has no worker identity tracking (`MVP-C02`) or ERP/HR integration (`MVP-C05`).
2. Because the MVP excludes RBAC (`MVP-C14`), we must lock who edits cameras, zones, and rule sets (`FR-19`) and whether any approval workflow exists.

## 2. Options Considered
| Area | Option A *(Proposed Default)* | Option B |
|---|---|---|
| **Shift/Crew Source (`Open #5`)** | Configured **shift-schedule-to-zone table** (`shift_id`, `crew_id`, `zone_id`, `start_time`, `end_time`, `days_of_week`) joined with event `(zone_id, timestamp)` | Zone-only risk for MVP (drops shift/crew requirement) |
| **Config Ownership (`Open #6`)** | **IT / Maintenance configures directly** via `IPlatformConfig` / `ILocalSiteOps`; no approval workflow in MVP | Two-step draft/approve workflow (requires RBAC, contradicts `MVP-C14`) |

## 3. Proposed Decision (Pending Team Sign-Off)
- **Shift/Crew Data Source:** Use the configured shift-to-zone schedule table defined in `interfaces.md` §6.2; if no shift schedule covers an event timestamp, degrade gracefully to zone-only aggregation.
- **Configuration Ownership:** IT / Maintenance configures cameras, zones, rule sets, and shift mappings directly with immediate push via `IConfigSync`.

## 4. Impacted Artifacts
- [ ] [`docs/brd/mvp/brd-mvp.md`](../brd/mvp/brd-mvp.md) (close Open #5, Open #6)
- [ ] [`docs/diagrams/interfaces.md`](../diagrams/interfaces.md) (finalize §6.2 schema)
