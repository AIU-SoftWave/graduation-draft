---
title: "MVP Business Requirements Document — Index"
doc_id: "BRD-MVP-2026-11"
version: "2.0"
status: "active"
last_updated: "2026-11-26"
tags:
  - brd
  - mvp
  - requirements
  - index
---

[← BRD Hub](../README.md)

# MVP Business Requirements (`BRD-MVP-2026-11` v2.0)

This folder contains the **active MVP requirements** derived from factory requirements gathering and used as the source of truth for all current architecture diagrams ([`../../diagrams/`](../../diagrams/README.md)) and interface contracts ([`../../diagrams/interfaces.md`](../../diagrams/interfaces.md)).

## Documents

| Document | Purpose |
|---|---|
| **[`brd-mvp.md`](./brd-mvp.md)** | Standalone MVP BRD (v2.0, 16 Nov 2026) — users, goals, scope, CR/FR/NFR tables, success criteria, constraints, assumptions, and 18 open items. |
| **[`changelog.md`](./changelog.md)** | Full comparison against the original full-vision BRD (`BRD-2026-Q4-001` v1.3) — every kept, narrowed, deferred, and added item with rationale. |

## MVP Snapshot

- **4 MVP Services:** Access control (`FR-04`), Housekeeping (`FR-26`), Fire detection (`FR-25`), and Risk Quantification Dashboard (`FR-12`, `FR-14`) on one shared config-driven platform.
- **2 MVP Users:** Supervisor (view-only alerts + risk summaries; acts outside the system) and IT / Maintenance (camera connection, zone & rule configuration).
- **Requirement Inventory:** 3 Goals · 9 BRs · 7 CRs · 12 FRs (10 kept/narrowed + `FR-25`, `FR-26`) · 5 NFRs · 5 Success Criteria · 14 Constraints (`MVP-C01`–`MVP-C14`) · 6 Assumptions · 18 Open Items (9 blocking, 9 non-blocking).

## Related

- [Full-Vision Reference BRD (v1.3)](../full/README.md)
- [Scope, MVP & Future Scope](../../overview/scope-mvp.md)
- [UML 2.x Diagrams](../../diagrams/README.md)
