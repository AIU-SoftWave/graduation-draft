# AI-Powered Industrial Safety & Surveillance System

> **No new hardware — an AI safety layer that turns the CCTV cameras a factory already owns into real-time, structured safety events; camera-only, pluggable, API-driven, and configurable per site without code.**

Graduation project (CSE493/AIE493) · [AIU-SoftWave](https://github.com/AIU-SoftWave) · Team: 1 AI engineer + 5 software engineers · [Contributing Guidelines](./CONTRIBUTING.md)

---

## The problem in one paragraph

Small and mid-sized factories and warehouses in Egypt and MENA already own the cameras; what they lack is a way to act on what those cameras see. CCTV is reviewed after an incident, safety checks are manual and fragmented, and the evidence needed for audits, insurance, and regulators is incomplete. Commercial AI platforms (Protex, Voxel, Intenseye) prove the capability is real — but they are closed, enterprise-priced, and have no Egyptian delivery base. Hardware alternatives (thermal cameras, RFID/UWB tags) add per-worker cost this segment cannot absorb. Result: violations go unnoticed until an audit or an accident.

**The scale:** Egypt logged **8,091 work injuries in 2024** (363.6 per 100k workers) — **manufacturing alone accounts for 45.6%** of cases, and ~60% of all injuries are falls and collisions with objects, exactly the event types a camera can catch in real time. ([CAPMAS 2024 analysis](docs/incidents/capmas-work-injuries-2024.md))

## What we're building

A **config-driven platform** that converts existing RGB camera feeds into safety events — three layers, one shared backbone:

```
RTSP camera → YOLO (fine-tuned, shared) → ByteTrack → zone/rules engine (Shapely/PolygonZone)
  → dwell/debounce filter → event schema → event API → alerts + risk dashboard (+ future agentic AI)
```

| Layer | What it does |
|---|---|
| **Detection** | One shared fine-tuned YOLO-family detector + ByteTrack tracking over existing CCTV/IP feeds |
| **Rules** | Config-driven zones & rules (polygon zones, access, housekeeping, fire, dwell/debounce) — site policy as configuration, not code |
| **Output** | Structured events via standard event API → real-time alerts (with one snapshot each), risk-quantification dashboard, and external tool integration |

**Principles:** camera-only (no thermal, no RFID/UWB/BLE/GPS tags, no face recognition, no autonomous shutdown) · every service pluggable via the shared event schema · compute on existing infrastructure (deployment topology Open item #8) · honest reporting of uncertainty and coverage gaps.

## The MVP — from a real factory, not a feature list

Gathered from requirements collected at a factory during Research Round 3 and formalized in **[Active MVP BRD v2.0](docs/brd/mvp/brd-mvp.md)** (`BRD-MVP-2026-11`). The shared platform is the committed deliverable; each service is validated incrementally and prioritized by feasibility. See also **[Scope, MVP & Future Scope](docs/overview/scope-mvp.md)**.

| MVP service | Feasibility |
|---|---|
| Access control (unauthorized presence at entries/restricted zones) | Medium — well-studied detection class (`FR-04`) |
| Housekeeping (blocked routes, spills, clutter) | Medium — heuristic-first (`FR-26`) |
| Fire detection (early visual detection + alerting) | Highest false-positive risk — validated first (`FR-25`, `MVP-C09`) |
| Risk Quantification Dashboard (risk by zone/shift/crew) | Most deterministic — integration backbone (`FR-12`, `FR-14`) |

**Future scope:** worker location & zones · agentic AI assistant (explains events, drafts reports, answers questions about camera feeds) · smoke detection extension · behavioral/unsafe acts · work-at-height safety · fall detection.

## Why us

- **No hardware** — software overlay on cameras the facility already owns; nothing per-worker to buy or charge.
- **Pluggable & API-driven** — independent services on one event schema; no rip-and-replace.
- **Configurable** — site rules set without code (the pattern Protex proves, aimed at the SME market).
- **Evidence-first** — every alert carries time, camera, zone, source, and an evidence snapshot.
- **Right-sized** — built and priced for the SME segment global platforms don't serve.

Details: [What We Offer & How We Differ](docs/overview/what-we-offer.md) · [Egypt market & adopters](docs/market/egypt-market.md) · [Provider benchmark](docs/market/companies/README.md)

## Where everything lives

Start with the [Documentation Hub](docs/README.md) for the recommended reading order.

| Path | What's inside |
|---|---|
| [`docs/overview/`](docs/overview/README.md) | Positioning — one-liner, executive summary, problem context, offer & differentiators, scope/MVP, users & roles |
| [`docs/brd/`](docs/brd/README.md) | Unified Requirements Hub — **[Active MVP BRD v2.0](docs/brd/mvp/brd-mvp.md)** + changelog, and [Full-Vision Reference BRD v1.3](docs/brd/full/README.md) |
| [`docs/diagrams/`](docs/diagrams/README.md) | Ordered UML 2.x architecture diagrams (`01-use-case` → `06-deployment`) + **[UML Interface Catalog](docs/diagrams/interfaces.md)** |
| [`docs/decisions/`](docs/decisions/README.md) | Architecture & Scope Decision Records (ADRs) tracking and closing the MVP Open Items (`adr-001`–`adr-006`) |
| [`docs/research/`](docs/research/README.md) | Research Round 4 — per-service feasibility & validation (Fire FIRST, Access, Housekeeping), stack sizing, dataset registry |
| [`docs/meetings/`](docs/meetings/README.md) | Dated meeting folders (presenter guides + minutes) and cross-meeting [action tracker](docs/meetings/action-tracker.md) |
| [`docs/market/`](docs/market/README.md) | Provider benchmark (11 companies incl. Protex deep dive) · Egypt market & adopters · 23-listing demand evidence · AI safety outcomes |
| [`docs/incidents/`](docs/incidents/README.md) | CAPMAS 2024 work-injury analysis, global injury cost research, source PDF bulletin, and incident sheet |
| [`docs/midterm/`](docs/midterm/README.md) | GP1 mid-semester evaluation, presentation template, and [slide-by-slide talking points](docs/midterm/talking-points.md) |
| [`docs/final/`](docs/final/README.md) | GP2 final report, validation benchmarks, and defense materials |
| [`demo/wireframe/`](demo/wireframe/README.md) | Clickable midterm prototype — 10 role-gated screens, scenario replay, and a timed 5-minute demo script (mock data) |
| [`CONTRIBUTING.md`](./CONTRIBUTING.md) | Team workflow — Git branching, Conventional Commits, PR review rules, and collaboration guidelines |

## Roadmap

| # | Milestone | Status |
|---|---|---|
| 1 | Research Round 1 — broad idea landscape scan | ✅ Done |
| 2 | Research Round 2 — filter to RGB-only catalog, 11 feasibility studies | ✅ Done |
| 3 | Research Round 3 — business & technical overview, factory requirements, MVP BRD v2.0, GP1 midterm & UML 2.x architecture | ✅ Done |
| 4 | Research Round 4 — close blocking Open Items, per-service models/datasets/compute decisions | 🔵 Current |
| 5 | Implementation Round 1 — build pluggable services against locked interface contracts | ⬜ Next |
| 6 | Implementation Round 2 — integration, unit/E2E tests, real-world validation & final defense | ⬜ |

---

*For team collaboration rules, branching conventions, and PR checklists, see [`CONTRIBUTING.md`](./CONTRIBUTING.md).*
