# Round 2 — Technical Feasibility Research
## Danger / Restricted Zone Enforcement

---

## Executive Summary
Danger/Restricted Zone Enforcement detects unauthorized entry into hazardous areas — around excavators, cranes, piling rigs, concrete-pour zones, electrical infrastructure, and chemical storage — and flags missing or removed barricades. Unlike most other categories in the provider landscape, the core containment logic here is deterministic geometry, not a trained model: every commercial system reviewed (viAct, Protex AI, Voxel AI) lets a site manager draw a zone on a camera view rather than training a classifier to recognize one. This makes the category unusually cheap to reproduce: it needs the same person/vehicle detector and tracker the team likely already needs for other MVP modules, plus an open-source polygon-containment library, with no dedicated dataset or model of its own.

The one part of this problem that is genuinely hard is dynamic hazard boundaries — a crane's swing radius or a hoisting path shifts continuously and cannot be captured by a fixed polygon. Academic work on this exists but requires BIM/GPS fusion beyond a graduation-project scope; a simplified, manually parameterized version is a realistic substitute. Missing-barricade detection is a second, smaller stretch goal with a modest published accuracy ceiling (~58–74%).

**Verdict: feasible, low-cost, and a strong Round 3 candidate.** Feasibility score: 92/100.

---

## 1. Problem & Scope

### 1.1 Problem Definition
Danger/Restricted Zone Enforcement is a computer-vision safety control that continuously determines whether a person, vehicle, or object occupies a geometrically defined hazardous region ("zone") around a fixed or moving hazard source, and triggers a response when an unauthorized presence is confirmed.

Formally: given tracked entities with 2D or 3D positions and a set of zones *Z* — static polygons, or dynamic zones parameterized by machine state such as crane boom angle × swing radius — the system evaluates a containment predicate for each entity on every frame and raises an event once that predicate holds true for an unauthorized entity for longer than a dwell threshold *t_threshold*. The problem is a rules/geometry layer built on top of standard object detection and tracking, not a separate learned classification task.

### 1.2 Problem Description
**Why it matters.** Struck-by and caught-in-between incidents around heavy plant and lifting equipment are a leading cause of construction fatalities. The U.S. Census of Fatal Occupational Injuries recorded 297 crane-related fatalities between 2011 and 2017, and Singapore's Ministry of Manpower attributed 41% of reported dangerous occurrences in 2019–2021 to crane-related accidents.

**Why current controls fall short.** Physical barricades are passive and cannot alert when damaged or removed. Wearable proximity tags depend on universal worker compliance across every shift. Human spotters are limited by fatigue, blind spots, and cost. Vision-based systems have their own trade-off: Voxel AI's own materials note that camera-based detection depends on visibility, while the tag-based alternative it also offers requires every pedestrian to wear an active device — no single sensing method is free of a weakness.

**What it automates.** Continuous, 24/7 zone-breach monitoring and missing/displaced-barricade detection, with instant multi-channel alerting — replacing constant human monitoring of CCTV screens or physical site patrols.

**Value to the industrial sector.** It converts a reactive control (investigating an incident after it happens) into a proactive one (alerting before contact occurs), reduces dependence on manual supervision, and shortens the time between a hazardous entry and a corrective action.

### 1.3 What Is Detected
| Hazard source | Zone behavior | Notes |
|---|---|---|
| Excavators, piling rigs | Dynamic — follows the machine | Modeled as a moving "safety bubble" around the equipment |
| Tower/mobile cranes — swing radius | Dynamic, geometry-driven | Radius depends on boom length, configuration, and counterweight |
| Concrete pours / mixers | Time-activated static zone | Zone is active only during the pour or blast window |
| Electrical / utility infrastructure | Static, permit-linked | Best enforced with an external permit or PLC state, not geometry alone |
| Chemical storage | Static, access-control style | Vision enforces unauthorized presence; it does not detect the hazard itself (e.g., a leak) |
| Missing / removed barricades | Object-absence detection | A distinct technique from zone-breach detection — see Section 4 |

### 1.4 Input
CCTV/IP RTSP video streams are the dominant modality across every vendor reviewed. Thermal cameras extend coverage to night and low-visibility conditions. Drone feeds are used for large or hard-to-reach sites. For dynamic zones, some research fuses BIM and crane-telemetry (GPS) data to compute the moving hazard boundary rather than relying on vision alone.

### 1.5 Output
A zone-breach event (entity ID, zone ID, timestamp), a missing/displaced-barricade alert, a dwell-time violation, a categorical risk level, an audio-visual siren or strobe trigger, a dashboard log entry, and — in more mature platforms — a corrective-action workflow tied to the event.

### 1.6 Real-Time Requirement
- **Sub-second:** active dynamic hazards — crane swing, excavator bubble, forklift path.
- **1–3 seconds:** static exclusion zones — chemical storage perimeter, utility maintenance area.
- **Offline:** compliance logging, incident reconstruction, and barricade-audit trails.

---

## 2. Existing Solutions

### 2.1 Providers
| Provider | Relevant module(s) | Coverage of this problem | Deployment |
|---|---|---|---|
| **viAct** | Danger Zone Detection, Area Control, Open Edge Detection, Missing Barricade Detection, Worker Under Suspended Load, viMAC | The most complete match: excavator/crane/piling-rig exclusion zones, mobile safety bubbles, crane swing radius, chemical/spill zones, live-electrical maintenance zones, open-edge protection, and explicit missing-barrier detection | Edge device (viBox / viMAC) + cloud dashboard |
| **Protex AI** | Area Control, Vehicle Control | Restricted indoor areas (pathways, entrances, machine zones), vehicle-in-restricted-zone detection, per-zone rules for count, speed, and direction, plus permit/schedule-aware zoning | Hybrid — on-premises edge appliance + cloud |
| **Voxel AI** | Restricted-zone and vehicle-pedestrian alerts | Primarily vehicle–pedestrian proximity and restricted-zone entry in warehouses and yards | Cloud, using existing cameras |
| **Strata Worldwide** (HazardAI) | Fixed/mobile proximity vision sensors | Purpose-built exclusion-zone alarms for mining, tunneling, and port terminals — a narrower but real, named adjacent vendor | Fixed sensor units with local audio/visual alarm |

### 2.2 What Each Solution Does

**viAct.** Connects to existing RTSP/IP cameras with no new hardware. A site manager draws or demarcates zones directly in the platform — a manual configuration step, not a training step. For moving machinery, the zone follows the equipment as a "virtual safety bubble." A separate Missing Barricade Detection module continuously scans for absent, displaced, or damaged barricades, guardrails, or tape around floor edges, pits, and openings. viAct's own case studies report a 59% drop in unauthorized crane-zone entries and a 65% reduction in barricade-related violations after deployment — figures that are **claimed by viAct and not independently verified**.

**Protex AI.** Uses pretrained models for people, vehicles, and PPE, combined with a configurable rules engine. Protex states explicitly that no retraining is required to add or change a restricted zone. It can also ingest external data — shift rosters, permit status, or PLC machine state — so a zone can open automatically during a scheduled maintenance window instead of staying permanently restricted. This permit-aware zoning is a more advanced pattern than a static polygon.

**Voxel AI.** Focuses more on vehicle-pedestrian interaction than static hazard-zone enforcement, but restricted-zone-entry alerting is part of the same platform, running on existing camera infrastructure with a stated 48-hour deployment timeline.

---

## 3. Existing System Architecture

### 3.1 Pipeline
```
RTSP / IP camera stream
        ↓
Object detection (YOLO-family — person, vehicle, machinery)
        ↓
Multi-object tracking (ByteTrack — persistent IDs)
        ↓
Zone containment test (point-in-polygon on the tracked entity's anchor point)
        ↓
Dwell-time / hysteresis filter (suppresses single-frame noise)
        ↓
Zone-state check (is this zone currently active — permit/schedule-aware?)
        ↓
Alert dispatch (siren/strobe, SMS/webhook, dashboard log)
```
For dynamic zones (crane swing radius, hoisting path), the polygon is recomputed each cycle from machine geometry — boom angle and radius, or load position — before the containment test runs.

### 3.2 Confirmed Building Blocks
Roboflow's open-source **Supervision** library ships a `PolygonZone` class built for exactly this task: define a polygon, wrap a tracker such as `ByteTrack`, and call `polygon_zone.trigger(detections)` each frame to get a live containment result and count. This is functionally the same containment step every commercial vendor above implements internally. Supervision also ships `LineZone` for crossing detection and a `time_in_zone` utility for dwell logic, is MIT-licensed, and has over 38,000 GitHub stars and 1 million-plus monthly PyPI downloads.

### 3.3 Minimum Architecture to Reproduce Core Functionality
1. **RTSP reader** — OpenCV or GStreamer.
2. **Detector** — pretrained YOLO11 or YOLOv8, optionally fine-tuned on construction-vehicle classes.
3. **Tracker** — ByteTrack, via Supervision.
4. **Zone engine** — `sv.PolygonZone` for static zones, plus a small module to recompute polygons for dynamic zones from a manually entered boom angle/radius.
5. **Dwell filter** — require *N* consecutive frames or *t* seconds of containment before firing an alert.
6. **Alert layer** — WebSocket or webhook push to a dashboard.

Unlike PPE compliance or ergonomics modules, this problem does not require its own trained model. Zone containment is deterministic geometry running on top of a detector and tracker the team likely needs anyway for other modules — the single largest feasibility advantage of this category relative to most others in the provider landscape.

---

## 4. Models & Algorithms

No dedicated "restricted-zone" neural network exists in the literature; zone logic is geometric, not learned. Research instead focuses on the shared detector/tracker, and on the genuinely harder sub-problem of missing-barricade detection.

### 4.1 Detector Architecture — Technical Breakdown
The detector shared by every module in this project (this one included) is a single-stage YOLO-family network. Its internal architecture, consistent across the YOLOv8/YOLO11 generations used in the reviewed literature, is:

| Element | Description |
|---|---|
| **Task** | Multi-class object detection (person, vehicle, machinery) |
| **Backbone** | A CSPDarknet-style backbone built from `Conv` layers and `C2f` (YOLOv8) / `C3k2` (YOLO11) blocks for feature extraction, followed by an `SPPF` (Spatial Pyramid Pooling – Fast) module that aggregates multi-scale spatial context |
| **Neck** | A combined Feature Pyramid Network (FPN, top-down semantic propagation) and Path Aggregation Network (PAN, bottom-up detail propagation), fusing features across scales |
| **Head / decoder** | An anchor-free, decoupled detection head — separate classification and bounding-box regression branches — which removes the need for hand-tuned anchor boxes and is what the "decoder" of a YOLO model refers to |
| **Pretrained** | Yes, on COCO (80 classes) |
| **Fine-tuned** | Optional, on construction-vehicle/person classes for this project |
| **Trained from scratch** | No |
| **License** | Open source (AGPL-3.0), or a commercial license via Ultralytics |

This is a convolutional, anchor-free architecture — not a transformer/decoder-based detector such as DETR or RT-DETR. A transformer-based alternative (RT-DETR) exists and is used in some adjacent construction-safety research, but the YOLO family remains the dominant choice in every intrusion/zone-detection paper reviewed for this document, primarily for its inference-speed advantage on edge hardware. *(Architecture description: confirmed, consistent with Ultralytics' own YOLO11/YOLOv8 documentation and technical descriptions cited in the reviewed literature.)*

### 4.2 Detector Performance in the Reviewed Literature
| Study | Detector | Reported result | Confidence |
|---|---|---|---|
| "Human Intrusion Detection in Static Hazardous Areas at Construction Sites" (*Journal of Construction Engineering and Management*, 2023) | YOLOv5 + posture/direction rules + an intrusion rule base | Precision 96.05%, recall 90.05% | Confirmed by paper |
| Wang, S., "Research on intrusion detection of personnel in hazardous areas based on improved YOLOv8" (IEEE ITAIC, 2025) | Improved YOLOv8 | Directly on-topic — hazardous-area personnel intrusion — but detailed metrics were not available in the accessible abstract | No reliable metrics found |
| "Real-time efficiency of YOLOv5 and YOLOv8 in human intrusion detection across diverse environments" (*ScienceDirect*, 2025) | YOLOv5 vs. YOLOv8 comparison | YOLOv8's confidence scores were found more reliable than YOLOv5's for real-time intrusion detection | Confirmed by paper |
| KD-YOLO — mine personnel hazardous-zone entry detection (*ScienceDirect*, 2024) | Modified, lightweight YOLOv8 | 13.3% fewer parameters and 56.7% fewer FLOPs than base YOLOv8, targeting low-light, dusty mine conditions | Confirmed by paper |

### 4.3 Missing Barricade Detection — A Genuinely Harder Sub-Problem
Chian, Fang, Goh & Tian, "Computer vision approaches for detecting missing barricades" (*Automation in Construction*, 131:103862, 2021), the founding paper on this exact sub-problem, compares a Masks Comparison Approach against a Missing Object Detection Approach, which treats a missing barricade as its own detectable target. The Missing Object Detection Approach performed better, but average precision was only 57.9%, with 73.6% recall — a meaningfully harder and less mature problem than standard PPE or vehicle detection. A 2025 follow-up in the *Journal of Civil Structural Health Monitoring* proposes a 3D Sequential-Siamese-U-Net to improve on this baseline; the paper confirms an accuracy gain but does not state exact figures in its abstract, so improved numbers are **not confirmed** here.

### 4.4 Dynamic Zone Geometry — Crane Swing and Hoisting
A 2025 study on hoisting-scenario intrusion detection identifies the core weakness of most existing systems directly: they require a safety manager to manually specify hazard-area coordinates, which cannot keep pace with a boundary that shifts continuously as a crane slews and a load moves. A related 2022 study fuses BIM with computer vision to identify a crane's load fall zone dynamically, reporting 99.93–100% F1 accuracy detecting BIM objects and a mean position error of 13.2 cm in a one-hour on-site test. This confirms that BIM-fused dynamic zoning is achievable, but it adds meaningful engineering complexity beyond a fixed polygon.

**Conclusion.** Roughly 90% of this problem's ML requirement is met by a pretrained, lightly fine-tuned detector and an off-the-shelf tracker. The two components that would require genuine model work if pursued in full — automatic missing-barricade detection, and fully automatic dynamic-zone recalculation for cranes — can both be descoped for an MVP (Section 16).

---

## 5. Data Feasibility

### 5.1 No Dedicated "Zone" Dataset Exists — and None Is Needed
Every vendor reviewed configures zones by having a site manager draw a polygon on a camera view: Protex AI states no retraining is required to add a restricted zone, and viAct's own product description has users "draw/demarcate danger zones." Zone definition is a one-time manual calibration step per camera, not a labeled-data problem — removing what is normally the largest cost driver in a computer-vision MVP.

### 5.2 Datasets Needed for the Shared Detector
The datasets below were gathered from real construction-site photography and video-frame extraction, then bounding-box annotated by their respective communities — either the original academic authors or contributors on Roboflow Universe's public annotation platform.

| Dataset | Content | Source | License |
|---|---|---|---|
| Roboflow Universe — Heavy Equipment Dataset | Excavators, bulldozers, dump trucks, loaders | Excavator Sampling workspace | Open Source Dataset (Roboflow) |
| Roboflow Universe — Excavators Dataset (RF100 benchmark) | Excavators, trucks, wheel loaders | Originally created by Mohamed Sabek (MSc, Arizona State University); part of the Intel-sponsored RF100 benchmark | Open |
| Public PPE/hard-hat datasets on Roboflow Universe | Helmet/no-helmet, vest/no-vest, person | Multiple public workspaces | Public domain / open |

### 5.3 Missing-Barricade Dataset Gap
No public benchmark dataset specifically for missing or displaced barricades was found. Both academic papers on this sub-problem appear to use in-house, site-specific image sets rather than a released public dataset — a genuine data gap if the team pursues missing-barricade detection beyond the MVP.

### 5.4 Annotation Difficulty
- **Zones:** none — manual UI configuration, no annotation effort.
- **Detector fine-tuning:** standard bounding boxes, low-to-medium effort with tools such as CVAT or Label Studio.
- **Missing-barricade detection (stretch goal):** medium-to-high effort, since it requires a "should exist but does not" reference frame rather than a standard object box.

---

## 6. Pretrained vs. Training From Scratch
| Component | Pretrained available | Fine-tuning required | From scratch required |
|---|---|---|---|
| Detector (YOLO11 / YOLOv8) | Yes (COCO) | Yes, on construction-vehicle/person classes | No |
| Tracker (ByteTrack) | Yes — algorithmic, no weights | No | No |
| Zone containment engine | Not applicable — deterministic geometry | No | No |
| Dynamic zone recompute (crane swing) | Not applicable | No — parametric formula from boom length/angle | Only if full BIM/GPS fusion is attempted |
| Missing-barricade detector (stretch goal) | Partially — detection backbones transfer, but the "missing object" framing is non-standard | Yes | Not fully, but the closest to needing custom modeling work |

This is one of the easiest modules in the entire provider landscape to reproduce: the differentiating logic — zone containment — requires no model at all.

---

## 7. Computational Requirements
Compute is dominated entirely by the shared detector and tracker; the zone-containment step adds negligible cost.

| Component | Scale | Approximate performance | Confidence |
|---|---|---|---|
| YOLO11 family (n → x) | 2.6M–56.9M parameters | Sub-15 ms latency on TensorRT across all variants, per Ultralytics' published benchmarks | Confirmed — Ultralytics documentation |
| ByteTrack | Algorithmic | Consistently under 5 ms per frame in community benchmarks | Reasonable inference |
| `PolygonZone` containment test | Algorithmic | Point-in-polygon check, sub-millisecond, CPU-only | Reasonable inference from the algorithm's design |

**Practical takeaway.** If the team already needs a person/vehicle detector for any other MVP module — PPE, proximity, vehicle safety — Danger/Restricted Zone Enforcement can be added on top of that same detector at essentially zero marginal inference cost.

---

## 8. Hardware Feasibility
Consistent with a typical construction-safety CV baseline: a single RTX 3090/4080-class GPU is sufficient for local fine-tuning, with an AWS g5.xlarge (A10G) instance or a rented RTX 4090 as a cloud alternative. On the deployment side, viAct's own commercial product runs this category of module on solar-powered edge boxes (viBox) and a dedicated vehicle/crane edge unit (viMAC) — confirming the workload is light enough for edge hardware such as an NVIDIA Jetson Orin Nano/NX, not only cloud GPUs.

**Verdict:** easily possible locally — the zone engine adds no hardware requirement beyond whatever detector the team is already fine-tuning.

---

## 9. Limitations and Weaknesses of Existing Solutions
- **Static-boundary bias.** Most deployed systems, and most of the reviewed literature, still rely on a manager manually drawing a fixed polygon. This works for excavators, piling rigs, and chemical storage, but is a poor fit for genuinely dynamic hazards such as crane swing radius or a moving suspended load, where the boundary should change continuously — a gap explicitly identified in the 2025 hoisting/BIM/GPS study.
- **Vision-only blind spots.** Camera-based detection depends on visibility (dust, fog, glare); tag-based alternatives require universal worker compliance. No single sensing modality is free of a real trade-off.
- **Missing-barricade accuracy is still modest.** The founding academic benchmark for this sub-problem reports only 57.9% average precision and 73.6% recall for the best-performing approach — a useful check against vendor language implying near-total accuracy.
- **Vendor outcome statistics are unverified marketing claims.** Figures such as viAct's reported 59% drop in unauthorized crane-zone entries come from vendor case studies and should be treated as claimed, not independently confirmed.
- **Zones don't validate the underlying hazard state.** A chemical-storage or electrical-maintenance zone enforced by geometry alone does not know whether the area is actually de-energized or whether a permit is active. Protex AI addresses this by ingesting external permit/PLC data — a more defensible design, but one that adds integration work beyond pure computer vision.

---

## 10. Edge Cases and Bottlenecks
| Edge case | Why it's hard | How it is typically handled | Realistic for our MVP? |
|---|---|---|---|
| Crane swing radius / hoisting path | Boundary changes continuously with boom angle and load position | BIM+GPS fusion, or CV-based boom pose estimation | Partially — a simplified manual-angle-input version is realistic; full BIM/GPS fusion is not |
| Missing/removed barricade | Barricade appearance varies (tape, cones, railings); occlusion and site changes are frequent | "Missing object" detection framing | Yes, as a stretch goal, with modest accuracy expectations (roughly 60–75%, per the published baseline) |
| Electrical/utility zone without a visual boundary cue | The hazard itself (live current) is invisible to a camera; the zone is a virtual overlay only | Permit-to-work / PLC integration | Partially — geofencing yes, hazard-state validation no, unless external systems are integrated |
| Chemical storage zone vs. actual chemical hazard | Vision enforces access, not leak or vapor detection | Combined with IoT gas sensors in industrial deployments | Partially — access control only; gas detection is out of scope for a CV-only MVP |
| Dust, glare, or weather obscuring the zone or entities | General outdoor CV degradation | High-recall thresholds; thermal cameras for low visibility | Yes, with the same mitigations used across the broader project |

**Biggest bottleneck.** Reliably recomputing a dynamic hazard boundary — crane swing or hoisting — from monocular vision alone, without dedicated crane telemetry. This is the one sub-problem in this category that approaches research-level difficulty rather than integration difficulty.

---

## 11. False Positives and False Negatives
**False positives** typically arise from a tracked point sitting exactly on a polygon edge, or from bounding-box jitter around the anchor point. The standard mitigation, consistent across both the commercial platforms and the academic literature, is to require a minimum dwell time — *N* consecutive frames or *t* seconds — before an alert fires, plus a cooldown window between repeat alerts for the same entity/zone pair.

**False negatives** typically arise from occlusion at the moment of entry, a barricade type absent from training data, or extreme distance reducing object size. Mitigation includes a lower detection-confidence threshold combined with tracker-based interpolation across short occlusions (ByteTrack's Kalman-filter prediction), and multi-camera coverage for known blind spots.

---

## 12. Detection → Safety Event
```
Person/vehicle bounding box
        ↓
ByteTrack → persistent ID
        ↓
Anchor-point extraction (bottom-center of box → ground-plane approximation)
        ↓
sv.PolygonZone.trigger() → containment result
        ↓
Zone-state check → is this zone currently active? (schedule/permit-aware, optional)
        ↓
Dwell-time filter → contained for ≥ N frames / t seconds?
        ↓
Safety event fired → e.g. "UNAUTHORIZED_ENTRY_EXCAVATOR_ZONE_04"
        ↓
Alert dispatch → siren, dashboard, log
```
For dynamic zones, an additional step recomputes the polygon from current machine geometry before the containment test runs each cycle.

---

## 13. Real-World Deployment
Both commercial leaders reviewed use a hybrid model. Protex AI runs an on-premises edge compute appliance connected to existing cameras, with cloud-side dashboards and analytics. viAct runs dedicated edge hardware — viBox for general site monitoring, viMAC specifically for vehicle/crane danger-zone enforcement — with a cloud command-center layer (viHUB). This confirms that a Jetson-class edge device paired with a lightweight cloud dashboard is a realistic, industry-consistent MVP deployment pattern.

---

## 14. Real-World Adoption

### Global / GCC
viAct's CEO, in a bylined industry article published by RoboticsAndAutomationNews (March 2026), names concrete GCC clients using its integrated safety platform — Aramco, NEOM, Sajco, Adnoc Gas, Saudi Telecom Company, ACWA Power, SABIC, and Oxagon Industrial Complex — across oil & gas, construction, and manufacturing in Saudi Arabia and the UAE. This is claimed by viAct through its own bylined article rather than independently audited, but it names verifiable organizations rather than generic marketing language. An earlier Arab News feature (December 2025) quoted viAct's co-founder describing the company as still in active discussions to enter the Saudi market. The two sources most likely reflect different points on the same adoption timeline rather than a factual contradiction. viAct's own site separately lists Saudi Arabia, UAE, Qatar, Oman, Bahrain, and Kuwait among its active regions, citing alignment with Aramco safety frameworks and NEBOSH-based EHS programmes.

### Egypt
No reliable source was found confirming a commercial deployment of an AI-based danger/restricted-zone system on an Egyptian construction site (New Administrative Capital contractors, Orascom Construction, Hassan Allam Holding, or others). This should be stated as unconfirmed rather than assumed.

What is confirmed is active academic research in Egypt on this exact problem space: the Arab Academy for Science, Technology and Maritime Transport (AAST), Alexandria, hosts a research group — Mohy, Bassioni, and Elgendi, working with Loughborough University in the UK — that published multiple papers in 2024–2025 on deep-learning and computer-vision construction safety monitoring, including a scientometric review in *Construction Innovation*, an implementation-challenges study in the *Journal of Applied Engineering Sciences*, and a full model paper in the *Journal of Information Technology in Construction*. This confirms Egyptian research-level engagement with the problem family, though field-deployment evidence was not found.

---

## 15. Open-Source Ecosystem
| Project | Function | License |
|---|---|---|
| Ultralytics YOLO11 / YOLOv8 | Detection backbone, shared with every other MVP module | AGPL-3.0 (or commercial) |
| ByteTrack | Persistent multi-object tracking | MIT |
| Roboflow Supervision | `PolygonZone`, `LineZone`, `time_in_zone`, annotators | MIT |
| Shapely | General-purpose polygon geometry (an alternative to `PolygonZone`) | BSD |

**Directly relevant tutorials.** Roboflow's blog post "Real-Time Zone Monitoring with Computer Vision" walks through building a person-in-zone detector with `PolygonZone` and a live inference pipeline. A second post, "Create Conditional Annotators with Roboflow Supervision," explicitly frames the exercise as building a danger-zone monitor, with a complete code skeleton combining `PolygonZone`, `ByteTrack`, and class-based color annotations.

---

## 16. Minimum Viable Prototype (MVP)

### Architecture
```
MP4 / RTSP input
        ↓
YOLO11m detector (pretrained; optional light fine-tune on excavator/person classes)
        ↓
ByteTrack
        ↓
sv.PolygonZone (manually drawn per camera; boom-angle slider for one dynamic-zone demo)
        ↓
Dwell-time filter (N ≥ 5 frames)
        ↓
WebSocket alert + simple web dashboard
```

### Component Details
- **Input:** a recorded or live video of a site with an excavator or crane.
- **Model:** pretrained YOLO11m; fine-tuning is optional and only improves precision on construction-specific classes.
- **Zone definition:** static polygons for excavator, chemical-storage, and electrical zones; one illustrative dynamic zone (crane swing) computed from a manually entered boom angle and fixed radius — a deliberate simplification of the full BIM/GPS approach used in the 2025 hoisting research.
- **Output:** annotated video with zone overlays, a live violation log, and a popup/siren-style alert.

### Estimated Development Difficulty
**Low–Medium**, achievable within roughly one to two weeks by a two-person team. This is faster than the proximity or PPE modules because no new model needs to be trained for the zone logic itself; effort concentrates on the optional detector fine-tune and the dashboard/alerting layer.

---

## 17. Reproduction Strategy
**Recommended approach: Combine.** Nearly the entire system can be assembled from existing open-source components — a pretrained YOLO detector, ByteTrack, and Roboflow Supervision's `PolygonZone`/`time_in_zone` utilities — with no meaningful custom-model work required for the core static-zone use case. The only place a genuine improvement could be added is dynamic-zone recalculation for cranes (Section 18).

```
Pretrained YOLO11 + ByteTrack + Supervision PolygonZone/time_in_zone + dwell-time rules
        ↓
Static / Dynamic Restricted-Zone Enforcement Engine
```

---

## 18. Potential Improvements
1. **Permit/schedule-aware zones.** A zone toggles active or inactive on a simple schedule or manually flagged maintenance window, mirroring Protex AI's permit-integration pattern at a fraction of its engineering cost.
2. **Simplified dynamic swing-radius zone.** Recompute the polygon from a manually or heuristically estimated boom angle rather than full BIM/GPS fusion — a scoped, defensible version of the 2025 hoisting-scenario research.
3. **Missing-barricade add-on.** Treat an expected-but-absent barricade as its own detection target, with realistic accuracy expectations of roughly 60–75% rather than vendor-grade precision.

**Most promising improvement:** the permit/schedule-aware zone toggle — cheap to build (a rules-engine feature, not a model) and it directly addresses a real, documented limitation of pure-geometry systems (Section 9).

---

## 19. Required Tech Stack
- **Computer vision:** PyTorch, Ultralytics YOLO11, Roboflow Supervision, OpenCV.
- **Backend:** Python 3.11+, FastAPI, WebSockets.
- **Zone/rules engine:** Supervision's `PolygonZone`/`time_in_zone`, or Shapely directly.
- **Frontend:** a simple HTML5/React dashboard with a live video overlay.
- **Infrastructure:** Docker; Redis if multi-camera event deduplication is needed.

---

## 20. Estimated Cost & Complexity
| Category | Estimate | Notes |
|---|---|---|
| Dataset | Low | Reuses existing detector datasets from other modules; zone definition needs no data |
| Modeling | Low | No dedicated model for zone logic; detector fine-tuning is optional and shared |
| Compute | Low | Zone containment adds negligible cost to an already-running detector |
| Engineering | Low–Medium | Effort concentrates on the rules/dashboard/alerting layer, not the CV pipeline |
| Missing-barricade stretch goal | Medium | Genuine modeling work with a modest published accuracy ceiling |

**Overall complexity: Low.**

---

## 21. Feasibility Assessment
| Criterion | Weight | Score (1–5) | Weighted |
|---|---|---|---|
| Data availability | 20% | 5 | 1.00 |
| Model availability | 15% | 5 | 0.75 |
| Compute feasibility | 15% | 5 | 0.75 |
| Reproducibility | 15% | 5 | 0.75 |
| Technical complexity | 10% | 4 | 0.40 |
| Edge-case manageability | 10% | 3 | 0.30 |
| Real-time feasibility | 5% | 5 | 0.25 |
| Deployment feasibility | 5% | 4 | 0.20 |
| Industrial adoption | 5% | 4 | 0.20 |
| **Total** | **100%** | | **4.60 / 5.0 (92%)** |

---

## 22. Final Round-2 Verdict
The three reviewed vendors solve this problem almost entirely through manual zone configuration on top of a shared object detector and tracker. The only academically hard sub-problem is missing-barricade detection, and the only architecturally hard sub-problem is dynamic crane-swing zone recalculation. Required data is effectively none beyond the detector's own training set, and required compute is shared with — and adds negligible overhead to — the base detector/tracker the project likely needs regardless.

- **Can we reproduce it?** Yes.
- **Can we build an MVP?** Yes — and this is one of the fastest modules to reach a working demo, since the zone logic itself is off-the-shelf.
- **Estimated difficulty:** Low–Medium (one to two weeks).
- **Estimated cost:** Low.
- **Feasibility score:** 92/100.

**Decision: KEEP.** This is a strong, low-risk Round 3 candidate, and a natural foundation to build other detection modules on top of.

---

## 23. References

**Commercial sources**
- viAct — Danger Zone Detection: https://www.viact.ai/dangerzonedetection
- viAct — Missing Barricade Detection: https://www.viact.ai/video-analytics-solution/missing-barricade-detection
- viAct — Worker Under Suspended Load Monitoring: https://www.viact.ai/video-analytics-solution/worker-under-suspended-load-monitoring
- viAct — Area Control Safety System: https://www.viact.ai/solutions/area-control-safety-system
- viAct — viMAC: https://www.viact.ai/vimac
- viAct — AI Safety for Construction: https://www.viact.ai/industry/construction
- Protex AI — Area Control: https://www.protex.ai/product/area-control
- Protex AI — Vehicle Control: https://www.protex.ai/safety/vehicle-control
- Protex AI — PPE Detection (rules-engine, no-retraining statement): https://www.protex.ai/product/ppe-detection
- Protex AI — Site Intelligence overview: https://www.protex.ai/
- Voxel AI — Pedestrian Detection Software: https://www.voxelai.com/industry-insights/pedestrian-detection-software-warehouse-aisles
- Strata Worldwide — HazardAI proximity cameras: https://www.strataworldwide.com/news/blog-how-ai-driven-proximity-cameras-support-safety-policy
- Arab News — viAct in Saudi Arabia: https://www.arabnews.com/node/2607675/saudi-arabia
- RoboticsAndAutomationNews — viAct GCC client list: https://roboticsandautomationnews.com/2026/03/29/emerging-trends-in-robotics-and-ai-for-high-risk-industries-construction-oil-and-gas-and-mining/100200/
- Hikvision — Perimeter Protection: https://www.hikvision.com/en/solutions/solutions-by-function/perimeter-protection/

**Research papers**
- Chian, E., Fang, W., Goh, Y.M., Tian, J. (2021). "Computer vision approaches for detecting missing barricades." *Automation in Construction*, 131:103862. https://doi.org/10.1016/j.autcon.2021.103862
- "Detecting missing barricades using 3D volume construction and deep learning algorithm for the safe operation on construction sites" (2025). *Journal of Civil Structural Health Monitoring*. https://link.springer.com/article/10.1007/s13349-025-00977-z
- "Human Intrusion Detection in Static Hazardous Areas at Construction Sites: Deep Learning–Based Method." *Journal of Construction Engineering and Management*, 149(1), 2023. https://doi.org/10.1061/(ASCE)CO.1943-7862.0002409
- Wang, S. (2025). "Research on intrusion detection of personnel in hazardous areas based on improved YOLOv8." IEEE Joint International Information Technology and Artificial Intelligence Conference (ITAIC), pp. 998–1004.
- "Real-time efficiency of YOLOv5 and YOLOv8 in human intrusion detection across diverse environments and recommendation" (2025). *ScienceDirect*. https://www.sciencedirect.com/science/article/pii/S2542660525002215
- "Research on mine personnel target detection method based on improved YOLOv8" (KD-YOLO). *ScienceDirect*. https://www.sciencedirect.com/science/article/abs/pii/S0263224124025090
- "Automatic intrusion detection and warning method in the hoisting scenario integrated BIM and GPS" (2025). *ScienceDirect*. https://www.sciencedirect.com/science/article/pii/S1110016825011706
- "Dynamic identification of crane load fall zone: A computer vision approach" (2022). *ScienceDirect*. https://www.sciencedirect.com/science/article/abs/pii/S0925753522002430
- Mohy, A.A., Bassioni, H.A., Elgendi, E.O., Hassan, T.M. "Innovations in safety management for construction sites: the role of deep learning and computer vision techniques." *Construction Innovation*. https://doi.org/10.1108/CI-04-2023-0062 (Arab Academy for Science, Technology and Maritime Transport, Alexandria, Egypt)
- Mohy, A.A., Bassioni, H.A., Elgendi, E.O., Hassan, T.M. (2025). "Deep Learning Enabled Computer Vision Model for Automated Safety Compliance in Construction Environments." *Journal of Information Technology in Construction (ITcon)*, 30, pp. 1398–1430. https://www.itcon.org/papers/2025_57-ITcon-Mohy.pdf
- Mohy, A.A., Bassioni, H.A., Elgendi, E.O., Hassan, T.M. (2025). "Real-Time Construction Safety Monitoring with Object Detection Algorithms: Features' Identification and Implementation Challenges." *Journal of Applied Engineering Sciences*, 15(1), pp. 135–144.

**Datasets and open-source tools**
- Roboflow Universe — Heavy Equipment Dataset: https://universe.roboflow.com/excavator-sampling/heavy-equipment
- Roboflow Universe — Excavators Dataset (RF100 benchmark): https://universe.roboflow.com/roboflow-100/excavators-czvg9
- Roboflow Supervision (GitHub, MIT license): https://github.com/roboflow/supervision
- Roboflow Supervision — PolygonZone documentation: https://supervision.roboflow.com/0.27.0/detection/tools/polygon_zone/
- Roboflow Blog — "Real-Time Zone Monitoring with Computer Vision": https://blog.roboflow.com/real-time-zone-monitoring-with-computer-vision/
- Roboflow Blog — "Create Conditional Annotators with Roboflow Supervision": https://blog.roboflow.com/create-conditional-annotators/
- Ultralytics — YOLO11 vs. YOLOv8 benchmark comparison: https://docs.ultralytics.com/compare/yolo11-vs-yolov8

---

## 24. Demo & Video References
Short videos showing this exact capability in operation — useful for visualizing what the MVP should ultimately look and behave like.

| Source | Video | What it shows | Link |
|---|---|---|---|
| viAct | AI-Powered Tower Crane Lifting Zone Monitoring | A live danger-zone overlay tracking a tower crane's lifting zone and flagging unsafe entry | https://www.youtube.com/shorts/gFCLjYz0bXw |
| viAct | AI-Powered Red Zone Monitoring System — Drilling Rigs Safety | Danger-zone enforcement applied to a drilling-rig "red zone," the oil & gas equivalent of a construction exclusion zone | https://www.youtube.com/shorts/m7RkBuvo5ss |
| Protex AI | Machine Area Control Detection in the Workplace | A walkthrough of Protex AI's Area Control module detecting unauthorized entry into a machine-guarded restricted zone | https://www.youtube.com/watch?v=ufr-qULO30I |
| Hikvision | Intrusion Detection (Set-up) | Practical setup of a camera-based intrusion/restricted-region alarm — the same polygon-zone configuration step described in Section 3 | https://www.youtube.com/watch?v=3Y224XmtV9s |
| Roboflow | How to Detect People in Danger Zones with AI | A build-along tutorial creating a person-in-zone detector — the closest publicly available walkthrough to this project's actual MVP | https://www.youtube.com/watch?v=1N8JKCqR5Xg |

For a broader library of vendor solution videos across other safety categories, Hikvision also maintains a general video library at https://www.hikvision.com/en/newsroom/video-library/ (the page requires opening in a browser; it is not text-searchable).
