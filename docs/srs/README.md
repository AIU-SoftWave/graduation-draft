---
title: "Software Requirements Specification (SRS) — Hub"
status: "index"
last_updated: "2026-11-26"
tags:
  - srs
  - mvp
  - requirements
  - index
---

[← Documentation Hub](../README.md)

# Software Requirements Specification (SRS)

This folder holds the software-level requirements derived from the active business requirements in [`docs/brd/mvp/brd-mvp.md`](../brd/mvp/brd-mvp.md) (`BRD-MVP-2026-11` v2.1).

## Documents

| Document | ID & Version | Status | What's Inside |
|---|---|---|---|
| **[`srs-mvp.md`](./srs-mvp.md)** | `SRS-MVP-2026-11` (v1.0) | **Active (MVP)** | 12 High-Level FRs (short verb titles), 42 atomic Low-Level FRs (`FR-xx.y`), 5 NFRs with verification methods, Conceptual Data Model (Mermaid ERD), External Interface summary, and Traceability Matrix. |

## How BRD, SRS & Architecture Relate

1. **BRD ([`docs/brd/mvp/brd-mvp.md`](../brd/mvp/brd-mvp.md))** — *Why & business rules:* business goals (`G-*`), business requirements (`BR-*`), customer needs (`CR-*`), business processes, rules (`OPR-*`), constraints, and open decisions.
2. **SRS ([`srs-mvp.md`](./srs-mvp.md))** — *What the software must do:* high-level & low-level functional requirements (`FR-*`, `FR-xx.y`), non-functional requirements (`NFR-*`), and the conceptual data model.
3. **Architecture & Contracts ([`docs/diagrams/interfaces.md`](../diagrams/interfaces.md))** — *How components interact:* UML 2.x context/container/component diagrams and concrete interface/payload contracts.
