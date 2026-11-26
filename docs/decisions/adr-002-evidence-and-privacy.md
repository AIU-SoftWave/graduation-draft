---
adr_id: "ADR-002"
title: "Alert Evidence Snapshot & Privacy Controls"
status: "Proposed"
date: "2026-11-26"
owners:
  - "TBD"
linked_open_items:
  - "Open #4"
  - "Open #7"
tags:
  - adr
  - privacy
  - evidence
  - mvp
---

[← Decisions Hub](./README.md) | [Interface Catalog](../diagrams/interfaces.md)

# ADR-002: Alert Evidence Snapshot & Privacy Controls

| Field | Value |
|---|---|
| **Status** | Proposed |
| **Linked BRD Items** | `Open #4` (Alert evidence), `Open #7` (Privacy & security), `CR-02`, `FR-07`, `FR-09`, `MVP-C02`, `MVP-C13`, `MVP-C14` |

## 1. Context
Supervisors need visual proof to judge alerts quickly (`CR-02`) without live/replay video (`MVP-C13`). Meanwhile, the MVP excludes RBAC (`MVP-C14`), face recognition (`MVP-C02`), and automated redaction (`FR-23` deferred), requiring clear privacy boundaries before site validation.

## 2. Options Considered
| Area | Option A *(Proposed Default)* | Option B |
|---|---|---|
| **Evidence (`Open #4`)** | Strictly **1 JPEG snapshot per alert** (annotated bbox + timestamp, max width/size TBD) stored in `Snapshot Store` | Video clip (5–10 s) per alert (higher storage, closer to deferred replay scope) |
| **Privacy (`Open #7`)** | **On-premise storage only**; zero identity/face features; legal/site-owner review before pilot | Cloud object storage with signed URLs (requires formal data-residency approval) |

## 3. Proposed Decision (Pending Team Sign-Off)
- **Evidence:** Lock **1 JPEG snapshot per alert** (`Must`), referenced by `snapshot_ref` in the MVP event schema (`interfaces.md` §6.1). Define max resolution (e.g., 1280×720, quality 80) and naming convention.
- **Privacy:** On-premise storage only for MVP; no facial recognition or worker identity fields; obtain site supervisor/legal sign-off before running on real factory feeds.

## 4. Impacted Artifacts
- [ ] [`docs/brd/mvp/brd-mvp.md`](../brd/mvp/brd-mvp.md) (close Open #4, update Open #7)
- [ ] [`docs/diagrams/interfaces.md`](../diagrams/interfaces.md) (`ISnapshotPersistence`, `IEventSync` payload spec)
