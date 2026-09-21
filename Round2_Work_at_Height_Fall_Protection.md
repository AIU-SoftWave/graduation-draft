# Round 2 — Technical Feasibility Research: Work at Height & Fall Protection (Detection)

> **Issue:** #16 — Work at Height & Fall Protection (Detection)
> **Milestone:** Research Round 2
> **What's detected:** missing harness / lanyard use, unsafe scaffold access, workers near unprotected edges, rooftop & elevated platform risks, and fall detection.
> **Template followed:** [Round2_Technical_Feasibility_Research_Criteria.md](https://github.com/AIU-SoftWave/graduation-draft/blob/main/Round2_Technical_Feasibility_Research_Criteria.md)

---

## Objective

Determine whether we can realistically build our own version of the existing commercial computer-vision systems that monitor **work at height** (viAct, Intenseye, Visionify, Everguard.ai, Protex AI, iFactory) — by reproducing their core functionality, combining open-source components, or introducing lightweight improvements — and whether the problem is well-posed enough to survive into Round 3.

**Short verdict up front:** the *perception* half of this problem is highly reproducible with open-source components. The *reasoning* half — proving a worker is actually **at height** and that their lanyard is actually **connected to an anchor** — is where every existing system, commercial and academic, is weak. That gap is simultaneously the main risk and the main research opportunity of this problem.

---

# 1. Problem Definition (textbook description)

## 1.1 Formal definition

**Fall from Height (FFH)** is defined in occupational-safety literature as an event in which a person's centre of mass descends involuntarily from a walking/working surface to a lower level, under gravity, resulting in impact loading of the body.

The computer-vision task associated with preventing FFH is not a single task. It is a **hierarchical, spatio-temporal compliance-verification problem** that decomposes into four coupled sub-problems:

| Level | Question the system must answer | CV task class |
| :--- | :--- | :--- |
| **L0 — Localisation** | Where are the workers, and where are the elevated structures? | Multi-class object detection + tracking |
| **L1 — Elevation** | Is this specific worker currently on a surface ≥ the regulatory trigger height above a lower level? | Monocular 3D / geometric reasoning |
| **L2 — Protection state** | Is that worker protected — collective protection (guardrail, net, barricade) or personal protection (full-body harness + lanyard)? | Fine-grained attribute recognition |
| **L3 — Attachment state** | Is the lanyard hook *actually connected* to a compliant anchor point? | Relational / topological reasoning |
| **L4 — Event** | Did a fall, near-fall, or post-arrest suspension actually occur? | Temporal action recognition |

Formally: given a video stream $V = \{f_1, ..., f_T\}$, for each tracked worker identity $ID_k$ at time $t$, the system must estimate a protection state

$$S_k(t) \in \{\text{GROUND},\ \text{AT\_HEIGHT\_PROTECTED},\ \text{AT\_HEIGHT\_UNPROTECTED},\ \text{FALLING},\ \text{SUSPENDED},\ \text{FALLEN}\}$$

and raise an event when the transition into an unsafe state persists beyond a temporal threshold $\tau$.

The critical property that distinguishes this from ordinary PPE detection: **a harness that is worn but not clipped provides exactly zero protection**, yet is visually almost identical to a harness that is clipped. The safety-relevant signal is a *relation between objects*, not an object.

## 1.2 Why it is hard (the textbook framing)

1. **Small-object / fine-grained problem.** Harness webbing is a set of thin straps (~25–45 mm wide) that occupy very few pixels at typical CCTV standoff distances, and are frequently the same colour family as workwear.
2. **Occlusion by design.** A harness is worn *under* or *around* clothing; a hi-vis vest, jacket, or tool belt routinely hides the chest D-ring and torso straps entirely.
3. **The scene occludes itself.** Scaffolding tubes, debris netting, formwork, and safety mesh are exactly the structures that appear wherever height work happens, and they fragment the human silhouette.
4. **Silhouette / backlighting.** Workers on roofs, leading edges, and facades are usually imaged *against the sky*, producing extreme dynamic range and near-zero texture on the subject.
5. **Depth ambiguity.** A single RGB camera cannot directly measure "6 feet above a lower level" — which is precisely the legal trigger.
6. **Extreme class imbalance and unfilmable positives.** You cannot ethically stage a real fall from a roof. Real FFH footage is rare, sensitive, and usually legally sealed.

---

# 2. Problem Description — Why It Matters

## 2.1 The scale of the harm

Falls are not one hazard among many in construction; they are *the* hazard.

- In 2024, the U.S. Bureau of Labor Statistics recorded **1,034 construction fatalities**, of which **389 were fatal falls to a lower level** — roughly 38%, the single largest cause. (OSHA "Stop Falls" campaign / BLS CFOI 2024)
- Fatal falls, slips and trips among construction & extraction workers totalled **370 in 2024**, down 7.5% from 400 in 2023 — a decline, but still the leading category. (BLS CFOI, released Dec 2025)
- Under the OSHA "Fatal Four" framing, **falls account for ~33.5% of all construction deaths**; the Fatal Four together account for ~58.6%.
- **Fall Protection (29 CFR 1926.501) has been OSHA's #1 most-cited standard for 15 consecutive years.** In FY2025 OSHA issued **5,914 fall-protection citations**; scaffolding (1926.451) added roughly 1,900 more.
- OSHA's National Emphasis Program on Falls reduced federally investigated fatal falls from 234 to 189 (≈20%) in FY2024 — evidence that *targeted attention on this specific hazard measurably saves lives*.

## 2.2 Why it matters regionally (Egypt & MENA)

- A cross-sectional study of Egyptian building construction sites found that **41% of surveyed workers had experienced an occupational injury** and that **fall from height was the leading cause of occupational accidents**.
- Egyptian construction-safety literature specifically identifies **scaffolding collapse, falls from ladders, harness failure, and falls from roofs** as the recurring hazard set on local sites.
- Egypt's construction sector has been growing at roughly 20–22% annually since the 1980s, driven by housing demand and mega-infrastructure — meaning exposure is growing faster than the supervisory capacity to monitor it.

This is important for our project's framing: the problem is not an imported Western concern. It is the *dominant* fatal hazard on Egyptian sites, and the manual-supervision model that currently controls it does not scale to New Administrative Capital-scale projects.

## 2.3 What the system automates

| Today (manual) | With the system |
| :--- | :--- |
| A safety officer physically climbs to each elevated work area to check tie-offs | Continuous verification from cameras already on site |
| Guardrail removal for material handling goes unnoticed until the next walkthrough | Missing-guardrail condition flagged the moment it appears |
| Near-misses (slips, balance losses) are unreported because workers fear consequences | Every near-miss is logged automatically with video evidence |
| Post-fall response depends on someone seeing it happen | Fall / suspension detected and escalated within seconds |
| Compliance evidence is a paper checklist signed after the fact | Timestamped, auditable event record per permit |

## 2.4 The value added to the industrial sector

1. **Fatality reduction on the highest-severity hazard.** Unlike PPE-hardhat monitoring (which mitigates injury severity), fall-protection monitoring addresses the leading *cause of death*.
2. **Suspension-trauma rescue window.** After a successful fall arrest, a worker hanging in a harness faces orthostatic intolerance/suspension trauma within minutes. Automated detection of a *suspended* worker compresses the rescue window — a capability almost no commercial product currently advertises.
3. **Leading indicators instead of lagging ones.** Counting near-misses and unprotected-exposure minutes gives EHS teams a predictive metric rather than a body count.
4. **Regulatory and insurance leverage.** Fall-protection citations carry the highest volume of any OSHA standard (max willful penalty now **$165,514** per violation). Automated evidence directly reduces citation exposure.
5. **Coverage of the un-supervisable.** Rooftops, facades, tower cranes and complex scaffolds are exactly where a human supervisor cannot stand — but where a fixed camera or drone can look.

---

# 3. Existing Solutions

## 3.1 Provider landscape

| Provider | Product / module | What it detects for *height* specifically | Deployment | Region |
| :--- | :--- | :--- | :--- | :--- |
| **viAct** (HK) | Work at Height Safety Software; viBox / viMOV edge; viAER drone | Harness & life-safety-rope verification at the moment a worker steps onto an elevated platform; missing barricades and open edges; slips/trips/near-falls; unsafe behaviour on suspended platforms | Edge (solar/battery mobile boxes, 4G), cloud, hybrid | HK, SG, KSA, UAE, Qatar, Oman, Bahrain, Kuwait |
| **Intenseye** (TR/US) | Core AI — Behavioral Safety | Unsafe access above a *defined height threshold*; handrail non-use on stairs; person-down / unresponsive detection; missing guardrails | Cloud, private cloud, hybrid on-prem, on existing CCTV | Global; strong Türkiye/EU base |
| **Visionify** (US) | Working at Heights use-case | Fall-protection compliance and safety-harness usage in elevated work environments | Existing IP camera / VMS / NVR via RTSP | US |
| **iFactory** | AI Vision Fall Protection | Full-body harnesses, shock-absorbing lanyards, **anchor-point attachment**; context-specific rules per structure (ladder vs scaffold vs MEWP) | Edge AI hardware | — |
| **Everguard.ai** (US) | Sentri360 | Sensor fusion: CV + wearables + RTLS + IoT; includes fall detection, PPE, safety-zone compliance | On-prem edge hardware + wearables | Steel, heavy industry |
| **Protex AI** (IE) | Configurable CV safety platform | Custom rule builder; privacy-first edge box | On-prem edge box | EU/US |
| **Voxel AI** (US) | Site Intelligence | Primarily vehicle/ergonomics/PPE; height is not its headline module | Existing cameras, ~48 h deploy | US |
| **Newmetrix / Smartvid.io** | Photo & video risk tagging | Retrospective tagging of fall-risk conditions in site photos (used by Skanska with Autodesk BIM 360) | Cloud, asynchronous | US |

## 3.2 What each solution actually does — architecture-level

### viAct — the closest analogue to our target system

- **Detects:** worker without harness on elevated platforms, missing barricades/open edges, life-safety rope usage, slips/trips/almost-falls, unsafe acts on suspended platforms (e.g. climbing on platform fencing).
- **Inputs:** existing IP/CCTV, thermal, mobile camera trailers, drone (viAER) for rooftops, facades, tower cranes and complex scaffolding, plus IoT wearables for zones cameras can't reach.
- **How it works (published/inferable):** a library of 200+ scenario-specific CV modules run **simultaneously across every connected feed**. This is the key architectural insight — they do *not* run one giant multi-task model; they run many narrow detectors and fuse the outputs at a rules layer. Processing runs on-site on edge boxes (viMOV: ~50-hour battery, 4G transmission) so it works where there's no power or internet.
- **Outputs:** local strobe/siren, WhatsApp/SMS, viHUB dashboard, permit-linked audit records. **Alerts within ~1 second** of detection.
- **Notable product logic:** PPE is verified **at the point of entry to the height work zone**, and violations during the permit window are logged *against the active permit record*. This closed-loop "permit-to-work" integration is a product idea worth copying — it converts a raw detection into an auditable compliance artefact.
- **Privacy:** automated face and number-plate blurring; edge processing so raw video need not leave site; AWS encrypted storage.

### Intenseye

- **Detects (height-relevant):** unsafe access above a configured height threshold, handrail non-use, missing guardrails in elevated zones, person-down/unresponsive.
- **How it works:** integrates directly with existing CCTV; runs 50+ EHS detection use cases; "Chief" (their SafetyGPT layer) analyses detected unsafe behaviours and recommends corrective actions.
- **Documented case:** at Koçtaş (Türkiye retail/warehouse), the system flagged the **absence of guardrails** in a frequently traversed elevated zone; the team installed guardrails as a direct result. This is a good illustration that the highest-value detections are often *static condition* detections (missing collective protection), not dynamic behaviour.
- **Architectural note:** cloud / private-cloud / hybrid on-prem — i.e. they did not commit to edge-only, which suggests their models are heavier than a Jetson-class device supports.

### iFactory — the only vendor advertising true tie-off verification

- Claims models trained to detect **full-body harnesses, shock-absorbing lanyards, and anchor-point attachments**, and to apply **context-appropriate rules per structure type** (ladder vs scaffold vs mezzanine vs aerial lift).
- Claims 99.4% accuracy and 1–2 week deployment. **Treat these numbers as marketing, not benchmark** — no dataset, protocol, or peer review is published. We cite them to document the claimed capability envelope, not as evidence.
- Their framing that missing/improper fall protection contributes to a large majority of fatal fall incidents is directionally consistent with OSHA citation data.

### Everguard.ai — the sensor-fusion counterargument

Sentri360 fuses CV with wearables, RTLS and IoT. This matters for us as a **design signal**: a serious commercial player concluded that camera-only sensing is insufficient for this hazard class and added wearables. Academic work agrees (see §5.4 on BLE/IMU smart hooks). Any honest Round-2 assessment must acknowledge that pure-vision tie-off verification is not a solved problem.

## 3.3 Academic solutions — architecture, data, and training regime

This is the part of the literature that actually tells us how to build it, because the papers publish their architectures and datasets.

### (a) Fang, Ding, Luo & Love (2018) — the seminal paper

> *Falls from heights: A computer vision-based approach for safety harness detection.* **Automation in Construction 91: 53–61.** DOI: 10.1016/j.autcon.2018.02.018

- **Architecture:** a deliberate **two-stage cascade**, not a single detector.
  1. **Faster R-CNN** detects the worker (region proposal network + ROI pooling + classification/regression heads).
  2. A separate **deep CNN classifier** decides harness / no-harness on the cropped worker region.
- **Why the cascade matters:** cropping to the worker before classifying the harness converts a *small-object detection* problem into an *image classification* problem at much higher effective resolution. This is the single most important architectural lesson in the whole field, and we should adopt it.
- **Results:** worker detection precision **99%**, recall **95%**; harness classification precision **80%**, recall **98%**.
- **Read the asymmetry carefully:** 80% precision / 98% recall means the classifier over-flags (many false "no harness" alarms) but rarely misses a genuinely unprotected worker. For a *fatal* hazard, that is the correct trade-off — and it tells us the field has always struggled with precision, not recall.
- **Data:** a purpose-built photo database from construction projects in Wuhan, China. **Not public.**

### (b) Zhou, Liu & An (2024) — ESE-YOLOv8, the current representative SOTA

> *ESE-YOLOv8: A Novel Object Detection Algorithm for Safety Belt Detection during Working at Heights.* **Entropy 26(7): 591.** DOI: 10.3390/e26070591

- **Architecture:** YOLOv8 baseline modified with:
  - **EMA (Efficient Multi-Scale Attention)** in the backbone — cross-channel interaction that encodes spatial information into channels, raising the information entropy of extracted features.
  - **GSConv slim-neck** reconstruction of the neck — reduces neck compute without information loss, so the attention mechanism has more effective budget.
  - **EIoU** regression loss — directly penalises width/height discrepancy between predicted and anchor boxes, accelerating convergence and sharpening localisation.
- **Data:** **2,016 images** from a power plant in Guangdong, China. Three classes: *ground person*, *aerial person*, *safety belt*. Split 1,269 train / 142 val / 605 test.
  - Note the class design: they explicitly separate **aerial person** from **ground person** — i.e. they solved the "is the worker at height?" problem by making it a *detection class* rather than a geometric computation. Pragmatic, and worth stealing for the MVP.
- **Training:** RTX 4090 + Ryzen 7 7800X3D, PyTorch 1.13, 200 epochs, batch 64, input 640×640, LR 0.01 → 1e-5.
- **Results:** **mAP50 = 92.7%**, **mAP50-95 = 75.7%** — beating YOLOv5 by 1.5 pp, YOLOv8 by 1.3 pp, YOLOv6 3.0 by 3.6 pp, Gold-YOLO by 0.9 pp and ATSS by 16 pp on mAP50.
- **Takeaway for us:** the margin over stock YOLOv8 is ~1.3 pp. **Architectural tinkering buys almost nothing here.** The 2,016-image dataset is the binding constraint, not the backbone.

### (c) YOLOv5 + OpenPose fusion — the pose-gated approach

> *Research on Real-Time Detection of Safety Harness Wearing of Workshop Personnel Based on YOLOv5 and OpenPose.* **Sustainability 14(10): 5872 (2022).** DOI: 10.3390/su14105872

- **Architecture:** YOLOv5 detects the harness; **OpenPose** extracts **18 torso/body keypoints**; hand-designed decision criteria combine the two to judge whether the harness is *worn correctly* for the worker's current posture.
- **Motivation stated by the authors:** when worker posture in the scene is complex, harness detection alone has a **high false-alarm rate**. Pose is used as a geometric prior to disambiguate.
- **Data:** images collected by web crawler + collected video streams. Not public.
- Related: Lim et al. (2022), *Advances in Civil Engineering* — YOLOv5 + OpenPose for harness **and hook** on system scaffolds in South Korea, reporting ~89% safety-device recognition accuracy.

### (d) Hook / lanyard state recognition — the hardest sub-problem

- **HDS-YOLOv5** — improved YOLOv5s specifically for **safety harness hook** detection.
- *Improved YOLOv7 Electric Work Safety Belt Hook Suspension State Recognition Algorithm Based on Decoupled Head*, **Electronics 13(20): 4017 (2024)** — explicitly targets the **suspension state** of the hook, i.e. whether it is hung on something. Uses a decoupled head to separate classification from localisation for this fine-grained state.
- Also relevant: an improved Faster R-CNN approach that decomposes the labelling problem into four single tasks (operators, non-operators, helmets, safety belts) and then **fuses detections by computing box overlap** to describe operator safety state. That IoU-fusion trick is a cheap, effective way to express "this PPE belongs to this person."

### (e) Fall event detection — skeleton-based, multi-person, edge-deployed

> *Robust skeleton-based AI for automatic multi-person fall detection on construction sites with occlusions.* **Automation in Construction (2025).** DOI: 10.1016/j.autcon.2025.106174 (YOSAP-LSTM)

- **Architecture (4 stages):** YOLOv8 (worker detection) → **SORT** (tracking) → **AlphaPose** (keypoint extraction) → **1D CNN-LSTM** (fall vs non-fall classification on the keypoint time series).
- **Results:** overall accuracy **98.66%**, sensitivity 97.32%; YOLOv8 detection stage 93.60%.
- **Why skeleton-based:** the paper argues 2D skeletons are lower-dimensional, more robust to background/lighting/partial occlusion, and **privacy-preserving** (no identifiable imagery leaves the pipeline) — a genuinely important property for worker acceptance and for GDPR-style compliance.
- Explicitly targets **multi-person** on **outdoor construction sites with occlusion** and **edge devices** — closing the gap the authors identify in prior work, which was mostly single-person and indoor.

### (f) Guardrail / scaffold condition detection — the collective-protection side

- **Kolar, Chen & Luo (2018)** — transfer learning + deep CNN for **safety guardrail detection in 2D images**; reported ~96.5% accuracy using **synthetic image augmentation** to expand training data. Confirms synthetic data works for rigid, geometric structures.
- **Buildings 15(13): 2147 (2025)** — *Computer Vision-Based Safety Monitoring of Mobile Scaffolding Integrating Depth Sensors.* YOLOv12 + **depth cameras**, six classes covering helmet use, **guardrail presence**, **outrigger presence**, and worker overcrowding on the platform. Crucially it adds a **status trigger module** that evaluates behaviour over a *time window*, which the authors report significantly reduces both false positives and missed detections. This is the temporal-consistency mechanism we should implement.
- **Mask R-CNN + Hough Transform** for **scaffolding completeness** (arXiv:2503.14716) — detects whether **cross braces** have been removed and not reinstalled, using segmentation then line detection then k-means clustering of the lines to find brace intersections. Motivated by the documented failure mode where braces are removed for convenience and forgotten, leaving a gap a worker can fall through.
- **JCEM 152(4), 2026** — guardrail detection using a hybrid of deep learning + **perspective correction** based on steel deck edges: detect vertical guardrail posts, correct perspective, then detect horizontal rails to verify proper installation. Reported Precision 0.89. Directly relevant to the "unprotected edge" detection target.

### (g) Monocular 3D and elevation reasoning

- **Automation in Construction (2026)** — UAV-based monocular **7-DoF 3D detection** of workers and MEWPs. Recovers global metric scale from monocular UAV video by using the **known dimensions of the MEWP basket** as a calibration reference, then applies interpretable geometry-based rules. Reports centimetre-level scale recovery at **18.4 FPS end-to-end**. This is the state of the art for "how do we get real-world metres from one camera on a construction site" — and its trick (calibrate against a known-size site object) is directly reusable.
- A 2026 MSc thesis (Univ. of Dayton) on falling-object hazards uses **DepthAnything V3 + SegFormer floor segmentation + RANSAC ground-plane fitting** to recover metric measurements **without external calibration**, then estimates each object's elevation. Same geometric recipe, applied to objects rather than people.

### (h) Non-vision baselines (important for honest comparison)

- **Lee et al. (2022), Sensors 22(16): 6107** — IMU sensor at the T7 vertebra; peak acceleration ≤4 g in normal work vs ≥9 g in FFH. Conv-LSTM regression achieved MAE 1.36 g and 97.6% risk classification accuracy.
- **Gomez-de-Gabriel et al.** — BLE beacon zoning + verification that the harness is connected to the corresponding **anchor point**, determining both that the worker is in the designated area and that the harness is correctly attached. The authors of the YOLOv7-hook paper note this works well in real construction environments but has **complicated operating procedures**.
- **Choo et al. (2023)** — wearable sensors to identify workers at height *and* determine safety-hook **anchoring status**.

**The pattern is unmistakable:** every approach that credibly verifies *attachment* rather than *wearing* uses a non-visual sensor. That is the honest state of the art.

## 3.4 Did they train from scratch or fine-tune?

| Work | Pretrained? | Fine-tuned? | From scratch? |
| :--- | :--- | :--- | :--- |
| Fang et al. 2018 | Yes (ImageNet-pretrained backbone in Faster R-CNN) | Yes (Wuhan site data) | No |
| ESE-YOLOv8 | Yes (COCO) | Yes (2,016 power-plant images) | Architecture modules trained as part of fine-tune |
| YOLOv5 + OpenPose | Yes for both | YOLOv5 fine-tuned; OpenPose used off-the-shelf | No |
| YOSAP-LSTM | YOLOv8 + AlphaPose pretrained | Detector fine-tuned | **LSTM classifier trained from scratch** (small, cheap) |
| Kolar et al. guardrail | Yes (transfer learning) | Yes + synthetic augmentation | No |
| Commercial vendors | Not disclosed; module counts (200+ at viAct) strongly imply fine-tuned narrow detectors | Yes | Almost certainly not |

**Conclusion: nobody trains a detector backbone from scratch for this problem.** The entire field is transfer learning + domain fine-tuning. The only components trained from scratch are tiny temporal heads (LSTM/GCN) with a few hundred thousand parameters.

## 3.5 Processing power required (the feasibility-critical column)

| Work | Training hardware | Training cost | Inference |
| :--- | :--- | :--- | :--- |
| ESE-YOLOv8 | **1× RTX 4090**, 200 epochs, batch 64, 640×640, 2,016 images | Hours, single GPU | Real-time YOLO-class |
| YOSAP-LSTM | Not the bottleneck; designed **for edge devices** | Modest | Real-time multi-person on edge |
| UAV monocular 3D | Research-scale | — | **18.4 FPS end-to-end** including depth |
| Kolar guardrail CNN | Single-GPU transfer learning | Hours | Frame-level, non-real-time acceptable |
| Our target | 1× RTX 3090/4080 (24/16 GB) | 4–8 h | 25–30 FPS/stream on RTX 3090; 1–2 streams on Jetson Orin Nano Super |

**This is the most encouraging finding in the whole document.** The published SOTA for safety-belt detection was trained on a *single consumer GPU* with *~2,000 images* in a few hours. Nothing about this problem requires compute we do not already have.

---

# 4. Limitations & Weaknesses of Existing Solutions

This section is the most important input to our "what could we add" decision.

## 4.1 The tie-off verification gap (the field's central failure)

Almost every vision system verifies that a harness is **worn**. Almost none verifies it is **connected**.

- OSHA's own commonly-cited violation list includes **inadequate anchor points** — tying off to tree branches, vent pipes or conduit that cannot support the required 5,000 lb per attached worker. A vision system that sees "harness: yes" and stops there would pass this worker.
- The papers that attack attachment directly (HDS-YOLOv5, YOLOv7 decoupled-head hook suspension state) are working on **hook state in isolation**, mostly in electric-power scenarios with close-range cameras — not "is this specific hook on a compliant anchor at 40 m standoff."
- The only credible attachment verification in the literature is **non-visual** (BLE anchor pairing, IMU hook sensors), and even the authors describing it call the operating procedure complicated.
- **Consequence:** current systems can produce a *false sense of compliance*. This is arguably worse than no system, because it generates green dashboards for workers who are unprotected.

## 4.2 Dataset poverty and non-reproducibility

- Fang et al.'s Wuhan database, ESE-YOLOv8's Guangdong power-plant set, and the YOLOv5+OpenPose crawler set are **all private**. Nobody can reproduce any of these numbers.
- Public harness data on Roboflow Universe exists but is fragmented into dozens of tiny projects (43, 52, 61, 65, 96, 100, 164, 201, 208, 313, 419, 433, 796 images...) with inconsistent taxonomies. The largest coherent one found is a 21.7k-image instance-segmentation set (WORKSAFER) whose classes include Safety Harness.
- A 2024 arXiv paper on AR-facilitated fall-hazard inspection states the problem plainly: one of the main challenges for camera-based FFH work is the **limited availability of public datasets** for training.
- **The mainstream construction-safety benchmarks do not contain a harness class at all.** The widely used Roboflow *Construction Site Safety Image Dataset* (2,801 images) has classes: Hardhat, Mask, NO-Hardhat, NO-Mask, NO-Safety Vest, Person, Safety Cone, Safety Vest, machinery, vehicle. No harness. No guardrail. No scaffold. SODA (19,892 images, 15 classes) covers workers/machinery/materials — not fall protection.

## 4.3 Elevation is faked, not computed

ESE-YOLOv8's solution to "is the worker at height?" is to make **aerial person** a detection class and let the CNN learn it from context. That works within one power plant's camera geometry and will not transfer. Commercial products mostly sidestep it by having the customer **manually draw the height zone** on each camera during setup, or by requiring the detection to occur "at the point of entry to the height work zone." None of this generalises to a camera being moved, a scaffold being raised a lift, or a new floor being poured.

## 4.4 Static-condition detection is where the value is, but it's under-served

Intenseye's Koçtaş case — flagging **absent guardrails** — produced a permanent physical fix. Kolar's guardrail CNN and the 2026 perspective-correction guardrail work show this is tractable. Yet most vendor marketing is behaviour-focused (harness on/off) rather than condition-focused (guardrail present/absent, cross-brace reinstalled, opening covered). **Collective protection is higher in the hierarchy of controls than PPE**, and it is easier to detect (rigid, geometric, static). This is an exploitable gap.

## 4.5 Alert fatigue and unpublished false-positive rates

- Fang et al.'s 80% precision means roughly one in five "no harness" alerts was wrong — in 2018, on curated data, at favourable range.
- The YOLOv5+OpenPose authors explicitly built their pose fusion *because* harness detection alone had a high false-alarm rate under complex postures.
- Vendors publish accuracy claims (99.4%, "95%+") with **no dataset, protocol, threshold, or class breakdown**. These are not comparable numbers and should not be treated as targets.
- Industry commentary on evaluating these platforms warns that alert fatigue from inaccurate detections undermines adoption quickly and advises demanding accuracy benchmarks rather than feature lists.

## 4.6 Deployment and infrastructure limits

- Height work happens on facades, roofs, and moving scaffolds — **exactly where fixed PoE CCTV is hardest to mount and aim**. viAct's answer is drones (viAER) and battery/solar mobile edge boxes (viMOV, ~50 h battery, 4G); Everguard's answer is wearables. Both are admissions that fixed cameras alone don't cover this hazard.
- Cameras mounted on scaffolds vibrate; any homography or zone calibration drifts.
- Cloud-dependent architectures (Intenseye's default) are poorly suited to remote or connectivity-poor sites, which is why edge-first vendors emphasise on-site processing.

## 4.7 Privacy and worker-relations friction

Continuous monitoring of individual workers is a labour-relations issue. viAct's mitigations (automatic face and plate blurring, edge-only processing, GDPR alignment) and the skeleton-based literature's privacy argument both point the same way: **the system should be designed so identifiable imagery never has to leave the device**. If our system needs to store worker faces to function, it will not be adopted.

---

# 5. Edge Cases & Bottlenecks

## 5.1 Edge cases

| # | Edge case | Why it breaks the system | How existing work handles it | Can we handle it? |
| :-- | :--- | :--- | :--- | :--- |
| 1 | **Harness worn *under* a hi-vis vest or jacket** | The straps and D-ring are physically invisible. Ground truth is unobservable from the camera. | Largely unaddressed. Some vendors verify **at the point of entry** to the zone, before the jacket goes on. | **Partially.** Adopt entry-point verification + persist the compliance state on the track ID. Cannot be solved frame-wise. |
| 2 | **Harness worn but lanyard not clipped** | Visually near-identical to compliant. The safety-relevant fact is a *relation*, not an object. | Hook-state papers (HDS-YOLOv5, YOLOv7 decoupled head); BLE/IMU smart hooks in industry. | **No, not reliably by vision alone.** This is the honest limitation. Mitigate by detecting a *free-hanging* lanyard (a dangling hook is visually distinctive) rather than proving attachment. |
| 3 | **Body belt mistaken for full-body harness** | Body belts have been **prohibited for fall arrest since 1 Jan 1998** (positioning only). A detector trained on "belt-like webbing" will pass a non-compliant worker. | Not addressed in any paper found. | **Yes** — make it an explicit negative class in the taxonomy. Cheap and differentiating. |
| 4 | **Backpack straps / tool-belt / rope confused for harness** | Same colour family, similar geometry, similar torso placement. | Pose-gating (YOLOv5+OpenPose) was introduced partly for this. | **Yes** — pose-gated torso ROI + hard-negative mining. |
| 5 | **Scaffold cross-brace removed and not reinstalled** | Creates a gap a worker falls through; the scaffold still "looks like" a scaffold. | Mask R-CNN + Hough transform + k-means on line intersections (arXiv 2503.14716). | **Yes** — proven approach, geometric, no huge dataset needed. |
| 6 | **Guardrail temporarily removed for material handling** | Legal for short windows *with* an alternative system; a naive detector alarms constantly. | Perspective-corrected guardrail detection (JCEM 2026); temporal windowing. | **Yes** with a hysteresis + permit-window rule. |
| 7 | **Worker crouching, kneeling, or lying to work (roofing, rebar tying)** | Aspect-ratio and centroid-height fall heuristics fire immediately. | Skeleton + temporal classifiers (YOSAP-LSTM); "status trigger module" over a time window (Buildings 2025). | **Yes** — never use single-frame geometry for fall classification. |
| 8 | **Post-arrest suspension (suspension trauma)** | The worker is *saved* but now dying slowly. Standard fall detectors classify "fall" then stop. Orthostatic intolerance develops within minutes. | Essentially unaddressed commercially. | **Yes — and this is our best differentiator.** A suspended worker is a stable, visually distinctive state (vertical, elevated, static, tracked ID persisting) that is *easier* to detect than the fall itself. |
| 9 | **Silhouetting / backlighting against sky** | Rooftop and leading-edge workers are imaged against bright sky; the subject becomes a near-textureless dark blob. Harness contrast → zero. | Not addressed in the literature we found. | **Partially** — HDR/tone-mapping preprocessing, exposure-bracketed augmentation, and accepting that harness verification must happen at entry, not at the edge. |
| 10 | **Extreme range / small objects** | A worker on a 20-storey facade is <30 px tall; harness webbing is sub-pixel. | SAHI (Slicing Aided Hyper Inference) tiling; higher-res sensors. | **Partially** — SAHI recovers the *person*, not the harness. Below a range threshold the system should downgrade to person-in-zone detection and say so. |
| 11 | **Occlusion by debris netting / safety mesh / formwork** | The exact structures that mark height work also fragment the silhouette. | Kalman prediction in trackers; skeleton robustness argument. | **Partially** — ByteTrack/BoT-SORT bridge short gaps; skeleton input degrades more gracefully than RGB. |
| 12 | **Camera vibration on scaffold-mounted units** | Any manually drawn height zone or homography drifts out of alignment. | Static mounts; periodic recalibration. | **Partially** — feature-point re-registration each N minutes; flag drift rather than silently mis-alerting. |
| 13 | **Night / low-light shift work** | RGB contrast collapses. | IR illuminators, thermal feeds (viAct supports thermal input). | **Yes** for person detection; **No** for harness colour/texture. Thermal cannot see webbing. |
| 14 | **Multi-worker crowding on a small platform** | ID swaps break the per-worker protection state machine. | BoT-SORT / DeepOCSORT with appearance embeddings. | **Yes** with appearance-based Re-ID, at extra compute cost. |
| 15 | **Regional PPE variation** | Egyptian/Gulf sites use different harness brands, colours, and worker attire (including thawb, turbans, varied hi-vis standards) than the Chinese/Korean datasets the literature is built on. | Not addressed — all published datasets are East-Asian or Western. | **Yes, and this is a legitimate contribution:** build the first regionally representative annotated set. |

### Most dangerous edge case

**A worker wearing a harness with an unattached (or improperly anchored) lanyard, on a scaffold, imaged against the sky.** Every failure mode compounds: the harness is detected (green), the lanyard is invisible against backlighting, and the system reports compliance for a worker with zero fall protection. The system's output is not merely wrong — it is *confidently* wrong in the direction that gets someone killed.

**Design implication:** the system must be able to output **UNKNOWN**, not just SAFE/UNSAFE. Any pipeline that forces a binary decision under insufficient evidence is unsafe by construction.

## 5.2 Bottlenecks

Ranked by how much they constrain the project.

### 1. Attachment/tie-off verification (perception bottleneck) — **BLOCKING for the full problem**
Cannot be solved by monocular RGB at realistic standoff. Every credible solution uses a second sensor. **Mitigation: scope it out of the MVP.** Detect *worn vs not worn*, *free-hanging lanyard*, and *at-height-without-any-harness*. Document attachment as out of scope with reasoning. This is a legitimate and defensible scoping decision for a graduation project.

### 2. Dataset availability for the harness/guardrail/scaffold class set (data bottleneck) — **HIGH**
Public data is fragmented, small, and inconsistently labelled. The largest published academic result used **2,016 images**. We will need to aggregate Roboflow projects, unify a taxonomy, and hand-annotate ~1,500–3,000 regional frames.

### 3. Elevation inference (geometry bottleneck) — **MEDIUM–HIGH**
Getting "≥1.8 m above a lower level" from one camera. Three tiers of solution, in ascending difficulty:
   - **T1 (MVP):** operator draws height-zone polygons per camera at setup. Zero ML. This is what commercial products effectively do.
   - **T2:** treat "aerial person" vs "ground person" as detection classes (the ESE-YOLOv8 approach). Works within a fixed camera geometry.
   - **T3 (research):** Depth Anything V2/V3 + semantic ground segmentation + RANSAC plane fit → metric elevation without calibration; or scale recovery from a known-size site object (the MEWP-basket trick from the 2026 UAV paper).

### 4. Camera coverage of elevated work (infrastructure bottleneck) — **MEDIUM**
Fixed CCTV rarely has good sightlines onto roofs and facades. Vendors solve this with drones and mobile edge boxes. For our prototype, we control the footage, so this is a deployment concern rather than a research blocker — but it must be stated honestly in the feasibility verdict.

### 5. No ground truth for real falls (evaluation bottleneck) — **MEDIUM**
We cannot film real FFH events. Options: use public fall datasets (Le2i, URFD, UP-Fall, NTU RGB+D) for the *fall classifier* even though they are indoor/elderly-care, and use synthetic renders (Unreal Engine 5 / Blender) for at-height falls. Both are domain-shifted; the shift must be reported, not hidden.

### Biggest bottleneck (single answer)
**The absence of a public, construction-domain, height-specific dataset with a consistent taxonomy covering {harness, no-harness, lanyard, hook, guardrail, scaffold, opening, aerial-person}.** Every other problem is downstream of this one. Fixing it is also the most citable contribution we could make.

---

# 6. Models & Algorithms — Component Analysis

## 6.1 Primary detector

| | Option A | Option B | Option C |
| :--- | :--- | :--- | :--- |
| **Model** | **YOLO26** (m/s) | **RF-DETR** (S/M/L) | YOLO11 (m) |
| **Released** | January 2026 | March 2025; ICLR 2026 | Sept 2024 |
| **Architecture** | CNN, **NMS-free** one-to-one head, DFL removed, ProgLoss + STAL label assignment, MuSGD optimiser | Real-time DETR; **DINOv2 ViT backbone**; architecture found by weight-sharing NAS | CNN, C3k2 + SPPF, anchor-free decoupled head |
| **COCO** | 40.9–57.5 mAP across 5 scales | RF-DETR-L **56.5 AP50:95**; 2XL **60.1** (first real-time model past 60) | ~53.5 (x) |
| **Latency (T4, TensorRT FP16)** | 1.7–11.8 ms | 2.3–17.2 ms (L = 6.8 ms) | ~6–12 ms |
| **Domain transfer** | Strong; STAL improves small-object accuracy | **SOTA on RF100-VL** (the benchmark that measures transfer to real custom datasets) | Good |
| **License** | **AGPL-3.0** (commercial licence purchasable) | **Apache 2.0** for Nano→Large (XL/2XL under PML 1.0) | AGPL-3.0 |
| **Extras** | Native pose, seg, **metric depth estimation**, OBB, open-vocab | Detection + Seg + **Keypoint (preview)**; keypoint preview beats YOLO26x-pose on COCO keypoints | Pose, seg, OBB |
| **Edge** | Explicitly edge-first; up to 43% faster CPU ONNX than YOLO11n | Nano runs on edge | Mature Jetson support |

**Recommendation: RF-DETR (Nano/Small/Medium) as primary, YOLO26 as the speed baseline.**

Reasoning:
1. **License.** Ultralytics is AGPL-3.0. For a university project that may be published, demoed, or commercialised, Apache 2.0 removes a real legal headache. RF-DETR core models and code are Apache 2.0 with no copyleft obligations.
2. **Domain transfer is the metric that matters here.** Our dataset will be small (~5–25k images) and domain-specific. RF-DETR leads RF100-VL, which is specifically designed to measure exactly that. COCO mAP is nearly irrelevant to us.
3. **One family covers detection + keypoints.** RF-DETR Keypoint (preview, Apache 2.0) means the harness detector and the pose estimator can share one API and one deployment path.
4. Keep YOLO26n/s as the **edge fallback** — NMS-free inference gives deterministic latency in crowded scenes, which matters on Jetson.

## 6.2 Full component table

| Component | Purpose in *this* problem | Recommended | Alternatives | License |
| :--- | :--- | :--- | :--- | :--- |
| **Detector** | person, harness, no-harness, lanyard, hook, guardrail, scaffold, ladder, MEWP, opening | **RF-DETR-M** | YOLO26m, YOLO11m, RT-DETR | Apache 2.0 / AGPL |
| **Tracker** | persistent worker ID so protection state survives occlusion | **ByteTrack** | BoT-SORT, DeepOCSORT (appearance Re-ID for crowded platforms) | MIT |
| **Pose** | torso keypoints → crop harness ROI; body configuration for fall classification | **RF-DETR Keypoint** or **YOLO26-pose** | RTMPose, AlphaPose, OpenPose | Apache 2.0 / AGPL |
| **Second-stage classifier** | harness / no-harness / body-belt on the pose-gated torso crop | Small CNN (EfficientNet-B0 / MobileNetV3) or ViT-tiny | The Fang et al. cascade pattern | — |
| **Depth (optional, T3)** | metric elevation without calibration | **Depth Anything V2** (metric variants exist for Small & Base) | Video Depth Anything (temporal consistency), Depth Pro, YOLO26 depth task | Apache 2.0 |
| **Ground plane** | ground segmentation for RANSAC plane fit | SegFormer | SAM 2/3, YOLO26-seg | — |
| **Temporal / fall** | fall vs crouch vs lie-down over a window | **1D CNN-LSTM** on keypoint sequences (YOSAP-LSTM pattern) | ST-GCN, X3D, SlowFast | — |
| **Rules engine** | encode 1926.501/451 as geometry | **Shapely** + custom Python state machine | SciPy.spatial, OpenCV polygon ops | BSD |
| **Zone / analytics glue** | polygon zones, line crossing, annotation | **Roboflow Supervision** | Custom | MIT |
| **Small-object recovery** | far-field workers | **SAHI** tiled inference | Higher-res sensor | MIT |
| **VLM (stretch)** | natural-language incident narratives for EHS reports | Florence-2, Qwen2-VL, Moondream2 | GPT-4o (cloud, not edge) | Varies |

## 6.3 Do we need to train anything from scratch?

| Component | Pretrained available | Fine-tune needed | From scratch |
| :--- | :---: | :---: | :---: |
| Detector | ✅ COCO | ✅ **Required** — no COCO class for harness/guardrail/scaffold | ❌ |
| Tracker | ✅ Algorithmic, no weights | ❌ Parameter tuning only | ❌ |
| Pose | ✅ COCO keypoints | ❌ Usually works off-the-shelf on humans | ❌ |
| Harness classifier (2nd stage) | ✅ ImageNet backbone | ✅ Required | ❌ |
| Depth | ✅ Depth Anything V2 | ⚪ Optional | ❌ |
| Fall classifier (LSTM/GCN) | ❌ | — | ✅ **Yes** — but it's a tiny head (<1 M params), trained in minutes on keypoint sequences |
| Rules engine | N/A | ❌ | ✅ Custom code |

**Answer: >90% of the CV capability is pretrained + fine-tuned. The only from-scratch training is a small temporal head, which is trivial.**

---

# 7. Data Feasibility

## 7.1 Existing datasets

### PPE / construction detection

| Dataset | Size | Classes relevant to us | Annotations | License | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Roboflow Construction Site Safety Image Dataset** | 2,801 imgs (2,605/114/82) | Hardhat, NO-Hardhat, Safety Vest, NO-Safety Vest, Person, machinery, vehicle, Safety Cone, Mask, NO-Mask | Bbox (YOLO) | Roboflow / CC | ⚠️ **No harness, no guardrail, no scaffold.** Useful only for the `person` backbone warm-up |
| **SODA** (Site Object Detection dAtaset) | 19,892 imgs | 15 classes: workers, machinery, materials | Bbox | Academic / open | ⚠️ Same gap — good for `person`/site context, nothing height-specific |
| **WORKSAFER (Roboflow)** | 21.7k imgs | Gloves, Hardhat, **Safety Harness**, Safety Boots, Safety Vest, No Safety Gear | **Instance segmentation** | Roboflow Universe | ✅ **Largest harness-bearing public set found.** Segmentation masks are a bonus |
| **NTU-authored Roboflow set** | 4,214 imgs + 1 model | Harness, no_safety-harness, eyewear, helmet, vest, etc. | Bbox | Roboflow Universe | ✅ Good secondary source |
| **`body_harness` (Construction Images)** | 796 imgs | safety harness, worker | Bbox | **CC BY 4.0** | ✅ Small but cleanly licensed |
| **Assorted Roboflow harness projects** | 43–433 imgs each (dozens of them) | safety harness, harness hook, safety shoes, lifeline, no-belt, cage, rope | Bbox | Mostly CC BY 4.0 | ⚠️ Aggregate into one taxonomy; individually useless |
| **Fang et al. Wuhan harness DB** | not stated | worker, harness | Bbox + class | **Private** | ❌ Not obtainable |
| **ESE-YOLOv8 Guangdong set** | 2,016 imgs | ground person, aerial person, safety belt | Bbox | **Private** | ❌ Not obtainable, but the **class design is copyable** |

### Fall event / action datasets

| Dataset | Content | Modalities | Relevance |
| :--- | :--- | :--- | :--- |
| **UR Fall Detection (URFD)** — Univ. of Rzeszów | 70 sequences (30 fall + 40 ADL), 2 Kinect cameras | RGB, depth, skeleton, accelerometer | ⚠️ Indoor, elderly-care. Most-used fall benchmark (~40 studies) |
| **Le2i / ImViA FDD** | 143 fall + 79 ADL videos across Home / Coffee room / Office / Lecture room, 320×240 @ 25 FPS | RGB | ⚠️ Indoor; varied lighting/clothing/shadow — useful for robustness training |
| **UP-Fall (HAR-UP)** | 17 subjects, 11 activities, 5 fall types | RGB, IR, inertial | ⚠️ Indoor, but large and multimodal |
| **MultiCam** | 24 scenarios × 8 camera viewpoints | RGB | ✅ **Best for viewpoint robustness** — multi-view falls are exactly our occlusion problem |
| **NTU RGB+D / RGB+D 120** | 56,880 samples, 60 (→120) classes incl. "falling down" (948 clips), 1920×1080 @ 30 FPS, 25-joint 3D skeletons, 3 synchronised Kinects at −45°/0°/+45° | RGB, depth, IR, 3D skeleton | ✅ **Largest skeleton fall source.** Pretrain the temporal head here |

**Critical honest statement: there is no public dataset of real falls from height on construction sites.** All fall datasets above are indoor, ground-level, staged, and mostly elderly-care oriented. The domain shift to "worker falls off a scaffold" is severe. This must be declared as a limitation in Round 3 and in the thesis.

## 7.2 Data availability assessment

- **Person / worker detection:** 🟢 **Excellent** — SODA, Roboflow construction sets, COCO.
- **Harness (worn / not worn):** 🟡 **Adequate but fragmented** — WORKSAFER (21.7k) + NTU set (4.2k) + ~15 small projects ≈ 25–28k images after de-duplication and taxonomy unification. Enough for a fine-tune.
- **Lanyard / hook / attachment state:** 🔴 **Poor** — a handful of projects with a "harness hook" class, tens to low hundreds of images. Confirms the §5.2 bottleneck.
- **Guardrail / scaffold / opening:** 🔴 **Poor publicly**, but 🟢 **synthesisable** — these are rigid geometric structures, which is exactly the case where Kolar et al. showed synthetic augmentation reaches ~96.5% accuracy, and where the Mask R-CNN + Hough line approach works without a big dataset.
- **Fall events at height:** 🔴 **Non-existent publicly** — must use domain-shifted indoor datasets + synthetic.

**Overall: 🟡 Medium.** Substantially worse than the proximity/PPE problem, and this is the honest reason this problem scores lower on feasibility.

## 7.3 Can we collect more data?

✅ Yes, four routes, in order of cost-effectiveness:

1. **Aggregate + re-annotate Roboflow Universe.** ~25k images exist across projects. The work is unifying taxonomies, not labelling from zero. Estimated 2–3 person-days with Roboflow's merge tooling.
2. **Synthetic generation (Unreal Engine 5 / Blender).** Best for exactly the classes we lack: guardrails, scaffolds, floor openings, and — critically — **falls from height**, which cannot be filmed. Automatic pixel-perfect bbox/mask/keypoint labels come free from the renderer. Precedent: Kolar et al.'s ~96.5% guardrail accuracy with synthetic augmentation; SSHFD trained fall models purely on synthetic and tested on real MultiCam/Le2i.
3. **YouTube / site-vlog mining.** Roofing, scaffolding, tower-crane and facade-work channels contain enormous amounts of real height work with real harnesses in real lighting. Legally: use for research under fair dealing, do not redistribute frames, document provenance.
4. **Regional collection (the differentiating one).** Photograph/film real Egyptian sites (with permission) to capture local harness brands, local scaffold types (including bamboo/steel-tube variants), local workwear, and local lighting/dust conditions. **No published dataset covers the MENA region.** ~1,500–3,000 annotated frames is achievable and is a genuine contribution.

## 7.4 Annotation requirements

| Annotation type | Needed for | Difficulty |
| :--- | :--- | :--- |
| **Bounding boxes** | person, harness, no-harness, hook, guardrail, scaffold, ladder, MEWP, opening | 🟢 Easy (CVAT / Label Studio / Roboflow) |
| **Segmentation masks** | guardrail rails and scaffold braces (thin, elongated — boxes fit them badly) | 🟡 Medium |
| **Keypoints** | reuse COCO-pretrained pose; no new keypoint annotation needed | 🟢 None |
| **Track IDs** | multi-frame sequences for the protection state machine and fall classifier | 🟡 Medium (semi-automatic with ByteTrack + manual correction) |
| **Temporal segment labels** | fall / near-fall / normal on video clips | 🟡 Medium |
| **Zone polygons** | height zones, edge lines, per camera | 🟢 One-time UI task at setup, not dataset annotation |

**Estimated annotation difficulty overall: 🟡 Medium.** Higher than the proximity problem because of thin-structure segmentation and temporal labels.

---

# 8. Compute & Hardware Feasibility

## 8.1 Training budget

| Model | GPU | VRAM | Dataset | Epochs | Est. time |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RF-DETR-M (detector) | 1× RTX 3090 / 4080 / A10G | 16–24 GB | ~25k imgs @ 640 | 100–150 | **6–10 h** |
| YOLO26m (baseline) | 1× RTX 3090 | 16 GB | ~25k imgs @ 640 | 150–200 | **4–7 h** |
| Harness 2nd-stage classifier | 1× RTX 3090 | 6 GB | ~30k torso crops @ 224 | 30 | **< 1 h** |
| 1D CNN-LSTM fall head | 1× RTX 3090 or **CPU** | < 2 GB | keypoint sequences | 100 | **< 20 min** |
| Depth Anything V2 | — | — | — | — | **No training** (zero-shot / off-the-shelf metric variant) |

**Reference point:** ESE-YOLOv8 — the published SOTA for this exact task — was trained on a **single RTX 4090** for 200 epochs at batch 64. Our hardware is in the same class.

## 8.2 Inference budget

Per-frame latency estimate for the **full MVP pipeline** on an RTX 3090 (TensorRT FP16):

| Stage | Latency | Notes |
| :--- | :--- | :--- |
| Decode + preprocess | ~2 ms | NVDEC / GStreamer |
| RF-DETR-M detection | ~7 ms | T4 numbers scale favourably to 3090 |
| ByteTrack | ~2 ms | CPU, >300 FPS |
| Pose (top-down, ~4 workers) | ~12 ms | Scales linearly with person count — the real cost driver |
| Harness classifier (4 crops, batched) | ~3 ms | MobileNetV3 @ 224 |
| Rules + state machine (Shapely) | ~2 ms | |
| **Total** | **~28 ms** | **≈ 35 FPS single stream** ✅ |

With **Depth Anything V2-Small** added for T3 elevation, add ~25–40 ms — but depth need only run **every N frames** (the scene geometry is static), so amortised cost is negligible.

## 8.3 Our hardware vs required

| | Available | Required | Verdict |
| :--- | :--- | :--- | :--- |
| **Local GPU** | RTX 3090 (24 GB) / RTX 4080 | 1× 16–24 GB GPU | ✅ **Sufficient** |
| **CPU / RAM** | Ryzen 9 / i9, 32–64 GB | 8+ cores, 32 GB | ✅ |
| **Cloud (if needed)** | AWS g5.xlarge (A10G 24 GB) or RunPod/Vast.ai RTX 4090 @ ~$0.40–$1.00/h | ~20 GPU-hours total | ✅ **< $25** |
| **Edge target** | Jetson Orin Nano Super — **$249**, 67 INT8 TOPS, 102 GB/s, 8 GB, 1024 CUDA + 32 Tensor cores, 25 W mode | 1–2 RTSP streams at ≥15 FPS | ✅ with INT8 + nano/small models; drop full pose or run it every 3rd frame |
| **Edge (headroom)** | Jetson Orin NX 16 GB | 4–6 streams | ✅ if budget allows |

**Feasibility verdict: 🟢 Easily possible locally.** Compute is *not* a constraint on this problem. Data is.

---

# 9. Architecture — How We Would Build It

## 9.1 The pipeline

```
                    [ RTSP / MP4 / Drone feed ]
                              |
                   [ Decode + preprocess ]         GStreamer / PyAV / NVDEC
                              |
       +----------------------+----------------------+
       |                                             |
[ SCENE PASS (every N frames) ]            [ WORKER PASS (every frame) ]
       |                                             |
[ Detector: guardrail, scaffold,          [ Detector: person, harness,
  ladder, MEWP, opening, edge ]             no-harness, hook, lanyard ]
       |                                             |
[ Static condition state:                  [ ByteTrack -> persistent ID_k ]
  guardrail present? brace                            |
  reinstalled? opening covered? ]          [ Pose: torso keypoints ]
       |                                             |
       |                              [ Pose-gated torso crop -> harness
       |                                classifier: HARNESS / NO_HARNESS /
       |                                BODY_BELT / OCCLUDED ]
       |                                             |
       +----------------------+----------------------+
                              |
                 [ ELEVATION RESOLVER ]
        T1: manual height-zone polygon (MVP)
        T2: aerial-person vs ground-person class
        T3: DepthAnythingV2 + ground segmentation + RANSAC plane
                              |
                 [ OSHA RULES ENGINE (Shapely) ]
        1926.501(b)(1)  edge/surface >= 1.8 m -> protection required
        1926.451(g)     scaffold > 3.0 m      -> guardrail and/or PFAS
        1910.28         general industry >= 1.2 m
        holes/openings  no height threshold
        body belts      never valid for arrest (banned 1998)
                              |
              [ PER-WORKER PROTECTION STATE MACHINE ]
   GROUND -> APPROACHING_EDGE -> AT_HEIGHT_PROTECTED
                             -> AT_HEIGHT_UNPROTECTED
                             -> FALLING -> SUSPENDED / FALLEN
                              |
        [ TEMPORAL CONFIRMATION: status-trigger window, N frames ]
                              |
             [ EVENT: dedup + cooldown + severity ]
                              |
    +-------------------------+--------------------------+
    |                         |                          |
[ Edge siren /        [ WebSocket -> React        [ PostgreSQL
  strobe (MQTT) ]       supervisor dashboard ]      event log + PDF audit ]
```

## 9.2 Why two passes?

The **scene pass** (guardrails, scaffolds, openings) is a *static condition* problem — it changes on the timescale of minutes, so running it every 15–30 frames is free. The **worker pass** is a *dynamic behaviour* problem needing every frame. Splitting them is the single biggest compute saving in the design, and it mirrors what viAct does with its module library architecture.

## 9.3 The protection state machine (our core contribution)

Frame-level classification is the wrong abstraction for this problem. Instead, each tracked worker carries a state:

| State | Entry condition | Alert |
| :--- | :--- | :--- |
| `GROUND` | worker outside all height zones | none |
| `APPROACHING_EDGE` | inside outer buffer of an edge polygon | soft warning (hysteresis outer band) |
| `AT_HEIGHT_PROTECTED` | inside height zone AND (guardrail present OR harness=HARNESS) | log exposure minutes |
| `AT_HEIGHT_UNPROTECTED` | inside height zone AND no guardrail AND harness ∈ {NO_HARNESS, BODY_BELT} for > N frames | **CRITICAL** — siren + SMS |
| `UNKNOWN` | harness=OCCLUDED and no prior compliant state on this ID | **flag for human review**, do not assert safe |
| `FALLING` | rapid centroid descent + pose orientation change over window | **CRITICAL** |
| `SUSPENDED` | post-`FALLING`, track persists, vertical posture, elevated, near-static > 5 s | **CRITICAL + rescue timer starts** |
| `FALLEN` | horizontal pose at lower level, static > threshold | **CRITICAL + medical** |

The state machine is what turns detections into safety events, and it is where the `UNKNOWN` state — absent from every system we surveyed — lives.

## 9.4 Detection → Safety Event, worked example

```
Frame t:   Detector -> person(0.94) @ [412,180,468,340]
                       scaffold(0.88) @ [380,150,700,600]
                       guardrail: NOT DETECTED in scaffold region
Frame t:   ByteTrack -> ID #37 (tracked since t-410)
Frame t:   Pose      -> shoulders (428,205),(455,207); hips (430,282),(452,284)
                     -> torso crop [424,200,459,290]
Frame t:   Classifier-> NO_HARNESS (0.81)
Frame t:   Elevation -> centroid inside HEIGHT_ZONE_2 (scaffold level 3, 6.2 m)
Rule:      1926.451(g): scaffold > 3.0 m AND no guardrail AND no PFAS
State:     ID #37: AT_HEIGHT_PROTECTED -> AT_HEIGHT_UNPROTECTED  (pending)
Frames t..t+11 (0.4 s @ 30 FPS): condition persists  -> CONFIRMED
Event:     WORKER_AT_HEIGHT_NO_FALL_PROTECTION
           { id: 37, zone: "scaffold_L3", height_m: 6.2,
             standard: "29 CFR 1926.451(g)", severity: CRITICAL,
             evidence: frame_t.jpg + 5 s clip, ts: 2026-09-01T14:23:07Z }
Action:    MQTT -> local strobe;  WebSocket -> dashboard;  INSERT -> events
Cooldown:  suppress duplicate for this ID/zone pair for 30 s
```

### Required reasoning capabilities
- **Spatial:** point-in-polygon (worker in height zone), 2D→metric elevation, structure–worker association
- **Attribute:** fine-grained harness vs body-belt vs none, on a pose-gated crop
- **Relational:** does this PPE belong to this person (IoU-based PPE↔person assignment)
- **Temporal:** N-frame persistence, fall trajectory over a window, suspension dwell time
- **Regulatory:** threshold selection by structure type (6 ft edge vs 10 ft scaffold vs 4 ft general industry vs 0 ft for openings)

---

# 10. False Positives & False Negatives

## 10.1 The asymmetry that governs every design decision

| | Cost |
| :--- | :--- |
| **False positive** (alarm when the worker is protected) | Alert fatigue → supervisors disable the system → total loss of value |
| **False negative** (silence when the worker is unprotected) | Potential fatality |

For fall protection specifically, **recall must be prioritised over precision** — which is exactly the operating point Fang et al. landed on (80% precision / 98% recall). But an FP rate high enough to cause disablement converts to an FN rate of 100%. The resolution is not to pick a threshold; it is to **separate alert severity from detection confidence**, and to add the `UNKNOWN` state so the system escalates uncertainty to a human instead of guessing.

## 10.2 False positives

| Cause | Mechanism | Mitigation |
| :--- | :--- | :--- |
| Harness hidden under vest/jacket | Detector genuinely cannot see it | **Entry-point verification** + persist compliance on track ID; emit `UNKNOWN` not `UNSAFE` |
| Backpack / tool belt / rope reads as harness (or vice versa) | Similar torso geometry & colour | Pose-gated crop + hard-negative mining + explicit distractor classes |
| Crouching/kneeling worker reads as a fall | Aspect-ratio heuristics | **Never single-frame.** Temporal window + skeleton classifier (YOSAP-LSTM pattern) |
| Worker safely behind an existing guardrail flagged as edge-proximate | Zone polygon drawn without guardrail awareness | Rule conjunction: edge proximity AND guardrail absent |
| Guardrail legitimately removed for material handling | Momentary compliant exception | Hysteresis + permit-window suppression + short grace period |
| Camera vibration shifts the height zone | Calibration drift | Periodic feature-point re-registration; raise a *calibration* alert, not a *safety* alert |
| Detector flicker across frames | Confidence noise near threshold | **Status-trigger module** — require persistence over N frames (Buildings 2025 reports this significantly reduces both FP and FN) |

**Three mandatory mitigations:**
1. **Temporal consistency:** violation must persist ≥ N consecutive frames (N ≥ 8, ≈0.3 s @ 30 FPS).
2. **Hysteresis zones:** outer warning band vs inner critical band, with different exit thresholds.
3. **Cooldown:** suppress repeat alerts for the same (ID, zone, rule) tuple for 20–30 s.

## 10.3 False negatives

| Cause | Mechanism | Mitigation |
| :--- | :--- | :--- |
| **Lanyard not clipped** | Not visually resolvable | **Scope out.** Detect free-hanging lanyard as a proxy; document limitation |
| Silhouetting against sky | Zero texture on subject | HDR preprocessing; exposure-bracketed augmentation; entry-point verification |
| Extreme range (<30 px worker) | Sub-pixel harness | SAHI tiling recovers the person; below threshold degrade to `UNKNOWN` and report reduced capability |
| Occlusion by netting/formwork | Fragmented silhouette | ByteTrack Kalman bridging; skeleton input degrades gracefully; multi-camera FOV overlap |
| Night / thermal | No colour or texture on webbing | Person detection only; the system must declare harness verification unavailable at night |
| Unseen harness brand/colour (regional shift) | Domain gap from East-Asian training data | **Regional dataset collection** (§7.3.4) |
| Class imbalance — non-compliance is rare in curated data | Model under-fits the minority class | Focal loss / class weighting; oversample NO_HARNESS; targeted collection of violation footage |

**Mitigations:** high-recall operating point (person confidence ≥ 0.30, harness-absence ≥ 0.35), ensemble of the detector's direct `no-harness` class with the second-stage classifier's verdict (agree → confident; disagree → `UNKNOWN`), and multi-camera FOV overlap where the site allows.

---

# 11. Real-World Deployment

## 11.1 Deployment topology

```
[ Fixed IP cameras on mast / tower crane ]   [ Drone (periodic facade/roof sweep) ]
[ Mobile battery+solar edge unit on scaffold ]
                    |  local LAN / 4G-5G
                    v
       [ EDGE NODE: Jetson Orin Nano Super / Orin NX 16 GB ]
                    |  GStreamer -> TensorRT INT8
       [ RF-DETR-N/S + ByteTrack + pose + harness classifier ]
                    |
       [ Rules engine + protection state machine  (C++/Python) ]
                    |
       [ Redis Pub/Sub event broker ]
            |                        |
   [ MQTT -> strobe/siren ]   [ 4G sync -> Cloud ]
   (< 1 s, must work offline)          |
                          [ PostgreSQL + React dashboard + PDF audit ]
```

**Deployment model: hybrid.** Life-critical alerting (siren/strobe on an unprotected worker at height, or a detected fall) runs **entirely on the edge node** so it survives connectivity loss. Compliance logs, dashboards and reports sync to cloud opportunistically. This mirrors what viAct does with viMOV (≈50 h battery, 4G) and is the only architecture that works on a site with no power or internet at the work face.

## 11.2 Latency budget

| Path | Target | Achievable? |
| :--- | :--- | :--- |
| Detection → local siren (fall / unprotected at height) | **< 1 s** end-to-end | ✅ (~28 ms inference + confirmation window + relay) — matches viAct's stated ~1 s |
| Detection → supervisor dashboard | < 2 s | ✅ WebSocket over LAN/4G |
| Post-shift compliance report | offline batch | ✅ |
| **Frame rate** | ≥ 15 FPS/stream (25–30 optimal for tracking continuity) | ✅ 35 FPS on RTX 3090; 15–20 FPS on Orin Nano Super with INT8 |

## 11.3 Infrastructure requirements

- **Cameras:** 1080p IP67 PoE, H.264/H.265, ≥15 FPS, **wide dynamic range essential** (sky backlighting). PTZ useful for facade sweeps.
- **Mounting:** rigid mounts mandatory — scaffold-mounted units need vibration damping or periodic re-registration.
- **Network:** local PoE switch to edge node; LTE/5G modem for cloud sync only.
- **Power:** mains where available; battery+solar for scaffold/perimeter units.
- **Backend:** Python 3.11 + FastAPI, Redis, PostgreSQL, Docker; JetPack SDK on edge.
- **Frontend:** React + HTML5 Canvas overlay + WebSockets.

## 11.4 Non-technical deployment requirements

1. **Privacy by design.** Face blurring on-device; skeleton-only storage where possible; no facial recognition. viAct blurs faces and plates automatically and processes at the edge so raw video need not leave site — this is the standard to match.
2. **Framed as coaching, not punishment.** Industry commentary is consistent that adoption depends on worker trust and on leadership communicating that the data is for improvement, not discipline.
3. **Permit-to-work integration.** Bind detections to the active work-at-height permit so the output is an auditable compliance record, not just an alarm.
4. **Human in the loop.** `UNKNOWN` states escalate to a person. The system advises; it does not adjudicate.

---

# 12. Real-World Adoption

## 12.1 Global

| Organisation | Sector | Provider / approach | Height-relevant use |
| :--- | :--- | :--- | :--- |
| **Koçtaş** (Türkiye) | Retail / warehousing | Intenseye | AI flagged **missing guardrails** in a frequently traversed elevated zone; guardrails were installed as a direct result. Also climbing accidents, slip/trip/fall risk |
| **Skanska** | Commercial construction | Smartvid.io/Newmetrix on Autodesk BIM 360; Spillard human detection; Nextera Robotics "Didge" robots; proprietary **Safety Sidekick** AI | Automated tagging of fall-risk conditions in site photos; autonomous 360° capture for safety compliance verification |
| **Balfour Beatty** | Infrastructure | Microsoft AI inside own firewall; OpenSpace AI for site monitoring | Safety + project use cases; record £22.7 bn order book (2025) funding the digital push |
| **Bechtel** | EPC | Digital Field Level Hazard Analysis app | Live hazard updates, voice-to-text for gloved workers, photo-based risk identification; deployed on a major US semiconductor fab build |
| **Turner Construction** | Commercial | AI for training and situational analysis | SIF prevention |
| **Zekelman Industries** | Steel | Everguard.ai Sentri360 | CV + wearable sensor fusion including fall detection |
| **F&B manufacturer (anonymised)** | Manufacturing | Intenseye | Explicitly targets **falling from height and stairs**; reported 90% reduction in safety hazards |

## 12.2 Middle East

The GCC is one of the most active regions in the world for this technology — driven by giga-project scale and by client-mandated HSE frameworks.

- **viAct** reports active deployment across **Saudi Arabia, UAE, Qatar, Oman, Bahrain and Kuwait**, with named regional clients including **Aramco, NEOM, ADNOC Gas, Saudi Telecom Company, ACWA Power, SABIC, Sajco and the Oxagon Industrial Complex**. Their platform explicitly supports Aramco safety-framework requirements, OSHA-aligned site standards, and NEBOSH-based EHS programme compliance.
- On a Saudi construction site managing large worker numbers under extreme desert conditions, viAct combined AI video analytics with **IoT smartwatches** — the sensor-fusion pattern again, driven by heat and coverage constraints.
- **Arab News** (July 2025) covered AI construction safety across Saudi giga-projects (NEOM, The Line, Qiddiya, Diriyah Gate), highlighting **edge AI** as the enabler for large remote development zones with limited connectivity, and noting the platform is prepared for **Arabic localisation and GCC safety codes**.
- IVMS-style AI monitoring is **contractually mandated** for contractors under Saudi Aramco and NEOM HSE standards, and is standard in Abu Dhabi and Dubai infrastructure contracts — non-compliance risks contract penalties, site-access restriction and failed HSE audits. This establishes that **regulatory pull for automated site monitoring already exists in the region.**

## 12.3 Egypt

**Status: pre-adoption / early pilot. This is the opportunity.**

- No vendor found publicly documents a named Egyptian deployment of work-at-height CV monitoring. viAct's published regional footprint stops at the GCC.
- Meanwhile the *need* is documented: Egyptian construction-safety research identifies **fall from height as the leading cause of occupational accidents** on building sites, with **41% of surveyed workers reporting occupational injury**, and specifically names scaffolding collapse, ladder falls, harness failure and roof falls as recurring hazards.
- Major Egyptian contractors (Orascom, Hassan Allam, and the New Administrative Capital programme) operate at a scale where manual supervision of height work is not tractable.
- **Implication for our project:** we are not competing with an entrenched local incumbent. A locally trained, Arabic-capable, low-cost edge system addressing the region's #1 fatal hazard has a genuine, un-served market — and a defensible thesis narrative.

---

# 13. Regulatory Basis for the Rules Engine

Unlike most CV problems, this one has a **legally specified ground truth**. The rules engine is not a heuristic — it is an encoding of statute. This is a significant advantage: our thresholds are defensible by citation, not by tuning.

| Standard | Trigger | Required protection | Encoded as |
| :--- | :--- | :--- | :--- |
| **29 CFR 1926.501(b)(1)** | Walking/working surface with unprotected side or edge **≥ 6 ft (1.8 m)** above a lower level | Guardrail system, safety net system, **or** personal fall arrest system (PFAS) | `zone.height_m >= 1.8 AND edge_unprotected` |
| **1926.501(b)(2)** | Leading edges ≥ 6 ft | Same three options | separate `LEADING_EDGE` zone type |
| **1926.501(b)(4)** | **Holes / openings — no height threshold** | Cover, guardrail, or PFAS | `opening_detected AND NOT covered` — fires at *any* height |
| **1926.501(b)(10)/(11)** | Low-slope and steep roofs ≥ 6 ft | Guardrail / net / PFAS (+ warning-line or safety-monitoring combos on low slope) | `ROOF` zone type with slope attribute |
| **1926.451(g)** | Scaffold **> 10 ft (3.0 m)** above a lower level | Guardrails and/or PFAS; some specialty scaffolds require PFAS specifically | `structure == SCAFFOLD AND height_m > 3.0` |
| **29 CFR 1910.28** | **General industry ≥ 4 ft (1.2 m)** | Fall protection | different threshold if the site is classified general industry |
| **PFAS composition** | Since **1 Jan 1998**, body belts are prohibited for fall arrest (positioning only) | **Full-body harness** required | explicit `BODY_BELT` negative class → violation, not compliance |
| **Anchorage** | Anchor must support **5,000 lb per attached worker** | Compliant anchor point | out of visual scope — flag as `UNVERIFIABLE` |

**Enforcement context that justifies the product:** fall protection has been OSHA's #1 most-cited standard for 15 consecutive years, with **5,914 citations in FY2025**, and a maximum willful penalty of **$165,514**. Scaffolding (1926.451) added roughly 1,900 more. Egypt and the GCC largely align to OSHA/NEBOSH-derived frameworks, so the same rule encodings transfer regionally — GCC contractors are explicitly held to OSHA-aligned site standards and NEBOSH-based EHS programmes.

---

# 14. Open-Source Ecosystem

## 14.1 Frameworks & models

| Component | Package | License | Role |
| :--- | :--- | :--- | :--- |
| **RF-DETR** | `rfdetr` (roboflow/rf-detr) | **Apache 2.0** (Nano→Large) | Primary detector + keypoints |
| **Ultralytics** | `ultralytics` (YOLO26 / YOLO11) | AGPL-3.0 | Baseline detector, pose, native depth task |
| **Supervision** | `supervision` (Roboflow) | **MIT** | Zone polygons, line crossing, tracking glue, annotators |
| **ByteTrack** | in Supervision / standalone | MIT | Persistent worker IDs |
| **BoT-SORT / DeepOCSORT** | BoxMOT | AGPL-3.0 (check) | Appearance Re-ID for crowded platforms |
| **Depth Anything V2** | `DepthAnything/Depth-Anything-V2` | Apache 2.0 | Metric depth for elevation (T3); metric variants exist for Small & Base |
| **Video Depth Anything** | `DepthAnything/Video-Depth-Anything` | Apache 2.0 | Temporally consistent depth for long video; streaming metric mode |
| **SAHI** | `sahi` | MIT | Tiled inference for far-field workers |
| **Shapely** | `shapely` | BSD | Point-in-polygon, geometric rules |
| **SAM 2 / SAM 3** | Meta | Apache 2.0 / research | Guardrail & brace segmentation |
| **RTMPose** | MMPose | Apache 2.0 | Fast pose alternative |
| **AlphaPose** | | Non-commercial for some parts — **check before use** | The pose model used by YOSAP-LSTM |

> ⚠️ **Licensing note for the thesis and any future commercialisation:** Ultralytics YOLO is **AGPL-3.0**, which is copyleft over network use. RF-DETR core is **Apache 2.0**. If there is any prospect of a closed-source product, build on RF-DETR. Verify AlphaPose's licence before adopting it — its non-commercial clauses have tripped up projects before.

## 14.2 Reusable projects

| Project | What it gives us | License |
| :--- | :--- | :--- |
| `roboflow/supervision` | Zone/polygon analytics, tracker integration, annotators — probably saves a week | MIT |
| `VoxDroid/Construction-Site-Safety-PPE-Detection` | End-to-end YOLOv8 PPE pipeline: training notebook, weights, Flask dashboard, compliance reporting | Open |
| `Ansarimajid/Construction-PPE-Detection` | Production-shaped **FastAPI** backend: multi-camera async manager, persistent violation log, MJPEG stream, WebSocket counts, pluggable alert channels, SQLite/PostgreSQL. **Closest architectural template to our backend** | Open |
| `snehilsanyal/Construction-Site-Safety-PPE-Detection` | Clean YOLOv8 fine-tuning notebook on the 2,801-image Roboflow set | Open |
| `dyxm/Scaffold_removal` | Dataset + method for handling **scaffold visual occlusion** — directly relevant | Open |
| `YifeiYang210/Fall_Detection_dataset` | Curated index of public fall datasets + a preprocessed Le2i/SisFall derivative | Open |
| `DepthAnything/Depth-Anything-V2` | Metric depth checkpoints | Apache 2.0 |

**None of these do work-at-height compliance.** They give us the scaffolding (pun intended) for the pipeline, the backend, and the training loop — the domain logic is ours to build.

---

# 15. Minimum Viable Prototype (MVP)

## 15.1 Scope discipline

The MVP deliberately **excludes** tie-off/attachment verification (§5.2 bottleneck #1) and **excludes** automatic metric elevation (T3). It uses manual height zones (T1). This is not a cop-out — it is what the commercial products effectively do, and it lets us produce a working, demonstrable system while the harder components are studied for Round 3.

## 15.2 MVP architecture

```
[ 1080p MP4: rooftop / scaffold / facade work footage ]
                        |
        [ RF-DETR-M fine-tuned, 6 classes:
          person | harness | no-harness | hook |
          guardrail | scaffold ]
                        |
              [ ByteTrack -> ID_k ]
                        |
        [ YOLO26-pose / RF-DETR-Keypoint -> torso crop ]
                        |
        [ MobileNetV3 classifier:
          HARNESS | NO_HARNESS | BODY_BELT | OCCLUDED ]
                        |
     [ Manual HEIGHT_ZONE polygons (drawn once in UI) ]
                        |
        [ Shapely rules: 1926.501(b)(1) + 1926.451(g) ]
                        |
     [ Protection state machine + 10-frame confirmation ]
                        |
        [ FastAPI + WebSocket -> React dashboard
          with annotated live frame + event log ]
```

## 15.3 MVP component detail

| Component | Choice | Justification |
| :--- | :--- | :--- |
| **Input** | Single 1080p MP4 (RTSP later) | Removes network variables from the first milestone |
| **Detector** | RF-DETR-M fine-tuned on aggregated Roboflow harness data (~25k imgs) | Apache 2.0; best domain transfer on small custom sets |
| **Tracking** | ByteTrack via Supervision | Free, MIT, ~2 ms |
| **Pose gating** | Shoulders + hips → torso bbox → classify | **The Fang et al. cascade**, the highest-leverage idea in the literature |
| **Elevation** | Operator-drawn polygons per camera | T1. Honest, matches industry practice, zero ML risk |
| **Rules** | `person ∈ height_zone AND guardrail_absent AND harness ∈ {NO_HARNESS, BODY_BELT}` for ≥10 frames | Directly cites 1926.501/451 |
| **Fall detection (stretch)** | Centroid velocity + pose orientation over 1 s window; upgrade to 1D CNN-LSTM if time allows | YOSAP-LSTM pattern; pretrain the head on NTU RGB+D "falling down" |
| **Output** | Annotated video + live web dashboard + event log with evidence frames | |

## 15.4 Success criteria for the MVP

| Metric | Target | Rationale |
| :--- | :--- | :--- |
| Person detection mAP50 | ≥ 0.90 | Baseline; well within reach |
| Harness / no-harness classification recall | **≥ 0.95** | Match Fang et al.'s 98% recall priority; FNs are fatal |
| Harness classification precision | ≥ 0.75 | Fang et al. achieved 0.80; accept alert overhead initially |
| End-to-end FPS (RTX 3090) | ≥ 25 | Tracking continuity |
| End-to-end FPS (Orin Nano Super, INT8) | ≥ 15 | Edge viability |
| Alert latency | < 1 s | Matches commercial benchmark |
| `UNKNOWN` rate | reported, not minimised | Honesty metric — we want to know how often the system can't tell |

## 15.5 Estimated development difficulty

🟡 **Medium–High** — realistically **4–6 weeks** for a 2-person team (versus 2–3 weeks for the proximity problem), because:
- ~1 week is dataset aggregation and taxonomy unification, which the proximity problem does not need
- the two-stage cascade + pose gating is more moving parts than a single detector
- the temporal state machine needs careful testing against staged footage

---

# 16. Reproduction Strategy

## Recommended approach: **Option B (Combine) + Option C (Improve)**

```
[ RF-DETR pretrained (COCO / DINOv2 backbone) ]
                    +
[ Domain fine-tune on aggregated + regionally collected
  harness / guardrail / scaffold data ]
                    +
[ ByteTrack persistent worker identity ]
                    +
[ POSE-GATED TWO-STAGE HARNESS VERIFICATION   <- improvement 1 ]
                    +
[ PER-WORKER PROTECTION STATE MACHINE with
  explicit UNKNOWN + SUSPENDED states          <- improvement 2 ]
                    +
[ OSHA-encoded rules engine (Shapely) ]
                    =
[ Edge-deployable work-at-height compliance engine ]
```

We are **not** reproducing viAct's 200-module breadth. We are reproducing one module — the highest-fatality one — and doing two things in it that the surveyed systems do not do.

---

# 17. Potential Improvements (What We Could Realistically Add)

### 1. Pose-gated two-stage harness verification — **highest confidence, highest leverage**
Instead of asking a detector to find harness webbing as an independent small object in a 1080p frame, use pose keypoints (shoulders + hips) to crop the torso, upsample it, and run a dedicated classifier at high effective resolution.
- **Precedent:** Fang et al.'s cascade got 99%/95% on the worker stage; the YOLOv5+OpenPose authors added pose specifically because harness detection alone had a high false-alarm rate under complex postures.
- **Why it's an improvement:** the 2022 work fused pose and detection with *hand-written rules*. We would fuse them by making pose the *spatial attention mechanism for a learned classifier* — a cleaner formulation that also naturally emits `OCCLUDED`.
- **Expected gain:** attacks the single largest FP/FN source. Directly measurable against a detector-only baseline.

### 2. Per-worker protection state machine with `UNKNOWN` and `SUSPENDED` states — **most novel**
- **`UNKNOWN`:** no surveyed system, commercial or academic, admits it cannot see the harness. Every one of them emits a binary verdict. Adding a calibrated "insufficient evidence — human review required" state is a genuine safety-engineering contribution, and it is trivially cheap to implement.
- **`SUSPENDED`:** post-arrest suspension trauma is a documented, time-critical medical emergency, and a suspended worker is a *stable, distinctive, easy-to-detect* visual state (elevated, vertical, static, track persists). Nothing we surveyed detects it. **This is the single most defensible novelty in the project.**

### 3. Static-condition monitoring of collective protection — **highest safety value per unit of effort**
Guardrails, scaffold cross-braces and uncovered openings are rigid, geometric, static, and high in the hierarchy of controls. Precedent exists (Kolar et al. ~96.5% with synthetic augmentation; Mask R-CNN + Hough for brace completeness; perspective-corrected guardrail detection at 0.89 precision). Because it runs on the slow "scene pass," it is nearly free computationally.

### 4. First MENA-region work-at-height dataset — **most citable**
Every published dataset in this field is Chinese, Korean, or Western. A regionally representative annotated set (local harness brands, local scaffold types, local workwear, desert lighting and dust) is a standalone research contribution and directly serves the Egyptian deployment case.

### 5. Synthetic falls from height (UE5 / Blender) — **solves an unfilmable problem**
We cannot film real FFH events. Synthetic rendering gives free pixel-perfect labels for falls, guardrail states and openings. Precedent: SSHFD trained purely on synthetic and evaluated on real MultiCam/Le2i; Kolar's guardrail work used synthetic augmentation successfully.

### 6. VLM-generated EHS incident narratives — **product polish**
Florence-2 or Qwen2-VL to turn an event tuple into an audit-ready sentence: *"Worker ID #37 was observed on scaffold level 3 (6.2 m) without fall protection at 14:23:07 — 29 CFR 1926.451(g)."* Cheap, demo-friendly, and mirrors what viAct's viGent layer and Intenseye's "Chief" do.

## Most promising improvement
**The protection state machine with `UNKNOWN` + `SUSPENDED` states.** It is novel, cheap, evaluable, safety-meaningful, and it reframes the problem from *frame classification* to *per-worker safety-state estimation* — which is the correct abstraction and makes a good thesis argument.

---

# 18. Required Tech Stack

- **CV / ML:** PyTorch, `rfdetr` (RF-DETR), Ultralytics (YOLO26 baseline + pose), Roboflow Supervision, SAHI, Depth Anything V2, TensorRT, ONNX Runtime
- **Backend:** Python 3.11+, FastAPI, GStreamer / PyAV, Shapely, NumPy, SciPy, OpenCV
- **Infrastructure:** Redis (Pub/Sub), PostgreSQL (events) / SQLite (dev), Docker
- **Edge:** JetPack SDK, TensorRT INT8, MQTT (siren/strobe relay)
- **Frontend:** React + HTML5 Canvas overlay + WebSockets
- **Data tooling:** Roboflow (aggregation + versioning), CVAT / Label Studio (annotation), Unreal Engine 5 or Blender (synthetic)
- **Ops:** Weights & Biases or MLflow for experiment tracking (important — we will run many ablations)

---

# 19. Estimated Cost & Complexity

| Category | Estimate | Notes |
| :--- | :--- | :--- |
| **Dataset acquisition** | 🟡 Medium | Aggregation is free but labour-intensive; regional collection needs site access permission |
| **Annotation** | 🟡 Medium | ~1,500–3,000 regional frames + thin-structure masks + temporal labels |
| **Synthetic generation** | 🟡 Medium | UE5/Blender scene setup is a real time cost; labels are free thereafter |
| **Training compute** | 🟢 Low | < 20 GPU-hours total on existing RTX 3090 |
| **Cloud (if needed)** | 🟢 Low | < $25 at $0.40–$1.00/h |
| **Edge hardware** | 🟢 Low | Jetson Orin Nano Super **$249** (was $499) |
| **Backend architecture** | 🟡 Medium | FastAPI + Redis + WebSocket + state machine |
| **Deployment** | 🟡 Medium | Docker + RTSP + TensorRT INT8 export |
| **Maintenance** | 🟢 Low | Periodic retraining, zone recalibration |
| **Total hardware/cloud** | **< $350** | |

**Overall complexity: 🟡 Medium–High** (one notch above the proximity problem, driven by data and by the two-stage architecture).

---

# 20. Feasibility Assessment

| Criterion | Weight | Score (1–5) | Weighted | Reasoning |
| :--- | :---: | :---: | :---: | :--- |
| **Data availability** | 20% | **3** | 0.60 | Harness data exists but fragmented (~25k after aggregation); guardrail/scaffold/lanyard data poor; **no public at-height fall video at all**. Synthetic mitigates but introduces domain shift |
| **Model availability** | 15% | **5** | 0.75 | RF-DETR (Apache 2.0), YOLO26, ByteTrack, Depth Anything V2, pose models — all mature, all free, all documented |
| **Compute feasibility** | 15% | **5** | 0.75 | Published SOTA trained on a single RTX 4090 with 2k images. Our hardware exceeds what the field uses |
| **Reproducibility** | 15% | **4** | 0.60 | Architectures fully published; **datasets are all private**, so exact numbers are not reproducible — but the *methods* are |
| **Technical complexity** | 10% | **3** | 0.30 | Two-stage cascade + pose gating + elevation reasoning + temporal state machine. More moving parts than single-detector problems |
| **Edge-case manageability** | 10% | **2** | 0.20 | Harness-under-jacket and lanyard-attachment are **not solvable by monocular RGB**. Must be scoped out and honestly declared |
| **Real-time feasibility** | 5% | **5** | 0.25 | ~28 ms full pipeline on RTX 3090; <1 s alerting matches commercial benchmark; edge-viable at INT8 |
| **Deployment feasibility** | 5% | **3** | 0.15 | Camera sightlines onto roofs/facades are genuinely hard; vendors resort to drones and mobile edge boxes |
| **Industrial adoption** | 5% | **5** | 0.25 | Every major vendor ships a height module; GCC deployment is real and contractually mandated; OSHA's #1 cited standard |
| **TOTAL** | **100%** | | **3.85 / 5.0** | **77.0%** |

### Comparison to the proximity/PPE problem (87.8%)

This problem scores **~11 points lower**, and it should. The differences are entirely in **data availability** (3 vs 4), **edge-case manageability** (2 vs 3), and **deployment** (3 vs 4). Model availability, compute and real-time feasibility are identical or better. That is a coherent, honest picture: *the engineering is equally tractable; the data and the physics of the hazard are harder.*

---

# 21. Round-2 Completion Criteria — Direct Answers

| Question | Answer |
| :--- | :--- |
| **What exactly are we detecting?** | Workers, full-body harnesses (worn/not worn/body-belt), lanyards & hooks, guardrails, scaffolds (incl. cross-brace completeness), ladders, MEWPs, floor openings, unprotected edges — plus the *events* fall, near-fall and post-arrest suspension. |
| **How do existing companies solve it?** | Narrow scenario-specific CV modules (viAct: 200+) on existing CCTV, run at the edge, fused at a rules layer, alerting in ~1 s. PPE verified at zone entry and bound to the work permit. Everguard adds wearables/RTLS because cameras alone are insufficient. |
| **What does the likely architecture look like?** | Ingest → detector → tracker → **pose-gated second-stage harness classifier** → elevation resolver → OSHA rules engine → per-worker protection state machine → temporal confirmation → alert/dashboard/log. Split into a fast per-frame worker pass and a slow per-N-frame scene pass. |
| **What models can perform each component?** | Detector: RF-DETR (Apache 2.0) or YOLO26. Tracker: ByteTrack. Pose: RF-DETR Keypoint / YOLO26-pose / RTMPose. Classifier: MobileNetV3/EfficientNet-B0. Depth: Depth Anything V2. Temporal: 1D CNN-LSTM or ST-GCN. Rules: Shapely. |
| **What data do we need?** | ~25–30k annotated images across {person, harness, no-harness, body-belt, hook, guardrail, scaffold, opening} + temporal clips for fall/near-fall + per-camera zone polygons. |
| **Are suitable datasets available?** | 🟡 **Partially.** Harness: adequate after aggregating Roboflow (WORKSAFER 21.7k + NTU 4.2k + many small sets). Guardrail/scaffold/lanyard: poor. **At-height falls: none exist publicly.** All academic harness datasets are private. |
| **Do we need to train anything from scratch?** | **No** for perception (transfer learning throughout). **Yes** for a small temporal head (1D CNN-LSTM, <1 M params, minutes to train) and for the rules/state-machine code. |
| **What compute is required?** | Training: 1× 16–24 GB GPU, <20 GPU-hours. Inference: ~28 ms/frame on RTX 3090 (~35 FPS). |
| **Can our hardware handle it?** | ✅ **Yes, comfortably.** RTX 3090 exceeds the RTX 4090 single-GPU budget the published SOTA used. Jetson Orin Nano Super ($249, 67 TOPS) handles 1–2 edge streams at INT8. |
| **What are the major edge cases?** | Harness hidden under vest/jacket; lanyard worn-but-unclipped; body belt vs harness; backpack/rope confusion; removed scaffold braces; guardrails removed for material handling; crouching read as fall; **post-arrest suspension**; sky backlighting; extreme range; netting occlusion; camera vibration; night; crowding; regional PPE variation. |
| **What causes FP/FN?** | **FP:** occluded harness, distractor objects, single-frame fall heuristics, calibration drift, detector flicker. **FN:** unclipped lanyard, silhouetting, sub-pixel webbing, netting occlusion, night, unseen regional gear, class imbalance. |
| **How does detection become a safety event?** | Detection → track ID → pose-gated attribute → elevation resolution → OSHA rule evaluation → protection-state transition → N-frame temporal confirmation → dedup/cooldown → typed event with evidence clip and cited standard. |
| **How would it be deployed?** | **Hybrid.** Life-critical alerting entirely on-edge (Jetson) so it survives connectivity loss; compliance logs and dashboards sync to cloud. Fixed cameras + mobile battery/solar units + periodic drone sweeps for facades and roofs. |
| **Is it adopted in industry?** | ✅ **Strongly.** viAct, Intenseye, Visionify, iFactory, Everguard all ship height modules. Documented cases: Koçtaş (guardrails), Skanska, Balfour Beatty, Bechtel, Turner, Zekelman. |
| **Adoption in MENA / Egypt?** | ✅ **GCC: yes, heavily** — viAct with Aramco, NEOM, ADNOC Gas, STC, ACWA Power, SABIC, Oxagon; AI site monitoring is contractually required under Aramco/NEOM HSE standards. 🟡 **Egypt: no documented deployment found** — but fall from height is the documented leading cause of occupational accidents on Egyptian sites. **Un-served need.** |
| **Can we reproduce the core functionality?** | ✅ **Yes for L0–L2** (localise, elevate via zones, verify harness worn). ❌ **No for L3** (verify lanyard attachment) — this requires a second sensor and must be scoped out. |
| **What would our MVP look like?** | §15: RF-DETR-M + ByteTrack + pose-gated harness classifier + manual height zones + OSHA rules + protection state machine + FastAPI/React dashboard. 4–6 weeks, 2 people. |
| **What could we realistically add?** | Pose-gated two-stage verification; **`UNKNOWN` + `SUSPENDED` protection states**; static collective-protection monitoring; first MENA-region dataset; synthetic at-height falls; VLM incident narratives. |
| **Feasible enough for Round 3?** | ✅ **Yes — 77.0%, with mandatory scope reduction.** Keep L0–L2 + fall/suspension detection. Explicitly exclude attachment verification. |

---

# 22. Final Round-2 Verdict

### What we now understand

- **The hazard:** falls are the #1 cause of construction death (389 of 1,034 US construction fatalities in 2024) and fall protection is OSHA's #1 cited standard for 15 straight years. In Egypt specifically, fall from height is the documented leading cause of occupational accidents on building sites.
- **The market:** commercially mature (viAct, Intenseye, Visionify, iFactory, Everguard), with real, contractually mandated GCC deployment — and **no documented Egyptian deployment**, which is our opening.
- **The architecture:** a two-stage cascade (detect worker → pose-gate → classify harness) plus a rules engine encoding statute, plus a per-worker temporal state machine. Split into fast worker pass and slow scene pass.
- **The models:** entirely available and free. RF-DETR under Apache 2.0 is the right primary choice for licensing and domain-transfer reasons.
- **The compute:** a non-issue. The field's published SOTA runs on one consumer GPU with 2,000 images.
- **The real bottleneck:** **data**, and specifically the total absence of public at-height fall footage and of any lanyard-attachment dataset. Architectural cleverness buys ~1 pp of mAP; data buys everything else.
- **The hard limit:** verifying that a lanyard is actually clipped to a compliant anchor **cannot be done with a monocular camera at realistic range**. Every credible system that does it uses BLE or IMU. We must say so plainly rather than pretend otherwise.

### Verdict questions

- **Can we reproduce it?** 🟢 **Yes** — for detection of harness-worn, guardrail-present, scaffold state, at-height presence, and fall/suspension events.
- **Can we build an MVP?** 🟢 **Yes** — 4–6 weeks, 2 people, < $350.
- **Is the scope defensible as a graduation project?** 🟢 **Yes**, provided the attachment-verification limitation is stated explicitly and the `UNKNOWN` state is implemented rather than papered over.

### Core metrics summary

| | |
| :--- | :--- |
| **What we'd add** | Pose-gated two-stage harness verification; per-worker protection state machine with `UNKNOWN` and `SUSPENDED`; static collective-protection monitoring; first MENA-region work-at-height dataset |
| **Estimated difficulty** | 🟡 **Medium–High** (4–6 weeks, 2 engineers) |
| **Estimated cost** | 🟢 **Low** (< $350 total hardware + cloud) |
| **Feasibility score** | **77.0 / 100** |
| **Biggest risk** | Dataset assembly, not modelling |
| **Hard limitation to declare** | Lanyard-to-anchor attachment is not verifiable by monocular RGB |

### Final decision

> ## 🟢 **KEEP — strong candidate for Round 3, with mandatory scope reduction.**
>
> **Carry forward:** worker detection, harness worn/not-worn/body-belt classification, guardrail & scaffold condition monitoring, at-height zone presence, fall detection, post-arrest suspension detection.
>
> **Explicitly drop from scope:** lanyard-to-anchor attachment verification (requires non-visual sensing), and fully automatic metric elevation without any per-camera setup (use operator-drawn zones for the MVP; investigate Depth Anything + RANSAC as a Round-3 research question).
>
> **Rationale:** this problem addresses the highest-fatality hazard in construction, has mature commercial validation, requires no compute we lack, and has an un-served regional market. It scores lower than the proximity problem (77.0 vs 87.8) purely because of data scarcity and one genuinely unsolvable sub-problem — both of which are manageable if declared honestly and scoped around, and one of which (the dataset gap) is itself a publishable contribution.

---

# 23. References

## 23.1 Regulations & official statistics

1. OSHA — *29 CFR 1926.501, Duty to have fall protection.* https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.501
2. OSHA — *Fall Prevention Campaign / Stop Falls.* (2024: 389 fatal falls to a lower level of 1,034 construction fatalities.) https://www.osha.gov/stop-falls
3. U.S. Bureau of Labor Statistics — *National Census of Fatal Occupational Injuries in 2024.* https://www.bls.gov/news.release/pdf/cfoi.pdf
4. OSHA — *Commonly Used Statistics* (Top 10 most-cited standards). https://www.osha.gov/data/commonstats
5. U.S. Dept. of Labor / OSHA news release, 4 Nov 2024 — NEP on Falls: federally investigated fatal falls 234 → 189. https://www.osha.gov/news/newsreleases/osha-national-news-release/20241104
6. CPWR — *Construction Chart Book, Focus Four Injuries* (interactive dashboard, BLS CFOI 2011–2024). https://www.cpwr.com/research/data-center/the-construction-chart-book/interactive-7th/injuries-illnesses-health/focus-four/

## 23.2 Core academic papers — harness & belt detection

7. **Fang, W., Ding, L., Luo, H., & Love, P. E. D. (2018).** *Falls from heights: A computer vision-based approach for safety harness detection.* **Automation in Construction, 91, 53–61.** https://doi.org/10.1016/j.autcon.2018.02.018 — *Faster R-CNN + deep CNN cascade; worker P=99%/R=95%, harness P=80%/R=98%.*
8. **Zhou, Q., Liu, D., & An, K. (2024).** *ESE-YOLOv8: A Novel Object Detection Algorithm for Safety Belt Detection during Working at Heights.* **Entropy, 26(7), 591.** https://doi.org/10.3390/e26070591 — *EMA attention + GSConv slim-neck + EIoU; mAP50 92.7%, mAP50-95 75.7%; 2,016 images; RTX 4090.*
9. *Research on Real-Time Detection of Safety Harness Wearing of Workshop Personnel Based on YOLOv5 and OpenPose.* **Sustainability, 14(10), 5872 (2022).** https://doi.org/10.3390/su14105872 — *18 skeletal keypoints; pose fusion introduced to reduce high false-alarm rate.*
10. *Improved YOLOv7 Electric Work Safety Belt Hook Suspension State Recognition Algorithm Based on Decoupled Head.* **Electronics, 13(20), 4017 (2024).** https://www.mdpi.com/2079-9292/13/20/4017 — *hook suspension state; also surveys BLE anchor-verification work.*
11. *HDS-YOLOv5: An improved safety harness hook detection algorithm based on YOLOv5s* (2023).
12. **Lim, et al. (2022).** *Computer Vision Process Development regarding Worker's Safety Harness and Hook to Prevent Fall Accidents: Focused on System Scaffolds in South Korea.* **Advances in Civil Engineering.** https://doi.org/10.1155/2022/4678479
13. **Xu, et al. (2023).** *A novel computer vision-based approach for monitoring safety harness use in construction.* **IET Image Processing.** https://doi.org/10.1049/ipr2.12696
14. *A Remote-Vision-Based Safety Helmet and Harness Monitoring System Based on Attribute Knowledge Modeling.* **Remote Sensing, 15(2), 347 (2023).** https://doi.org/10.3390/rs15020347

## 23.3 Fall detection & temporal reasoning

15. *Robust skeleton-based AI for automatic multi-person fall detection on construction sites with occlusions.* **Automation in Construction (2025).** https://doi.org/10.1016/j.autcon.2025.106174 — *YOSAP-LSTM: YOLOv8 + SORT + AlphaPose + 1D CNN-LSTM; 98.66% accuracy.*
16. **Lee, S., Koo, B., Yang, S., Kim, J., Nam, Y., & Kim, Y. (2022).** *Fall-from-Height Detection Using Deep Learning Based on IMU Sensor Data for Accident Prevention at Construction Sites.* **Sensors, 22(16), 6107.** https://doi.org/10.3390/s22166107 — *≤4 g normal vs ≥9 g FFH; Conv-LSTM MAE 1.36 g, 97.6% classification.*
17. *Vision-based Human Fall Detection Systems using Deep Learning: A Review.* arXiv:2207.10952. https://arxiv.org/pdf/2207.10952
18. *Deep Learning for Computer Vision based Activity Recognition and Fall Detection of the Elderly: a Systematic Review.* arXiv:2401.11790. https://arxiv.org/pdf/2401.11790
19. *SSHFD: Single Shot Human Fall Detection with Occluded Joints Resilience.* arXiv:2004.00797. https://arxiv.org/pdf/2004.00797 — *trained purely on synthetic, evaluated on real MultiCam/Le2i.*
20. **Yan, S., Xiong, Y., & Lin, D. (2018).** *Spatial Temporal Graph Convolutional Networks for Skeleton-Based Action Recognition.* AAAI 32(1), 744–752.

## 23.4 Scaffold, guardrail & collective protection

21. **Kolar, Z., Chen, H., & Luo, X. (2018).** *Transfer learning and deep convolutional neural networks for safety guardrail detection in 2D images.* **Automation in Construction.** — *~96.5% with synthetic augmentation.*
22. *Computer Vision-Based Safety Monitoring of Mobile Scaffolding Integrating Depth Sensors.* **Buildings, 15(13), 2147 (2025).** https://doi.org/10.3390/buildings15132147 — *YOLOv12 + depth; six classes incl. guardrail & outrigger; **status trigger module** over a time window.*
23. *Construction Site Scaffolding Completeness Detection Based on Mask R-CNN and Hough Transform.* arXiv:2503.14716. https://arxiv.org/pdf/2503.14716 — *cross-brace removal detection.*
24. *A Study of Detection Systems for Safety Guardrails at Construction Sites: Innovative Applications of Image Processing and Perspective Correction.* **J. Constr. Eng. Manage. 152(4) (2026).** https://doi.org/10.1061/JCEMD4.COENG-17641 — *Precision 0.89.*
25. *Utilizing safety rule correlation for mobile scaffolds monitoring leveraging deep convolutional neural networks.* — *P 92.35%, R 91.89%, F1 92.12%.*
26. *Safety Assessment of Scaffolding on Construction Site using AI.* arXiv:2509.21368. https://arxiv.org/pdf/2509.21368
27. *AR-Facilitated Safety Inspection and Fall Hazard Detection on Construction Sites.* arXiv:2412.01273. https://arxiv.org/pdf/2412.01273 — *documents the public-dataset scarcity problem.*
28. *Using Unmanned Aerial Systems (UAS) for Assessing and Monitoring Fall Hazard Prevention Systems in High-rise Building Projects.* arXiv:2209.13137. https://arxiv.org/pdf/2209.13137

## 23.5 Geometry, depth & elevation

29. **Yang, L., Kang, B., Huang, Z., Zhao, Z., Xu, X., Feng, J., & Zhao, H. (2024).** *Depth Anything V2.* **NeurIPS 2024.** arXiv:2406.09414. https://github.com/DepthAnything/Depth-Anything-V2
30. *Video Depth Anything: Consistent Depth Estimation for Super-Long Videos.* **CVPR 2025 Highlight.** https://github.com/DepthAnything/Video-Depth-Anything
31. *Automated UAV-based inspection of unsafe mobile elevated work platform operations using monocular 3D detection.* **Automation in Construction (2026).** https://doi.org/10.1016/j.autcon.2026.106522 — *7-DoF monocular 3D; metric scale from known MEWP basket dimensions; 18.4 FPS.*
32. *Autonomous Visual Perception Framework for Threat Evaluation of Falling Object Hazard on Construction Sites* (MSc thesis, Univ. of Dayton, 2026). https://ecommons.udayton.edu/graduate_theses/7693/ — *DepthAnything V3 + SegFormer + RANSAC ground plane, no external calibration.*

## 23.6 Models & frameworks

33. **Ultralytics YOLO26** (Jan 2026) — *Unified Real-Time End-to-End Vision Models.* https://docs.ultralytics.com/models/yolo26 — *40.9–57.5 mAP COCO, 1.7–11.8 ms T4 TensorRT, NMS-free, AGPL-3.0.*
34. **RF-DETR** — *Neural Architecture Search for Real-Time Detection Transformers.* **ICLR 2026.** https://github.com/roboflow/rf-detr — *DINOv2 backbone; RF-DETR-L 56.5 AP @ 6.8 ms; 2XL 60.1 AP; SOTA on RF100-VL; Apache 2.0 (Nano–Large).*
35. **Zhang, Y., et al. (2022).** *ByteTrack: Multi-Object Tracking by Associating Every Detection Box.* ECCV 2022.
36. **Roboflow Supervision.** https://github.com/roboflow/supervision (MIT)
37. **SAHI** — Slicing Aided Hyper Inference. https://github.com/obss/sahi (MIT)
38. **NVIDIA Jetson Orin Nano Super Developer Kit** — 67 INT8 TOPS, 102 GB/s, 8 GB, $249. https://www.techpowerup.com/329957/nvidia-unveils-new-jetson-orin-nano-super-developer-kit

## 23.7 Datasets

39. **SODA: A Site Object Detection dAtaset for Deep Learning in Construction.** arXiv:2202.09554. https://arxiv.org/pdf/2202.09554
40. **Roboflow Universe — Construction Site Safety Image Dataset** (2,801 images, 10 classes). https://universe.roboflow.com/
41. **Roboflow Universe — harness/safety-harness class search** (WORKSAFER 21.7k instance-seg; NTU 4,214; `body_harness` 796 CC BY 4.0; ~15 smaller projects). https://universe.roboflow.com/search?q=class%3Asafety-harness
42. **UR Fall Detection Dataset (URFD)** — Kwolek & Kepski, Univ. of Rzeszów. https://fenix.ur.edu.pl/mkepski/ds/uf.html
43. **Le2i / ImViA Fall Detection Dataset** — Charfi et al. https://www.kaggle.com/datasets/tuyenldvn/falldataset-imvia
44. **UP-Fall (HAR-UP)** — 17 subjects, 11 activities, RGB + IR + inertial. https://sites.google.com/up.edu.mx/har-up/
45. **NTU RGB+D / NTU RGB+D 120** — ROSE Lab, NTU Singapore. 56,880 samples, 60/120 classes incl. "falling down"; 25-joint 3D skeletons.
46. **Fall Detection dataset index.** https://github.com/YifeiYang210/Fall_Detection_dataset
47. **Scaffold_removal dataset.** https://github.com/dyxm/Scaffold_removal

## 23.8 Commercial vendors

48. **viAct — Work at Height Safety Software.** https://www.viact.ai/work-at-height-safety-software
49. **viAct — AI Modules library (200+).** https://www.viact.ai/aimodules
50. **viAct — Construction AI Safety.** https://www.viact.ai/industry/construction-ai-safety-solution
51. **Intenseye — Behavioral Safety.** https://www.intenseye.com/core-ai/behavioral-safety
52. **Intenseye — Koçtaş case study (missing guardrails in elevated zone).** https://www.intenseye.com/case-studies/koctas-managing-missing-ppe-and-work-at-height-risks-with-ai
53. **Visionify — Working at Heights.** https://visionify.ai/working-at-heights
54. **iFactory — AI Vision Fall Protection & Working-at-Height Monitoring.** https://ifactoryapp.com/ai-vision-camera/ai-vision-fall-protection-height-safety
55. **Voxel AI — platform & competitive analyses.** https://www.voxelai.com/
56. **Everguard.ai — Sentri360** (CV + wearables + RTLS sensor fusion).

## 23.9 Regional adoption (MENA & Egypt)

57. **Arab News (10 Jul 2025)** — *How AI could make Saudi Arabia's construction sites safer and more efficient.* https://www.arabnews.com/node/2607675/saudi-arabia
58. **Robotics & Automation News (29 Mar 2026)** — Gary Ng (viAct CEO) on GCC clients: Aramco, NEOM, Sajco, ADNOC Gas, STC, ACWA Power, SABIC, Oxagon. https://roboticsandautomationnews.com/2026/03/29/emerging-trends-in-robotics-and-ai-for-high-risk-industries-construction-oil-and-gas-and-mining/100200/
59. **viAct — Danger Zone Detection, regional compliance page** (Aramco framework, OSHA-aligned, NEBOSH). https://www.viact.ai/dangerzonedetection
60. *An Overview and Study of Labor Safety in Building Construction Sites of Egypt* — *41% injury prevalence; **fall from height is the leading cause of occupational accidents**.*
61. *Construction Safety and Occupational Health Education in Egypt, the EU, and US Firms.* SCIRP. https://file.scirp.org/Html/10-1880055_23004.htm — *names scaffolding collapse, ladder falls, harness failure, roof falls as common Egyptian hazards; ~20–22% annual sector growth.*
62. *Non-Fatal Occupational Injuries and Safety Climate: Construction Building Workers in Mit-Ghamr, Dakahlia, Egypt.* https://www.scirp.org/journal/paperinformation?paperid=40737

## 23.10 Reusable open-source projects & tutorials

63. `Ansarimajid/Construction-PPE-Detection` — FastAPI multi-camera backend with violation log, WebSocket, pluggable alerts. https://github.com/Ansarimajid/Construction-PPE-Detection
64. `VoxDroid/Construction-Site-Safety-PPE-Detection` — end-to-end YOLOv8 training + Flask dashboard. https://github.com/VoxDroid/Construction-Site-Safety-PPE-Detection
65. `snehilsanyal/Construction-Site-Safety-PPE-Detection` — YOLOv8 fine-tuning notebook. https://github.com/snehilsanyal/Construction-Site-Safety-PPE-Detection
66. LearnOpenCV — *YOLOv26: An Object Detector Built for Real-Time Deployment.* https://learnopencv.com/yolov26-real-time-deployment/
67. Roboflow Blog — *Best Depth Estimation Models: Depth Anything V2 & More.* https://blog.roboflow.com/depth-estimation-models/
68. Roboflow Blog — *RF-DETR.* https://blog.roboflow.com/rf-detr/

---

## Appendix A — Git workflow for this issue

```bash
# from the repo root, on an up-to-date main
git checkout main
git pull origin main

# branch name: <yourname>_<problemname>
git checkout -b adham_workatheight_fallprotection

# add the research document
mkdir -p research
cp Round2_Work_at_Height_Fall_Protection.md research/

git add research/Round2_Work_at_Height_Fall_Protection.md
git commit -m "Round 2 research: Work at Height & Fall Protection (Detection)

- Problem definition, L0-L4 task decomposition, and Egypt/MENA context
- Survey of viAct, Intenseye, Visionify, iFactory, Everguard, Protex, Voxel
- Architecture review of 15+ academic papers (Fang 2018, ESE-YOLOv8, YOSAP-LSTM,
  guardrail/scaffold detection, monocular 3D elevation)
- Limitations: tie-off verification gap, dataset poverty, faked elevation
- 15 edge cases + 5 ranked bottlenecks
- Dataset audit: Roboflow aggregation ~25k imgs; no public at-height fall data
- Compute: <20 GPU-hours training; ~28 ms/frame inference on RTX 3090
- MVP: RF-DETR + ByteTrack + pose-gated harness classifier + OSHA rules engine
- Proposed novelty: protection state machine with UNKNOWN and SUSPENDED states
- Feasibility 77.0/100 -> KEEP with scope reduction

Closes #16"

git push -u origin adham_workatheight_fallprotection
```

Then open a PR against `main`, link it to issue **#16**, and request review.

> **Branch naming reminder:** the issue asks for `urname_problemname`. Replace `adham` with your own name if different, and keep the problem slug consistent across both of your issues so they sort together in the branch list.

---

*Document prepared for Research Round 2 — Issue #16, Work at Height & Fall Protection (Detection).*
*All statistics, model benchmarks, and vendor capabilities cited above are traceable to the numbered references in §23. Vendor-published accuracy claims (e.g. iFactory's 99.4%, Voxel's "95%+") are recorded as marketing claims, not as validated benchmarks, because no dataset or evaluation protocol accompanies them.*
