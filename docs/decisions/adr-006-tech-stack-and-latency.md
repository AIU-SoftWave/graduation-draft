---
adr_id: "ADR-006"
title: "Tech Stack, Latency Budget & Code Repository Strategy"
status: "Proposed"
date: "2026-11-26"
owners:
  - "TBD (Backend + Edge + DevOps Tracks)"
linked_open_items:
  - "Open #2"
tags:
  - adr
  - tech-stack
  - latency
  - mvp
---

[← Decisions Hub](./README.md) | [Deployment & Stack Research](../research/04-deployment-and-stack/README.md)

# ADR-006: Tech Stack, Latency Budget & Code Repository Strategy

| Field | Value |
|---|---|
| **Status** | Proposed |
| **Linked BRD Items** | `Open #2` (Alert latency target), `NFR-01`, `NFR-09`, `NFR-10`, `MVP-C06`, `MVP-C08` |
| **Research Input** | [`docs/research/04-deployment-and-stack/`](../research/04-deployment-and-stack/README.md) |

## 1. Context
All UML 2.x diagrams intentionally keep technology labels generic (naming only YOLO + ByteTrack) until Research Round 4 locks the stack. Before Implementation Round 1 begins, the team must lock:
1. End-to-end alert latency budget (`Open #2`: proposed default `p95 ≤ 5 s`).
2. Concrete frameworks/databases for Edge, Backend API, Storage, and Operator Web UI.
3. **Code Repository Strategy:** Monorepo inside `graduation-draft` vs. a dedicated implementation repository under `AIU-SoftWave`.

## 2. Decisions to Lock

### 2.1 Alert Latency Budget (`Open #2`)
- **Target:** `p95 ≤ 5 s` from frame capture (`IRtspStream`) to Operator Web UI display (`IAlertView`) under normal LAN/WAN connectivity.
- **Stage budgets (TBD):** Capture + YOLO/ByteTrack (`~0.5 s`) → Rule + dwell (`config`) → Local buffer + `IEventSync` (`~1.0 s`) → Persist + push to UI (`~0.5 s`).

### 2.2 Concrete Tech Stack (Fill at Week 1 Review)
| Container | Candidate Options | Chosen Stack | Rationale |
|---|---|---|---|
| `AI Detection Service` | Python + Ultralytics YOLO + ByteTrack + OpenCV/PyAV | `TBD` | |
| `Edge Backend` & `Edge Local Store` | FastAPI + SQLite / disk queue | `TBD` | |
| `Backend API` | FastAPI (Python) vs. NestJS/Express (TS) | `TBD` | |
| `Events Database` | PostgreSQL vs. SQLite | `TBD` | |
| `Snapshot Store` | MinIO (S3-compatible) vs. local filesystem | `TBD` | |
| `Operator Web UI` | React + Vite + Tailwind vs. Next.js | `TBD` | |

### 2.3 Code Repository Strategy *(Open Decision)*
| Option | Pros | Cons |
|---|---|---|
| **A. Separate Code Repo** (`AIU-SoftWave/safesite-platform`) | Keeps `graduation-draft` lightweight for thesis/docs/diagrams; clean CI for code | Cross-repo links between docs and code |
| **B. Monorepo inside `graduation-draft`** (`services/` alongside `docs/`) | Single PR updates code + `interfaces.md` + docs together; one repo for examiners | Larger repo size; docs and code share git history |

- **Chosen Repository Strategy:** `TBD`

## 3. Impacted Artifacts
- [ ] [`docs/brd/mvp/brd-mvp.md`](../brd/mvp/brd-mvp.md) (close Open #2)
- [ ] [`docs/diagrams/interfaces.md`](../diagrams/interfaces.md) + OpenAPI spec
- [ ] [`README.md`](../../README.md) & [`CONTRIBUTING.md`](../../CONTRIBUTING.md)
