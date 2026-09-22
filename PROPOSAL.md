# Graduation Project Proposal

## AI-Powered Industrial Safety & Surveillance System

**An AI-first, camera-only automated surveillance and safety platform for industrial and factory sites**

| Item | Value |
|---|---|
| **Project Title** | AI-Powered Industrial Safety & Surveillance System |
| **Team Members** | Adham Ashraf (Project / AI Lead), Ahmed Saleh, Mostafa Abozead, Muhammed Hany, Omar Tabanga, Omar Mokhtar |
| **Supervisor** | [Supervisor name] |
| **Date** | September 22, 2026 |
| **Repository** | [AIU-SoftWave](https://github.com/AIU-SoftWave) / `graduation-draft` |

---

## Abstract

This project proposes an **AI-powered industrial safety and surveillance system** that turns existing CCTV/IP camera feeds into real-time, structured, actionable safety events — with **no additional hardware**. A shared computer-vision pipeline detects people, vehicles, and hazards; a config-driven rules engine converts those detections into safety events (restricted-zone intrusion, missing PPE, fire/smoke, proximity, worker location); and an output layer delivers the events through alerts, a risk dashboard, and an agentic-AI assistant. The architecture is deliberately **pluggable and API-driven**: every service is an independent unit integrated through a shared event schema, modeled on a generic, config-driven platform rather than a siloed point solution. The scope is camera-only — no thermal cameras and no radio/beacon personnel tagging — which keeps the system affordable for the target market and achievable within an academic project cycle.

---

## 1. Introduction

### 1.1 Background & Motivation

Small and mid-sized factories and warehouses typically operate safety and security through two disconnected, manual systems:

- **Security** is reactive CCTV — footage is reviewed *after* an incident occurs, rarely in real time.
- **Operations/safety** relies on manual checks, paper logs, and siloed spreadsheets.

The consequences are well documented: delayed incident response, safety blind spots that only surface during audits or after an accident, and no unified view of what is actually happening on the factory floor.

Meanwhile, the commercial market has begun to address this with AI video analytics (e.g., Protex AI, Voxel, viAct, Gather AI). These are established solutions — but they are closed, expensive, and region-specific products that do not fit a generic, configurable, education-grade platform. This project targets that gap: a **generic, reusable, camera-only platform** that any facility can configure (zones, schedules, rule types) without code changes, and on which a real computer-vision learning experience can be built end to end.

### 1.2 Purpose of This Document

This proposal specifies the project's problem, objectives, scope, architecture, and implementation approach. It is intended to secure supervisor approval and to serve as the single alignment reference for the team through implementation.

---

## 2. Problem Statement

Factories and warehouses face three interlocking problems:

1. **Reactive safety monitoring.** Safety violations — missing PPE, intrusion into hazardous zones, work-at-height without protection, proximity to operating machinery — go unnoticed until an audit or a serious incident. Regulatory reporting obligations require data most facilities cannot produce.
2. **No unified visibility.** Security CCTV, safety logs, and operational tracking run as separate systems that never communicate, so there is no consolidated picture of facility risk.
3. **Cost of upgrading infrastructure.** Modern AI-ready hardware is expensive. A system that works on the **existing CCTV/IP camera infrastructure** with no added sensors is dramatically cheaper to adopt — a decisive factor for the small and mid-sized market this project targets.

The project therefore asks: *Can existing camera feeds be turned, purely in software and AI, into a reliable real-time safety event stream — covering detection, risk awareness, and reporting — within a single shared, configurable platform?*

---

## 3. Objectives

### 3.1 High-Level Goals

- **Deliver a real-time safety platform**: a working system that continuously watches camera feeds and converts what it sees into structured safety events — not just video, but actionable, timestamped alerts a facility can act on.
- **Provide direct visibility**: a central dashboard where operators see live or replayed feeds, an alert list, and a clear picture of what is happening across the facility at any moment.
- **Turn passive footage into data**: a standardized event stream that can be consumed by alerts, dashboards, and external systems — the foundation of a reusable, API-driven platform rather than a one-off prototype.
- **Support operators with an AI assistant**: an agentic conversational layer that interprets the safety events the system produces, answers questions, and helps draft reports — turning raw detections into usable management information.
- **Prove a generic, configurable architecture**: one config-driven core that any facility can adapt — zones, schedules, and rule types defined in configuration, never hardcoded — demonstrating the platform can be reused across facilities without code changes.
- **Deliver a defendable graduation demo**: a working end-to-end build that shows the concept is technically feasible, implemented by the team across the full stack — from model and pipeline to dashboard and reporting.

### 3.2 Security & Model Safety

**Platform security (edge and cloud).** The system spans edge and cloud boundaries and must treat security as a first-class design concern:

- **Access control**: video streams and event data are accessible only to authorized personnel, with role-based permissions and audit logging of who viewed what.
- **Data protection in transit and at rest**: camera and event streams encrypted end to end; stored events (and any retained footage) protected by encryption.
- **Privacy compliance**: a configurable redaction/blurring option on the video pipeline so the system can meet privacy obligations without disabling detection.
- **Boundary accountability**: a clear security model for what lives on the edge (stream ingestion, detection, immediate alerting) versus the cloud/backend (storage, dashboard, analytics), with least-privilege between them.
- **Secure configuration**: zones, schedules, and rule types are user-configurable, but configuration changes are validated and permissioned so the platform cannot be silently weakened.

**Model safety.** The person- and object-detection model is the system's primary judgment call and must be dependable:

- **Failure awareness**: the system is honest about uncertainty — detections carry confidence, and low-confidence detections are filtered rather than surfaced as false alarms.
- **False-positive / false-negative control**: alert thresholds are configurable per rule so the platform can be tuned to avoid both alarm fatigue (too many false alerts) and missed violations.
- **Robustness**: the model is validated across varying lighting, weather, and camera angles so results are consistent in real operating conditions, not just clean test frames.
- **Explainability**: alerts are traceable — each event records the camera, zone/rule, and confidence that produced it, so operators and auditors can understand *why* the system did what it did.
- **Containment by design**: high-consequence decisions (e.g., access denials, safety shutdowns) are supported by the system but kept within human control — the platform recommends, operators decide.

---

## 4. Scope

### 4.1 Services We Offer

| Service | Description |
|---|---|
| **Person / Vehicle Detection** | Shared, camera-based detection of people and vehicles — the foundation reused by every other service. |
| **Restricted / Dangerous Zone Enforcement** | Detects unauthorized presence in hazardous or restricted areas and raises intrusions automatically. |
| **PPE Compliance** | Detects workers missing required personal protective equipment (helmet, vest, and more). |
| **Worker Location & Zones** | Tracks where workers are relative to defined facility zones. |
| **Access Control & Security** | Monitors entrances for unauthorized access and tailgating at secured points. |
| **Work at Height / Fall Protection** | Monitors elevated work, harness use, and potential fall/suspension events. |
| **Fire, Smoke & Proximity** | Detects fire and smoke on standard cameras and flags dangerous worker–machine proximity. |
| **Housekeeping & Site Conditions** | Flags spills, blocked aisles, and unsafe site conditions. |
| **Risk Awareness / Quantification** | Aggregates safety events into a facility-level risk picture for managers and reporting. |
| **Agentic AI Assistant** | Conversational layer that interprets safety events, answers questions, and drafts reports. |
| **Behavioral Unsafe Act Detection** | Detects risky behaviors such as running, phone use, and smoking in hazardous areas. |

Every service is an independent, pluggable unit integrated through one shared event schema — a facility can adopt any subset without affecting the platform core.

### 4.2 Explicitly Out of Scope

- **Vehicle Safety** — rule-based stub only, no models.
- **Thermal imaging** — all services restricted to normal RGB camera feeds.
- **Hardware tags** — no RFID/UWB/BLE/GPS personnel tagging.
- **Asset/inventory tracking** — worst effort-to-reliability ratio for this team.
- **Predictive maintenance** — a different sensing and ML problem.
- **AGV/forklift autonomous routing** — a robotics/controls problem outside CV/ML scope.
- **Multi-facility deployment** — targeting a single facility (or lab mockup).
- **ERP/WMS integrations** (SAP EWM, etc.) — the client's responsibility on top of our event API.

All exclusions are deliberate scope decisions — not items cut for lack of time.

---

## 5. Related Work & State of the Art

### 5.1 Commercial Landscape

| Product | Relevance |
|---|---|
| **Protex AI** | CV safety platform for warehouses (PPE, forklift safety, restricted zones); closest commercial analogue to this project. |
| **viAct** | Construction/factory CV monitoring suite — reference catalog for service definitions. |
| **Voxel** | Workplace-safety CV platform — reference catalog for service definitions. |
| **Gather AI** | Camera-based warehouse inspection — evidence of CV feasibility on factory floors. |
| **Siemens Industrial AI Suite** | Architectural benchmark: local edge inference, unified event model, platform + ecosystem. We replicate the *generic core + configurable facility-specific rules* shape, not deep one-client integration. |

### 5.2 Academic & Open-Source Foundations

- **Object detection:** Ultralytics YOLO — the shared backbone for all detection services.
- **Multi-object tracking:** ByteTrack — persistent track IDs across frames.
- **Geometry/rules:** Shapely and Supervision PolygonZone for point-in-polygon zone logic and homography mapping to floor plans.
- **Distance/pose:** OpenCV, MediaPipe — pose estimation for work-at-height/fall detection.
- **PPE detection:** established datasets and YOLO-based detection architectures for helmet/vest/glove compliance.
- **Restricted zones:** published deep-learning approaches for human intrusion detection in hazardous areas.
- **Falls at height:** computer-vision harness detection and skeleton-based fall detection literature.
- **Regional precedent:** Egyptian research on deep-learning computer vision for construction safety compliance supports feasibility within the local context.

### 5.3 Gap Addressed

Commercial products are closed, per-vendor, and expensive; academic work is per-service and siloed. This project's contribution is a **generic, config-driven, API-first platform** that demonstrates how multiple safety services share one detector, one tracking layer, one event schema, and one dashboard — an architecture-level contribution, not just a collection of detectors.

---

## 6. System Architecture

### 6.1 Shared Pipeline (all CV services)

```
Camera stream → shared detector (YOLO family) → tracking (ByteTrack) → zone/rules engine (Shapely/Supervision)
  → dwell/debounce filter → event schema → alerts (WebSocket/SMS) + dashboard + event API
```

### 6.2 Layers

| Layer | Responsibility |
|---|---|
| **Detection layer** | One shared fine-tuned detector; person/vehicle/object classes; pretrained + fine-tune only — never trained from scratch. |
| **Rules layer** | Config-driven zones, schedules, and rule types; containment checks on tracked entity anchor points; dwell/hysteresis filtering to suppress single-frame noise. |
| **Output layer** | Structured events → real-time alerts, dashboard feed, and a raw event API consumed by downstream systems and the agentic-AI layer. |

### 6.3 Key Design Principles

1. **Pluggable and API-driven** — each service is an independent unit dropped into the platform via the shared event schema.
2. **Config, not code** — zones, schedules, and rule types live in configuration, so the platform is reusable across facilities without recompilation.
3. **Reuse one detector** — the team composition is the primary shaping constraint; the fewer distinct ML problems, the higher the reliability achieved per problem.
4. **Event schema as the contract** — finalized early so the software team can build against mocked events in parallel with the AI pipeline.

---

## 7. References (Selected)

Primary sources; full bibliography in [`finalized_Services/General_references.md`](finalized_Services/General_references.md).

**Regulations / standards**

1. OSHA — *29 CFR Part 1904, Recording and Reporting Occupational Injuries and Illnesses.* https://www.osha.gov/laws-regs/regulations/standardnumber/1904
2. OSHA — *29 CFR 1926.501, Duty to Have Fall Protection.* https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.501
3. ISO 45001:2018 — Occupational health and safety management systems. https://www.iso.org/standard/63787.html
4. Egypt — *Labour Law* (electronic accident-reporting obligations).
5. Egypt — *Personal Data Protection Law* (biometric and personal data as special category).

**Papers & models**

6. Ahmad, H. M., & Rahimi, A. — *SH17: A Dataset for Human Safety and PPE Detection in Manufacturing Industry.* arXiv:2407.04590.
7. Ferdous, M., & Ahsan, S. M. M. — *PPE detector: A YOLO-based architecture.* PeerJ Computer Science (CHVG).
8. *Human Intrusion Detection in Static Hazardous Areas at Construction Sites: Deep Learning–Based Method.* ASCE JCEM.
9. Fang, W., Ding, L., Luo, H., & Love, P. E. D. — *Falls from heights: A computer vision-based approach for safety harness detection.* Automation in Construction.
10. Mohy, A. A., Bassioni, H. A., Elgendi, E. O., & Hassan, T. M. — *Innovations in safety management for construction sites: deep learning and computer vision.* Construction Innovation.
11. Yan, S., Xiong, Y., & Lin, D. — *Spatial Temporal Graph Convolutional Networks for Skeleton-Based Action Recognition.* AAAI.

**Frameworks & tools**

12. Ultralytics YOLO. https://github.com/ultralytics/ultralytics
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

*Prepared from the project BRD, the repository README, and the finalized service research in `finalized_Services/`.*