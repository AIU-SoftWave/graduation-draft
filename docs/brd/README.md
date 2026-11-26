---
title: "Business Requirements Documentation (BRD) — Hub"
status: "index"
last_updated: "2026-11-26"
tags:
  - brd
  - requirements
  - index
---

# Business Requirements Documentation (BRD)

This folder is the single home for all formal and MVP business requirements for the **AI-Powered Industrial Safety & Surveillance System**.

> [!IMPORTANT]
> **Which document should I read?**
> - **Business goals, scope, processes, business rules & customer needs (`CR`)?** Start with **[`mvp/brd-mvp.md`](./mvp/brd-mvp.md)** (`BRD-MVP-2026-11` v2.1).
> - **Software functional requirements (`FR` / `FR-xx.y`), `NFR`s & data model?** Read the companion **[`../srs/srs-mvp.md`](../srs/srs-mvp.md)** (`SRS-MVP-2026-11` v1.0).
> - **Reviewing the full multi-phase vision or historical v1.3 baseline?** See **[`full/README.md`](./full/README.md)** (`BRD-2026-Q4-001` v1.3).

## Structure

| Folder | Document ID & Version | Status | What's Inside |
|---|---|---|---|
| **[`mvp/`](./mvp/README.md)** | `BRD-MVP-2026-11` (v2.1) | **Active (MVP Business Source of Truth)** | Pure MVP BRD ([`brd-mvp.md`](./mvp/brd-mvp.md)) and changelog ([`changelog.md`](./mvp/changelog.md)). Covers the 4 factory-validated MVP services, 2 MVP users, As-Is/To-Be processes, business rules (`OPR-01`–`OPR-06`), `CR`s, constraints, risks, and 18 open items. Software `FR`/`NFR` live in [`../srs/srs-mvp.md`](../srs/srs-mvp.md). |
| **[`full/`](./full/README.md)** | `BRD-2026-Q4-001` (v1.3) | **Reference (Full Vision)** | Complete 10-section BRD + Appendices A & B: 11 BRs, 12 CRs, 24 high-level FRs, 93 low-level FRs, 12 NFRs, 9 success criteria, full traceability matrix, and market evidence summary. |

## How the Two Documents Relate

- **Stable requirement IDs:** Every identifier (`G-xx`, `BR-xx`, `CR-xx`, `FR-xx`, `NFR-xx`, `S-xx`) from the full v1.3 BRD is preserved without renumbering.
- **New MVP additions:** `FR-25` (fire detection) and `FR-26` (housekeeping hazards) were added for the factory-derived MVP without repurposing deferred IDs (`FR-03`, `FR-05`, `FR-06`).
- **Explicit change log:** Every kept, narrowed, deferred, or added requirement is tracked in [`mvp/changelog.md`](./mvp/changelog.md).

## Related

- [Documentation Hub](../README.md)
- [Project Overview & MVP Scope](../overview/scope-mvp.md)
- [UML 2.x Architecture Diagrams & Interfaces](../diagrams/README.md)
- [Market Research](../market/README.md) · [Incidents Evidence](../incidents/README.md)
