---
title: "MVP Business Requirements Document — Index"
doc_id: "BRD-MVP-2026-11"
version: "2.1"
status: "active"
last_updated: "2026-11-26"
tags:
  - brd
  - mvp
  - requirements
  - index
---

[← BRD Hub](../README.md)

# MVP Business Requirements (`BRD-MVP-2026-11` v2.1)

This folder contains the **active MVP business requirements** derived from factory requirements gathering. Software-level functional (`FR-xx` / `FR-xx.y`) and non-functional (`NFR-xx`) requirements derived from this BRD live in [`docs/srs/srs-mvp.md`](../../srs/srs-mvp.md), and architecture contracts live in [`docs/diagrams/interfaces.md`](../../diagrams/interfaces.md).

## Documents

| Document | Purpose |
|---|---|
| **[`brd-mvp.md`](./brd-mvp.md)** | Standalone pure MVP BRD (v2.1, 26 Nov 2026) — problem statement, business goals/BRs, personas, scope, As-Is/To-Be processes, business rules (`OPR-01`–`OPR-06`), `CR`s, constraints, assumptions, risks, and 18 open items. |
| **[`changelog.md`](./changelog.md)** | Full comparison against the original full-vision BRD (`BRD-2026-Q4-001` v1.3) plus the `v2.0 → v2.1` BRD/SRS split notes. |

## MVP Snapshot

- **4 MVP Services:** Access control (`FR-04`), Housekeeping (`FR-26`), Fire detection (`FR-25`), and Risk Quantification Dashboard (`FR-12`, `FR-14`) on one shared config-driven platform.
- **2 MVP Users:** Supervisor (view-only alerts + risk summaries; acts outside the system) and IT / Maintenance (camera connection, zone, rule & shift configuration).
- **Requirement Inventory:** 3 Goals · 9 BRs · 6 Operational Business Rules (`OPR-01`–`OPR-06`) · 7 CRs · 5 Success Criteria · 14 Constraints (`MVP-C01`–`MVP-C14`) · 6 Assumptions · 18 Open Items (9 blocking, 9 non-blocking). Software `FR`s (12 high-level / 42 low-level) & `NFR`s (5) live in [`docs/srs/srs-mvp.md`](../../srs/srs-mvp.md).

## Related

- [Companion MVP SRS (v1.0)](../../srs/srs-mvp.md)
- [Full-Vision Reference BRD (v1.3)](../full/README.md)
- [Scope, MVP & Future Scope](../../overview/scope-mvp.md)
- [UML 2.x Diagrams](../../diagrams/README.md)
