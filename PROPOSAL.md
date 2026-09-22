# Graduation Project Proposal

## AI-Powered Industrial Safety & Surveillance System

**An AI-first, camera-only automated surveillance and logistics safety platform for industrial and factory sites**

| Item | Value |
|---|---|
| **Project Title** | AI-Powered Industrial Safety & Surveillance System |
| **Team Size** | 6 members — 1 AI/ML engineer + 5 software engineers |
| **Team Members** | [Team member names] |
| **Project Lead / AI Engineer** | [Name] |
| **Supervisor** | [Supervisor name] |
| **Date** | September 22, 2026 |
| **Version** | 1.0 (Proposal) |
| **Repository** | [AIU-SoftWave](https://github.com/AIU-SoftWave) / `graduation-draft` |

---

## Abstract

This project proposes an **AI-powered industrial safety and surveillance system** that turns existing CCTV/IP camera feeds into real-time, structured, actionable safety events — with **zero additional hardware**. A shared computer-vision pipeline detects people, vehicles, and hazards; a config-driven rules engine converts detections into safety events (restricted-zone intrusion, missing PPE, fire/smoke, proximity, worker location); and an output layer delivers those events through alerts, a risk-quantification dashboard, and an agentic-AI chatbot. The architecture is deliberately **pluggable and API-driven**: every service is an independent unit that integrates through a shared event schema, modeled on a generic, config-driven platform strategy (Siemens-oriented) rather than a siloed point solution. The scope is camera-only — no thermal cameras and no RFID/UWB/BLE/GPS tags — and is bounded by the team's real constraint of one AI engineer and five software engineers. The guaranteed MVP (person/vehicle detection → restricted-zone intrusion alerts → event schema/API → dashboard) is achievable on public datasets and a single consumer GPU, and the richer service set is phased into subsequent milestones.

---

## 1. Introduction

### 1.1 Background & Motivation

Small and mid-sized factories and warehouses in Egypt and the wider MENA region typically operate safety and security through two disconnected, manual systems:

- **Security** is reactive CCTV — footage is reviewed *after* an incident occurs, rarely in real time.
- **Operations/safety** relies on manual counts, paper logs, and siloed spreadsheets.

The consequences are well documented: delayed incident response, safety blind spots that only surface during audits or after an accident, and no unified view of what is actually happening on the factory floor.

Meanwhile, the commercial market has begun to solve this with AI video analytics (e.g., Protex AI for warehouse safety, Voxel, viAct, Gather AI for inventory). These are established solutions — but they are closed, expensive, US/EU-centric products that do not fit a generic, configurable, education-grade platform. This project targets that gap: a **generic, reusable, camera-only platform** that any facility can configure (zones, schedules, rule types) without code changes, and on which a real computer-vision learning experience can be built end to end.

### 1.2 Purpose of This Document

This proposal specifies the project's problem, objectives, scope, architecture, methodology, team plan, and timeline. It is intended to secure supervisor approval and to serve as the single alignment reference for the team through implementation.

---

## 2. Problem Statement

Factories and warehouses face three interlocking problems:

1. **Reactive safety monitoring.** Safety violations (missing PPE, intrusion into hazardous zones, work-at-height without harness, proximity to operating machinery) go unnoticed until an audit or a serious incident. Regulatory reporting — including Egypt's Labour Law No. 14 of 2025 electronic accident-reporting obligations — requires data most facilities cannot produce.
2. **No unified visibility.** Security CCTV, safety logs, and operational tracking run as separate systems that never communicate, so there is no consolidated picture of facility risk.
3. **Cost of replacing cameras.** Modern AI-ready hardware is expensive. A system that works on the **existing CCTV/IP camera infrastructure** with no added sensors is dramatically cheaper to adopt — a decisive factor for the SME market this project targets.

The project therefore asks: *Can existing RGB camera feeds be turned, purely in software and AI, into a reliable real-time safety event stream — covering detection, risk quantification, and conversational reporting — within a single shared, configurable platform?*

---

## 3. Objectives

### 3.1 High-Level Goals

- Provide facility operators with **real-time visibility** into safety and security events.
- Reduce reliance on manual monitoring and manual safety checks.
- Improve **incident detection and response time**.
- Demonstrate a **generic, reusable platform architecture** — one config-driven core, many services — rather than a one-off, single-client build.
- Deliver a working, defendable **graduation project demo** built end to end by a 1-AI + 5-software team.

### 3.2 SMART Objectives (from the project BRD)

| # | Objective |
|---|---|
| **O1** | Detect and generate an alert for a defined safety/security event (restricted-zone intrusion, with missing PPE as a stretch module) within **2–3 seconds** of occurrence, measured on recorded or live test footage. |
| **O2** | Exceed **mAP ≥ 90%** on person detection over a held-out test set, reported as precision, recall, and mAP (not a single blended accuracy figure). |
| **O3** | Deliver a working dashboard demo covering at least **2 core modules** (person/vehicle detection + intrusion alerts, PPE as stretch) by the defense date — live or replayed camera feed, alert list, and basic KPI tiles. |
| **O4** | Ship a **documented event schema** and a minimal but real raw event API, demonstrating the generic-platform design. |

---

## 4. Scope

### 4.1 Core Platform (Foundational — Always Required)

| Component | Description |
|---|---|
| **Camera-based person/vehicle detection** | One shared fine-tuned YOLO-family detector (v8/v11), reused across every module — never treated as separate ML problems. |
| **Restricted-zone intrusion alerts** | Point-in-polygon zone-breach detection with dwell/debounce filtering; deterministic geometry, no dedicated model. |
| **Central dashboard** | Live or replayed feed, active alert list, and KPI tiles; the visible face of every module. |
| **Standardized event schema + config-driven rules** | Zones, schedules, and rule types in config files — never hardcoded — so the platform is reusable across facilities. |
| **Raw event API (REST/webhook)** | Exposes detections and processed events so external systems can consume them. |

### 4.2 Service Roadmap (Phased)

**Phase 1 — Guaranteed MVP (as above):** detection → intrusion alerts → event schema/API → dashboard.

**Phase 2 — Strong green-light services (research-validated 🟢):**

| Service | Feasibility | Summary |
|---|---|---|
| PPE Compliance | 🟢 Strong data (SH17, Construction-PPE) | Detect missing helmet/vest/gloves/boots per person on existing cameras |
| Fire, Smoke & Proximity | 🟢 Feasible on RGB | Flame/smoke segmentation + worker–machine proximity; YOLOv11-seg + ByteTrack |
| Risk Quantification Dashboard | 🟢 86/100 | Exposure-normalized TRIR/DART scorecards consuming other services' events |
| Agentic AI Chatbot Layer | 🟢 93/100 | RAG/LLM interpreter of structured CV events — no model training needed |

**Phase 3 — Secondary services (research-validated 🟡, scope-reduced):**

| Service | Feasibility | Note |
|---|---|---|
| Worker Location & Zones | 🟡 Phase 1 feasible | Single-camera feasible; cross-camera re-ID is research-heavy Phase 2 |
| Access Control & Security | 🟡 Option B feasible | Tailgating/badge-count check; face recognition blocked by law + PPE occlusion |
| Work at Height & Fall Protection | 🟡 77/100 | Keep with scope reduction; tie-off verification unsolved by vision alone |
| Housekeeping & Site Conditions | 🟡 | Heuristic-first severity scoring |
| Behavioral Unsafe Act Detection | 🟡 | Data-scarce; self-built datasets; requires review |

### 4.3 Explicitly Out of Scope

- **Vehicle Safety** — rule-based stub only, no models.
- **Thermal imaging** — all services restricted to normal RGB camera feeds.
- **Hardware tags** — no RFID/UWB/BLE/GPS personnel tagging.
- **Asset/inventory tracking** — worst effort-to-reliability ratio for this team.
- **Predictive maintenance** — a different sensing and ML problem.
- **AGV/forklift autonomous routing** — a robotics/controls problem outside CV/ML scope.
- **Multi-facility deployment** — targeting a single facility (or lab mockup).
- **ERP/WMS integrations** (SAP EWM, etc.) — the client's responsibility on top of our event API.

All exclusions are deliberate scope decisions (see project BRD, Section 3.2) — not items cut for lack of time.

---

## 5. Related Work & State of the Art

### 5.1 Commercial Landscape

| Product | Relevance |
|---|---|
| **Protex AI** | CV safety platform for warehouses (PPE, forklift safety, restricted zones); top-scoring vendor in Verdantix's 2026 *Smart Innovators: Video Analytics for Safety* report. Closest commercial analogue to this project. |
| **viAct** | Construction/factory CV monitoring suite — reference catalog for service definitions. |
| **Voxel** | Workplace-safety CV platform — reference catalog for service definitions. |
| **Gather AI** | Drone/forklift-mounted CV for inventory scanning — evidence of CV feasibility on factory floors. |
| **Siemens Industrial AI Suite** | Architectural benchmark: local edge inference → unified event model → platform + partner ecosystem. We replicate the *generic core + configurable facility-specific rules* shape, not deep one-client integration. |

### 5.2 Academic & Open-Source Foundations

- **Object detection:** Ultralytics YOLOv8/v11 — the shared backbone for all detection services.
- **Multi-object tracking:** ByteTrack — persistent track IDs across frames.
- **Geometry/rules:** Shapely and Supervision PolygonZone for point-in-polygon zone logic and homography mapping to floor plans.
- **Distance/pose:** OpenCV, MediaPipe — pose estimation for work-at-height/fall detection.
- **PPE detection:** SH17 dataset ([arXiv:2407.04590](https://arxiv.org/abs/2407.04590)), Construction-PPE; P**PE-detector** ([PeerJ CS 2022](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9299268/)).
- **Restricted zones:** human-intrusion detection in hazardous areas ([JCEM 149(1) 2023](https://doi.org/10.1061/(ASCE)CO.1943-7862.0002409)); intrusion detection with improved YOLOv8.
- **Falls at height:** harness detection ([Fang et al., Automation in Construction 91 (2018)](https://doi.org/10.1016/j.autcon.2018.02.018)); skeleton-based fall detection.
- **Regional precedent:** Mohy et al. (AASTMT, Alexandria, Egypt) — deep-learning CV for construction safety compliance ([Construction Innovation](https://doi.org/10.1108/CI-04-2023-0062)); supports feasibility within the regional context.

### 5.3 Gap Addressed

Commercial products are closed, per-vendor, and expensive; academic work is per-service and siloed. This project's contribution is a **generic, config-driven, API-first platform** that demonstrates how multiple safety services share one detector, one tracking layer, one event schema, and one dashboard — an architecture-level contribution, not just a collection of detectors.

---

## 6. System Architecture

### 6.1 Shared Pipeline (all CV services)

```
RTSP camera → YOLO (fine-tuned, shared) → ByteTrack → zone/rules engine (Shapely/Supervision PolygonZone)
  → dwell/debounce filter → event schema → alerts (WebSocket/SMS) + dashboard + event API
```

### 6.2 Layers

| Layer | Responsibility |
|---|---|
| **Detection layer** | One shared fine-tuned YOLO detector; person/vehicle/object classes; pretrained + fine-tune only — never trained from scratch. |
| **Rules layer** | Config-driven zones, schedules, and rule types; point-in-polygon containment on tracked anchor points; dwell/hysteresis filtering to suppress single-frame noise. |
| **Output layer** | Structured events → real-time alerts, dashboard feed, and raw event API consumed by downstream systems (BI, ERP) and the agentic-AI layer. |

### 6.3 Key Design Principles

1. **Pluggable and API-driven** — each service is an independent unit dropped into the platform via the shared event schema.
2. **Config, not code** — zones, schedules, and rule types live in configuration, so the platform is reusable across facilities without recompilation.
3. **Reuse one detector** — the team of 1 AI + 5 software engineers is the primary shaping constraint; the fewer distinct ML problems, the higher the reliability achieved per problem.
4. **Event schema as the contract** — finalized early so the software team builds against mocked events from week one, in parallel with the AI pipeline.

### 6.4 Compute

| Purpose | Hardware |
|---|---|
| Model training | Single RTX 3090-class GPU |
| Edge inference (deployment path) | Jetson Orin-class edge device |
| Fire/smoke edge target | < 100 ms per frame |

---

## 7. Methodology

The project follows an **evidence-based research-to-implementation workflow**, already partially executed in the repository:

1. **Research Round 1** *(done)* — broad landscape scan of industrial surveillance and regulatory detection ideas.
2. **Research Round 2** *(done)* — filtered the idea space to the current 11 services and locked the scope to **RGB camera-only**; produced a full technical feasibility study per service (problem scope, provider market survey, architecture, models & data, compute, edge cases, Egypt/MENA context, feasibility verdict).
3. **Research Round 3** *(current)* — business and technical shape of the project: architecture abstractions, full pipeline overview, dependencies, architecture diagrams, factory tour, and MENA market landscape.
4. **Research Round 4** *(planned)* — extensive per-service technical research: current solutions, papers, and final technical decisions that feed implementation.
5. **Implementation Round 1** *(planned)* — build each service as an independent, API-pluggable unit.
6. **Implementation Round 2** *(planned)* — integrate all services; unit tests per service; validation on real-world settings.

**Data strategy:** train and validate on public datasets (SH17, Construction-PPE) and, if secured, lab mockup footage styled as a warehouse/distribution facility; report precision, recall, and mAP per objective O2.

---

## 8. Project Team & Responsibilities

| Role | Responsibility |
|---|---|
| **Lead / AI Engineer** | Shared detection model, dataset curation/labeling, model fine-tuning and evaluation, event schema design, agentic-AI layer. |
| **SWE 1 — Rules Engine** | Zone/rules configuration system, point-in-polygon logic, dwell filters, event generation. |
| **SWE 2 — Camera Ingestion** | RTSP stream ingestion, frame pipeline, video infrastructure, face-blurring/privacy option. |
| **SWE 3 — Dashboard** | Live/replayed feed, alert list, KPI tiles, risk scorecards. |
| **SWE 4 — Event API & Storage** | Standardized event schema, REST/webhook API, event logging and retrieval. |
| **SWE 5 — Testing & Integration** | Unit/integration tests per service, alerting (WebSocket/SMS), deployment, demo readiness. |

---

## 9. Project Timeline

Mapped to the repository's milestone plan (6 GitHub milestones):

| Milestone | Duration (approx.) | Deliverable |
|---|---|---|
| M1 — Research Round 1 | *Done* | Idea landscape scan |
| M2 — Research Round 2 | *Done* | 11 feasibility studies + finalized service set |
| M3 — Research Round 3 | In progress | Architecture, pipeline, diagrams, business overview |
| M4 — Research Round 4 | ~2 weeks | Per-service technical research, final technical decisions |
| M5 — Implementation R1 | ~6 weeks | Individual pluggable services built |
| M6 — Implementation R2 | ~4 weeks | Integration, unit tests, real-world validation, demo ready |

---

## 10. Expected Contributions & Evaluation Criteria

### 10.1 Contributions

- A **generic, config-driven platform architecture** for multi-service industrial video analytics (vs. siloed point solutions).
- A **working MVP** proving that restricted-zone intrusion alerting is achievable on standard RGB cameras with high accuracy and sub-3-second latency.
- A **documented, standardized event schema** and raw event API demonstrating the pluggable-service design.
- Feasibility-evidence-based scoping: each service with a scored, research-backed verdict, giving the team an honest, defensible roadmap.

### 10.2 Evaluation Criteria (success metrics)

| Metric | Target |
|---|---|
| Alert latency (detection → alert) | ≤ 2–3 s |
| Person detection mAP (held-out test set) | ≥ 90% |
| Dashboard modules demonstrated at defense | ≥ 2 (intrusion + detection; PPE as stretch) |
| Documented event schema + working raw event API | Demonstrable |
| Service integration | All realized services share the one event schema |

---

## 11. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| No real facility for validation | Fall back to lab mockup or public datasets (SH17, Construction-PPE); data source decision is an explicit project open item. |
| AI bottleneck (1 person) | Keep distinct ML problems minimal; reuse one shared detector across modules; split tasks so software team builds against mocked events in parallel. |
| Person↔PPE association accuracy | Start with hard-hat (+ vest) categories only; per-zone required-item configuration; confidence-threshold filtering. |
| Face-recognition legal constraints (Egypt PDLP 151/2020) | Excluded by design — Option A (face rec) blocked; Option B (count-check) used instead. |
| Performance on edge hardware | RTX 3090 for training during development; Jetson Orin target documented as the deployment path; edge latency budget set per service. |

---

## 12. References (Selected)

Primary sources; full bibliography in [`finalized_Services/General_references.md`](finalized_Services/General_references.md).

**Regulations / standards**

1. OSHA — *29 CFR Part 1904, Recording and Reporting Occupational Injuries and Illnesses.* https://www.osha.gov/laws-regs/regulations/standardnumber/1904
2. OSHA — *29 CFR 1926.501, Duty to Have Fall Protection.* https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.501
3. ISO 45001:2018 — Occupational health and safety management systems. https://www.iso.org/standard/63787.html
4. Egypt — *Labour Law No. 14 of 2025* (electronic accident reporting). https://www.ey.com/en_gl/technical/tax-alerts/egypt-enacts-new-labor-law-with-changes-affecting-employers-beginning-1-september-2025
5. Egypt — *Personal Data Protection Law No. 151 of 2020* (biometric data as special category).

**Papers & models**

6. Ahmad, H. M., & Rahimi, A. — *SH17: A Dataset for Human Safety and PPE Detection in Manufacturing Industry.* arXiv:2407.04590.
7. Ferdous, M., & Ahsan, S. M. M. — *PPE detector: A YOLO-based architecture.* PeerJ Computer Science 2022 (CHVG).
8. *Human Intrusion Detection in Static Hazardous Areas at Construction Sites: Deep Learning–Based Method.* ASCE JCEM 149(1), 2023. https://doi.org/10.1061/(ASCE)CO.1943-7862.0002409
9. Fang, W., Ding, L., Luo, H., & Love, P. E. D. — *Falls from heights: A computer vision-based approach for safety harness detection.* Automation in Construction 91 (2018). https://doi.org/10.1016/j.autcon.2018.02.018
10. Mohy, A. A., Bassioni, H. A., Elgendi, E. O., & Hassan, T. M. — *Innovations in safety management for construction sites: deep learning and computer vision.* Construction Innovation. https://doi.org/10.1108/CI-04-2023-0062
11. Yan, S., Xiong, Y., & Lin, D. — *Spatial Temporal Graph Convolutional Networks for Skeleton-Based Action Recognition.* AAAI 2018.

**Frameworks & tools**

12. Ultralytics YOLOv8/v11. https://github.com/ultralytics/ultralytics
13. ByteTrack. https://github.com/ifzhang/ByteTrack
14. OpenCV. https://opencv.org/
15. MediaPipe. https://github.com/google-ai-edge/mediapipe

**Commercial context & benchmarking**

16. Protex AI. https://www.protex.ai/
17. viAct. https://www.viact.ai/
18. Voxel. https://www.voxel.ai/
19. Siemens Industrial AI Suite. https://developer.siemens.com/industrial-ai-suite/overview.html
20. Gather AI. https://www.gather.ai/

---

*Prepared from the project BRD (BRD-2026-Q3-001), the repository README, and the finalized service research in `finalized_Services/`. Unresolved items (supervisor name, defense deadline, hardware budget, module ownership, test-data source) are marked as open items to be confirmed with the supervisor.*