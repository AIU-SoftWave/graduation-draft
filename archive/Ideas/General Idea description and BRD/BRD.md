---
brd_id: "BRD-2026-Q3-001"
title: "Automated Industrial Surveillance & Logistics System - Business Requirements Document"
status: "approved-for-development"
version: "0.3.0"
owners: ["Adham Ashraf / Team"]
---

# Business Requirements Document (BRD)

## 0. Document Control

### 0.1 Project Details
* **Project Name:** Automated Industrial Surveillance & Logistics System (working title — finalize with team)
* **Document Owner:** Adham Ashraf
* **Prepared By:** Adham Ashraf
* **Date:** 2026-07-25
* **Status:** Scope locked — ready to guide technical design

### 0.2 Document Revision History

| Version | Date | Author | Description of Change | Status |
| :--- | :--- | :--- | :--- | :--- |
| 0.1.0 | 2026-07-24 | Adham Ashraf | Initial draft — broad scope pending team discussion. | Draft |
| 0.2.0 | 2026-07-25 | Adham Ashraf | Scope narrowed and locked following Siemens benchmark research and platform-strategy discussion. MVP, vertical, responsibility split, and SMART objectives finalized. | Approved for development |
| 0.3.0 | 2026-07-25 | Adham Ashraf | Added module-specific requirements (BR-007 intrusion, BR-008 PPE) and a requirements traceability table, closing the gap left by the original "team to add module-specific requirements" placeholder. | Approved for development |

---

## 1. Introduction

### 1.1 Purpose
The purpose of this document is to specify the high-level business needs and expectations for the Automated Industrial Surveillance & Logistics System. It acts as the source of truth to align the team (and academic supervisor/stakeholders) and guide the delivery team before technical design begins. Scope has now been narrowed and agreed following team discussion — see Section 3.

### 1.2 Target Audience
* Project Supervisor(s) / Academic Evaluators
* Project Team Members
* (If applicable) Pilot Business/Factory Partner

---

## 2. Business Overview & Objectives

### 2.1 Problem Statement / Opportunity
Small and mid-sized factories/warehouses often rely on manual, disconnected systems for security monitoring (basic CCTV with human review) and operations tracking (manual inventory counts, paper logs, siloed spreadsheets). This leads to delayed incident response, safety blind spots, inventory discrepancies, and no unified visibility into facility operations. An integrated system that combines computer-vision-based surveillance with automated logistics/ops tracking could close this gap.

**Target vertical (confirmed):** distribution/logistics warehouse, or a lab mockup styled as one if a real pilot facility isn't secured. This vertical was chosen because it offers the clearest public benchmarks to compare our own numbers against (Protex AI for safety, Gather AI for inventory), and it best matches the recommended MVP below (intrusion + PPE, not inventory-heavy).

### 2.2 Business Goals
* Provide facility operators with real-time visibility into security and operational events.
* Reduce reliance on manual monitoring and manual inventory/asset tracking.
* Improve safety incident detection and response time.
* Demonstrate feasibility of a unified surveillance + ops platform as a graduation project.
* Demonstrate a generic, reusable platform architecture — not a one-off, single-client build — modeled on how Siemens separates a generic core from facility-specific configuration.

### 2.3 Business Objectives (SMART)
* **Objective 1:** Detect and generate an alert for a defined safety/security event (zone intrusion, or missing PPE if the stretch module is built) within 2–3 seconds of occurrence, measured on recorded or live test footage.
* **Objective 2:** Achieve strong detection performance on the core person/vehicle detection model, reported as precision, recall, and mAP (not one blended accuracy number) on a held-out test set — target mAP ≥ 90% for person detection under the lighting/camera conditions of the test environment.
* **Objective 3:** Deliver a working dashboard demo covering at least 2 core modules (person/vehicle detection + intrusion alerts, with PPE as a stretch third module) by the project defense date, including live or replayed camera feed, an alert list, and basic KPI tiles.
* **Objective 4:** Ship a documented event schema and a minimal working (or clearly specified) raw event API, demonstrating the generic-platform / hybrid responsibility split described in Section 3.

---

## 3. Project Scope

### 3.1 In-Scope Features & Workflows (MVP — confirmed)

| Module | Status | Notes |
|---|---|---|
| Camera-based person/vehicle detection | **In — foundation** | Everything else builds on this; reused across modules rather than treated as separate ML problems |
| Perimeter/restricted-zone intrusion alerts | **In — core MVP** | Cheapest and most demo-friendly once detection exists |
| Central dashboard (live feed, alerts, KPI tiles) | **In — mandatory** | Every other module is invisible without it |
| Standardized event schema + config-driven zones/rules | **In — architecture requirement** | Agreed in week one; zones and rule types live in a config file, not hardcoded, so the software team can build against mocked events immediately |
| Raw event API (REST/webhook) | **In — minimal scope** | Built as a real but minimal version, or at minimum documented clearly enough to demonstrate design intent at defense |
| PPE / safety compliance detection | **Stretch goal** | Second detection module if the AI person has bandwidth after intrusion detection is solid; needs custom labeling |
| Personnel/vehicle flow analytics (heatmaps, dwell time) | **Stretch / bonus** | Low-medium effort, nearly free once person-tracking exists — not core |

### 3.2 Out-of-Scope (Exclusions — confirmed, with reasoning)
* **Asset/inventory tracking (via CV and/or RFID)** — worst effort-to-reliability ratio given one AI person; high effort for low demo payoff relative to intrusion/PPE.
* **Predictive maintenance** (vibration/thermal sensor ML) — a different sensing and ML problem entirely; effectively a second project.
* **Full AGV/forklift autonomous routing and path planning** — a robotics/controls problem with safety-certification risk, outside CV/ML scope.
* **Multi-facility / multi-site deployment** — solves a fleet-management problem we don't have; we're targeting one facility (or one lab mockup).
* **Third-party ERP/WMS integrations** (e.g., SAP EWM, Manhattan Associates, Fishbowl) — deliberately excluded. This is the client's responsibility to build on top of our event API (see Section 5.1, BR-005), not ours to build. High integration effort, low CV/ML learning value, and only justifiable with a real client and system to integrate against, which we do not have secured.

*All exclusions above are deliberate scope decisions made for reasons that remain valid — not items cut due to running out of time.*

---

## 4. Key Stakeholders

| Role | Name / Department | Project Responsibility / Impact |
| :--- | :--- | :--- |
| **Project Sponsor / Supervisor** | [Insert supervisor name] | Final sign-off, academic evaluation. |
| **Product Owner** | Adham Ashraf | Scope definition and priority management. |
| **Lead Engineer / AI** | Adham Ashraf | Detection model (person/vehicle, optional PPE), event schema design. |
| **Software Team (4–5 members)** | [Insert names] | Rules engine, dashboard, camera ingestion/infra, event API — build against mocked events from week one. |

---

## 5. Business Requirements

### 5.1 Functional Requirements (High-Level)
* **BR-001:** The system must detect and classify people and vehicles within camera coverage zones.
* **BR-002:** The system must generate real-time alerts for defined events — at minimum, unauthorized zone entry; missing PPE if the stretch module is built.
* **BR-003:** The system must log detected events with timestamp, zone, event type, and confidence score for later review, using a single standardized event schema shared across all modules.
* **BR-004:** The system must provide a dashboard displaying a live or replayed camera feed, active alerts, and basic KPIs (e.g., alert count by type, alerts over time).
* **BR-005:** The system must expose both raw detections and processed events via an API (REST and/or webhook), so that any client-side system (custom BI, ERP, or otherwise) can consume them without our team building that specific integration. This is the boundary of our platform's responsibility — see the Platform Responsibility Split reference deck for the full breakdown.
* **BR-006:** Zone definitions and active rule types must be configurable via a config file or settings screen — never hardcoded — so the same core platform can, in principle, be reused across facilities without code changes.
* **BR-007 (Intrusion module — module-specific):**
  - Zones must be definable as polygons drawn or specified over a fixed camera frame (a list of x/y coordinates in config), not fixed in code.
  - An intrusion event fires when a detected person's bounding box (or a defined reference point, e.g., foot position) enters a zone flagged as restricted.
  - Each zone must support its own active/inactive schedule (e.g., a loading-bay zone that's only restricted outside working hours), if time allows — otherwise zones default to always-active for MVP.
  - Minimum confidence threshold for a person detection to count toward an intrusion event must be configurable (default proposed: 0.6), not hardcoded.
* **BR-008 (PPE module — stretch, module-specific):**
  - The PPE checklist per zone must be configurable (e.g., "hard hat" required in Zone A, "hard hat + vest" required in Zone B).
  - A PPE violation event fires only when a person is detected without a required item with confidence above a configurable threshold (default proposed: 0.6), to avoid flooding the dashboard with low-confidence false positives.
  - At MVP/stretch scope, the PPE item list is limited to hard hats (and vests if time allows) — other PPE categories (gloves, eye protection, etc.) are explicitly out of scope for this project.

### 5.1a Requirements Traceability

| Requirement | Maps to MVP module (Section 3.1) |
|---|---|
| BR-001, BR-003, BR-004, BR-006 | Core platform — always required |
| BR-002, BR-007 | Intrusion alerts |
| BR-008 | PPE (stretch only — not required if PPE is cut) |
| BR-005 | Event API |


### 5.2 Non-Functional Requirements
* **Performance:** Real-time alerts should be generated within 2–3 seconds of the triggering event.
* **Accuracy:** Core detection model performance reported as precision, recall, and mAP — target mAP ≥ 90% for person detection on the test dataset, not a single blended "accuracy" figure.
* **Security:** Video/data must be access-controlled; a configurable face-blurring/redaction option must be available on the video pipeline for privacy compliance.
* **Availability:** ≥ 95% uptime during the demo/testing period.
* **Scalability:** Support at least 1 concurrent camera stream for the defense demo; document (but do not necessarily build) the path to supporting more.

---

## 6. Constraints, Assumptions, and Dependencies

### 6.1 Constraints
* **Timeline:** Final delivery required before [insert graduation/defense deadline].
* **Budget:** Limited to student/team budget — hardware choices (cameras, edge devices) must stay within [insert budget cap, if any].
* **Team composition:** 1 AI/ML person, 5 software people. This is the primary shaping constraint on scope — see Section 3. The AI person's real bottleneck is the collect → label → test → relabel loop on real footage, not model-writing itself, so the number of distinct things asked of the model is deliberately kept small (one shared person-detection base reused across intrusion and PPE modules).

### 6.2 Assumptions
* Team will have access to a test environment — a real facility, a lab mockup styled as a warehouse, or a public dataset if neither is available (test-data source still to be finalized — see Section 7 open items carried from prior discussion).
* Supervisor/stakeholder feedback will be available within a reasonable turnaround during review meetings.
* The event schema is finalized in week one so the software team can build against mocked events without waiting on the AI pipeline.

### 6.3 Dependencies
* Availability of camera hardware / test footage for model training and validation.
* Access to compute resources (edge device or cloud GPU) for model training and inference.
* *[Any pilot business/factory partnership, if pursued]*

---

## 7. Glossary & References

### 7.1 Glossary of Terms
* **BRD:** Business Requirements Document
* **CV:** Computer Vision
* **PPE:** Personal Protective Equipment
* **MVP:** Minimum Viable Product
* **RFID:** Radio-Frequency Identification
* **AGV:** Automated Guided Vehicle

### 7.2 References

**Project Documentation**
* [Link to Project Charter / Wiki Page]
* Project Master Overview (MD + PPTX) — full consolidated reference covering the idea, Siemens benchmark, platform strategy, and service offering.

**Commercial CV Surveillance / Safety Platforms (competitive context)**
* [Protex AI](https://www.protex.ai/) — computer vision safety platform for warehouses; PPE, forklift safety, restricted-zone monitoring; top-scoring vendor in Verdantix's 2026 Smart Innovators: Video Analytics for Safety report.
* [Gather AI](https://www.gather.ai/) — drone- and forklift-mounted computer vision for continuous warehouse inventory scanning, replacing manual cycle counts.
* [Hellbender](https://www.hellbender.ai/) — standalone AI camera products for industrial vision (released as own-brand hardware in June 2026).

**Industrial Machine Vision Hardware/Software Vendors**
* [Cognex](https://www.cognex.com/) — industrial machine vision cameras and software (defect inspection, barcode reading, 3D imaging).
* [Omron](https://automation.omron.com/) — integrated machine vision + robotics + factory automation ecosystem.
* [Keyence](https://www.keyence.com/) — machine vision systems for inspection and measurement.
* [Zebra Technologies](https://www.zebra.com/) — enterprise asset tracking, barcode/RFID scanning, warehouse vision.
* [Teledyne DALSA](https://www.teledynedalsa.com/) — industrial imaging sensors and vision systems.

**Warehouse/Facility Security Camera Systems**
* Overview of commercial warehouse surveillance options: [8 Best Warehouse Security Cameras for Business in 2026](https://accessprofessionals.com/warehouse-security-cameras-2026/)

**Open-Source CV Frameworks & Tools (for reference/build)**
* [Ultralytics YOLOv8/v11](https://github.com/ultralytics/ultralytics) — real-time object detection.
* [OpenCV](https://opencv.org/) — general-purpose computer vision library.
* [ByteTrack](https://github.com/ifzhang/ByteTrack) — multi-object tracking.
* [MediaPipe](https://github.com/google-ai-edge/mediapipe) — pose estimation, useful for fall/safety detection.
* [Roboflow](https://roboflow.com/) — dataset labeling/training pipeline for custom CV models.

**Industry Trend Reports (2026, for problem framing / literature review)**
* [Enterprise Computer Vision in 2026: Industry 4.0 Guide](https://www.yotec.net/enterprise-computer-vision-2026/) — deployment patterns, KPIs, and compliance considerations across industries.
* [Industrial vision trends ops teams need to track in 2026](https://www.marketscale.com/industries/industrial-iot/industrial-vision-sector-expands-across-automation-robotics-and-ai-driven-inspection) — OT security considerations relevant to networked camera/sensor infrastructure.

**Siemens (architecture & business-model benchmark)**
* [Siemens Industrial AI Suite](https://developer.siemens.com/industrial-ai-suite/overview.html) — local inference, unified event model, and platform+partner ecosystem used as the architectural benchmark for this project. Deep integration with any one client's ERP/WMS (SAP or otherwise) is explicitly not what we're replicating — see Section 3.2.

---

## 8. Still Open — Carried Forward for Team Sign-Off

The items below remain genuinely open and should be resolved at the next team meeting, now that the rest of the scope is locked:

1. Test-data source — real facility, lab mockup, or public dataset.
2. Supervisor name and review cadence (Section 4/6.1).
3. Graduation/defense deadline and any hardware budget cap (Section 6.1).
4. Module ownership assignment across the 5 software team members (Section 4).
5. Exact concurrent-stream target beyond the single-stream demo minimum (Section 5.2).

---
*Version 0.3.0 — scope narrowed and locked following the BRD, Brief, Siemens research, and platform-strategy discussion; module-specific requirements (BR-007, BR-008) added. References to external companies reflect publicly available information as of July 2026, for internal discussion only.*