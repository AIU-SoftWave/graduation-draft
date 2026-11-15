# AI-Powered Industrial Safety & Surveillance System

## 1. Idea

### 1.1 What the project is

The project turns existing CCTV/IP camera feeds into **structured, real-time safety and security events** — without adding thermal cameras, wearable tags, or other sensing hardware. A shared computer-vision pipeline detects and tracks people; a configurable rules layer interprets what they are doing relative to the facility's zones and rules; and a common event schema carries the result to an operator interface and an AI assistant.

This early version focuses on four services:

| Service | What it does | Primary output |
|---|---|---|
| **PPE compliance** | Checks whether each visible worker is wearing the PPE required in that zone | `ppe.violation` event with evidence |
| **Housekeeping & site conditions** | Flags spills, blocked aisles/exits, and improper storage against a zone baseline | `housekeeping.*` events with severity |
| **Access control & security** | Detects tailgating and after-hours access using person counts and optional badge events — no face recognition | `access.*` events |
| **Agentic AI assistant** | Explains events, answers safety questions, and drafts reports from structured data and a regulatory corpus | Answers, explanations, report drafts |

### 1.2 Scope boundaries

In scope: the four services above, a shared detection/rules pipeline, an event API, an operator interface, and the assistant.

Out of scope: thermal imaging, RFID/UWB/BLE/GPS tags, face recognition, autonomous access denial or machinery shutdown, multi-site deployment, and ERP/WMS integration.

---

## 2. Motivation

Small and mid-sized factories and warehouses find safety and security violations after the fact, and the AI tools that could change that are closed, expensive, and built for other markets. Three problems sit behind this.

### 2.1 The problem

| Problem | What happens today | Consequence |
|---|---|---|
| **Reactive safety and security monitoring** | Missing PPE, blocked aisles or exits, and tailgating go unnoticed until an audit or a serious incident. | Delayed response; regulatory and audit evidence most facilities cannot produce consistently. |
| **No unified visibility** | CCTV, safety logs, access-control events, and operational tracking run as separate systems that never communicate. | No consolidated picture of facility risk; managers cannot compare zones, shifts, or crews. |
| **Cost of upgrading** | AI-ready hardware is expensive; tag- or thermal-based systems add per-worker cost. | A software-only system on existing cameras is far cheaper to adopt, which decides the outcome for the target market. |

### 2.2 The gap in current solutions

Commercial platforms such as Protex AI, viAct, Voxel, and Gather AI prove that camera-based safety analytics works, but they are closed, per-vendor, and expensive. Academic work is usually per-service and siloed. Few offer a generic platform where several safety services share one detector, one tracker, one event schema, and one operator interface. That architecture is this project's contribution.

### 2.3 Why it matters

- **Safety:** earlier detection means earlier response, before a violation becomes an injury.
- **Compliance:** the system produces the records that OSHA 29 CFR 1904, ISO 45001, and Egyptian labour and data-protection law expect.
- **Access:** small facilities can adopt it using cameras they already own.
- **Learning:** the team builds a full computer-vision stack end to end, from model and pipeline to interface and reporting, in a scope achievable within one academic cycle.

### 2.4 Why these four services

| Service | Why it is included |
|---|---|
| **PPE compliance** | A frequent, visible safety rule with strong open datasets; it demonstrates that the platform can evaluate a per-person condition, not just presence. |
| **Housekeeping** | A common warehouse hazard (spills, blocked exits, bad storage) that is currently found by periodic inspection; it shows the platform can assess site conditions, not only people. |
| **Access control** | Adds the security dimension and proves the same event pipeline can combine camera counts with an external badge signal — without biometric identity. |
| **Agentic AI** | Turns raw events into usable management information: explanations, answers, and report drafts. It is the layer that makes the platform valuable beyond an alert list. |

Together they cover **worker safety, site conditions, site security, and management intelligence** — a coherent early product slice.

### 2.5 Why now

- **Regulatory pull:** Egypt's Labour Law No. 14 of 2025 introduces electronic accident and occupational-illness reporting, retention requirements, and near-miss duties.
- **Privacy expectations:** Egypt's Personal Data Protection Law treats biometric data as a special category; avoiding face recognition lowers adoption risk.
- **Existing infrastructure:** most target facilities already have cameras, so the marginal hardware cost is near zero.
- **Open models:** pretrained detectors, trackers, and LLMs make a small-team build feasible without training from scratch.

---

## 3. Methodology

### 3.1 Research design

The project follows a design-science cycle: **requirements → artifact → evaluation → refinement**. Research Rounds 1 and 2 are complete (problem landscape and per-service feasibility). This report covers the early build plan for the four selected services.

### 3.2 Development method

1. **Contract first.** Freeze the event schema and configuration format before service work; build the interface against synthetic events.
2. **Vertical slice first.** One camera → detection → rule → event → interface, before adding services.
3. **Service isolation.** Each service is a rule module + configuration block + tests. It does not modify the platform core.
4. **Iterative delivery.** Build one service at a time, evaluate it, then integrate.
5. **Measure, don't assume.** Each service ships with a confusion matrix, latency measurement, and documented limits.

### 3.3 Data and models

| Area | Approach |
|---|---|
| **Shared detection** | Pretrained YOLO-family detector, fine-tuned where needed; ByteTrack for persistent IDs. No training from scratch. |
| **PPE** | Fine-tune on open datasets (SH17, Construction-PPE, CHVG); associate each PPE item with the correct person. |
| **Housekeeping** | Fine-tune a detector on self-collected footage for three zone types: walkway, material staging, near-exit/equipment; compare against a stored baseline. |
| **Access control** | Reuse the person detector/tracker and line-crossing counts; optional badge/turnstile event stream. No new dataset and no biometric model. |
| **Agentic AI** | Pretrained LLM + retrieval over OSHA 1926 and facility SOPs; no model training. Structured events only — no raw video. |

### 3.4 Evaluation method

- **Unit tests** on rule logic with synthetic tracks and zones.
- **Golden-clip regression** on fixed footage with expected events.
- **Contract tests** for the event schema and API.
- **Field validation** on recorded and live footage; per-class precision/recall and confusion matrix.
- **Latency tests** for frame-to-alert timing.
- **Usability walkthrough** with an operator acknowledging and tracing an alert.

### 3.5 Proposed stack

Python, FastAPI, Ultralytics YOLO, ByteTrack, OpenCV/Shapely, PostgreSQL, React, Docker; LangGraph + pgvector + a hosted LLM for the assistant. Edge inference on a Jetson Orin-class device or a local GPU.

---

## 4. Functional Requirements (FR)

### 4.1 Platform

| ID | Requirement |
|---|---|
| **FR-01** | The system shall ingest live RTSP/IP streams and recorded video files. |
| **FR-02** | The system shall detect and track people using a shared detector and tracker. |
| **FR-03** | The system shall support zones, schedules, and rule thresholds through validated configuration, without code changes. |
| **FR-04** | The system shall emit every service result as a schema-validated event with timestamp, camera, zone, confidence, rule, model version, and evidence. |
| **FR-05** | The system shall store events and allow filtering by service, type, severity, time, camera, and status; operators shall be able to acknowledge or reject an event. |
| **FR-06** | The system shall provide an operator interface with live/replayed video, an alert queue, evidence, and zone overlays. |
| **FR-07** | The system shall expose a REST API and webhook for external event consumption. |

### 4.2 PPE compliance

| ID | Requirement |
|---|---|
| **FR-08** | The system shall detect required PPE items and associate each item with the correct person. |
| **FR-09** | The system shall evaluate a per-zone PPE checklist and emit a violation event when a required item is missing. |
| **FR-10** | The system shall require temporal confirmation and attach an evidence frame; it shall mark the result uncertain when occlusion or confidence prevents a reliable decision. |

### 4.3 Housekeeping & site conditions

| ID | Requirement |
|---|---|
| **FR-11** | The system shall monitor configured zones for spills, blocked aisles/exits, and improper storage. |
| **FR-12** | The system shall compare the observed zone state against a stored baseline/reference for that zone type. |
| **FR-13** | The system shall assign a configurable severity and route low/medium events to the queue and high-severity events to an immediate alert, with evidence. |

### 4.4 Access control & security

| ID | Requirement |
|---|---|
| **FR-14** | The system shall count persons crossing a defined choke point within a configurable time window. |
| **FR-15** | The system shall compare the count with badge/turnstile events when available, or apply time-window authorization rules when they are not. |
| **FR-16** | The system shall emit tailgating, after-hours, or unauthorized-access events; it shall not perform face recognition or store biometric templates in the MVP. |

### 4.5 Agentic AI assistant

| ID | Requirement |
|---|---|
| **FR-17** | The assistant shall consume structured events and configuration; raw video shall not be required. |
| **FR-18** | The assistant shall answer natural-language questions about events and explain why a specific alert fired. |
| **FR-19** | The assistant shall draft incident summaries and reports with citations to event records and the regulatory/SOP corpus. |
| **FR-20** | The assistant shall verify citations before returning an answer, flag insufficient evidence, and enforce the same role-based data access as the operator interface. |

---

## 5. Non-Functional Requirements (Non-FR)

| ID | Requirement | Target |
|---|---|---|
| **NFR-01** | **Performance:** end-to-end alert latency; inference rate; interface update | 2–3 s end-to-end; ≥ 15 FPS per stream; interface updates < 1 s |
| **NFR-02** | **Accuracy:** person detection and per-service quality | Person mAP ≥ 90% on a held-out set; precision/recall and a per-class confusion matrix reported for every service |
| **NFR-03** | **Privacy:** no biometric identity; redaction; retention | No face recognition in MVP; redaction applied before storage when enabled; documented retention limits |
| **NFR-04** | **Security:** access control and data protection | Role-based access (viewer/operator/EHS manager/admin), TLS, encryption at rest, audit log of video and configuration access |
| **NFR-05** | **Reliability:** uptime and graceful degradation | ≥ 95% uptime during the demo; store-and-forward during connectivity loss; camera-offline events; no silent failure |
| **NFR-06** | **Explainability:** traceability of every event | Camera, zone, rule, confidence, model version, and evidence recorded; data-quality statement on reports |
| **NFR-07** | **Maintainability:** configuration and contract stability | New zone/rule by configuration only; versioned event schema; unit, golden-clip, and contract tests |
| **NFR-08** | **Scalability:** demo and growth path | At least one concurrent stream for the demo; documented path to multiple streams; API decoupled from inference |
| **NFR-09** | **Usability:** operator workflow | An operator can find, understand, and acknowledge an alert without developer help |
| **NFR-10** | **Compliance:** regulatory and records | Supports Egypt Labour Law No. 14/2025 reporting needs, PDPL privacy expectations, and ISO 45001-style performance evaluation; 5-year event metadata retention |

---

## 6. Assumptions

The plan assumes a **pilot factory or warehouse that already has a working CCTV/IP camera installation**. The project adds software and, where needed, a small edge device; it does not assume a greenfield site or new camera hardware.

| Area | Assumption | Implication |
|---|---|---|
| **Site and cameras** | The facility already has fixed RGB cameras covering the main work areas, entrances, and aisles. Streams are available via RTSP directly or through an NVR/encoder. | No camera purchase for the MVP; camera placement is fixed by the facility. |
| **Camera quality** | Most cameras are 1080p at 15–25 FPS; some may be lower resolution, badly aimed, dirty, or obstructed. | Detection quality varies by zone; coverage gaps must be reported, not hidden. |
| **Network** | Cameras and the edge node are on the same local network; internet access may be intermittent. | Edge inference and store-and-forward are required; the cloud is not on the critical alert path. |
| **Lighting and environment** | Mixed indoor/outdoor lighting, day and night shifts, dust, glare, and occlusion are expected. | Models must be validated on site footage; clean benchmark results are not enough. |
| **Zones and layout** | The facility can provide a floor plan or allow the team to draw zones on camera views; the layout may change over time. | Zones are configurable; a moved camera or changed layout requires re-drawing. |
| **PPE** | Workers are required to wear at least a helmet and hi-vis vest in the monitored zones; PPE may be partially occluded or seen from behind. | The MVP covers helmet and vest; other PPE classes are a stretch; person-to-item association is the main risk. |
| **Housekeeping** | Monitored zones have a "normal" state that can be captured as a baseline; some clutter is normal. | A baseline is captured per zone; severity thresholds need site tuning. |
| **Access control** | At least one controlled entry point exists. Badge or turnstile data may be available, but is not guaranteed. | Tailgating cross-check is best-effort; time-window rules work without badge data. |
| **Agentic AI** | Structured events and facility SOPs exist; internet/API access is available for the LLM. | The assistant works on events, not raw video; an Arabic corpus may be limited. |
| **Data and privacy** | The facility permits recording and provides worker notice; no biometric data is collected. | Redaction and retention controls are required; face recognition remains out of scope. |
| **Team and time** | One AI engineer and five software engineers, working part-time over one academic cycle. | Scope is limited to four services; remaining work is deferred if time slips. |
| **Hardware** | One RTX 3090-class GPU is available for training; one Jetson Orin-class or local GPU is available for edge inference. | Training is offline; inference is quantized for the edge device. |
| **Deployment** | Single site, single backend, no multi-site management. | No fleet orchestration or tenant isolation in the MVP. |
| **Test data** | The team can record footage on site and use public datasets for pretraining. | Labeled site data may be limited; the evaluation must state this. |

**What is not assumed:** new cameras, complete camera coverage, clean lighting, labeled site data, badge integration, or a stable network. These are treated as risks, not givens.

---

