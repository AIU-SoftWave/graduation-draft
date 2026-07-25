# Automated Industrial Surveillance & Logistics System — Brief

**Companion to:** BRD-2026-Q3-001 (v0.1.0) · Condensed version of the full Project Deep Dive

---

## The Problem
Small/mid-size factories & warehouses run security (CCTV, reviewed after the fact) and ops (manual counts, paper logs) as disconnected systems — slow incident response, safety blind spots, inventory drift, no unified view.

## Business Goals
Real-time visibility · less manual tracking · faster incident response · working demo proving the concept.

## In-Scope Candidates (pick 2–3 for MVP)

| Module | Effort | Notes |
|---|---|---|
| Camera-based detection | Medium | Foundation everything else builds on |
| Intrusion alerts | Low (once detection exists) | Cheapest, most demo-friendly |
| PPE / safety compliance | Med-high | Closest match to Protex AI; needs custom labeling |
| Asset/inventory tracking | High | CV-only = pallet-level realistic; SKU-level or RFID = much harder/costlier |
| Flow analytics (heatmaps/dwell) | Low-med | Cheap add-on once tracking exists |
| Central dashboard | Medium | Effectively mandatory — everything else is invisible without it |

**Recommended MVP:** one alert module (intrusion or PPE) + dashboard + analytics as a stretch.

## Out of Scope (and why)
- **Predictive maintenance** — different sensors/ML problem entirely, basically a second project
- **AGV/forklift autonomy** — robotics/controls problem, safety-certification risk
- **Multi-site deployment** — real engineering cost, no payoff for a single-site demo
- **ERP/WMS integration** — high integration effort, low CV learning value

*Pattern: all four add breadth, not depth — reasonable to hold the line here.*

## Siemens as Benchmark

| Siemens layer | What it does | Borrow or skip? |
|---|---|---|
| Industrial Edge Devices | Local (edge) AI inference on camera/sensor hardware | **Borrow the principle** — keep inference local |
| Industrial Edge Management | Manages device fleets across one site | Skip — solves a problem we don't have |
| Industrial Edge Hub | Cloud app catalog, multi-site distribution | Skip — irrelevant at our scale |
| Insights Hub (ex-MindSphere) | Unified IoT dashboard/analytics | **Borrow the framing** for our BR-004 dashboard |
| Opcenter (MES integration) | Connects inference results to work orders | Skip — this is what our excluded ERP/WMS integration would look like |

Siemens + NVIDIA are building toward fully AI-driven factories (Erlangen site, 2026), and expanded their Industrial AI Suite/edge partner ecosystem for machine vision at Hannover Messe 2026. Documented customers: PepsiCo (digital twins of production/logistics sites), Commonwealth Fusion Systems, Haddy — all reinforcing that the platform story is industry-agnostic, like our own BRD.

**Key takeaway:** design our backend so detection modules (intrusion/PPE/inventory) plug into one shared event pipeline — same structural idea as Siemens letting vision partners plug into Industrial Edge — rather than hard-wiring modules together.

## Competitive Landscape

| Company | Focus | Relevance |
|---|---|---|
| Protex AI | Safety — connects to existing CCTV, configurable rules engine, on-site processing box with redaction | Closest match to our safety-compliance module |
| Gather AI | Inventory — drone/forklift-mounted scanning | Shows fixed-camera inventory counting is the "harder mode" version |
| Hellbender | Own-brand AI camera hardware | Hardware-first alternative to a software-only approach |
| Cognex / Keyence / Omron / Zebra | Mature machine-vision/automation tooling | Reference for off-the-shelf components, not direct competitors |

*Every commercial product picks one focus (safety OR inventory), not both — supports scoping our MVP to one detection domain.*

## Customers / Target Users

| Persona | Wants |
|---|---|
| EHS/Safety Manager | Real-time violation alerts instead of manual walkthroughs |
| Warehouse/Ops Manager | Automated in/out counts instead of manual cycle counts |
| Security/Facility Manager | Automated intrusion alerts instead of watching CCTV |
| Plant GM | One dashboard instead of three separate reports |

**Best-fit vertical:** distribution/logistics warehouses — clearest existing benchmarks (Protex AI, Gather AI) to compare our own numbers against.

## Requirements Snapshot
- **Functional:** detect/classify (BR-001), real-time alerts (BR-002), event logging (BR-003), dashboard (BR-004)
- **Non-functional targets to set:** alert latency (~1–3s), accuracy as precision/recall/mAP (not one blended number), access-controlled + redactable video, defined uptime window, explicit concurrent-stream target

## Top Risks
No pilot facility secured · scope creep across all 6 modules · real-world accuracy lower than demo clips · inventory module over-scoped · dashboard effort underestimated.

## Open Questions
1. Target facility/vertical?
2. Which 2–3 MVP modules?
3. Real SMART numbers (latency/accuracy/demo scope)?
4. Supervisor + module owners?
5. Hardware/compute budget?
6. RFID or pure CV for inventory?
7. Real footage, lab mockup, or public dataset?

## Next Steps
Lock MVP → confirm vertical → set real targets → assign owners → resolve test-data source → design detection modules as swappable components from day one.

---
*Condensed from the full Project Deep Dive. References to external companies reflect public information as of July 2026, for internal discussion only.*