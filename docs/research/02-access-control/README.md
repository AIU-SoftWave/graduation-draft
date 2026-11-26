---
title: "Research 02 — Access Control"
status: "active"
last_updated: "2026-11-26"
tags:
  - research
  - access-control
  - mvp
---

[← Research Hub](../README.md) | [Target ADR: ADR-005](../../decisions/adr-005-access-control-method.md)

# 02 — Access Control (`FR-04`, `Open #1`)

**Scope:** Detect and log unauthorized presence at monitored entry points and restricted zones from existing RGB cameras — **no face recognition, no RFID/UWB/BLE/GPS tags** (`MVP-C02`).

## Key Questions to Answer
1. Validate polygon ROI (`Shapely`/`PolygonZone`) + `ByteTrack` track-persistence dwell filter on entry-point and restricted-zone footage (`Open #1`).
2. Evaluate false triggers from partial occlusion, shadows, or workers passing just outside a boundary line (foot-point vs. bounding-box center).
3. Define the exact JSON parameters needed in `IRuleConfig` (`IAccessRule`) so IT can configure zones without code changes (`BR-07`, `FR-19`).

## Studies in This Folder
*(Add study files here using [`../TEMPLATE.md`](../TEMPLATE.md).)*
