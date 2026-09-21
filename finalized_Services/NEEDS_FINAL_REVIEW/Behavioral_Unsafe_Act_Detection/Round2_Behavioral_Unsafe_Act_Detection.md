# Round 2 — Technical Feasibility Research: Behavioral / Unsafe Act Detection (#17)

**Scope note:** Per team discussion, *task-pressure-driven risk-taking* is dropped from this round — it's a causal/psychological attribution, not a visually detectable act, and doesn't belong in a CV MVP scope. This document covers: **running, phone use while working, smoking in restricted areas, and general unsafe acts** (climbing without tie-off, improper mounting/dismounting, working near unguarded machinery, etc.).

---

## 1. Problem Definition

**Technical definition:** Unsafe-act detection is a **human action/behavior recognition** problem layered on top of person detection and tracking. Instead of classifying static attributes (helmet on/off), the system must classify a person's **action over a short temporal window** (a few frames to a few seconds) — e.g., walking vs. running, hand-to-mouth cigarette motion, hand-to-ear/hand-to-face phone motion, climbing without a harness. It sits between two established CV subfields:
- **Object detection** (is there a phone/cigarette in frame) — spatial only.
- **Action/activity recognition** (what is the person *doing*) — spatial + temporal.

Most real unsafe acts require the second, which is a meaningfully harder and less mature problem than PPE/proximity detection.

**Scope boundary vs. PPE doc:** Helmet on/off, vest present/absent, etc. are **static appearance classification** — is an object present on a person, yes/no, from a single frame. That belongs entirely in the PPE/compliance research doc, not here. This doc covers only things that require **motion over a time window** to classify (running, phone-to-ear, hand-to-mouth smoking gesture) or an **object-in-context** check that still needs no temporal reasoning but isn't PPE (phone/cigarette presence). The dividing line is temporal vs. static, not "safety-related vs. not."

**Implementation nuance worth flagging:** several of the papers reviewed below (the improved-YOLO smoking paper, DAF-YOLO) actually train a **single detector on combined class sets** — helmet compliance *and* smoking *and* other unsafe-behavior classes all coming out of one model. That's a legitimate deployment/model-packaging efficiency (one backbone, multiple output heads/classes) rather than a reason to merge the two research tracks conceptually. Recommendation: keep the PPE and Behavioral docs as separate research tracks (different problem types, different data risk profiles), but note for Round 3 architecture planning that the eventual MVP could serve PPE static classes and behavior object-proxy classes (phone, cigarette) from a **shared YOLO backbone**, with only the temporal action-window logic as a separate add-on stage.

## 2. Problem Description

Manual supervision misses unsafe acts due to blind spots, fatigue, and the sheer number of workers per supervisor. Automating detection of running, phone use, and smoking:
- **Automates:** continuous behavioral compliance monitoring across every camera, every shift, without human attention limits.
- **Value to industrial sector:** faster intervention before an unsafe act becomes an incident, objective/consistent enforcement (vs. supervisor discretion), audit trail for insurance/compliance, and quantitative behavioral trend data (e.g., which zones/shifts see the most violations) supervisors can act on.
- **Why it's harder than PPE:** PPE is a static appearance classification (present/absent). Behavior is defined by *motion over time*, so it needs either short video-clip classifiers or frame-sequence heuristics — more compute, more data, and messier ground truth (a person moving quickly isn't necessarily "running dangerously"; context matters).

## 3. Existing Solutions

### 3.1 Providers / Products
| Provider | Capability relevant here | Architecture signal | Deployment |
| :--- | :--- | :--- | :--- |
| **viAct AI** | Smoking, unsafe posture/climbing detection among its 200+ pre-trained modules | YOLO-family detection + rule heuristics on edge boxes | Edge ("viBox") / Cloud |
| **Intenseye** | Broad EHS behavior triggers (50+), includes phone-use and unsafe-movement type events | Multi-model video analytics pipeline, cloud/edge hybrid | Cloud / On-Prem Edge |
| **Cority (CorityOne)** | AI-agent-assisted inspection/incident/risk workflows in construction, oil & gas | LLM-agent layer (Gemini) on top of inspection data, not primarily raw CV | Cloud |
| **Navatech Group (Dubai)** | Not a detection system — a construction-safety chatbot (WhatsApp/Teams) built on fine-tuned, self-hosted LLMs | RAG/LLM, not vision | Cloud/self-hosted |

Notably, **none of the major commercial vendors publish their smoking/phone/running model architecture** — these are treated as one of many modules bundled into a broader "200+ scenario" platform (viAct's own marketing language), not sold or described as standalone products. This is a meaningful signal: it suggests these are relatively low-differentiation add-ons built on the same detector backbone as everything else, not separately engineered systems.

### 3.2 What academic/open literature actually shows

Unlike commercial vendors, the research literature is fairly explicit about architecture and data for exactly this sub-problem:

- **Smoking detection:** an improved YOLOv5 network (adaptive self-attention embedding + weighted feature pyramid) was purpose-built to detect smoking and missing-helmet violations in industrial settings — this is the closest published analogue to your exact use case.
- **Unsafe-behavior detection generally:** a 2025 paper (DAF-YOLO) proposes a dual adaptive-feature-fusion YOLOv5 variant specifically for unsafe-behavior detection on construction sites, addressing small-object/complex-background failure modes.
- **Action-recognition-specific work (the "running" category lives here):** a Transformer-based model paired with a purpose-built **Construction Meta Action (CMA) dataset** — 1,595 video clips across 7 unsafe worker-action classes, collected from YouTube — is openly available on GitHub (including a Baidu Netdisk download), plus a follow-up paper on extreme-low-resolution (28×28 px) action recognition using the same dataset lineage.
- **Larger-scale version:** a follow-on paper builds a 12,791-clip, 1080×1080, 30fps dataset from real precast-concrete construction sites across 12 balanced activity classes, benchmarking six Transformer-based video classifiers (VideoMAE V2 performed best).
- **Phone-use specifically:** a 2025 Frontiers paper describes a YOLOv8 + ResNet-50 pipeline built specifically to detect cell-phone usage in restricted industrial zones — directly transferable to "phone use while working."
- **Mining-sector taxonomy:** a 2025 vision-language framework (MonitorVLM) explicitly lists "using mobile phones in work zones," "smoking," and multiple climbing/PPE violations as part of a 30+ category unsafe-behavior taxonomy, evaluated with a VLM rather than a pure detector — showing an alternate architecture direction (caption-and-classify vs. detect-and-classify).

## 4. Limitations and Weaknesses of Existing Solutions

- **Action ambiguity:** "running" has no fixed visual definition — gait-speed thresholds vary by camera angle, distance from camera, and normal work pace (e.g., in an emergency, running is *appropriate*). False positives from workers walking briskly, camera perspective distortion, or PTZ zoom changes are common failure modes noted across the action-recognition papers above.
- **Small, non-standardized datasets:** Unlike PPE (SODA, Pictorv2 — large, standardized), the person-action datasets are self-built, comparatively small (1,176–12,791 clips), and inconsistently labeled across papers — several authors explicitly cite **lack of publicly available datasets** as the main bottleneck to advancing this specific sub-field.
- **YouTube-sourced data (CMA dataset):** convenient but introduces domain gap — YouTube construction clips skew toward specific site types/regions and aren't camera-calibrated like your own fixed CCTV feeds would be.
- **Low resolution / far-field workers:** commercial CCTV often renders distant workers at very low pixel counts, which the extreme-low-resolution CMA follow-up paper treats as a first-class problem, not an edge case — 28×28 px action recognition is a genuinely hard, still-open research problem.
- **Object-based proxies are brittle:** phone/cigarette detection (YOLOv8+ResNet-50 approach) depends on the object being visible and unoccluded (hand-to-ear phone use often hides the phone from most camera angles); smoking detection similarly depends on visible hand-to-mouth motion or smoke, both easy to miss at typical CCTV range.
- **Commercial vendors don't publish false-positive/negative rates** for these specific behavior classes — no public benchmark exists to validate vendor claims.

## 5. Edge Cases & Bottlenecks

- Worker running for a *legitimate* reason (evacuation, emergency response) vs. running as a violation — pure CV cannot distinguish intent without an additional signal (e.g., alarm state).
- Smoking gesture vs. eating/drinking vs. adjusting a face mask — visually similar hand-to-face motions.
- Phone-to-ear vs. adjusting a hard hat, wiping sweat, or using a two-way radio — same occlusion zone, easily confused without fine-grained pose + object context.
- Camera distance/angle: overhead or wide-area CCTV (your existing 1080p–4K fixed feeds) puts most workers well below the resolution these papers actually validated on.
- Multi-person occlusion during action windows — an action classifier needs a temporally-stable track of the *same* person; if ByteTrack/BoT-SORT loses ID mid-action (a known weakness in crowded scenes), the action label breaks.
- Night/low-light shifts — none of the reviewed literature validates these specific classes (running/phone/smoking) on thermal or IR input, unlike PPE detection which has some IR-adapted work.

## 6. How Detection Becomes a Safety Event

Reusing your existing pipeline's downstream stages is appropriate here — the delta is only in stages 3–4:
```
[ Person Detection + Tracking ] (YOLOv8/v11 + ByteTrack — reused from PPE/proximity pipeline)
              ↓
[ Short Temporal Window Buffer ] (N frames / T seconds per tracked ID)
              ↓
[ Action Classifier ] (video-clip classifier e.g. lightweight 3D-CNN or VideoMAE-style head,
                        OR object-detection proxy: phone/cigarette detector + hand-to-face pose heuristic)
              ↓
[ Confidence + Debounce Filter ] (require N consecutive positive windows to avoid single-frame false positives)
              ↓
[ Safety Event Generation ] → same alert/dashboard/report layer as PPE & proximity modules
```
This is deliberately designed to **bolt onto** the architecture already scoped in your PPE/proximity Round 2 doc rather than requiring a parallel system.

## 7. Adopters

- **viAct AI** and **Intenseye** both bundle smoking/unsafe-movement/phone-type triggers as part of broader "50–200+ module" EHS platforms marketed at heavy industry and construction — used across Asia-Pacific and increasingly the GCC.
- **GCC region specifically:** Saudi Arabia mandated AI-powered safety monitoring on major construction sites starting 2023, and the GCC AI-construction-safety market is projected at roughly $1.6–2.2B in coming AI/safety-tech investment; flagship deployments include NEOM and The Line, using real-time CV to flag unauthorized access and unsafe machine operation.
- **Egypt specifically:** no evidence found of a construction site specifically running behavioral unsafe-act CV detection. Broader Egyptian smart-infrastructure investment exists (e.g., Orange Egypt's data-centre/cloud contract supporting IoT and AI platforms for urban systems), and Egyptian research literature on AI-in-urban-systems is emerging, but this is infrastructure-level, not a documented on-site safety-behavior deployment. **This is a gap, not a blocker** — it suggests we'd be an early/first mover regionally for this specific behavior class rather than replicating an existing local deployment.
- **UAE:** Navatech Group (Dubai) has an active AI safety tool on Middle East construction sites, but it's a chatbot/RAG assistant, not CV-based behavior detection — a different category worth noting so it isn't mistaken for a competing solution.

## 8. Minimum Architecture to Reproduce Core Functionality

1. **Reuse existing person detector + tracker** from the PPE/proximity module (YOLOv8/v11 + ByteTrack) — no new detection backbone needed.
2. **Add a lightweight temporal action head:** either (a) a small 3D-CNN/lightweight video-transformer clip classifier fine-tuned on CMA-style data for "running" and general unsafe motion, or (b) a cheaper heuristic path: track centroid velocity over N frames + a threshold, which is far less data-hungry and can ship as an MVP before a full action-classifier is trained.
3. **Add object-proxy detectors** for phone and cigarette (fine-tune YOLOv8/v11 on existing phone/cigarette classes — both are near-standard COCO/Roboflow classes, phone especially) + a simple hand-near-face pose heuristic (reusing the pose model already scoped for PPE work: YOLOv8-pose/RTMPose).
4. **Debounce/cooldown filter** to avoid single-frame false positives, feeding into the same rules/alerting stack already designed.

## 9. Data Requirements & Availability

| Behavior | Best available data | Assessment |
| :--- | :--- | :--- |
| Running | CMA dataset (1,595 clips, 7 action classes, open on GitHub/Baidu Netdisk); larger 12,791-clip precast-site dataset (not confirmed public) | Usable starting point; velocity-heuristic MVP needs **no dataset** at all |
| Phone use | No construction-specific open dataset found; phone-object detection itself is a near-solved, well-covered object class (Roboflow/COCO-adjacent) | Low risk — object detector transfers well; domain fine-tuning set would need to be self-collected (~500–1,000 frames, per the PPE doc's precedent) |
| Smoking | Generic Kaggle smoker/non-smoker classification sets exist; construction-specific video data not found; NIR gantry-camera study (driver smoking) shows the general approach works but isn't construction-site data | Medium risk — will likely need a self-collected/fine-tuned set for site-realistic camera angles |
| General unsafe acts | CMA dataset again, plus MonitorVLM's 30+ category taxonomy (mining domain, not open-sourced as a labeled dataset per available info) | Medium — taxonomy is useful for defining classes even where the underlying dataset isn't public |

**Do we need to train from scratch?** No — every path above is fine-tuning a pretrained detector/pose model or a pretrained video-classification backbone (e.g., VideoMAE V2), consistent with the PPE/proximity doc's approach.

## 10. Compute Requirements

- Fine-tuning YOLOv8/v11 for phone/cigarette object classes: same low-cost profile as the PPE module (single local GPU, RTX 3090-class, a few hours).
- Fine-tuning a lightweight video-action classifier on CMA-scale data (1,500–13,000 short clips): still single-GPU feasible, though clip classifiers are more memory/time-intensive per epoch than pure image detectors — budget for a longer local training run (think low-single-digit days on a single consumer GPU, not a cluster).
- Velocity-heuristic "running" MVP: negligible additional compute — reuses existing tracker output.
- Inference: object-proxy paths (phone/smoking-object) run at similar cost to the existing PPE detector. A true video-action-classifier path is heavier per-stream than single-frame detection and is the main compute risk if pushed to edge devices (Jetson-class) at 15–30 FPS across multiple camera streams — worth prototyping cloud-side first, edge-optimizing later.

## 11. Feasibility Assessment

| Behavior | Data risk | Model risk | Compute risk | MVP-able now? |
| :--- | :---: | :---: | :---: | :---: |
| Running | Low–Medium (open dataset + trivial heuristic fallback) | Low | Low | ✅ Yes (heuristic first) |
| Phone use | Low (object detection is mature) | Low | Low | ✅ Yes |
| Smoking | Medium (no construction-specific open dataset) | Low–Medium | Low | ✅ Yes, with self-collected fine-tuning set |
| General unsafe acts (climbing, mounting/dismounting) | Medium–High (taxonomy exists, labeled open data thin) | Medium | Low–Medium | 🟡 Partial — start with 2–3 highest-value classes, not the full open-ended set |

## 12. Verdict

- **Can we reproduce core functionality?** 🟢 Yes — this bolts onto the PPE/proximity pipeline already validated as feasible; no new detection backbone is required.
- **Can we build an MVP?** 🟢 Yes, in stages: (1) velocity-based running heuristic + phone/cigarette object detectors ship fastest and cheapest; (2) a fine-tuned action classifier for broader unsafe-act coverage is a stretch goal, not an MVP blocker.
- **Biggest open risk:** dataset thinness for smoking and general unsafe acts specifically — plan for a modest self-collection/annotation pass (consistent with the ~1,000-frame scale already budgeted in the PPE doc) rather than assuming an off-the-shelf dataset will fully cover it.
- **Regional adoption:** strong GCC momentum (Saudi mandate, NEOM/The Line deployments) for AI safety monitoring broadly; no confirmed Egypt-specific deployment of this exact behavior class — a differentiation opportunity, not a red flag.

**Recommendation: 🟢 KEEP for Round 3**, scoped initially to running (heuristic-first) + phone use + smoking, with general unsafe acts as a phased follow-on once a labeled action-classifier is trained.

---

## 13. References

**Research papers**
- Song, et al. — *An Unsafe Behavior Detection Method Based on Improved YOLO Framework* (helmet + smoking detection), Electronics, 2022. https://doi.org/10.3390/electronics11121912
- Xu et al. — *DAF-YOLO: Detection of Unsafe Behaviors on Construction Sites*, 2025. https://doi.org/10.3390/s25237216
- Yang et al. — *Transformer-based deep learning model and video dataset for unsafe action identification in construction projects* (CMA dataset), Automation in Construction, 2023.
- Follow-up: *A teacher–student deep learning strategy for extreme low resolution unsafe action recognition in construction projects*, Advanced Engineering Informatics.
- *Construction workers' unsafe behavior detection through adaptive spatiotemporal sampling and optimized attention based video monitoring* (12,791-clip dataset, VideoMAE V2 benchmark), Automation in Construction, 2024.
- *Video dataset for the detection of safe and unsafe behaviours in workplaces*, ScienceDirect data article, 2024. https://www.sciencedirect.com/science/article/pii/S235234092400756X
- *Computer vision and AI-based cell phone usage detection in restricted zones of manufacturing industries* (YOLOv8 + ResNet-50), Frontiers in Computer Science, 2025.
- *MonitorVLM: A Vision Language Framework for Safety Violation Detection in Mining Operations*, 2025 (30+ class unsafe-behavior taxonomy). https://arxiv.org/pdf/2510.03666
- Yang, et al. — *Vision-based action recognition of construction workers using dense trajectories*, 2016 (11-action dataset, 1,176 clips).

**Datasets / repos**
- CMA (Construction Meta Action) dataset + code: https://github.com/S1mpleyang/ConstructionActionRecognition
- Kaggle smoker/non-smoker image sets (generic, non-construction).

**Commercial / market**
- viAct AI: https://www.viact.ai/
- Intenseye: https://www.intenseye.com/
- Cority (CorityOne): via Utilities Middle East coverage.
- Navatech Group (Dubai construction safety chatbot): via IOSH Magazine coverage.
- GCC AI Construction Safety Market report, Ken Research, 2025.