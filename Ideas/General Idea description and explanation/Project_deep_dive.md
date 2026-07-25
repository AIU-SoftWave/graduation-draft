# Automated Industrial Surveillance & Logistics System — Project Deep Dive

**Companion to:** BRD-2026-Q3-001 (v0.1.0) and the team discussion deck
**Purpose:** Go one level deeper than the BRD on every scope item, walk through Siemens' real architecture as our benchmark, and map out who would actually use a system like this.
**Status:** Working draft — built to inform the team's scoping discussion, not a final spec.

---

## Table of Contents

1. [Problem & Market Context](#1-problem--market-context)
2. [Business Goals & Objectives](#2-business-goals--objectives)
3. [In-Scope Candidates — Detailed](#3-in-scope-candidates--detailed)
4. [Out-of-Scope Items — Detailed](#4-out-of-scope-items--detailed)
5. [Siemens Architecture — Deep Dive](#5-siemens-architecture--deep-dive)
6. [Competitive Landscape — Deep Dive](#6-competitive-landscape--deep-dive)
7. [Customers & Target Users](#7-customers--target-users)
8. [Requirements — Expanded](#8-requirements--expanded)
9. [Constraints, Assumptions & Dependencies — Expanded](#9-constraints-assumptions--dependencies--expanded)
10. [Risks & Mitigations](#10-risks--mitigations)
11. [Open Questions for the Team](#11-open-questions-for-the-team)
12. [Next Steps](#12-next-steps)

---

## 1. Problem & Market Context

### 1.1 The gap we're addressing

Most small and mid-sized factories and warehouses run two systems that don't talk to each other:

- **Security**: fixed CCTV, recorded but rarely watched live, reviewed only after something has already gone wrong.
- **Operations**: paper logs, spreadsheets, or a legacy WMS module that gets updated by hand at shift changes.

Neither system produces a real-time signal. A safety violation is caught on tape after an incident, not before one. An inventory discrepancy shows up at the next physical count, not the moment it happens. Because the two data sources are separate, nobody can ask a combined question like "was there unusual foot traffic in the zone where we lost stock?"

This is the gap large industrial software vendors and a new generation of CV-focused startups are both racing to close — from opposite ends. Enterprise vendors (Siemens, Rockwell, ABB) are extending existing automation/IoT platforms downward into vision and safety. Startups (Protex AI, Gather AI) are building vision-first products upward into full operations platforms. Our project sits in the same problem space, scoped for a single facility and a graduation timeline.

### 1.2 Why now

A few forces make this a reasonable moment to build a scoped version of this idea:

- **Commodity object detection is good enough.** Real-time detectors (YOLO-family models) run well on modest hardware and don't require enterprise-scale compute to get useful accuracy on people/vehicle/PPE detection.
- **Edge inference is now standard practice**, not a research problem — every vendor we researched (Siemens, Protex AI) runs inference locally on a camera-side box rather than shipping raw video to the cloud, both for latency and for cost/privacy reasons.
- **Buyers increasingly expect a unified view.** The commercial products we surveyed all frame themselves as an "operations intelligence" layer, not just a camera add-on — that's the same framing our BRD already uses.

### 1.3 Who feels this problem (see also [Section 7](#7-customers--target-users))

- **EHS / safety managers** — accountable for incident rates and compliance audits, currently relying on spot checks.
- **Warehouse/plant operations managers** — accountable for throughput and inventory accuracy, currently relying on manual counts.
- **Facility/security managers** — accountable for perimeter and access control, currently relying on human video review.
- **Plant general managers** — want one dashboard instead of three disconnected reports.

---

## 2. Business Goals & Objectives

The BRD leaves the SMART objectives as placeholders. Here's what "SMART" actually requires for each, and a sensible starting range the team can adjust:

| Objective | What "SMART" requires | Starting point to debate |
|---|---|---|
| Alert latency | A number, not "real-time" | 1–3 seconds from frame capture to alert, typical for edge-inference PPE/intrusion systems |
| Detection accuracy | A defined metric (accuracy vs. precision/recall vs. mAP) and a defined test set | mAP@0.5 > 0.85 for the chosen model on a held-out validation split — accuracy alone is misleading for detection tasks |
| Demo scope | Number of modules and what "working" means (live camera vs. recorded footage vs. simulated) | 2 modules running end-to-end on either live or recorded footage by the defense date |
| Concurrent streams | A number tied to the test environment | 1–4 camera streams for the academic demo; note this explicitly if the "real" target is higher (it changes the compute/networking design) |

**Why this matters beyond compliance with the BRD template:** every one of these numbers changes the technical design. A 2-second latency budget forces edge inference (cloud round-trip alone often exceeds it). A >90% *accuracy* target sounds strong but is close to meaningless for object detection without specifying precision, recall, and the class balance of the test set — a model that never predicts "PPE violation" can still be "90% accurate" on a dataset where violations are rare.

---

## 3. In-Scope Candidates — Detailed

The BRD lists six candidate features and asks the team to pick 2–3 for the MVP. Below is what each one actually involves — the technical approach, what data it needs, how hard it is, and what a competitor is already doing with it.

### 3.1 Camera-based surveillance (real-time object/person detection)

- **What it does:** Runs a detection model on live or recorded video to identify and localize people, vehicles, and equipment per frame.
- **Technical approach:** A single-stage detector (YOLOv8/v11 or similar) fine-tuned on a facility-relevant dataset; optionally paired with a tracker (ByteTrack) to maintain object identity across frames rather than re-detecting from scratch each frame.
- **Data needs:** Labeled footage of people/vehicles/equipment in a facility-like setting. Roboflow or a similar labeling pipeline can bootstrap this from public datasets plus a smaller set of facility-specific footage.
- **Complexity:** Medium. This is the **foundation every other module sits on** — intrusion, PPE, and flow analytics are all downstream of this detection layer, so it's effectively a prerequisite rather than a standalone module choice.
- **Effort signal:** If the team has one CV person, this is close to a full workload by itself once tracking, multi-camera handling, and false-positive tuning are included.

### 3.2 Perimeter / unauthorized-zone intrusion alerts

- **What it does:** Defines polygon zones on a camera's field of view; raises an alert when a detected person/vehicle enters a zone they're not authorized in, optionally time-gated (e.g., "no entry after hours").
- **Technical approach:** Built directly on top of 3.1's detections — geometric containment check (point-in-polygon) per detected bounding-box centroid, with debouncing so a single frame's false detection doesn't fire an alert.
- **Complexity:** Low, once 3.1 exists. This is one of the cheapest modules to add and demo convincingly.
- **Good MVP candidate because:** it's visually compelling for a demo (a clear alert fires when someone crosses a line) and requires the least additional labeling effort beyond generic person detection.

### 3.3 Safety compliance (PPE detection, restricted-area violations)

- **What it does:** Detects whether a person in a given zone is wearing required PPE (hard hat, vest, goggles) and flags violations.
- **Technical approach:** Either (a) a dedicated PPE-class detector trained alongside person detection, or (b) a two-stage pipeline — detect the person, crop, then classify PPE presence per body region. Commercial products in this space (see [Protex AI](#61-protex-ai) below) run this as one of several configurable rule types layered on a shared detection pipeline, not a separate system.
- **Data needs:** PPE-labeled footage is less abundant publicly than generic person-detection data, so this module usually requires more custom labeling than 3.2.
- **Complexity:** Medium-high — accuracy claims for PPE detection are sensitive to camera angle, lighting, and occlusion (a hard hat worn but partially hidden by a shelf reads differently than one in the open), so real-world reliability takes more tuning than the raw model accuracy suggests.
- **Note:** This is the module with the clearest commercial analogue (Protex AI's core product), so it's the easiest to benchmark our own accuracy/latency numbers against.

### 3.4 Asset / inventory tracking (in/out counts via CV and/or RFID)

- **What it does:** Counts items or pallets entering/leaving a zone (a doorway, a shelf, a staging area) to keep a running inventory tally without manual counts.
- **Technical approach — two very different paths:**
  - **Pure CV:** detect and count objects crossing a line or entering/leaving a zone; works well for large, visually distinct items (pallets, boxes) and struggles with small or visually similar SKUs.
  - **RFID-assisted:** tag items and read passive/active RFID at doorways; far more reliable per-item accuracy, but requires physically tagging inventory — a real deployment cost the BRD doesn't currently budget for.
- **Complexity:** High if pursued as pure CV with fine-grained SKU-level accuracy; medium if scoped to pallet/box-level counting, which is the more realistic academic-timeline target.
- **Trade-off worth flagging to the team explicitly:** this module has the widest gap between "looks good in a demo" (counting boxes crossing a line) and "actually production-useful" (accurate enough to replace a real cycle count) of anything on the candidate list.

### 3.5 Personnel/vehicle flow analytics (heatmaps, dwell time)

- **What it does:** Aggregates detection+tracking output over time into heatmaps of where people/vehicles spend time, and dwell-time metrics per zone.
- **Technical approach:** Purely an analytics layer on top of 3.1's tracking output — no new model needed, just aggregation and visualization (this is one of the reasons it's cheap to add once tracking exists).
- **Complexity:** Low-medium, and almost entirely a data-engineering/visualization task rather than a CV research task.
- **Good MVP candidate because:** it demonstrates clear "unified visibility" value (the BRD's core pitch) with comparatively little additional engineering once detection/tracking is running — makes a strong dashboard centerpiece.

### 3.6 Central dashboard (live feeds, alerts, KPIs)

- **What it does:** The unifying UI — live camera views, an alert feed, and KPI tiles (violations today, current occupancy, etc.).
- **Technical approach:** A web dashboard (e.g., a lightweight backend + frontend, or a BI tool like Grafana wired to the same event log) subscribing to the event/alert stream produced by whichever detection modules are in scope.
- **Complexity:** Medium — not algorithmically hard, but it's real software-engineering effort (auth, live video streaming, state management) that's easy to underestimate next to the "cooler" CV work.
- **This is effectively mandatory**, not really a candidate to cut: BR-004 already requires it, and every one of the other modules only demonstrates value through it.

### 3.7 Suggested MVP framing for the team

Given the above, a defensible MVP is **one detection-and-alert module (3.2 or 3.3) + the dashboard (3.6) + optionally the near-free analytics layer (3.5) once tracking exists.** Module 3.4 (inventory) is the highest-risk, highest-effort candidate and is worth discussing separately as a stretch goal rather than a core MVP commitment.

---

## 4. Out-of-Scope Items — Detailed

The BRD proposes four exclusions. Here's the reasoning for each and what it would take to bring one back in scope later.

### 4.1 Predictive maintenance (vibration/thermal sensor ML)

- **Why excluded:** This is a different sensing modality entirely (vibration/thermal/acoustic sensors, not cameras) and a different ML problem (time-series anomaly detection vs. computer vision). It doesn't share a data pipeline, labeling approach, or even hardware with the rest of the project.
- **What it would take to add:** Separate sensor hardware, a separate data-collection and labeling effort, and a team member with time-series ML experience — realistically a second project, not an extension of this one.

### 4.2 Full AGV/forklift autonomous routing and path planning

- **Why excluded:** Autonomous navigation is a robotics/controls problem (SLAM, path planning, real-time control loops) that's only tangentially related to surveillance/logistics visibility — it's building a vehicle, not observing one.
- **What it would take to add:** Robotics hardware, safety certification concerns (a mis-routed autonomous vehicle is a physical safety hazard, not just a software bug), and a controls-focused team member.

### 4.3 Multi-facility / multi-site deployment

- **Why excluded:** Not a research or algorithmic exclusion — it's a scale/infrastructure one. Multi-site adds centralized management, per-site configuration, network reliability across sites, and role-based access across organizations, none of which changes the core CV/ops problem, but all of which is real engineering effort with no payoff for a single-facility academic demo.
- **What it would take to add:** This is realistically a "v2" feature once the single-site core is proven — see how Siemens' Industrial Edge Management layer (Section 5.2) exists specifically to solve this problem at enterprise scale, which is a useful architectural reference *if* the team ever extends the project this direction.

### 4.4 Third-party ERP/WMS integrations

- **Why excluded:** Integration work (SAP EWM, Manhattan Associates, Fishbowl, etc.) is mostly about handling another vendor's API/data model correctly, not about our core CV or dashboard work — high effort, low learning value for a CV-focused capstone.
- **What it would take to add:** API access to a real or sandboxed WMS instance (likely unavailable to a student team without a pilot partner), plus integration/testing time that scales with each additional system supported.

### 4.5 A general pattern across all four exclusions

Notice that all four out-of-scope items share a trait: they add **breadth** (more sensor types, more sites, more integrations, more autonomy) rather than **depth** on the core surveillance+ops problem. That's a reasonable line to hold — it keeps the project focused on demonstrating CV/ops fusion well in one facility, rather than demonstrating it poorly across many dimensions.

---

## 5. Siemens Architecture — Deep Dive

Siemens is useful as a benchmark not because we should copy its scale, but because its layered architecture maps cleanly onto our own BRD sections — edge inference, a unifying operations layer, and a dashboard — just built for thousands of sites instead of one.

### 5.1 Why Siemens, specifically

Siemens is one of the few vendors that publishes real architecture documentation (not just marketing) for how camera/sensor data moves from a factory floor to a usable dashboard. That makes it a better reference for *our* design than a pure marketing case study would be.

### 5.2 The architecture, layer by layer

**Layer 1 — Industrial Edge Devices (IED), at the camera/sensor level.**
This is the equivalent of our "camera + inference" layer. Siemens runs an Industrial Edge Runtime — a container-based software layer optimized for industrial automation networks — directly on edge hardware near the equipment being monitored. Detection models (in Siemens' case, defect/quality-inspection models) run **locally on this hardware**, not in the cloud — this is the same edge-inference pattern our BRD already assumes for latency reasons.

**Layer 2 — Industrial Edge Management (IEM), at the factory level.**
This is a per-site control plane: it manages which edge devices and containerized apps are running, tracks device status, and operates as an on-premises system inside the factory itself rather than depending on a live cloud connection. For a single-facility student project, this whole layer is arguably unnecessary — it exists to solve the "manage hundreds of edge devices across many sites" problem, which is explicitly out of our scope (Section 4.3). It's worth knowing about precisely *because* it shows what multi-site scaling costs architecturally, reinforcing why we're right to exclude it for now.

**Layer 3 — Industrial Edge Hub (IEH), at the cloud level.**
The central cloud entry point that hosts Industrial Edge's app catalog and distributes the management software down to each site — analogous to an app store for edge software. Not relevant to a single-site demo, but architecturally this is where Siemens' "one platform, deployed everywhere" story lives.

**Layer 4 — Insights Hub (formerly MindSphere), the IoT/analytics cloud layer.**
This is the layer closest to our "central dashboard" (BR-004). Insights Hub is an Industrial IoT-as-a-service platform that uses analytics and AI to turn data from connected products, plants, and systems into decisions, and includes purpose-built modules for asset monitoring, equipment-effectiveness optimization, and internal-logistics/material-flow visibility — i.e., the same "unified visibility across security + ops" pitch as our BRD, at enterprise scale.

**Layer 5 — MES/execution integration (Opcenter).**
Beyond monitoring, Siemens connects edge inference results into actual work orders: an Opcenter Connect component routes events and AI inference results between edge systems and the manufacturing execution system, while a separate gateway binds live equipment data directly to work-order operations. This is well beyond our scope, but it's the clearest illustration of *why* the BRD's excluded ERP/WMS integration (Section 4.4) is a real, non-trivial layer of its own — Siemens dedicates a whole product family to it.

**Security posture.**
Siemens designs this stack around a decoupled architecture that separates the control plane from the data plane, built for a security-by-design approach and IEC 62443-4-2 compliance — worth citing in our own NFR section (Section 8.2) as an industry benchmark for the "Security" requirement, even though our academic deployment won't need formal certification.

### 5.3 Where the vision/inspection piece fits in

Siemens frames its AI vision work as a production-quality-inspection use case rather than a security use case, but the underlying pattern is identical to our safety-compliance module: AI vision models analyze solder joints, surface defects, misalignments, and assembly inconsistencies at production speed, running inference locally on industrial edge hardware — same "detect visually, act in real time, keep inference local" pattern as our PPE-detection module (Section 3.3), just pointed at a different class of defect.

### 5.4 The bigger picture: Siemens' AI-driven factory push

At CES 2026, Siemens expanded its Industrial AI story with NVIDIA: the two companies are building an "Industrial AI Operating System" intended to support the full lifecycle of product design and production, and are working toward the world's first fully AI-driven, adaptive manufacturing sites, starting with the Siemens Electronics Factory in Erlangen, Germany as the first reference site in 2026. Separately, Siemens continues to expand the edge platform itself — at Hannover Messe 2026 it announced a generally-available Industrial AI Suite built on Industrial Edge, alongside a growing partner ecosystem specifically for machine vision, quality inspection, and industrial hardware. That partner-ecosystem detail matters for us: Siemens doesn't build every vision model itself — it provides the platform (edge runtime, data plumbing, dashboard) and lets specialized vendors plug vision capability into it. That's a reasonable structural template for how our own dashboard/backend could be designed to accept different detection modules as swappable components.

### 5.5 Documented customers and what they use it for

- **PepsiCo** — using Siemens' Digital Twin Composer to build high-resolution 3D digital twins of production and logistics sites in the US, simulating both plant operations and the surrounding supply chain, with the stated goal of validating capacity/throughput changes in weeks rather than months.
- **Commonwealth Fusion Systems and Haddy** — both referenced as Siemens Xcelerator customers/partners at CES 2026 alongside PepsiCo, spanning very different industries (fusion energy and sustainable/AI-driven 3D-printed manufacturing respectively) — evidence that Siemens' platform story is deliberately industry-agnostic, similar to how our own BRD is written to apply to "small/mid-sized factories or warehouses" generically rather than one vertical.
- **A representative Insights Hub customer** (unnamed in the source) reports roughly half of their ~45 manufacturing sites already on the platform, pulling around 7,500 data points every 15 seconds from 500 connected machines, and attributes a 3–5% OEE improvement to it — a useful order-of-magnitude reference if the team wants to frame our own (much smaller) dashboard's value in similar operational terms, scaled down.

### 5.6 What we should actually borrow

| Siemens concept | Our equivalent | Verdict |
|---|---|---|
| Edge inference on IED | Camera-side (or single-server) detection | **Borrow the principle** — keep inference local for latency, even at small scale |
| IEM (per-site management) | N/A — single facility | **Skip** — this solves a problem (multi-device fleet management) we don't have |
| IEH (cloud app catalog) | N/A | **Skip** — irrelevant at our scale |
| Insights Hub (unified dashboard/analytics) | Our BR-004 central dashboard | **Borrow the framing** — "one place to see security + ops," not the platform itself |
| Opcenter/MES integration | Our excluded ERP/WMS integration | **Skip**, but note it as the natural "v2" direction |
| Partner ecosystem for vision models | Our own modular detection pipeline | **Borrow the structure** — design our backend so detection modules (intrusion/PPE/inventory) plug into a shared event pipeline rather than being hard-wired together |

---

## 6. Competitive Landscape — Deep Dive

### 6.1 Protex AI

- **Positioning:** A safety-focused CV platform, not a general surveillance product — closest analogue to our safety-compliance module (Section 3.3).
- **How it actually works:** it connects directly to a customer's existing fixed-position CCTV rather than requiring new cameras, and analyzes that video in real time to detect safety and operational risks. Rules are configurable rather than hard-coded: a rules engine lets organizations translate their own site policies into measurable detection rules — vehicle/pedestrian interaction risk, restricted-area breaches, PPE compliance, housekeeping hazards, and ergonomics indicators — i.e., one detection pipeline, many configurable alert types, which lines up with the "shared pipeline, swappable modules" structure recommended in Section 5.6.
- **Deployment/privacy model:** processing happens through an on-site vision processing box with configurable redaction options, echoing the BRD's own NFR note about face-blurring/anonymization (Section 8.2).
- **Detected risk categories** relevant to our scope: PPE non-compliance, unsafe material handling, blocked fire exits/safety routes, and spill/slip hazards — a good checklist if the team wants to expand the PPE module's rule set beyond "hard hat present/absent."
- **Measured impact claim:** one logistics customer reported a 76% drop in near-misses after adopting the platform — useful as an example of the kind of KPI our own dashboard's "safety" tile could track (near-miss rate over time), even if our numbers will be far smaller in a demo environment.
- **Customer segments:** built for enterprise-scale, multi-facility operators; the product is explicitly customized per industry (logistics, food & beverage manufacturing, general warehousing), which reinforces the earlier point about vertical-agnostic platform design.

### 6.2 Gather AI

- **Positioning:** Inventory-focused, not safety-focused — closest analogue to our asset/inventory-tracking module (Section 3.4).
- **How it works:** Drone- and forklift-mounted cameras perform continuous CV-based inventory scanning, replacing periodic manual cycle counts. This is a meaningfully different architecture from a fixed-camera system — the sensor moves through the facility rather than watching a fixed zone, which sidesteps some of the "small/similar SKU" accuracy problems noted in Section 3.4, at the cost of needing mobile hardware (drone or forklift-mounted rig) our project almost certainly won't have budget for.
- **Relevance to us:** confirms that pure fixed-camera inventory counting (our only realistic MVP path for module 3.4) is the "harder mode" version of this problem compared to what commercial products actually do — worth setting expectations accordingly if the team picks this module.

### 6.3 Hellbender

- **Positioning:** Hardware-first — own-brand AI camera products for industrial vision, released June 2026, rather than a software layer added to existing CCTV.
- **Relevance to us:** represents the "build the camera and the model together" end of the spectrum, as opposed to Protex AI's "integrate with whatever CCTV already exists" approach. Worth a one-line mention in the deck's competitive slide as the hardware-centric alternative, though not directly actionable for a software-focused student team without a hardware budget.

### 6.4 Established machine-vision vendors (Cognex, Keyence, Omron, Zebra, Teledyne DALSA)

These are mature industrial vision/automation companies, not new entrants — relevant less as direct competitors and more as a source of proven tooling and terminology (defect inspection, barcode/RFID reading, 3D imaging) the team can reference when writing NFRs or picking off-the-shelf components (e.g., an existing barcode-reading library instead of building one from scratch for any inventory module work).

### 6.5 What this landscape tells us about positioning

Every commercial product surveyed picks **one** of "safety" or "inventory" as a primary focus and treats the other as secondary, rather than building both from day one. That's a strong signal that the team's own MVP instinct — pick one detection domain plus the dashboard rather than trying to cover safety *and* inventory *and* flow analytics simultaneously — matches how the real market approaches this problem, not just an artifact of our limited timeline.

---

## 7. Customers & Target Users

The BRD leaves the target vertical/facility type as an open question (flagged again in Section 11). Regardless of the final choice, the *roles* who would use the system are fairly consistent across facility types:

### 7.1 Primary personas

| Persona | What they currently do | What they'd want from our dashboard |
|---|---|---|
| **EHS / Safety Manager** | Periodic manual walkthroughs, reactive incident investigation | Real-time PPE/zone-violation alerts, a trend view of violations over time |
| **Warehouse/Ops Manager** | Manual or periodic inventory counts, shift-change paper logs | In/out counts without a manual walkthrough, occupancy/flow visibility |
| **Security/Facility Manager** | Watching or reviewing CCTV manually | Automated intrusion alerts instead of passive recording |
| **Plant General Manager** | Reads three separate reports (security, safety, ops) | One dashboard combining all three signals |

### 7.2 Facility-type segments worth choosing between

- **Light manufacturing / assembly** — PPE and restricted-zone modules matter most; inventory tends to be lower-velocity.
- **Distribution/logistics warehouses** — inventory and flow-analytics modules matter most; this is also where Protex AI and Gather AI both concentrate, so it's the easiest segment to benchmark our own results against.
- **Mixed-use facility (small factory with an attached warehouse)** — closest to the BRD's original generic framing, but spreads scope across more module types, which cuts against the "pick one detection domain" recommendation in Section 6.5.

**Recommendation for the team's discussion:** picking the *distribution/logistics* segment specifically (rather than staying generic) gives the clearest existing benchmarks to compare against (Sections 6.1–6.2) and the most public reference material for realistic KPI targets.

### 7.3 If this were productized beyond the academic project

Not required for the BRD, but useful context: commercial products in this space (Protex AI, Gather AI) sell to enterprise operators with many sites, priced presumably per-camera or per-site given the enterprise sales motion implied by their customer-facing language. A "student project → real product" path would most plausibly start with the single-facility SMB segment the BRD already targets — underserved by enterprise-priced platforms — rather than trying to compete directly with Protex AI/Gather AI at the enterprise tier.

---

## 8. Requirements — Expanded

### 8.1 Functional requirements, with acceptance-test framing

| ID | Requirement | How we'd actually test it |
|---|---|---|
| BR-001 | Detect/classify people, vehicles, and/or assets in camera zones | Precision/recall on a held-out labeled test set, per class |
| BR-002 | Real-time alerts for defined events | Measured end-to-end latency from frame capture to alert delivery, across N test triggers |
| BR-003 | Event logging with timestamp, zone, type | Query the log after a scripted test scenario and confirm every triggered event was captured with no gaps |
| BR-004 | Dashboard with live feeds, alerts, KPIs | Usability check: can a non-technical reviewer find "today's violations" in under 10 seconds? |

### 8.2 Non-functional requirements, with concrete targets to debate

- **Performance:** proposed 1–3s alert latency (see Section 2) — tighter than this pushes toward more expensive edge hardware; looser than this weakens the "real-time" claim in the BRD's own goals.
- **Accuracy:** propose reporting precision, recall, and mAP separately rather than one blended "accuracy" number (see Section 2's explanation of why raw accuracy misleads on imbalanced detection tasks).
- **Security:** face-blurring/redaction as an explicit, configurable feature (not just a "consider" item) — Protex AI treats this as a first-class deployment option (Section 6.1), and it's a natural item for the team's ethics/privacy discussion with the supervisor.
- **Availability:** for a demo/pilot environment, 95% is reasonable, but define the measurement window (e.g., during scheduled demo/test hours only, not 24/7, unless the team plans to run it continuously).
- **Scalability:** even if the demo only needs 1–2 camera streams, state the design target explicitly (Section 2) — it changes whether a single machine can handle inference or a small pipeline/queue is needed.

---

## 9. Constraints, Assumptions & Dependencies — Expanded

### 9.1 Constraints, with what they actually rule out

- **Timeline** rules out building custom hardware, multi-site deployment, and full ERP integration — consistent with the out-of-scope list in Section 4.
- **Budget** most directly affects module 3.4 (Section 3.4) — RFID tagging has a real per-unit hardware cost the pure-CV path avoids, which is a strong argument for scoping inventory tracking to pure CV (or cutting it) rather than RFID for the academic version.
- **Team skillset** — the module breakdown in Section 3 doubles as a rough workload map: 3.1 (detection) and 3.3 (PPE) are CV-heavy; 3.6 (dashboard) is backend/frontend-heavy; 3.5 (analytics) is closer to data engineering. Useful for assigning owners.

### 9.2 Assumptions, and what breaks if they're wrong

- **Test environment access** — if no real facility or lab mockup is available, the team is dependent on public/synthetic datasets (per the BRD's own fallback assumption), which weakens any claims about real-world PPE/zone-detection accuracy since public datasets rarely match the exact camera angles and lighting of a genuine warehouse.
- **Supervisor feedback turnaround** — affects how often scope can safely change; worth setting an explicit review cadence given the BRD is still a "broad candidate list."

### 9.3 Dependencies

- **Camera hardware/footage** — the single highest-leverage dependency; almost every other requirement (BR-001 through BR-004) is blocked on having usable footage to train and test against.
- **Compute** — edge inference (Section 5.6's "borrow the principle" recommendation) needs either a capable local machine/GPU or a small cloud GPU instance; this is a budget and access question the team should resolve early, since model architecture choices (e.g., a lighter YOLO variant vs. a heavier one) depend on it.

---

## 10. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| No real facility/pilot partner secured | Medium-High | High — weakens every accuracy claim | Confirm early whether a lab mockup or public dataset is acceptable to the supervisor; don't wait until late in the timeline to find out |
| Scope creep across all 6 candidate modules | High if not actively managed | High — risks shipping nothing well | Use Section 3.7's suggested MVP framing as a hard cutoff, revisit only after MVP is demo-ready |
| PPE/detection accuracy looks worse in real footage than in curated demo clips | Medium | Medium | Report precision/recall on a realistic (not cherry-picked) test set, per Section 8.1 |
| Inventory-tracking module (3.4) is scoped too ambitiously | Medium-High | Medium | Treat as a stretch goal, not core MVP, per Section 3.7 |
| Dashboard engineering effort is underestimated relative to CV work | Medium | Medium | Explicitly assign an owner and timeline to 3.6, not just the CV modules |

---

## 11. Open Questions for the Team

Carried over and expanded from the discussion deck:

1. Which facility type/vertical are we targeting? (Section 7.2 recommends distribution/logistics for the clearest benchmarks.)
2. Which 2–3 modules form the MVP? (Section 3.7 proposes one detection-and-alert module + dashboard + optional analytics.)
3. What are our real SMART numbers for latency, accuracy, and demo scope? (Section 2 gives starting ranges to debate, not answers.)
4. Who is our supervisor, and who owns each module? (Section 9.1's workload map can inform this.)
5. What's our actual hardware/compute budget — does it support edge inference, or will we need to design around a shared lab machine?
6. Do we pursue RFID for inventory tracking at all, or commit to pure CV given the budget constraint (Section 9.1)?
7. How do we source realistic test footage if no pilot facility is available (Section 9.2)?

---

## 12. Next Steps

1. **Lock the MVP** using Section 3.7's framing — one detection module + dashboard, analytics as a stretch add-on.
2. **Resolve the facility/vertical question** (Section 7.2) so labeling and benchmarking have a clear target.
3. **Convert Section 2's placeholder objectives into committed numbers** the team is comfortable being graded against.
4. **Assign module owners** using the workload map in Section 9.1.
5. **Settle the test-data question** (real facility vs. lab mockup vs. public dataset) before committing further design decisions to it.
6. **Revisit Sections 5.6 and 6.5** when designing the backend, so detection modules are built as swappable components from the start rather than requiring a rewrite if the team adds a second module later.

---

*This document expands on BRD-2026-Q3-001 (v0.1.0). Where it references external companies, it reflects publicly available information as of July 2026 and is intended for internal team discussion, not as verified vendor claims.*