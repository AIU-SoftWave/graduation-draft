# Round 2 — Technical Feasibility Research Criteria: PPE (Personal Protective Equipment) Compliance

## 1. Problem & Scope

### 1.1 What exactly is the problem?
**Technical Definition:**
PPE compliance monitoring is a **multi-class object detection and association problem**: for every person visible in a camera frame, determine which required PPE items (helmet, hi-vis vest, gloves, safety glasses, boots) are present on that specific person's body, and flag any required item that is missing. Unlike general object detection, the core difficulty is not just detecting a helmet in the frame — it is **associating** each detected PPE item with the correct person and body region, then evaluating a compliance rule (all required items present = compliant; any missing = violation).

### 1.2 Problem Description — Why This Matters, What It Automates, Value Added
**What is it?** A continuous, automated check of whether every worker on an existing camera is wearing the PPE required for their zone, replacing a supervisor's manual visual check.

**Why do we need it?** Manual PPE enforcement means a supervisor walks the floor or reviews footage after the fact — coverage is partial and fatigue-prone. Nath et al. (Frontiers 2020) and Hikvision's own PPE-detection material both make the same point: continuous manual checking does not scale. The Hikvision claim is vendor material, but it matches the independent academic framing, so it is treated as a reasonable justification rather than pure marketing.

**What does it automate?** The repetitive act of checking each worker against a PPE checklist — not the decision of *what* PPE is required (that stays a human/regulatory input), only the *checking* of compliance against that rule, at a frequency no supervisor can sustain.

**Value added:** Faster detection-to-alert time, an automatic timestamped audit trail (a feature every provider in Section 2 markets), and — unlike the proximity/collision-detection problem, which needs sub-second latency — this value is delivered cheaply, since even Google Cloud's own product runs its check at only 1 FPS (Section 1.6).

### 1.3 What exactly needs to be detected/predicted?
* [x] **Objects:** Helmets/hard hats, hi-vis vests, gloves, safety glasses/goggles, safety boots, masks (in healthcare/lab variants).
* [x] **People:** Workers, and their head/torso/hand regions specifically (PPE is body-region-specific, not just "on the person somewhere").
* [x] **PPE:** Presence and correct-body-region placement of each required item; some datasets also track color/type of helmet.
* [x] **Actions/behaviors:** Not required for basic compliance; required only for donning/doffing sequence checking (a narrower sub-problem, see Sections 9 and 18).
* [x] **Events:** "Non-compliant person detected" — a person missing one or more required items, sustained across several frames.
* [x] **Spatial relationships:** Which PPE item belongs to which person (nearest-person or body-region matching); is a detected item positioned on the correct body part (e.g., helmet on head, not held in hand).
* [x] **Temporal relationships:** Sustained absence over N consecutive frames (to avoid single-frame noise); for donning/doffing, the *order* in which items are put on or removed.
* [x] **Risk level:** Binary/categorical per person (Compliant / Non-Compliant), not a continuous score.

### 1.4 Input
* [x] **Image:** Static inspection photos.
* [x] **Video:** RTSP/IP camera streams from existing site cameras.
* [x] **CCTV:** Fixed analog/digital surveillance feeds — this is the dominant real-world input across every commercial provider found (viAct, Voxel, Intenseye, Amazon Rekognition, Google Cloud Vision AI, VITechLab/Provectus AWS Marketplace models all explicitly target *existing* camera infrastructure).
* [x] **IP camera:** Standard fixed IP cameras — no specialized hardware required by any surveyed provider.

### 1.5 Output
* [x] **Detection:** 2D bounding boxes for people and for each PPE item class.
* [x] **Classification:** Per-person compliance state (item present/absent per required class).
* [x] **Safety event:** "Non-compliance detected" alert with person ID, missing item type, timestamp, and evidence frame.
* [x] **Report:** Aggregated compliance statistics over time (used by every commercial provider surveyed for EHS reporting/audit trails).

### 1.6 Real-Time Requirement
* [x] **Near real-time:** Acceptable. Google Cloud's PPE Detector model runs at **1 FPS** by design (confirmed: docs.cloud.google.com/vision-ai/docs/ppe-detector-model) — PPE state changes slowly compared to a proximity/collision event, so sub-second latency is not required.
* [x] **Offline:** Also acceptable, for post-shift audit logging. Amazon Rekognition's PPE API is a batch image-analysis call, not a streaming service (confirmed: docs.aws.amazon.com/rekognition/latest/dg/ppe-detection.html).

---

## 2. Existing Solutions

### 2.1 Providers

| Provider | Product | Capability | Confirmation Level |
| :--- | :--- | :--- | :--- |
| **viAct.ai** | AI modules (viHUB/viGent/viMOV) | PPE detection as one of 200+ pre-built CV modules on existing RTSP cameras | Company site + internal provider list |
| **Voxel AI** | Voxel Platform | Hard hat/vest compliance detection with privacy-preserving design (body blurring, no facial recognition) | Company site + internal provider list |
| **Intenseye** | Intenseye AI Safety | PPE compliance as one of 50+ pre-loaded EHS detection triggers | Company site; **CB Insights confirms** Intenseye is ranked a "Leader" in the workforce safety & risk detection market alongside Hexagon, SafetyCulture, and Protex AI |
| **Amazon Rekognition** | `DetectProtectiveEquipment` API | Detects face covers, head covers, hand covers per person, with a 50–100 confidence score | **Confirmed** — official AWS documentation |
| **Google Cloud Vision AI** | PPE Detector model | Detects head/face/hand coverage on video streams, outputs a [0,1] coverage score per item | **Confirmed** — official Google Cloud documentation |
| **VITechLab / Provectus** (via AWS Marketplace) | Hard Hat Detector, Helmet & Vest Detector, PPE Detector for Laboratory Safety | Off-the-shelf subscription models trained on real production-floor CCTV footage | **Confirmed** — official AWS Marketplace listings |
| **VIVOTEK (VORTEX)** | VORTEX PPE & Fall Detection | Camera-manufacturer-native PPE detection (helmets, vests) with 24/7 alerts, violation logs with visual proof, and cloud-based compliance-audit reporting | **Confirmed** — official VIVOTEK product/blog pages |

### 2.2 What Does Each Solution Actually Do?

#### Provider: viAct.ai
* **What it detects:** viAct has a dedicated PPE Detection product (separate from its danger-zone/lone-worker modules) that monitors helmets, vests, face masks, gloves, goggles, ear protection, and safety boots (confirmed via viAct's official product page, viact.ai/ppedetection).
* **How it works (confirmed):** Connects to existing IP/CCTV cameras over RTSP — no new camera hardware required; alerts site managers via dashboard, email, or SMS; offered in Cloud, On-Prem, or Hybrid deployment. A solar-powered edge unit ("viMOV") is offered separately for sites without power/network.
* **Company background:** Founded 2016 in Hong Kong by Gary Ng and Hugo Cheuk (Hong Kong Polytechnic University classmates, both with building-engineering backgrounds) — **confirmed**, Tatler Asia. Funding: $2M seed (2021, confirmed by TechCrunch) → $7.3M Series A (April 2025, for MENA and Europe expansion, confirmed by multiple press outlets including a Manufacturing Journal press release); CB Insights lists total raised around $9.9M, roughly consistent with these two rounds combined.
* **Architecture detail:** Not publicly disclosed — the product page states the platform's 200+ modules are "deployable without custom model training," implying a shared, generalized underlying detection system rather than a bespoke model per client, but the exact model family is **not independently verified**.
* **Independent market recognition:** **Confirmed**, CB Insights — named a "Leader" (alongside Verkada, TrueLook, and LiveView Technologies) in the construction-site camera monitoring & intelligence market.

#### Provider: Voxel AI
* **What it detects:** Hard hat/hi-vis compliance, alongside vehicle-proximity and ergonomic risk.
* **How it works:** Ingests existing RTSP feeds; explicitly markets body-blurring and no-facial-recognition to reduce worker/union resistance to camera-based monitoring.
* **Architecture detail:** Not publicly disclosed. **Not independently verified.**

#### Provider: Intenseye
* **What it detects:** PPE compliance as one of 50+ EHS detection types on standard existing IP cameras.
* **Market position:** **Confirmed by CB Insights** — ranked a "Leader," $93.2M total raised, direct competitors named as Hexagon, SafetyCulture, Protex AI.
* **Architecture detail:** Not publicly disclosed. **Not independently verified.**

#### Provider: Amazon Rekognition PPE Detection
* **What it detects:** Face covers (surgical/N95/cloth masks), head covers (hard hats/helmets), hand covers (surgical/safety/cloth gloves).
* **How it works (confirmed):** A `DetectProtectiveEquipment` API call takes a single image and returns a JSON structure listing every person detected, the body parts (face, head, left-hand, right-hand) where PPE is expected, whether PPE was found, and a confidence score (50–100) per prediction. It is an **image-based batch API**, not a continuous video stream service — a calling application must sample frames from a live feed itself.
* **Architecture detail:** Amazon does not publish the underlying model architecture; described only as "deep-learning-based image and video analysis." **Not independently verified beyond "deep learning."**

#### Provider: Google Cloud Vision AI — PPE Detector
* **What it detects:** Head coverings, face coverings, hand coverings (gloves, masks, helmets) as an operator inside Vertex AI Vision.
* **How it works (confirmed):** Accepts a video stream, runs at 1 FPS, outputs a coverage score per item type in the range [0,1], with configurable control parameters for which coverage types to check. Explicitly documented constraints: ignores objects smaller than 5% of frame size; requires "normal" lighting (documented performance degradation in extreme brightness/darkness).
* **Architecture detail:** Not publicly disclosed. **Not independently verified.**

#### Provider: VIVOTEK (VORTEX)
* **What it detects:** Helmets and safety vests, worn correctly, in the camera's field of view — explicitly framed against OSHA PPE-violation categories (gloves, safety glasses/shoes, ear protection, hard hats, respirators, coveralls, vests, full-body suits), confirmed via VIVOTEK's official blog.
* **How it works (confirmed):** Built directly into VIVOTEK's own network cameras/VORTEX cloud platform (a real camera manufacturer, not a software-only overlay vendor like the others in this table) — 24/7 automated violation alerts, violation logs with visual proof for audits, and a cloud rule engine to configure PPE rules once and enforce them across all sites.
* **Note on Fall Detection conflict:** VIVOTEK's own documentation states Fall Detection and PPE Detection cannot run simultaneously on the same camera due to dedicated-processing-power limits — **a rare, concrete, vendor-disclosed compute constraint**, more specific than anything the other six providers publish.
* **Architecture detail:** Not publicly disclosed. **Not independently verified.**
* **Video demo:** VIVOTEK's official YouTube channel hosts a scenario-based demo titled "PPE Detection: Automated Safety Monitoring & Compliance Management": https://youtu.be/Dv_ABv8fBVg

### 2.3 Limitations and Weaknesses of These Solutions
* **No commercial provider discloses model architecture, training data, or accuracy benchmarks** (Sections 2.2 across all seven providers) — this makes it impossible to independently judge how well any of them generalize to a site that looks different from their training data. This is the single biggest transparency gap in the category.
* **Documented, shipped-product accuracy limits exist even from the largest vendors:** Google Cloud's own documentation admits its PPE Detector degrades in poor lighting and ignores PPE items under 5% of frame size — **confirmed, not inferred**, since this is stated in Google's own docs, not a third-party criticism.
* **Cloud dependency:** Amazon Rekognition and Google Cloud Vision AI both require sending video/images to the vendor's cloud; there is no on-premise-only option for either, which is a real constraint for a site with restricted network access or data-residency requirements.
* **"Presence" is not the same as "correctly worn"** (see Section 9): every provider's marketing describes detecting whether an item is present, not whether it is worn correctly — this is a structural limitation of the whole product category, not one vendor's flaw.
---

## 3. Existing System Architecture

### 3.1 Pipeline (synthesized from the academic literature reviewed in Section 4 — no commercial provider publishes an architecture diagram)
```
[ RTSP / Image Input ]
        ↓
[ Person Detector ] (part of the same or a separate detection pass)
        ↓
[ PPE Item Detector ] (YOLO family, single multi-class model)
        ↓
[ Person ↔ PPE-Item Association ] (nearest-box / body-region matching)
        ↓
[ Per-Person Compliance Rule Evaluation ] (all required items present?)
        ↓
[ Temporal Filter ] (require N consecutive frames before firing an alert)
        ↓
[ Alert / Dashboard / Report Dispatch ]
```

### 3.2 Architecture Components

| Component | Technology / Model | Confirmation | Source |
| :--- | :--- | :--- | :--- |
| **Detector (research literature)** | YOLOv3, YOLOX, YOLOv5, YOLOv8n, YOLOv11-s, YOLOv11, YOLOv4-tiny — different papers use different YOLO generations | **Confirmed per-paper** (each paper names its exact model) | See Section 4 citations |
| **Detector (commercial providers)** | Not disclosed; generically "deep learning" | **Not independently verified** | AWS/Google docs describe function, not architecture |
| **Person↔PPE association** | Nearest-box matching / body-region overlap | Inferred from problem structure, standard practice in the reviewed papers | — |
| **Temporal smoothing** | Multi-frame confirmation before alerting | Standard practice referenced across commercial PPE-detection marketing material | AWS blog, general industry sources |
| **Alerting** | Cloud dashboard, mobile push (WhatsApp/SMS per viAct's broader platform), JSON/webhook output | Confirmed per-provider marketing pages | viAct.ai, AWS listings |

### 3.3 Minimum Architecture Required to Reproduce Core Functionality
1. **Frame source:** OpenCV/GStreamer RTSP reader, or simple image upload for the MVP.
2. **PPE + person detector:** A single fine-tuned YOLOv8n or YOLOv11n model trained to output classes such as `person`, `helmet`, `no-helmet`, `vest`, `no-vest` (the exact class scheme used by the Ultralytics Construction-PPE dataset — see Section 5).
3. **Association logic:** Simple bounding-box-center distance or IoU-based matching between "person" boxes and PPE-item boxes.
4. **Temporal filter:** In-memory counter requiring the same violation to persist for N frames before logging it.
5. **Output layer:** A lightweight web dashboard or log file showing violations with timestamped evidence frames.

This is a small build: **no tracker, no homography/depth calibration, and no persistent multi-object ID system are required** for basic per-frame PPE compliance — those are only needed if the team also wants person-level violation history over time (nice-to-have, not core).

---

## 4. Models & Algorithms

### Component: Primary Detector — YOLO family (as used across the reviewed literature)
* **Task:** Multi-class object detection (person + PPE item classes) with anchor-free or anchor-based heads depending on version.
* **Pretrained?** Yes — every reviewed paper starts from COCO-pretrained weights.
* **Fine-tuned?** Yes — every reviewed paper fine-tunes on a PPE-specific dataset.
* **Trained from scratch?** No reviewed paper trains detection weights from scratch.
* **Open source?** Yes (Ultralytics YOLO family is AGPL-3.0, with a commercial license option; YOLOX and YOLOv4-tiny are also open source).

### 4.1 Candidate Open-Source Alternatives

| Component | Confirmed Used in Literature | Candidate for Our MVP | Note |
| :--- | :--- | :--- | :--- |
| **Detection** | YOLOv3 / YOLOX / YOLOv8n / YOLOv11-s / YOLOv11 / YOLOv9-e / YOLOv4-tiny | YOLOv8n or YOLOv11n | Smallest, fastest variants; sufficient given the 1 FPS-class real-time requirement (Section 1.6) |
| **Edge/embedded variant** | YOLOv4-tiny (confirmed 16 MB weights, ~3 ms inference on Tesla P100 — arXiv:2206.02572) | YOLOv8n / YOLOv4-tiny | Only relevant if the team targets a Jetson-class edge device; not required for a laptop/cloud-GPU MVP |
| **VLM add-on (optional, not core)** | YOLOv11-s + VLM for lighting/context description (ScienceDirect 2025) | Skip for MVP | Adds complexity disproportionate to a graduation-project MVP |

### Key Question
**Do we need to train a model ourselves, or can we combine pretrained/open-source components?**
**Answer:** We do not need to design or train a detection architecture from scratch. Every reviewed academic paper and every inferred commercial approach fine-tunes an existing pretrained YOLO-family detector on a PPE-specific dataset. This is the correct and standard approach, confirmed across eight independent papers spanning 2020–2026.

---

## 5. Data Feasibility

### 5.1 Existing Datasets

| Dataset | Size | Classes | License / Access | Source |
| :--- | :--- | :--- | :--- | :--- |
| **SH17** | 8,099 annotated images, 75,994 instances | 17 classes (helmets, safety glasses, masks, protective clothing, etc.) | Open, GitHub: github.com/ahmadmughees/sh17dataset | **Confirmed**, arXiv:2407.04590 / DOI 10.1016/j.jnlssr.2024.09.002 |
| **CHVG** | 1,699 images | 8 classes (4 helmet colors, vest, glass, person, head) | Research dataset, published with paper | **Confirmed**, PeerJ CS 2022 (PMC9299268) |
| **Ultralytics Construction-PPE** | 1,416 images (1,132 train / 143 val / 141 test), 11,521 bounding boxes | 11 classes: worn (helmet, gloves, vest, boots, goggles) + missing (no_helmet, no_gloves, no_boots, no_goggle) + person | Published by Ultralytics, ready-to-use YAML config | **Confirmed**, docs.ultralytics.com/datasets/detect/construction-ppe |
| **R2PPE** (healthcare domain) | 10,034 images, 26 videos, 123,751 annotations | 17 adherence/non-adherence classes (eyewear, masks, gowns, gloves, head) | Research dataset | **Confirmed**, PMC11742010 |

### Data Assessment Attributes
* **Domain relevance:** High for construction/manufacturing PPE (SH17, CHVG, Construction-PPE); a separate healthcare-specific dataset (R2PPE) exists if the team ever needs that domain.
* **Camera diversity:** Datasets are built from real industrial site imagery, not synthetic renders, per each paper's stated collection methodology.
* **Known limitation:** All four datasets combined still total under 25,000 images across all classes combined — small by modern deep-learning standards, but sufficient for fine-tuning (not training-from-scratch), which is the correct approach here (Section 4).

### 5.2 Data Availability
* [x] **Good.** Open datasets alone (SH17 + Construction-PPE + CHVG) cover the core PPE classes (helmet, vest, gloves, boots, goggles) needed for a graduation-project MVP, with zero data-collection effort required to start.

### Can we collect additional data?
* [x] **Yes, if needed later.** SH17's authors explicitly note it was collected from diverse real industrial environments and made public specifically to support further research — additional site-specific images (matching the team's actual camera angles/lighting) could be added later via manual capture and labeling.

### Potential sources
1. SH17 (github.com/ahmadmughees/sh17dataset).
2. Ultralytics Construction-PPE (docs.ultralytics.com/datasets/detect/construction-ppe).
3. CHVG (via the PeerJ CS 2022 paper).

### Annotation requirements
* [x] **Bounding boxes:** Sufficient and standard for this problem — all four surveyed datasets use bounding-box annotation, not segmentation masks.
* [x] **Body-region tagging:** Not separately annotated in the surveyed datasets; person↔PPE association is done at inference time via spatial matching, not via an explicit dataset label.

### Estimated annotation difficulty
* [x] **Low, for an MVP.** No new annotation is required to start, since usable open datasets already exist with the exact class scheme needed (Ultralytics Construction-PPE's worn/missing labeling in particular maps almost directly onto the compliance problem as defined in Section 1).

---

## 6. Pretrained vs. Training From Scratch

| Component | Pretrained Available | Fine-Tuning Required | From-Scratch Required |
| :--- | :---: | :---: | :---: |
| **Detector (YOLOv8n/v11n)** | Yes (COCO weights) | **Yes** (on SH17/Construction-PPE) | No |
| **Person↔PPE association logic** | N/A (algorithmic) | No | **Yes** (simple custom code, not ML) |
| **Temporal-confirmation filter** | N/A (algorithmic) | No | **Yes** (simple custom code, not ML) |

### Conclusion
**Can the majority of the system be constructed using pretrained models?**
* [x] **Yes.** The only genuinely "from scratch" work is lightweight, non-ML application logic (association and temporal filtering) — confirmed as standard practice across every reviewed paper and commercial product description.

---

## 7. Computational Requirements

### 7.1 Training
No commercial provider publishes exact training compute figures. From the literature that does:
* **YOLOv4-tiny** (Wright State University donning/doffing paper): explicitly chosen for constrained embedded systems.
* **Ultralytics official documentation** confirms fine-tuning a small YOLO variant (n/s size) on a few thousand images is feasible on a single consumer GPU; exact training time depends on GPU, batch size, and epoch count, and should be measured directly once the team starts training rather than assumed in advance.

### 7.2 Inference
| Model | Confirmed Figure | Source |
| :--- | :--- | :--- |
| **YOLOv4-tiny** | ~16 MB weights; ~3 ms inference on an NVIDIA Tesla P100 | **Confirmed**, arXiv:2206.02572 |
| **Google Cloud PPE Detector** | Runs at 1 FPS by design (not a hardware limit — a deliberate product choice given the slow-changing nature of PPE state) | **Confirmed**, Google Cloud documentation |
| **YOLOv8n/v11n general class** | Fastest, smallest models in the Ultralytics family, intended for CPU/edge-friendly deployment | **Confirmed** (Ultralytics model-family docs); no universal ms/FPS figure is asserted here without hardware specified |

### Optimization Techniques (standard, not PPE-specific, but applicable)
* [x] **Model size selection:** choosing the "n" (nano) variant over larger variants directly trades some accuracy for large inference-speed gains — documented Ultralytics practice.
* [x] **Reduced frame sampling rate:** since PPE compliance does not require sub-second latency (Section 1.6), the system can run inference on 1 frame every few seconds per camera instead of every frame, cutting compute cost proportionally — this mirrors Google Cloud's own confirmed 1 FPS design choice.

---

## 8. Hardware Feasibility

**Assumption (team should confirm/replace with actual specs):** this section assumes one consumer-grade GPU (RTX-30xx/40xx class, or an equivalent cloud instance) — typical for a graduation project, but not a documented requirement specific to PPE detection; it follows from the model sizes in Section 4.

### Feasibility Verdict
* [x] **Easily possible on typical graduation-project hardware.** Fine-tuning a small pretrained detector on a few thousand images, then running low-frame-rate inference, is lighter than the proximity/collision-detection problem, which needs real-time multi-object tracking and depth estimation.

---

## 9. Edge Cases

| Edge Case | Why It Is Difficult | Confirmed Handling Approach | Source |
| :--- | :--- | :--- | :--- |
| **Occlusion / crowded scenes** | A worker's helmet or vest partly hidden behind machinery or another worker | Cross-frame consistency checks; general object-detection literature | Standard practice referenced across reviewed papers |
| **Low light / poor lighting** | Reduced contrast lowers detection confidence | Google Cloud's own documentation explicitly states extreme brightness/darkness degrades PPE detector performance — **this is a documented, confirmed limitation, not just a theoretical risk** | Google Cloud Vision AI docs |
| **Small/distant PPE items** | A helmet occupies very few pixels at typical CCTV camera distances | Google Cloud's own documentation explicitly ignores objects under 5% of frame size — **a confirmed real constraint in a shipped product**, not hypothetical | Google Cloud Vision AI docs |
| **Item present but incorrectly worn** | A helmet held in hand, not on the head, still triggers "helmet detected" under naive class-only detection | Requires body-region-aware association (Section 3.1), not solved by simple per-class detection alone | Inferred from problem structure; explicitly the motivation behind the donning/doffing sequence paper (arXiv:2407.17471) |
| **Wrong-order donning/doffing** | Item worn but sequence violates procedure (mainly a healthcare-context problem) | Sequencing algorithm layered on top of per-frame detection | **Confirmed**, arXiv:2407.17471 |
| **Cross-domain generalization** | A model fine-tuned on one dataset's helmet colors/styles may not generalize to a different site's PPE brand/color | CHVG dataset was built specifically because generic hardhat detectors did not generalize across colors | **Confirmed**, PeerJ CS 2022 |

### Most Dangerous Edge Case
**"Item detected but not correctly worn."** A person holding a helmet, or wearing a vest unfastened/backwards, can be misclassified as compliant by a naive per-class detector, since "helmet" and "vest" objects are technically present in the frame. This is the single edge case most likely to produce a **false sense of safety** rather than a false alarm — arguably worse than a false positive, since it fails silently.

---

## 10. False Positives & False Negatives

### False Positives (Incorrect Non-Compliance Alerts)
* **Confirmed causes (from reviewed literature and product docs):** poor lighting (Google Cloud, confirmed), small object size below detection threshold (Google Cloud, confirmed), partial occlusion causing a real PPE item to go undetected for a few frames.
* **Mitigation:** Temporal-consistency requirement (Section 3.1) — require the same violation across multiple consecutive frames/samples before alerting, standard practice referenced across the reviewed commercial products.

### False Negatives (Missed Real Violations)
* **Confirmed causes:** "item present but not correctly worn" (Section 9); cross-domain generalization failure when a site's actual PPE differs visually from training data (CHVG paper's explicit motivation).
* **Mitigation:** Fine-tuning on site-specific imagery if generalization gaps are found in testing; body-region-aware association instead of naive per-class presence checking.

---

## 11. Detection → Safety Event

```
[ Frame/Image Input ]
        ↓
[ Person Detection ] + [ PPE Item Detection ] (single multi-class model pass)
        ↓
[ Spatial Association: match each PPE item box to the nearest/overlapping person box ]
        ↓
[ Per-Person Rule Check: are all required item classes present for this person? ]
        ↓
[ Temporal Filter: has this person been non-compliant for N consecutive samples? ]
        ↓
[ Safety Event Fired: "Non-Compliance — <item> — <person/location> — <timestamp>" ]
        ↓
[ Alert / Dashboard Log / Evidence Frame Storage ]
```

**Required reasoning capabilities:**
* [x] **Spatial reasoning:** associating each PPE item with the correct person (not just "a helmet exists somewhere in the frame").
* [x] **Temporal reasoning:** avoiding single-frame noise via multi-sample confirmation.
* [x] **Rule evaluation:** a simple, explicit, per-person completeness check against a configurable required-item list (not a learned model — application logic).

---

## 12. Bottlenecks

1. **Person↔PPE association accuracy (the real bottleneck, not raw detection):** every reviewed paper and product achieves reasonably strong raw detection accuracy on its own benchmark; the harder, less-published problem is correctly assigning a detected item to the correct person in a crowded frame, and confirming correct body placement rather than mere presence.
2. **Cross-site generalization:** a model fine-tuned on one open dataset's PPE styles/colors may underperform on a specific factory's actual PPE brand and camera angles — explicitly the motivation for CHVG's custom color-class dataset.
3. **Lighting variability:** explicitly documented as a real, shipped-product limitation by Google Cloud, not a theoretical concern.

### Biggest Bottleneck
**Person↔PPE-item association in crowded or occluded scenes.** Raw per-class detection accuracy is a solved-enough problem given pretrained YOLO models and available datasets (Sections 4–5); correctly attributing a detected item to the right worker, and confirming correct placement rather than mere co-occurrence in the frame, is the part with the least published guidance and the highest risk of silent failure (Section 9).

---

## 13. Real-World Deployment

```
[ Site IP/CCTV Camera (existing) ]
          ↓ (Local Network)
[ Inference Server: fine-tuned YOLOv8n/v11n ]
          ↓
[ Association + Rule Engine (lightweight Python service) ]
          ↓
[ Event Store (SQLite/PostgreSQL) ]
     ├──→ [ Dashboard (web UI) ]
     └──→ [ Alert Notification (email/webhook) ]
```

### Deployment Model
* [x] **Cloud or single-server, not edge-distributed.** The real-time requirement is loose (Section 1.6), so PPE compliance does not need Jetson-class edge hardware; a single always-on server pulling low-frequency snapshots from each camera is enough for an MVP.

### Infrastructure Requirements
* **Cameras:** Existing site IP/CCTV cameras — every surveyed commercial provider explicitly targets existing infrastructure, not new hardware purchases.
* **Compute:** One inference server (cloud VM or local machine) with a GPU for the detector; CPU-only inference is also viable at low frame rates given the small model size (n-variant).
* **Backend:** Lightweight Python service (FastAPI/Flask) + a simple database for event logs.

---

## 14. Real-World Adoption

### Confirmed Company-Level Facts (verified, not assumed)
| Company | Confirmed Fact | Source |
| :--- | :--- | :--- |
| **viAct** | Founded 2016, Hong Kong; deployed on 300+ (per 2025 press reports) to 500+ (per current company page) work sites, mostly construction, then oil & gas and manufacturing; clients named on the record include Henderson Land Development (Hong Kong) and government housing/land-transport projects in Singapore | Bitcoin Ethereum News (business-press syndication of a company interview), Tatler Asia, viAct.ai |
| **Intenseye** | $93.2M total raised; ranked a "Leader" in the workforce safety & risk detection market against Hexagon, SafetyCulture, Protex AI | CB Insights |
| **Amazon Rekognition PPE Detection** | Publicly launched as a general-availability AWS feature (Oct 2020) | AWS official announcement |

**Important honesty note:** except where a named client is explicitly stated in an independently published article (as with viAct's Saudi clients below), specific end-customer claims repeated only in vendor marketing pages are treated as **"Claimed by [company]," not "Confirmed,"** and are not presented as fact in this document.

### Middle East / Egypt Adoption
* **Saudi Arabia — confirmed at the company level:** viAct's CEO, Gary Ng, stated in a company interview — reported independently by both Tatler Asia and a syndicated business-press article — that viAct **"serves oil behemoth Aramco as well as the Neom megacity project"** in Saudi Arabia. This is the strongest single piece of evidence found in this research for computer-vision safety/PPE monitoring deployment in the Middle East — **reported via independent journalism, based on a company-executive interview, not a vendor's own marketing copy.** The same source describes viAct's core detection scope as including whether workers are missing required protective gear, directly tying this deployment to the PPE problem researched here — though the source does not confirm which specific modules are active at Aramco/NEOM specifically.
* **Regional AI-in-manufacturing trend (confirmed, but not PPE-specific):** Rockwell Automation's State of Smart Manufacturing report (June 2025 edition) found UAE and Saudi manufacturers among global leaders in adopting AI for goals including quality control — general evidence of regional AI appetite, **not a PPE-detection-specific confirmation.**
* **Egypt specifically:** **No reliable, independently verifiable source was found confirming a computer-vision PPE-detection deployment in an Egyptian factory or construction site**, for viAct or any other vendor. This should be stated plainly rather than assumed — absence of evidence found is not the same as confirmed absence, but no source supports a positive claim either.

---

## 15. Open-Source Ecosystem

### Models & Frameworks
* **Ultralytics YOLO family (v8, v11):** detection framework and pretrained weights, used across multiple reviewed papers.
* **YOLOX:** anchor-free YOLO variant used in the CHVG PPE paper.
* **YOLOv4-tiny / Darknet:** used for the embedded/real-time donning-doffing paper.

### Existing Projects
| Project | Function | Confirmation |
| :--- | :--- | :--- |
| **SH17 dataset + baseline code** | Open PPE dataset with published YOLOv9-e benchmark (70.9% mAP) | **Confirmed**, github.com/ahmadmughees/sh17dataset |
| **Ultralytics Construction-PPE dataset** | Ready-to-train YAML-configured dataset, with an official training video walkthrough | **Confirmed**, docs.ultralytics.com/datasets/detect/construction-ppe |
| **RidgeRun PPE Detection Demo** | Open-source PPE detection demo (person/hardhat/vest) with Docker setup, built on Axelera hardware | **Confirmed**, github.com/ridgerun-ai/ppe-detection |

---

## 16. Minimum Viable Prototype (MVP)

### MVP Architecture Diagram
```
[ MP4 video or still images of a work site ]
          ↓
[ YOLOv8n/v11n fine-tuned on Ultralytics Construction-PPE + SH17 ]
          ↓
[ Person ↔ PPE-item spatial association ]
          ↓
[ Per-person compliance rule check ]
          ↓
[ Simple web dashboard listing violations with evidence frames ]
```

### Component Details
* **Input:** Recorded video or a folder of site images (live RTSP is a stretch goal, not required for MVP).
* **Model:** Pretrained YOLOv8n/v11n fine-tuned on the Ultralytics Construction-PPE dataset (already labeled with worn/missing classes — minimal extra label engineering needed) and optionally supplemented with SH17 for broader class coverage.
* **Association:** Bounding-box distance/overlap matching (no ML needed).
* **Output:** A lightweight local web page (Flask) showing flagged frames and missing-item labels.

### Estimated Development Difficulty
* [x] 🟢 **Low-to-Medium.** No tracker, no camera calibration, no depth estimation. Achievable by a small team within a graduation-project timeline using entirely open, already-labeled datasets.

---

## 17. Reproduction Strategy

**Recommended approach: Combine (not Improve).** Fine-tune an existing pretrained YOLOv8n/v11n on the open Construction-PPE and SH17 datasets, and write straightforward association/rule-engine logic in Python. This mirrors every reviewed academic paper's approach (Section 4) and requires no novel model architecture work — appropriate scope for a graduation project, as opposed to inventing a new detection method.

```
[ Pretrained YOLOv8n/v11n (COCO weights) ]
              +
[ Fine-tuning on Construction-PPE + SH17 ]
              +
[ Custom association + temporal-filter logic ]
              ↓
[ Working PPE Compliance MVP ]
```

---

## 18. Potential Improvements

1. **Body-region-aware association** (beyond simple nearest-box matching): explicitly verify a detected helmet overlaps the head region of its assigned person, not just that both boxes are nearby — directly addresses the "held-not-worn" edge case (Section 9), which is the most dangerous failure mode identified in this research.
2. **Site-specific fine-tuning:** collect a small batch of the team's actual target-camera footage and fine-tune further, to close the cross-domain generalization gap documented in the CHVG paper (Section 12).
3. **Donning/doffing sequence checking:** only relevant if the team extends scope toward lab/healthcare-style procedural compliance (arXiv:2407.17471) — explicitly out of scope for a basic construction/manufacturing MVP, flagged here only as a documented, real research direction.

### Most Promising Improvement
**Body-region-aware association.** It directly targets the single most dangerous edge case found in this research (an item detected in-frame but not correctly worn) and requires no new dataset — only additional geometric logic on top of the existing detector output. This is not purely speculative: an open-source project ("ppe-safety-detection-ai," GitHub) already implements PPE-to-person matching via anatomical region analysis rather than naive nearest-box matching — confirming the approach is buildable within a graduation-project scope, not just a theoretical idea (see Section 23, Videos & Open-Source Demos).

---

## 19. Required Tech Stack
* **ML & Computer Vision:** PyTorch, Ultralytics YOLO (v8n/v11n), OpenCV.
* **Backend:** Python 3.x, FastAPI or Flask, SQLite/PostgreSQL for event logs.
* **Frontend:** A simple HTML/JS dashboard — no need for a React+WebSocket real-time stack, given the loose real-time requirement (Section 1.6).

---

## 20. Estimated Cost & Complexity

| Category | Estimate | Basis |
| :--- | :--- | :--- |
| **Dataset acquisition** | Low | Fully covered by open datasets (Section 5) — zero collection cost to start |
| **Annotation** | Low | Existing label schemes already match the problem (Section 5) |
| **Training compute** | Low | Small model, small dataset, single consumer GPU sufficient (Section 7–8, stated as assumption pending team confirmation) |
| **Backend/deployment** | Low-Medium | Simpler than a real-time tracking system — no WebSocket/edge-hardware requirement |

### Overall Complexity
* [x] 🟢 **Low-to-Medium**

---

## 21. Feasibility Assessment

This is the team's own qualitative judgment based on the evidence gathered above, not a third-party score:

| Criterion | Assessment | Basis |
| :--- | :--- | :--- |
| **Data availability** | Strong | Three open, directly usable datasets found (Section 5) |
| **Model availability** | Strong | Multiple confirmed academic implementations across YOLO generations (Section 4) |
| **Compute feasibility** | Strong | Small model class, loose real-time requirement (Sections 1.6, 7–8) |
| **Reproducibility** | Strong | Every reviewed paper follows the same pretrained-then-fine-tune pattern |
| **Edge-case manageability** | Moderate | The "worn vs. merely present" problem (Section 9) has no fully published solved reference implementation — this is the real research contribution the team would need to add |
| **Adoption evidence** | Moderate | Category is commercially proven globally (Intenseye, viAct, AWS, Google) but **regional (Egypt) adoption evidence was not found** — a documentation gap, not a feasibility blocker |

---

## 22. Final Round-2 Verdict

### What We Now Understand
* **Existing solutions:** Commercially mature category (Intenseye, viAct, Voxel, AWS, Google Cloud all ship PPE detection) with a loose real-time requirement compared to proximity-hazard detection.
* **Required architecture:** Detector (YOLOv8n/v11n) → person↔item association → per-person rule check → temporal filter → alert — no tracker or depth estimation required for the core problem.
* **Required data:** Fully covered by open datasets (SH17, Construction-PPE, CHVG); no collection needed to start.
* **Required compute:** Low — small model class, low frame-rate requirement, feasible on typical graduation-project hardware (assumption stated in Section 8, pending team hardware confirmation).
* **Main bottleneck:** Not raw detection accuracy, but correctly associating each item to the right person and confirming *correct placement* rather than mere presence in-frame.

### Verdict Questions
* **Can We Reproduce It?**
  * [x] 🟢 **Yes**
* **Can We Build an MVP?**
  * [x] 🟢 **Yes**

### Core Metrics Summary
* **What Could We Add:** Body-region-aware association (highest-value, lowest-cost improvement identified).
* **Estimated Difficulty:** 🟢 Low-to-Medium.
* **Estimated Cost:** Low — no paid dataset, no specialized hardware required to start.
* **Adoption Evidence:** Strong globally; **no confirmed Egypt-specific deployment found** — worth stating explicitly as a market-differentiation angle rather than hiding the gap.

### Final Decision
* [x] 🟢 **KEEP — strong candidate for Round 3, and technically the lower-risk of the two problems researched so far** (versus the proximity/collision-detection track), since it needs no tracker, no camera calibration, and tolerates a much looser real-time budget.

---

## 23. References

### Commercial / Product Documentation
* Amazon Rekognition — PPE Detection (official docs): https://docs.aws.amazon.com/rekognition/latest/dg/ppe-detection.html
* Google Cloud Vision AI — PPE Detector model (official docs): https://docs.cloud.google.com/vision-ai/docs/ppe-detector-model
* viAct — dedicated PPE Detection product page: https://www.viact.ai/ppedetection
* AWS Marketplace — Hard Hat Detector for Worker Safety (representative example of the off-the-shelf-model category): https://aws.amazon.com/marketplace/pp/prodview-jd5tj2egpxxum
* CB Insights — Intenseye company profile: https://www.cbinsights.com/company/intenseye
* CB Insights — viAct company profile (listed under its original legal name, CUSTOMINDZ): https://www.cbinsights.com/company/customindz
* TechCrunch — "Hong Kong-based viAct raises $2M for its automated construction monitoring platform" (2021): https://techcrunch.com/2021/03/24/hong-kong-based-viact-raises-2m-for-its-automated-construction-monitoring-platform
* Tatler Asia — "Hong Kong AI monitoring firm ViAct is on a mission to stop workplace accidents and save lives" (confirms Aramco/NEOM deployment): https://www.tatlerasia.com/power-purpose/innovation/gary-ng-viact-ai
* Bitcoin Ethereum News — "Hong Kong AI-Powered Workplace Safety Software Startup Viact Raises $7.3 Million Round" (second independent source for the Aramco/NEOM claim and the $7.3M Series A): https://bitcoinethereumnews.com/finance/hong-kong-ai-powered-workplace-safety-software-startup-viact-raises-7-3-million-round/
* RidgeRun — open-source PPE Detection Demo (GitHub): https://github.com/ridgerun-ai/ppe-detection

### Research Papers
* Nath, N.D., Behzadan, A.H., Paal, S.G. / Fang et al. — PPE compliance detection via YOLOv3, *Frontiers in Built Environment* 2020: https://www.frontiersin.org/journals/built-environment/articles/10.3389/fbuil.2020.00136/full
* Ferdous, M., Ahsan, S.M.M. — "PPE detector: A YOLO-based architecture," *PeerJ Computer Science* 2022 (CHVG dataset): https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9299268/
* Ahmad, H.M., Rahimi, A. — "SH17: A Dataset for Human Safety and PPE Detection in Manufacturing Industry," arXiv:2407.04590 / DOI 10.1016/j.jnlssr.2024.09.002: https://arxiv.org/abs/2407.04590 — dataset: https://github.com/ahmadmughees/sh17dataset
* "GBSG-YOLOv8n" PPE detection model, *MDPI Electronics* 2023: https://www.mdpi.com/2079-9292/12/22/4628
* Real-time safety detection with YOLOv11-s + VLM + NLP, *ScienceDirect* 2025: https://www.sciencedirect.com/science/article/abs/pii/S1474034625007827
* "Utilizing YOLOv11 for Real-Time Construction PPE Compliance Detection," *ETASR* 2026: https://etasr.com/index.php/ETASR/article/view/15801
* Verma, A. et al. — "Real-Time Automated donning and doffing detection of PPE based on Yolov4-tiny," arXiv:2407.17471: https://arxiv.org/abs/2407.17471
* "Automated non-PPE detection on construction sites using YOLOv10 and transformer architectures," PMC: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12297540/
* R2PPE healthcare PPE dataset, PMC: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11742010/
* YOLOv4-tiny confirmed size/speed figures (16 MB, ~3ms on Tesla P100), arXiv:2206.02572: https://arxiv.org/pdf/2206.02572

### Datasets
* SH17: https://github.com/ahmadmughees/sh17dataset
* Ultralytics Construction-PPE: https://docs.ultralytics.com/datasets/detect/construction-ppe

### Regional Adoption Sources
* Rockwell Automation / PR Newswire (primary press release) — "Rockwell Automation Study Shows Middle East Manufacturers Take Global Lead in Generative AI Adoption" (June 3, 2025): https://www.prnewswire.com/ae/news-releases/rockwell-automation-study-shows-middle-east-manufacturers-take-global-lead-in-generative-ai-adoption-302467280.html

### Videos & Open-Source Demos
* VIVOTEK — "【Scenario Demo】PPE Detection: Automated Safety Monitoring & Compliance Management" (official VIVOTEK YouTube video, real camera-manufacturer product demo): https://youtu.be/Dv_ABv8fBVg
* Ultralytics — Construction-PPE dataset page, includes an official embedded training-walkthrough video for fine-tuning YOLO on this exact dataset: https://docs.ultralytics.com/datasets/detect/construction-ppe
* RidgeRun — open-source PPE Detection Demo (Docker, Axelera hardware): https://github.com/ridgerun-ai/ppe-detection
* prodbykosta — "ppe-safety-detection-ai" (open-source GitHub project that already implements body-region-aware person↔PPE association — a working reference for the "Most Promising Improvement" identified in Section 18): https://github.com/prodbykosta/ppe-safety-detection-ai

### Internal Project Reference
* "List of many providers for this type of service.xls" — viAct.ai, Voxel AI, Protex AI, Intenseye rows under "Worker Safety - AI Camera Monitoring"
