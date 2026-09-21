# Round 2 — Technical Feasibility Research: Risk Quantification & Reporting (Camera-Based Safety Dashboard)

> **Issue:** #25 — Risk Quantification & Reporting (Dashboard)
> **Milestone:** Research Round 2
> **Constraint:** **MUST BE CAMERA-BASED.** All primary inputs originate from computer-vision detections on site video, not from manual forms.
> **What's outputted:** near-miss / incident trend dashboards, safety scorecards merging TRIR / DART / LTI, audit-ready compliance evidence, insurance & liability risk documentation, and any other reportable artefact.
> **Template followed:** [Round2_Technical_Feasibility_Research_Criteria.md](https://github.com/AIU-SoftWave/graduation-draft/blob/main/Round2_Technical_Feasibility_Research_Criteria.md)

---

## Objective

Determine whether we can build the **analytics, quantification and reporting layer** that sits above camera-based safety detection — converting a raw stream of CV events into calibrated risk metrics, benchmarked scorecards, regulator-ready compliance evidence, and insurance-grade risk documentation.

**Short verdict up front:** this is the most *engineering-tractable* of our candidate problems and the one with the strongest legal pull in Egypt specifically — Egypt's new Labour Law No. 14 of 2025 makes electronic accident reporting mandatory. But it is also the problem where it is easiest to build something that **looks** rigorous and **is** statistically meaningless. Three specific traps — the denominator problem, observability bias, and unpropagated detector uncertainty — determine whether this is a real contribution or a pretty chart.

> ⚠️ **Structural note:** unlike issues #15–#24, this problem produces **no detections of its own**. It is a *dependent* layer that consumes the event streams the detection issues produce. That is simultaneously its greatest risk (it cannot be demonstrated in isolation) and its greatest strategic value (it is the integration point for the entire team's work).

---

# 1. Problem Definition (textbook description)

## 1.1 Formal definition

**Safety Risk Quantification** is the process of converting discrete, heterogeneous, uncertain observations of hazardous conditions and behaviours into a small set of **normalised, comparable, decision-grade scalar metrics**, together with the evidence trail required to defend those metrics to a regulator, auditor, client, or insurer.

The camera-based variant of this problem takes as input a stream of typed safety events

$$E = \{e_1, e_2, \ldots, e_n\},\quad e_i = \langle t_i,\ \text{type}_i,\ \text{zone}_i,\ \text{camera}_i,\ ID_i,\ c_i,\ \text{evidence}_i \rangle$$

where $c_i \in [0,1]$ is the **detector confidence**, and must produce:

| Output class | Formal object | Consumer |
| :--- | :--- | :--- |
| **Leading indicators** | Rates of unsafe acts/conditions per unit of exposure, computed continuously | Site supervisor, EHS manager |
| **Lagging indicators** | TRIR, DART, LTIFR, severity rate, computed per OSHA 29 CFR 1904 / ISO 45001 conventions | Executives, clients, prequalification bodies |
| **Composite safety score** | $S \in [0,100]$, a single interpretable scalar per site/zone/shift/crew | Everyone (this is the headline number) |
| **Trend & forecast** | $\hat{y}_{t+k}$ — projected violation/near-miss counts with confidence bands | Resource allocation |
| **Compliance evidence** | Immutable, timestamped, cited event records with video evidence | Auditor, regulator, ISO 45001 Clause 9 |
| **Risk documentation** | Exposure profile suitable for underwriting / liability defence | Insurer, legal counsel |

## 1.2 Why this is genuinely hard (and not "just a dashboard")

Building charts is trivial. Building charts that are **statistically defensible** is not. Four properties make this a real problem:

### (a) The denominator problem
A rate requires exposure. TRIR is defined as recordable cases × 200,000 ÷ **total hours worked**. A camera counts violations (the numerator) but has no native access to payroll hours (the denominator). Without a denominator, "47 violations" is uninterpretable — 47 violations across 4,000 worker-hours is a very different site from 47 across 400.

### (b) Observability bias — the perverse incentive
Camera-derived counts measure **detected** violations, not **actual** violations. A site with 40 cameras will appear less safe than an identical site with 4. If the score is not normalised by observability, the system creates an incentive to *reduce camera coverage* — the exact opposite of its purpose. No commercial vendor we surveyed publicly documents how (or whether) they correct for this.

### (c) Unpropagated detector uncertainty
A violation count derived from a detector with, say, 80% precision and 95% recall is not a count. It is an estimate with a computable error distribution. Every commercial dashboard we surveyed reports these numbers as if they were exact. **A "safety score" built on point estimates from an imperfect classifier, presented without confidence intervals, is a statistical fiction presented as a fact — and it is being used to make resource-allocation and insurance decisions.**

### (d) The metric being replaced is itself broken
TRIR is a lagging indicator. It reflects past performance rather than predicting future safety conditions, and relying on it alone leads organisations to overlook the proactive measures that actually prevent incidents. The academic literature goes further: Heinrich's safety pyramid — the theoretical basis for "reduce near-misses to reduce fatalities" — has been substantially dismantled. Serious harm is driven by *specific exposures and weak controls*, not by injury frequency. So we are not merely automating an existing metric; we are being asked to build a **better** one, on a foundation the field itself disputes.

## 1.3 What exactly are we "detecting"?

We are not detecting objects. We are estimating **quantities**. Restating the completion criterion in this problem's terms:

| Level | Estimated quantity | Method |
| :--- | :--- | :--- |
| **Q0 — Exposure** | Person-hours observed per zone / shift / crew | **Camera-native**: sum tracked person-frames ÷ FPS |
| **Q1 — Event counts** | Violations & near-misses by type, with uncertainty | Deduplicated, cooldown-filtered, confidence-weighted event aggregation |
| **Q2 — Normalised rates** | Violations per 1,000 observed person-hours; TRIR/DART/LTIFR when injury data exists | Rate computation with OSHA/ISO denominators |
| **Q3 — Composite score** | Site safety score $S \in [0,100]$ | Severity-weighted, exposure-normalised, observability-corrected index |
| **Q4 — Forecast** | Expected event counts / risk level for next period | Time-series + gradient boosting on tabular features |
| **Q5 — Attribution** | *Why* the score moved | SHAP over the risk model; drill-down to evidence clips |
| **Q6 — Evidence** | Defensible record for audit / insurance / court | Immutable event log + video + cited standard |

---

# 2. Problem Description — Why It Matters

## 2.1 The industrial pain being solved

Detection without quantification is noise. A CV system that fires 3,000 alerts a week hands the EHS manager a firehose, not an insight. Industry commentary on evaluating these platforms is blunt that **alert fatigue from inaccurate detections undermines adoption fast**. The quantification layer is what converts a stream of alerts into three actionable statements:

1. *Which* site/zone/shift/crew is deteriorating, and by how much.
2. *How confident* we are in that statement.
3. *What evidence* backs it if challenged.

## 2.2 The measurement gap in the industry

EY's Global EHS Maturity research found that **only 43% of mature EHS functions report safety performance company-wide, and no single metric is uniformly used**. That inconsistency obscures true performance and limits the ability to prioritise resources. In other words: the industry has a *measurement* problem at least as severe as its *detection* problem.

## 2.3 What the system automates

| Today (manual) | With the system |
| :--- | :--- |
| Safety officer manually tallies observations into a spreadsheet weekly | Continuous automatic aggregation from camera events |
| Near-misses go unreported because workers fear consequences | Every near-miss captured objectively, with no reporting bias |
| TRIR computed once a quarter from injury logs — a lagging number, months stale | Leading-indicator score updated continuously; TRIR/DART auto-computed when injury data is entered |
| Audit preparation = weeks of retrieving photos, forms and sign-off sheets | Audit-ready evidence pack generated on demand, pre-linked to the cited standard |
| Insurance submissions built on self-reported claims history | Objective, camera-derived exposure profile with per-hazard breakdown |
| "Is site A safer than site B?" answered by opinion | Answered by an exposure-normalised, observability-corrected, uncertainty-quantified score |

## 2.4 Value added to the industrial sector

1. **Objectivity.** Camera-derived events have no reporting bias. Workers do not under-report to the AI out of fear of consequences the way they do to a supervisor.
2. **Speed of feedback.** Intenseye documents a textile manufacturer that spotted low apron-use scores in the cutting department and improved that site's safety score by **25% within one month** through targeted training and visual cues. That loop is impossible on a quarterly TRIR cycle.
3. **Financial leverage — this is what actually funds deployment.** Voxel publishes Americold's outcome: **77% injury reduction and $1.1 M annual EBITDA savings** at a single 500,000 sq ft facility within 12 months, including complete elimination of OSHA citations and of all 288 previously recorded lost-time days. Insurance carriers including **Tokio Marine, AXA and Safety National** now partner with AI safety platforms to provide risk-management services to policyholders.
4. **Regulatory compliance as a first-class output** (see §13 — this is decisive for Egypt).
5. **Resource allocation.** Intenseye's Global View is explicitly designed to direct effort toward facilities *based on their risk exposure*.
6. **Prequalification and bidding.** TRIR/DART are the numbers on every prequalification form (ISNetworld, Avetta, PICS) and directly influence insurance premiums. Contractors bid on these numbers.

## 2.5 Market context

- The EHS software market was valued at **USD 1.73 bn (2025)**, estimated **USD 1.91 bn (2026)**, projected to **USD 4.15 bn by 2034** at ~12.8% CAGR — with AI-driven predictive analytics named as a primary growth driver.
- The workplace-safety technology market is projected to grow from **USD 21.25 bn to USD 37.91 bn by 2030**.
- OSHA estimates effective injury and illness prevention programmes can reduce injuries by **15–35%**.

---

# 3. Existing Solutions

## 3.1 Two distinct provider categories

This is important and often confused. There are **two different industries** converging on this problem:

| Category | Who | Data source | Strength | Weakness |
| :--- | :--- | :--- | :--- | :--- |
| **A. CV-native safety platforms** | Intenseye, Voxel, viAct, Protex AI, Everguard, Visionify | Camera events (automatic) | Objective, continuous, unbiased data | Shallow EHS workflow; weak on formal recordkeeping |
| **B. Enterprise EHS suites** | Cority, Intelex, Enablon, Sphera, VelocityEHS, Benchmark Gensuite, SafetyCulture, HammerTech, SkillSignal, Evotix | Manual forms, inspections, incident reports | Deep compliance, OSHA 300/300A/301 recordkeeping, audit workflow | Data is manually entered → biased, sparse, lagging |

**Our problem sits precisely at the seam.** Category A produces excellent data with poor reporting; Category B produces excellent reporting from poor data. The camera-based constraint on this issue means we are building A's data into B's outputs.

## 3.2 Category A — CV-native platforms, in detail

### Intenseye — the most explicitly quantification-focused vendor

**Product:** Intenseye Prevent / Leading Indicators module (launched July 2024).

**What it outputs — three tiers:**
1. **Safety Score** — a proactive, quantifiable metric giving a snapshot of safety performance *per facility*. Explicitly positioned against TRIR and LTIR: those rely on lagging indicators and give insight only *after* incidents occur, whereas the Safety Score is derived from **real-time leading-indicator data reflecting the up-to-the-second state of safety compliance and risk exposure — before, and regardless of whether, incidents occur.**
2. **Scorecard** — enables localised analysis to pinpoint underperforming safety protocols and prioritise interventions.
3. **Global View** — an executive dashboard aggregating scores from all facilities into one bird's-eye view, supporting strategic resource allocation directed by **risk exposure**.

**Additional platform capabilities:** AI-powered pattern recognition to identify emerging risks; **OSHA-aligned recommendations**; heatmaps; "Chief" (their SafetyGPT) analyses detected unsafe behaviours and automatically recommends targeted corrective actions.

**Architecture (inferable):** integrates with existing CCTV; deployment as cloud, private cloud, or hybrid on-prem. The dashboard layer is a standard analytics stack over an event store — no vendor publishes the scoring formula.

**Documented outcome:** a textile manufacturer identified persistently low apron-use scores in the cutting department, applied refresher training and improved visual cues, and raised the site's safety score **25% in one month**.

### Voxel AI — the most financially-framed vendor

**Insights component delivers four analytic channels:**
- **Safety Scoring** — measures site compliance with safe work practices; *fewer risky behaviours increase the score*. (Note this direction: high score = good.)
- **Trend Reports** — automated incident tracking analysable by **type, location, time, and site**.
- **Heatmaps** — aggregate incident locations into colour-coded overlays revealing recurring risk hotspots.
- **Highlighted Incidents** — AI-curated surfacing of the highest-priority events.

**Explicit risk-management framing:** identifies trends across sites and shifts and turns them into **documented evidence of risk mitigation that supports compliance, audits, and insurance reporting**. An **Actions** feature handles task assignment, follow-up, and tracking of corrective measures.

**Published outcomes (vendor-reported):** Americold — 77% injury reduction, all 288 lost-time days eliminated, $1.1 M annual EBITDA savings, all OSHA citations eliminated; Piston Automotive — 86% vehicle-incident reduction; Verst Logistics — up to 82%; Carlex Glass — 47% reduction in no-stop incidents at aisle ends and 37% at doors within three months; a 3PL provider — 82% vehicle and 50% ergonomic incident reduction in 5 months; 57% ergonomic risk reduction Q3→Q4 2024 at a Canadian facility; 79% zone-violation reduction in 3 months at a Malaysian facility.

**Scale claims:** trained on 5 bn+ hours of industrial scenarios; 96%+ detection accuracy via per-site fine-tuning; works with 95%+ of existing IP cameras; adapts to new environments within 48 hours.

**Privacy architecture:** blurs faces and bodies by default; **no facial recognition or employee identification capability**; adjustable video-availability controls; deployed in union environments (documented UAW collaboration; Carlex ran "Caught You Being Safe" recognition programmes).

### viAct — the most explicitly TRIR/DART/LTI-merging vendor

This is the closest published match to our exact issue text. viAct's video-analytics platform advertises a scoring layer that:
- **"Mixes TRIR, DART & LTI into one powerful pulse check on safety"** — literally the merge our issue asks for.
- **Turns injury statistics into a single, meaningful score.**
- **Flags severe incidents (SIFs) before they hit the red zone.**
- **Tracks repeated non-compliances across time, site & teams** — "know what's recurring before it becomes a repeating danger."
- Score direction: *fewer risky behaviours, higher your score.*

**viHUB — their Enterprise Centralised Management Platform (ECMP)** — is the reporting product:
- **Dynamic safety scores** that update in real time as risks intensify.
- **AI-driven trend reports** revealing recurring patterns: PPE non-compliance, unsafe behaviours, **near-miss clusters**.
- **Site-wise scorecards** for benchmarking across sites, contractors, or projects.
- **Unified compliance records** — incident logs, violation records, and **audit-ready reports exportable for MOM, OSHA, ISO 45001, or client reporting**.
- **Cross-site trend analysis** identifying which sites, zones and shift patterns generate the highest violation rates.
- **Native cross-referencing** of every detection against **active permits**, worker location data, and environmental sensor readings.
- **Role-scoped views**: owners/developers see portfolio dashboards and exception reports; GCs see operational detail; EHS sees the full monitoring layer; **government clients and regulators receive compliance documentation and audit trail without access to commercial data**. (This RBAC design is worth copying wholesale.)
- **viGENT** — a generative-AI co-pilot enabling **natural-language queries across all data**, so managers get data-backed answers without navigating dashboards or pulling reports manually.

**Documented case:** a Singapore construction giant integrated PPE detection, open-edge detection, machinery tracking, confined-space supervision and access control into a unified framework feeding a live safety-score dashboard; the EHS Director reports that automatically updating safety scores made **compliance with MOM inspections far smoother**, and the Project Safety Manager notes trend reports now update automatically so site-wise performance is visible instantly rather than waiting for audits.

### Protex AI, Everguard, Visionify

- **Protex AI** — configurable safety workflows with a rule builder; edge processing box; appeals to organisations with data-residency constraints.
- **Everguard.ai (Sentri360)** — sensor fusion (CV + wearables + RTLS + IoT + edge) generating a broader risk picture; a University of Texas engineering study evaluated commercially available CV systems for employee health and safety in steel manufacturing.
- **Visionify / iFactory** — smaller players; iFactory publishes useful thinking on near-miss reporting culture and the incident pyramid.

## 3.3 Category B — Enterprise EHS suites (what "audit-ready" actually means)

The category has consolidated around six enterprise platforms — **VelocityEHS, Cority, Intelex, Enablon, Sphera, Benchmark Gensuite** — plus **SafetyCulture** as a workplace-operations platform supporting EHS workflows.

Key capabilities we must match on the reporting side:

- **OSHA recordkeeping.** SkillSignal supports OSHA **300, 300A and 301** workflows; Safesite includes OSHA 300 support. Critically: *incident reporting and OSHA recordkeeping are not the same capability* — many platforms do the former without producing the statutory logs.
- **Contractor prequalification.** Register, prequalify, train, supervise and evaluate contractors and subcontractors across projects, holding them to the same EHS standards as direct workforce.
- **Embedded AI for risk-pattern identification** to prevent serious incidents before they occur (Cority).
- **Frontline adoption.** SafetyCulture's advantage is that the barrier to reporting is low enough that more people actually report — most EHS platforms fail because they are built for administrators, not day-to-day workers.
- **Pricing signal:** SkillSignal from $325/month; SafetyCulture free up to 10 users, $24/month Premium; most others (Procore, HammerTech, SiteDocs, SALUS, HCSS, myComply, Odin, VelocityEHS) do not publish pricing — consistent with enterprise sales.

## 3.4 Category C — Academic risk-prediction models

This is where the actual *modelling* content of our problem lives.

### (a) Machine learning for incident severity prediction

> *Machine learning applications for predicting safety incidents in construction industry.* **Scientific Reports (2026).** https://doi.org/10.1038/s41598-025-34763-0

- **Data:** 203 incidents from **Saudi Arabia (2018–2024)**, 14 explanatory variables. (Regionally relevant to us.)
- **Task:** jointly predict **nature of incident (NOI)** and **severity of incident (SOI)** — earlier work predicted only one.
- **Models:** KNN, SVM, Decision Tree, Random Forest, Gradient Boosting, XGBoost.
- **Result:** all models >60% accuracy; **XGBoost best at 89% on severity prediction**.
- **Limitation the authors state:** small dataset restricts generalisability.
- **Lesson for us:** classical gradient boosting on tabular features is the right tool. No deep learning needed. And ~200 incidents was enough to reach 89% — small-data is workable.

### (b) Explainable AI for accident factor analysis

> *A Machine Learning Approach for Factor Analysis and Scenario-Based Prediction of Construction Accidents.* **Buildings 15(23): 4343 (2025).** https://doi.org/10.3390/buildings15234343

- **Method:** **LightGBM + SHAP** framework capturing non-linear interactions.
- **Findings:** Type of Accident, Accident Object and Work Process were the primary drivers of fatal outcomes; **Safety Management Plan** and ownership type *reduced* severity. Project Cost, Progress Rate and Number of Workers moderated prediction strength through interactions.
- The model captured directionally correct real-world relationships — e.g. elevated fall risk during **scaffold installation and dismantling**, and struck-by/entrapment during heavy-material handling.
- **Lesson for us: SHAP is the answer to "why did my score change?"** This is exactly the attribution layer (Q5) our dashboard needs, and it is a published, validated method.

### (c) SIF exposure prediction and dynamic risk models

- *Predicting Serious Injury and Fatality Exposure Using Machine Learning in Construction Projects.* **JCEM 150(3) (2024).** https://doi.org/10.1061/JCEMD4.COENG-13741 — argues most prevailing models rely on past-incident data, and identifies the need for a predictive model based on **consistent, real-time, objective data closely related to highly consequential risks**. *This is a direct academic argument for camera-derived leading indicators.*
- *Machine learning-based construction site dynamic risk models.* **Automation in Construction (2023).** https://doi.org/10.1016/j.autcon.2023.104742 — ML-based predictive algorithms leverage big, objective safety data to proactively forecast injury outcomes, and have demonstrated **validation of their resulting leading indicators** without being bound by statistical assumptions.
- *Comparative evaluation of machine learning and LLM-based approaches for construction accident prediction.* **Journal of Asian Architecture and Building Engineering (2026).** https://doi.org/10.1080/13467581.2026.2622236 — notes the field's key methodological flaw: many studies use **post-incident factors (e.g. injured body part) as predictors**, which has limited applicability for proactive safety management. Camera-derived leading indicators are all pre-incident by construction — a structural advantage.

### (d) The temporal-relationship question (a NIOSH-grade result)

> *Lagging or leading? Exploring the temporal relationship among lagging indicators in mining establishments 2006–2017.* **PMC9877915**

- **Data:** 24,910 mining establishments over 12 years.
- **Result:** controlling for hours worked, establishment-level **reported injuries and near misses were associated with future fatal events**.
- **Implication:** the strict leading/lagging dichotomy is wrong. Metrics tied to negative safety incidents *can* be used to anticipate and possibly prevent future negative events.
- **Why this matters to us:** it provides peer-reviewed justification that a camera-derived near-miss rate is a legitimate *predictive* feature, not merely a descriptive one. This is the citation that makes our forecasting module defensible.

### (e) Camera-based near-miss quantification

- *Enhancing Construction Safety: A Computer Vision Approach for Proactive Near-Miss Events Identification.* **ASCE (2025).** https://doi.org/10.1061/9780784485910.081 — combines **hazard energy source analysis** with CV to identify near-misses. The hazard-energy framework provides the taxonomy; CV provides the detection. *This gives us a principled severity-weighting scheme grounded in physics rather than arbitrary weights.*
- *Proximity hazard indicator for workers-on-foot near miss interactions with construction equipment and geo-referenced hazard areas.* **Automation in Construction (2015).** — automated conversion of raw location data into meaningful proximity-related safety information; spatio-temporal conflict analysis.
- *Real-Time Digital Twin–Driven 3D Near-Miss Detection System at Construction Sites.* **JCEM 151(4) (2025).** https://doi.org/10.1061/JCEMD4.COENG-15583 — stereovision digital twin for 3D near-miss monitoring with early warning.
- *Research on near-miss incidents monitoring and early warning system for building construction sites based on blockchain technology.* **JCEM 149(12) (2023).** https://doi.org/10.1061/JCEMD4.COENG-13979 — **blockchain for tamper-evident near-miss records.** Directly relevant to our "audit-ready evidence" requirement.

## 3.5 Pretrained vs from scratch — for *this* problem

| Component | Pretrained available | Fine-tune | From scratch |
| :--- | :---: | :---: | :---: |
| Event ingestion / ETL | N/A — engineering | — | ✅ Code |
| Rate computation (TRIR/DART/LTIFR) | N/A — **statutory formulas** | — | ✅ Code (trivial) |
| Composite safety score | ❌ No standard exists; every vendor's is proprietary | — | ✅ **Our design decision** |
| Time-series forecasting | ✅ Prophet / statsmodels / sktime | ⚪ Fit per site | ❌ |
| Risk classification / severity prediction | ✅ XGBoost / LightGBM (algorithms) | ✅ Fit on our event data | ❌ |
| Explainability | ✅ SHAP library | ❌ | ❌ |
| NL report generation | ✅ Qwen2.5 / Llama / Florence-2 / GPT-class | ⚪ Prompt-engineering, not fine-tuning | ❌ |
| Dashboard UI | ✅ Superset / Metabase / Grafana, or custom React | — | ⚪ Custom if embedded |

**Conclusion: essentially nothing needs to be trained from scratch, and almost nothing needs deep learning at all.** The published SOTA for construction incident-severity prediction is **XGBoost at 89% accuracy on 203 samples**. This is a classical-ML and software-engineering problem, not a deep-learning one.

## 3.6 Processing power required

| Component | Requirement |
| :--- | :--- |
| Event ingestion (10 cameras, ~200 events/day) | Negligible — a Raspberry Pi could do it |
| Aggregation / rate computation | Negligible — SQL |
| XGBoost/LightGBM training on <10k rows | **Seconds to minutes on CPU.** No GPU required |
| Prophet/ARIMA forecasting | Seconds on CPU |
| SHAP explanation | Seconds on CPU |
| Local LLM for narrative generation (7B, 4-bit) | ~6–8 GB VRAM — **fits our RTX 3090 with room to spare**; or use an API |
| Dashboard serving | Standard web app |

**This is the cheapest problem in our entire candidate set by an order of magnitude.** The heavy compute lives in the *detection* issues; this layer is essentially free. That is a significant strategic point in its favour.

---

# 4. Limitations & Weaknesses of Existing Solutions

## 4.1 Every safety score is a black box

Intenseye, Voxel and viAct all ship a "safety score." **Not one of them publishes its formula.** We could not find a single vendor document specifying:
- what the inputs are and how they are weighted,
- whether it is normalised by exposure,
- whether it is corrected for camera coverage,
- what its uncertainty is,
- how it behaves when a detector's confidence threshold changes.

The consequence is that these scores are **not comparable between vendors, not auditable, and not defensible in a dispute**. A number a regulator or insurer cannot interrogate is a number with limited legal weight. **An open, documented, reproducible scoring methodology is therefore a legitimate contribution — arguably the most valuable one available in this problem.**

## 4.2 Unpropagated detector uncertainty (the central technical flaw)

Every dashboard surveyed reports counts as exact integers. But those counts come from detectors whose precision on the relevant classes has been reported in the literature as low as **80%** (Fang et al.'s harness classifier). A dashboard reading "47 PPE violations this week" derived from an 80%-precision detector is actually reporting roughly **38 ± 6 true violations** — and that interval widens as the detector encounters domain shift, night shifts, or new PPE brands.

Vendors publish accuracy claims (95%+, 96%+, 99.4%) with **no dataset, protocol, threshold, or per-class breakdown**. Industry buying guides explicitly advise demanding accuracy benchmarks rather than feature lists — evidence that the market itself recognises this gap.

**Nobody propagates detector uncertainty into the reported metric.** This is our single best technical opening (see §17.1).

## 4.3 Observability bias is unaddressed

No vendor documentation we found addresses the fact that adding cameras increases detected violations. viAct's cross-site trend analysis identifies "which sites, zones and shift patterns generate the highest violation rates" — but a site's violation *rate* depends on its camera density and camera placement as much as on its actual safety. Benchmarking site A against site B without an observability correction compares surveillance intensity, not safety.

## 4.4 The theoretical foundation is contested

The dashboards implicitly rest on Heinrich's pyramid: reduce near-misses → reduce fatalities. But:
- The literal ratio has been dismantled by decades of research.
- Serious harm is driven by **specific exposures and weak controls**, not injury frequency.
- Near-miss reports remain a strong leading indicator — but not because they predict a fixed countdown to serious injury; rather because they surface weak signals (workarounds, close calls, normalised deviance) that a lagging statistic never shows in time.
- Even the leading/lagging taxonomy is unstable: a near miss is a **leading** indicator if it predicts a severe future event, but a **lagging** one if you treat it as a minor-severity incident that has already occurred.

**Implication for our design:** we must not claim "N fewer near-misses ⇒ M fewer fatalities." We should present near-miss rates as *weak-signal surfacing* and *exposure measurement*, which is what the evidence supports.

## 4.5 Manual-data platforms have a data-quality floor

Category B suites depend on humans filling forms. Under-reporting of near-misses is endemic — workers move on, or fear consequences. SafetyCulture's differentiator is literally that it lowers the reporting barrier enough that more people report. **The camera-based approach structurally eliminates this bias**, which is our strongest argument for the camera constraint.

## 4.6 Integration and silo problems

Analyst commentary notes that integrated AI-native platforms avoid the data silos that defeat point-solution stacks. Pricing models are fragmented — per-user (Intelex, Cority), per-site (HammerTech), **per-camera (Protex, Voxel)**, per-use credits, or enterprise licence — which itself indicates no consensus on how to value this layer.

## 4.7 Gaming and perverse incentives

Any score that drives consequences will be gamed. Known failure modes:
- Reducing camera coverage in high-violation zones.
- Raising detector confidence thresholds to suppress counts.
- Reclassifying events into lower-severity buckets.
- Scheduling risky work outside monitored hours or FOVs.
- Discouraging genuine near-miss reporting because "the cameras already count them."

Voxel explicitly addresses the cultural half of this: **non-punitive approaches focused on coaching and environmental improvement rather than individual blame**, aligned with Human and Organizational Performance (HOP) principles, supported by privacy-first design with no facial recognition. The technical half — making the score robust to configuration gaming — is unaddressed anywhere we looked.

---

# 5. Edge Cases & Bottlenecks

## 5.1 Edge cases

| # | Edge case | Why it breaks the metric | Handling |
| :-- | :--- | :--- | :--- |
| 1 | **Camera offline / stream drop** | Zero events recorded → site looks perfectly safe. **Silent catastrophic failure.** | **Track camera uptime as a first-class metric.** Exposure denominator must only count *observed* time. Flag any period with <X% uptime as `LOW_CONFIDENCE`. |
| 2 | **New camera added mid-period** | Violation count jumps; looks like safety collapsed | Normalise by observed person-hours, not wall-clock; annotate the coverage change on the trend line |
| 3 | **Detector model retrained/upgraded** | Step change in counts unrelated to real safety | **Version-stamp every event with the model hash**; treat model changes as trend breakpoints; never compare across versions without recalibration |
| 4 | **Confidence threshold changed** | Directly and silently moves every metric | Store raw confidences, not binary decisions; compute metrics at a *fixed reference threshold*; expose threshold sensitivity |
| 5 | **One worker loitering in a violation zone** | Single person generates hundreds of "violations" | Deduplicate by `(track_ID, zone, rule)`; count **exposure-minutes**, not frame-events; apply cooldown |
| 6 | **ID switch during occlusion** | One long violation becomes several; or two people become one | Cap per-ID event rate; reconcile against total distinct-person estimates; report ID-switch rate as a data-quality metric |
| 7 | **Shift change / shift-length variation** | Raw counts vary with headcount and shift length | This *is* the denominator problem — normalise per 1,000 observed person-hours |
| 8 | **Weather / season / daylight** | Detector recall drops at night and in dust → fewer events → "safer" night shift | Stratify metrics by lighting condition; report per-condition recall; **never compare day and night rates directly** |
| 9 | **Small site / short period** | 2 events in 40 hours → wild rate swings; Poisson noise dominates | Minimum-exposure gate before publishing a rate; use Bayesian shrinkage toward the site/portfolio prior; show CIs |
| 10 | **Zero-incident period** | Score saturates at 100; no signal; complacency | Score must be **exposure-and-control based**, not incident-absence based — this is precisely the SIF-literature critique |
| 11 | **A real injury occurs with no camera event** | The system said "safe"; the ground truth says otherwise | This is the **most important validation case.** Must be logged as a *system miss* and drive recalibration. Requires manual injury data ingestion |
| 12 | **Contractor churn** | Crews change weekly; attributing a score to a subcontractor is unstable | Attribute to *zone and time*, not identity, unless crew rosters are reliably available |
| 13 | **Privacy/works-council objection** | Metric attributed to an identifiable individual → legal and labour risk | Never score individuals. Aggregate to zone/shift/crew minimum. No facial recognition. Face blurring by default |
| 14 | **Multi-tenant site (main contractor + subs)** | Whose number is it? | Role-scoped views — the viAct/viHUB RBAC model: regulators see compliance only, owners see portfolio, GCs see operations |
| 15 | **Evidence retention vs storage cost** | Audit needs video; video is expensive; Egypt requires 5-year records | Store *event metadata* long-term, *evidence clips* for a bounded window with cryptographic hashes proving integrity of what was deleted |

### Most dangerous edge case

**Silent under-detection presented as good performance.** A camera fails, a model degrades under domain shift, or someone raises a threshold — and the dashboard turns green. Every other edge case produces a visibly wrong number; this one produces a *plausibly right* number that is wrong in the fatal direction.

**Design implication (and it mirrors our #16 conclusion):** the system must report **data quality alongside every metric**, and must be able to say **"insufficient evidence"** rather than "safe." A safety score without a companion confidence/coverage score is unsafe by construction.

## 5.2 Bottlenecks

### 1. The exposure denominator — **the defining bottleneck**
TRIR requires **total hours worked**. Payroll data is confidential, often unavailable to a student project, and rarely broken down by zone or shift.

**Our solution — and it is the elegant part of this problem:** *derive exposure from the cameras themselves.*

$$H_{\text{obs}}(z, \Delta t) = \frac{1}{\text{FPS}} \sum_{f \in \Delta t} \left| \{ ID_k : ID_k \in z \text{ at frame } f \} \right|$$

Summing tracked person-frames and dividing by frame rate yields **observed person-hours per zone** directly from the video. This is camera-native, requires no HR integration, is automatically zone- and shift-resolved, and is exactly the denominator the rate formulas need. It is not identical to payroll hours (it excludes unobserved areas) — but for *leading-indicator* rates that is arguably the *correct* denominator, because it measures exposure **within the observed system**.

### 2. Ground-truth injury data for validation — **HIGH**
We can compute leading indicators from cameras. We cannot compute TRIR/DART/LTIFR without actual recordable-injury counts, and we cannot *validate* that our leading indicators predict anything without outcome data. Options: use published BLS/CPWR benchmarks for calibration context; use the Saudi 203-incident dataset structure as a template; use synthetic outcome injection for the forecasting module; and be explicit that predictive validation is a Round-3+ activity requiring an industry partner.

### 3. Score design and calibration — **MEDIUM-HIGH (this is the research content)**
No standard exists. We must choose severity weights, exposure normalisation, temporal decay, and aggregation. Available principled bases: hazard-energy analysis for physics-grounded severity; the standard $Risk = Probability \times Severity$ 5×5 matrix from ISO 31000 / IEC 31010; and OSHA case-hierarchy weights (TCIR ⊇ DART ⊇ DAFW).

### 4. Uncertainty propagation — **MEDIUM (and it is our novelty)**
Turning $(\text{count}, \text{precision}, \text{recall})$ into a calibrated interval. Tractable: a Bayesian/beta-binomial treatment of detector confusion gives closed-form or MCMC intervals cheaply.

### 5. Dependency on upstream detection issues — **MEDIUM, and organisational not technical**
This layer needs events. If the detection issues slip, this issue has nothing to consume. **Mitigation: build against a formal event schema and a synthetic event generator from day one**, so the dashboard is developed and testable independently, then swapped onto real feeds.

### Biggest bottleneck (single answer)
**Statistical validity, not engineering.** Anyone can build this dashboard in three weeks. Building one whose numbers survive an auditor asking "how do you know?" is the actual problem — and the denominator, observability and uncertainty issues are the three questions that auditor will ask.

---

# 6. Models, Algorithms & Formulas

## 6.1 The statutory formulas (fixed, not chosen)

All OSHA rates share the **200,000-hour base** = 100 FTE × 40 h/week × 50 weeks, defined under **29 CFR 1904**.

| Metric | Formula | Numerator definition |
| :--- | :--- | :--- |
| **TRIR / TCIR** | $\dfrac{\text{Recordable cases} \times 200{,}000}{\text{Hours worked}}$ | All OSHA-recordable: fatality, days away, restricted work/transfer, medical treatment beyond first aid, loss of consciousness, significant diagnosed injury/illness |
| **DART** | $\dfrac{\text{DART cases} \times 200{,}000}{\text{Hours worked}}$ | Only cases with **D**ays **A**way, **R**estricted, or **T**ransferred (OSHA 300A column H) |
| **DAFW** | $\dfrac{\text{Days-away cases} \times 200{,}000}{\text{Hours worked}}$ | Days away from work only |
| **LTIFR (international)** | $\dfrac{\text{LTIs} \times 1{,}000{,}000}{\text{Hours worked}}$ | **ISO 45001 / ILO / IOGP / UK HSE use a 1,000,000-hour base.** Must report both bases |
| **Severity rate** | $\dfrac{\text{Lost days} \times 200{,}000}{\text{Hours worked}}$ | Days lost, not case count |

**Hierarchy: TCIR ⊇ DART ⊇ DAFW.** Hours worked = regular + overtime + holiday hours *actually worked*; vacation, sick and bereavement are excluded.

**2024 BLS benchmarks (for calibration):** all-industry private sector TRIR **2.3**; construction **~2.4**; oil & gas extraction **~0.5**; private-industry DART average **1.5**. Prequalification bodies (ISNetworld, Avetta, PICS) often set their own thresholds, sometimes requiring a rolling 3-year TRIR below 1.0 for oil & gas work.

**Note on regional convention:** GCC clients — Aramco, ADNOC, QatarEnergy — and Tier-1 US contractors (Bechtel, Fluor, Kiewit) use these for prequalification. Any Egypt/GCC-targeted product **must emit both the 200,000 and 1,000,000 bases**.

## 6.2 Our proposed camera-native leading-indicator set

These are the metrics the cameras can produce *without* injury data — the actual product.

| Metric | Definition | Why |
| :--- | :--- | :--- |
| **Observed exposure** $H_{\text{obs}}$ | Tracked person-hours per zone/shift | The denominator (§5.2.1) |
| **Unsafe Exposure Rate (UER)** | Person-minutes spent in a violating state per 1,000 observed person-hours | **Exposure, not events** — directly answers the SIF literature's call to measure exposure rather than outcomes |
| **Near-Miss Rate (NMR)** | Near-miss events per 1,000 observed person-hours | Weak-signal surfacing |
| **Control Effectiveness** | % of time collective controls (guardrail, barricade, zone) are verified present | Higher in the hierarchy of controls than PPE |
| **Repeat-Violation Index** | Fraction of violations recurring in the same (zone, rule) within N days | viAct's "know what's recurring before it becomes a repeating danger" |
| **Time-to-Correction** | Median seconds from alert to observed correction | Measures the *response system*, not just the hazard |
| **Coverage Score** | Camera uptime × zone FOV coverage | **The observability corrector** |
| **Detection Confidence Index** | Aggregate calibrated confidence of contributing events | The uncertainty carrier |

## 6.3 Proposed composite score (documented and open)

$$S = 100 \cdot \exp\!\left(-\sum_{r \in R} w_r \cdot \frac{U_r}{H_{\text{obs}}} \cdot \kappa_r\right) \cdot \gamma(\text{coverage})$$

where:
- $U_r$ = unsafe exposure (person-minutes) attributable to rule $r$
- $w_r$ = severity weight for rule $r$, derived from **hazard-energy magnitude** and the OSHA case hierarchy, not from intuition
- $\kappa_r$ = **calibration factor** correcting for the detector's precision/recall on rule $r$
- $\gamma(\text{coverage}) \in (0,1]$ = observability discount — a poorly covered site **cannot** achieve a top score
- Exponential form ⇒ bounded in $(0,100]$, monotonic, saturating, and never rewards zero-detection

Every term is inspectable. Every weight is justified by a citable source. This is the opposite of the vendor black boxes in §4.1.

## 6.4 Model / library selection

| Component | Choice | Alternatives | Justification |
| :--- | :--- | :--- | :--- |
| **Severity / risk classification** | **XGBoost** or **LightGBM** | Random Forest, Gradient Boosting | XGBoost reached 89% on construction severity prediction with 203 samples; LightGBM+SHAP is the published XAI standard here |
| **Explainability** | **SHAP** | LIME, permutation importance | Published, validated in this exact domain (Buildings 2025) |
| **Forecasting** | **Prophet** (interpretable, handles seasonality/holidays) | statsmodels SARIMAX, sktime, NeuralProphet | Site data has strong weekly/shift seasonality; Prophet gives native uncertainty intervals |
| **Uncertainty propagation** | **Beta-binomial / Bayesian confusion model** (PyMC or closed-form) | Bootstrap over detector errors | Cheap, principled, produces the intervals nobody else publishes |
| **Anomaly detection** | Isolation Forest / seasonal-decomposition residuals | Prophet residual bands | Flags step changes from model swaps or camera outages |
| **NL report generation** | **Qwen2.5-7B-Instruct (4-bit)** locally, or an API | Llama-3.x, Florence-2 for image captions | Mirrors viGENT/Chief; 4-bit 7B fits comfortably on RTX 3090 |
| **Event store** | **PostgreSQL + TimescaleDB** | ClickHouse, QuestDB | Hypertables + continuous aggregates give sub-100 ms dashboard queries at our scale, while keeping one Postgres for both relational and time-series data. ClickHouse is 10–100× faster on huge aggregations but is overkill below ~100 M rows and adds schema-design burden |
| **Dashboard** | **Custom React + Recharts** (embedded) | Apache Superset, Metabase, Grafana | Superset is the strongest OSS BI but needs Docker+Redis+Celery+Python ops; Metabase has more mature embedding; Grafana is observability-first and wrong for BI. For a *product* dashboard we control, custom React wins |
| **Report export** | ReportLab / WeasyPrint → PDF | LaTeX | Statutory forms need pixel control |

## 6.5 Do we need to train anything from scratch?

**No.** All algorithms are library-provided. We *fit* (not train from scratch) an XGBoost/LightGBM model and a Prophet model on our own event data. The only genuinely new artefact is the **scoring function and its calibration** — which is design and statistics, not model training.

---

# 7. Data Feasibility

## 7.1 What data do we need?

| Data | Source | Availability |
| :--- | :--- | :--- |
| **Safety event stream** | Our own CV detectors (issues #15–#24) | 🟡 **Depends on teammates.** Mitigate with a synthetic generator |
| **Observed person-hours** | Derived from tracker output (§5.2.1) | 🟢 **Free — camera-native** |
| **Camera uptime / coverage** | Our own ingestion service | 🟢 Free |
| **Detector precision/recall per class** | Our own validation sets from the detection issues | 🟡 Requires the detection teams to publish confusion matrices — *a coordination requirement worth stating in the PR* |
| **Zone definitions & rule config** | Setup UI | 🟢 Free |
| **Actual injury records (for TRIR/DART)** | Manual entry / client HSE system | 🔴 **Not obtainable for a student project without a partner** |
| **Industry benchmarks** | BLS CFOI/SOII, CPWR, OSHA | 🟢 **Public and free** |
| **Historical incident datasets for model fitting** | Published academic sets | 🟡 Small but usable |

## 7.2 Are suitable datasets available?

**For the reporting layer itself: we generate our own data.** This is a fundamental difference from the detection issues and is a major feasibility advantage — no annotation, no licensing, no domain shift.

**For the predictive/severity model, published options:**

| Dataset | Size | Contents | Use for us |
| :--- | :--- | :--- | :--- |
| **BLS CFOI** (Census of Fatal Occupational Injuries) | National, annual, 2011–2024 | Fatality counts by industry, occupation, event type | 🟢 Benchmark calibration; public |
| **BLS SOII** | National, annual | Non-fatal injury/illness rates, TRIR/DART industry averages | 🟢 Benchmark denominators (2024: private-sector TRIR 2.3, DART 1.5) |
| **CPWR Construction Chart Book (7th ed.)** | 2011–2024 interactive + downloadable | Focus Four breakdowns; note OIICS 3.0 change means pre-2023 and post-2023 estimates are **not comparable** | 🟢 Free; the OIICS caveat is important for trend work |
| **OSHA enforcement / citation database** | National | Inspections, citations, penalties | 🟢 Public; used commercially for underwriting-style risk scoring |
| **Saudi construction incident set** (Sci Rep 2026) | 203 incidents, 14 variables, 2018–2024 | Nature + severity of incident | 🟡 Regionally relevant; small; availability on request |
| **Korean construction accident data** (Buildings 2025) | Used for LightGBM+SHAP | Accident type, object, work process, safety-plan presence, project cost, progress rate, worker count | 🟡 Gives us the **feature schema** to replicate |

**Critical honest statement:** there is **no public dataset of camera-derived safety event streams paired with injury outcomes**. Nobody can currently validate that a camera-derived leading indicator predicts injuries, because the paired data does not exist publicly. Any claim we make about predictive validity must be labelled as untested. **Conversely: producing even a small such paired dataset would be a genuine research contribution.**

## 7.3 Synthetic event generation (our development unblocker)

Because we control the input schema, we can write a generator that produces realistic event streams: Poisson arrivals with shift-dependent rate, spatially clustered by zone, with injected regime changes (a new subcontractor, a camera outage, a model upgrade), realistic ID-switch noise, and detector confidence sampled from a calibrated distribution. This lets us:
- develop and test the entire dashboard before any detector exists,
- **validate the score's behaviour against known ground truth** — we know the true violation rate we injected, so we can measure whether our uncertainty intervals actually cover it,
- stress-test the edge cases in §5.1 deliberately.

This last point is significant: **synthetic data is not a compromise here, it is the only way to validate an uncertainty-quantification method**, because you need known truth.

## 7.4 Annotation requirements

🟢 **Effectively none.** No image labelling, no bounding boxes, no keypoints. The only "labelling" is a small taxonomy design task: mapping each rule type to a severity weight and a cited standard. That is a spreadsheet, not an annotation campaign.

**This is the single largest feasibility advantage of this problem over #16 and the other detection issues.**

---

# 8. Compute & Hardware Feasibility

| Task | Hardware | Time | Notes |
| :--- | :--- | :--- | :--- |
| Event ingestion & aggregation | CPU | Continuous, negligible | SQL + TimescaleDB continuous aggregates |
| XGBoost/LightGBM fit (<10k rows) | **CPU** | Seconds–minutes | No GPU needed |
| Prophet forecast per site | CPU | Seconds | |
| SHAP explanations | CPU | Seconds | |
| Uncertainty propagation (closed-form) | CPU | Milliseconds | MCMC variant: minutes |
| Local 7B LLM, 4-bit, for narratives | **~6–8 GB VRAM** | ~1–3 s per report | Fits RTX 3090 easily; optional |
| Dashboard serving | CPU, ~2 GB RAM | — | |
| TimescaleDB at our scale | CPU + modest disk | Sub-100 ms queries | Handles ~1–2 M points/sec batch insert on a 16-core box; consistent to 10 B rows via chunk pruning — orders of magnitude beyond our needs |

**Verdict: 🟢 Trivially within our means.** Total cloud cost if we used none of our own hardware: under **$10**. This problem consumes roughly **1%** of the compute the detection issues need.

---

# 9. Architecture

## 9.1 Full pipeline

```
  [ CV detectors: #15-#24 ]        [ Manual injury entry ]    [ BLS/CPWR benchmarks ]
   PPE | height | zone |                 (OSHA 300 log)         (public reference data)
   proximity | fire | ...                      |                        |
            |                                  |                        |
            v                                  |                        |
  +---------------------------+                |                        |
  |   EVENT INGESTION API     |  <- typed, versioned event schema       |
  |   FastAPI + Pydantic      |     every event carries:                |
  +---------------------------+     ts, type, zone, camera, track_id,   |
            |                       confidence, model_hash, evidence_ref|
            v                                  |                        |
  +---------------------------+                |                        |
  | NORMALISATION & QUALITY   |                |                        |
  |  - dedup (id,zone,rule)   |                |                        |
  |  - cooldown filter        |                |                        |
  |  - exposure-minute calc   |                |                        |
  |  - camera uptime tracking |                |                        |
  |  - ID-switch rate         |                |                        |
  +---------------------------+                |                        |
            |                                  |                        |
            v                                  v                        v
  +--------------------------------------------------------------------+
  |          EVENT STORE  -  PostgreSQL + TimescaleDB                   |
  |  hypertable: events | exposure | camera_health | injuries | config  |
  |  continuous aggregates: hourly / shift / daily / weekly rollups     |
  +--------------------------------------------------------------------+
            |
            +----------------+------------------+------------------+
            v                v                  v                  v
  +------------------+ +--------------+ +---------------+ +------------------+
  | METRICS ENGINE   | | UNCERTAINTY  | | FORECASTING   | | EVIDENCE ENGINE  |
  | leading:         | | ENGINE       | | Prophet +     | | immutable log    |
  |  UER, NMR, CEI,  | | beta-binom   | | LightGBM      | | + hashed clips   |
  |  repeat idx, TTC | | over detector| | + SHAP        | | + cited standard |
  | lagging:         | | confusion    | | -> forecast   | | + chain of       |
  |  TRIR DART LTIFR | | -> CI on     | |    with bands | |   custody        |
  |  (both bases)    | |    every KPI | |               | |                  |
  +------------------+ +--------------+ +---------------+ +------------------+
            |                |                  |                  |
            +----------------+---------+--------+------------------+
                                       v
                        +------------------------------+
                        |   COMPOSITE SCORE ENGINE     |
                        |  S = f(UER, w_r, kappa_r,    |
                        |        H_obs, coverage)      |
                        |  + confidence interval       |
                        |  + coverage-quality flag     |
                        +------------------------------+
                                       |
        +------------------+-----------+-----------+------------------+
        v                  v                       v                  v
  [ Live dashboard ]  [ Scorecards ]     [ Audit evidence pack ]  [ Insurance
    React + WS          site/zone/         PDF, ISO 45001 Cl.9,     risk profile
    RBAC views          shift/crew         OSHA 300/300A/301,       exposure by
                        benchmarked        Egypt MoL bi-annual      hazard class
                                           electronic report
```

## 9.2 The event schema (the contract with the rest of the team)

```json
{
  "event_id": "uuid",
  "ts": "2026-09-01T14:23:07.412Z",
  "site_id": "cairo_nac_t3",
  "zone_id": "scaffold_L3",
  "camera_id": "cam_014",
  "track_id": 37,
  "rule_id": "OSHA_1926_451_g",
  "event_type": "WORKER_AT_HEIGHT_NO_FALL_PROTECTION",
  "severity_class": "CRITICAL",
  "state": "CONFIRMED",
  "confidence": 0.81,
  "detector": { "model": "rfdetr-m", "hash": "a3f9...", "version": "1.2.0",
                "threshold": 0.35 },
  "duration_s": 42.6,
  "exposure_minutes": 0.71,
  "evidence": { "frame_uri": "...", "clip_uri": "...", "sha256": "..." },
  "cited_standard": "29 CFR 1926.451(g)"
}
```

Three fields here are what make this system defensible and are absent from every vendor product we surveyed: **`confidence`** (kept, not thresholded away), **`detector.hash`** (so a model change is a visible breakpoint, not a silent one), and **`exposure_minutes`** (so we measure exposure, not events).

## 9.3 How a detection becomes a *report*

```
Detection    -> WORKER_AT_HEIGHT_NO_FALL_PROTECTION, conf 0.81, 42.6 s, zone scaffold_L3
Normalise    -> dedup against track 37; within cooldown? no; exposure += 0.71 person-min
Aggregate    -> shift rollup: scaffold_L3, night shift, 14 such events, 9.8 person-min unsafe
Denominator  -> H_obs(scaffold_L3, night) = 61.3 observed person-hours
Rate         -> UER = 9.8 / 61.3 * 1000/60 = 2.66 unsafe person-min per 1,000 person-h
Calibrate    -> detector precision 0.84 (95% CI 0.79-0.88) at threshold 0.35
                => corrected UER = 2.23  [95% CI: 1.94 - 2.58]
Score        -> zone contribution to S; coverage gamma = 0.91 (one camera down 3 h)
Attribute    -> SHAP: night shift (+0.31), subcontractor B (+0.22), rain (+0.11)
Forecast     -> Prophet: next week 16 +/- 5 events if unaddressed
Evidence     -> 14 clips hashed, linked to 29 CFR 1926.451(g), permit #4471
Report       -> weekly PDF: trend, scorecard, top-3 drivers, corrective actions,
                data-quality statement ("coverage 91%, detector v1.2.0,
                metrics are calibrated estimates with 95% CIs")
```

Note the final line. **A data-quality statement on every report** is what separates a defensible artefact from a pretty one.

---

# 10. False Positives & False Negatives — Reframed as Estimation Error

For a reporting layer, "FP/FN" is not about a single decision; it is about **bias and variance in the reported statistic**.

## 10.1 Sources of upward bias (metric reads worse than reality)

| Source | Mechanism | Correction |
| :--- | :--- | :--- |
| Detector false positives | Non-violations counted | Divide by precision; report CI |
| Double counting | One event across overlapping camera FOVs | Cross-camera dedup by spatial-temporal proximity |
| Loitering | One person, many frame-events | Count exposure-minutes per `(track_id, zone, rule)` |
| ID switches inflate distinct-worker counts | Tracker instability | Cap per-ID rates; report switch rate |
| Increased camera coverage | More eyes, more findings | **Observability normalisation** $\gamma$ |

## 10.2 Sources of downward bias (metric reads better than reality — the dangerous direction)

| Source | Mechanism | Correction |
| :--- | :--- | :--- |
| Detector false negatives | Real violations missed | Divide by recall; widen CI |
| Camera downtime | No observation → no events | Uptime-adjusted denominator + `LOW_CONFIDENCE` flag |
| Night / dust / glare | Recall collapses | Stratify by condition; never compare across conditions |
| Blind spots | Hazard occurs outside FOV | Coverage score; explicit "unmonitored zone" register |
| Threshold raised | Fewer events by configuration | Fixed reference threshold; log all config changes as breakpoints |
| Work relocated out of view | Behavioural gaming | Anomaly detection on exposure distribution shifts |

## 10.3 The correction, formally

For a rule $r$ with detector precision $p_r$ and recall $\rho_r$, the naive observed count $n_r$ relates to the true count $N_r$ as

$$\mathbb{E}[n_r] = \rho_r N_r + (1 - p_r)\,\frac{n_r}{p_r} \quad\Longrightarrow\quad \hat{N}_r = \frac{n_r \cdot p_r}{\rho_r}$$

with $p_r, \rho_r$ themselves estimated from a finite validation set — so both carry Beta posteriors, and $\hat{N}_r$ gets a propagated credible interval rather than a point value.

**Every KPI on the dashboard is rendered as an interval.** This is the design decision that distinguishes our system from every product surveyed.

## 10.4 Alert-fatigue management

Not a statistical issue but a product one: severity-tiered routing (critical → immediate; low → digest), cooldowns, daily/weekly digests instead of per-event notifications, and AI-curated "highlighted incidents" surfacing only the top-N by risk contribution — the pattern Voxel uses.

---

# 11. Real-World Deployment

```
[ Edge nodes / detection services ]  --HTTPS/MQTT-->  [ Ingestion API (FastAPI) ]
   (per site, may be offline)          store-and-forward         |
                                       queue on edge             v
                                                        [ Redis queue ]
                                                                 |
                                                                 v
                                              [ Worker: normalise + quality ]
                                                                 |
                                                                 v
                                        [ PostgreSQL + TimescaleDB (central) ]
                                          continuous aggregates, retention policy
                                                                 |
                        +----------------------+-----------------+----------------+
                        v                      v                                  v
              [ Analytics workers ]   [ FastAPI query API ]              [ Report scheduler ]
              XGBoost / Prophet /      RBAC-scoped                        weekly PDF,
              SHAP / uncertainty       endpoints                          monthly board pack,
                                            |                             Egypt MoL bi-annual
                                            v                                   |
                                  [ React dashboard ]                           v
                                  owner / GC / EHS /                    [ Email / export /
                                  regulator views                        S3 evidence store ]
```

**Deployment model: cloud-or-on-prem central, edge-tolerant.**
- Detection stays at the edge (life-critical alerting must not depend on this layer).
- The analytics layer is **not latency-critical** — near-real-time (seconds to minutes) is entirely sufficient for dashboards, which is why this problem is so much cheaper than the detection ones.
- **Store-and-forward at the edge is mandatory.** Remote Egyptian and GCC sites have intermittent 4G; events must queue locally and sync when connectivity returns, with the ingestion API idempotent on `event_id`.

**Infrastructure:** Python 3.11 + FastAPI, PostgreSQL 16 + TimescaleDB, Redis, Docker Compose (or k8s at scale), React + Recharts, S3-compatible object store for evidence clips, WeasyPrint for PDF.

**Retention policy (driven by law, see §13):** event metadata **5 years minimum** (Egyptian requirement); evidence clips 90–180 days with SHA-256 hashes retained permanently so deleted evidence remains provably unaltered.

---

# 12. Real-World Adoption

## 12.1 Global — this layer is table stakes

Every serious CV safety vendor ships it: **Intenseye** (Safety Score / Scorecard / Global View, launched July 2024), **Voxel** (Insights: Safety Scoring, Trend Reports, Heatmaps, Highlighted Incidents), **viAct** (viHUB + viGENT, safety scores merging TRIR/DART/LTI), **Protex AI**, **Everguard** (Sentri360). And every enterprise EHS suite has the reporting half: **VelocityEHS, Cority, Intelex, Enablon, Sphera, Benchmark Gensuite, SafetyCulture, HammerTech, SkillSignal, Evotix**.

**Documented adopters and outcomes:**

| Organisation | Platform | Reported outcome |
| :--- | :--- | :--- |
| **Americold** (Fortune 500, 200+ warehouses) | Voxel | 77% injury reduction, 288 lost-time days → 0, all OSHA citations eliminated, **$1.1 M annual EBITDA savings** at one facility in 12 months |
| **Piston Automotive** | Voxel | 86% vehicle-incident reduction |
| **Verst Logistics** | Voxel | up to 82% vehicle-incident reduction |
| **Carlex Glass** (with UAW) | Voxel | 47% / 37% reduction in no-stop incidents; "Caught You Being Safe" programme |
| **Singapore construction giant** | viAct viHUB | Live safety-score dashboard; **10× safety-score increase**; smoother MOM inspection compliance |
| **Anonymous textile manufacturer** | Intenseye | **+25% safety score in one month** via apron-use leading indicator |
| **Anonymous F&B manufacturer** | Intenseye | 90% reduction in safety hazards; explicitly targets fall-from-height and traffic risks |
| **Koçtaş** (Türkiye) | Intenseye | Guardrail absence flagged → physical corrective action |
| **PCL Construction** | HammerTech | Multi-year global safety-intelligence deal (Oct 2024) |

**Insurance-side adoption:** carriers including **Tokio Marine, AXA and Safety National** partner with AI safety platforms to deliver risk-management solutions to policyholders. The workers' comp industry recorded its lowest combined ratio in five years (**88.8% in 2024**), driven by declining claim frequency, and employers with documented injury reductions gain leverage in premium negotiations. Separately, AI underwriting agents already score employer safety using OSHA citation history and DART benchmarking against BLS averages — meaning **an insurer-facing risk profile is a product with an identified buyer.**

## 12.2 Middle East

- GCC clients — **Aramco, ADNOC, QatarEnergy** — plus Tier-1 contractors use TRIR/LTIFR for **prequalification**, with ISO 45001 / IOGP / UK HSE conventions on the 1,000,000-hour base. Any GCC-facing product must speak both bases natively.
- viAct's viHUB is deployed across Saudi Arabia, UAE, Qatar, Oman, Bahrain and Kuwait with named clients including Aramco, NEOM, ADNOC Gas, STC, ACWA Power, SABIC and Oxagon; its compliance layer supports **Aramco safety framework requirements, OSHA-aligned site standards and NEBOSH-based EHS programmes**.
- The Saudi incident-prediction study (203 incidents, 2018–2024) demonstrates active regional academic interest in exactly this quantification problem.

## 12.3 Egypt — **the strongest regulatory case of any issue in our set**

Egypt has just made the output of this system **legally mandatory**.

### Labour Law No. 14 of 2025 — in force since 1 September 2025

- Published in the Official Gazette **3 May 2025**; effective **1 September 2025**; in force for labour disputes from 1 October 2025. It **fully replaces Law No. 12 of 2003**.
- **Organisations with 30 or more employees must submit bi-annual *electronic* reports on accidents, occupational illnesses and chronic diseases to the Ministry of Labour.**
- **Employee records must be retained for at least 5 years after termination.**
- The law **mandates compliance with occupational health standards and sets strict guidelines for safety inspections**.
- **Substantially increased penalties** for non-compliance with occupational safety standards, explicitly designed as a deterrent.

### Carried-over obligations from Law No. 12 of 2003

- **Article 218:** companies with **50+ workers** must establish an Occupational Health and Safety committee (4–12 members, management and worker representation) empowered to conduct inspections, **investigate incidents and near misses**, review policies, and recommend corrective actions — with recommendations formally documented and a written management response required.
- **Article 229:** employers must report work injuries to the Ministry of Manpower **within 24 hours**. Described as one of the most strictly enforced provisions of Egyptian HSE law, with penalties reaching **EGP 20,000 per incident** for missing the window.
- **Article 226:** one trained first-aider per 200 workers.

### Why this is decisive

| Legal requirement | What our system produces |
| :--- | :--- |
| Bi-annual **electronic** accident/illness report to MoL (30+ employees) | Auto-generated, scheduled, exportable report |
| 24-hour injury notification (EGP 20,000 penalty) | Timestamped event with evidence, triggering an immediate notification workflow |
| 5-year record retention | Event store retention policy, designed in from day one |
| OHS committee must investigate **near misses** | Automatic, unbiased near-miss register with video evidence — the committee's hardest data-collection problem, solved |
| Documented committee recommendations + written management response | Corrective-action workflow with owner, deadline, closure evidence |
| Strict safety inspections | Audit-ready evidence pack |

Commentary on the new law states the practical consequence plainly: **manual reporting is no longer sufficient, and digital tools are required to track and submit data reliably.**

**Assessment: Egypt has a brand-new, enforced, digital-first reporting mandate and — as far as our search found — no local product built for it.** No vendor publicly documents an Egyptian deployment. viAct's published regional footprint stops at the GCC. This is the clearest product-market fit in our entire issue set.

---

# 13. Regulatory & Standards Basis

The reporting layer's outputs are defined by law and standard, not by taste. This is a major advantage: **our output format is specified for us.**

| Framework | Requirement | Our output |
| :--- | :--- | :--- |
| **OSHA 29 CFR 1904** | Recordkeeping: Forms **300** (log), **300A** (annual summary), **301** (incident report); TRIR/DART definitions; 200,000-hour base | Auto-populated 300/300A/301 from injury entries + camera evidence |
| **ISO 45001:2018 Clause 9.1** | Establish, implement and maintain processes to **monitor, measure, analyse and evaluate** OH&S performance; determine *what* is monitored, *methods* ensuring valid results, *criteria* for evaluation, *when* performed and *when* results are analysed and communicated; **retain documented information** as evidence | The entire dashboard *is* a Clause 9.1 conformance artefact — with the critical property that the criteria are documented (§6.3) |
| **ISO 45001 Clause 9.1.2** | Evaluate compliance with legal and other requirements at defined intervals; maintain knowledge of compliance status | Per-rule compliance-rate tracking against cited standards |
| **ISO 45001 Clause 9.2** | Internal audit at planned intervals; must evaluate **effectiveness**, not just conformance; include worker communication | Evidence packs + trend analysis showing whether controls actually reduced exposure |
| **ISO 45001 Clause 9.3** | Management review must be a **strategic evaluation**, not a presentation of results | Executive scorecard with SHAP-based attribution and forecast |
| **ISO 45001 / ILO / IOGP / UK HSE** | LTIFR on a **1,000,000-hour** base | Dual-base reporting |
| **Egypt Law No. 14/2025** | Bi-annual electronic accident/illness reports (30+ employees); 5-year record retention; mandatory OHS compliance; increased penalties | Scheduled MoL report generator; 5-year retention policy |
| **Egypt Law No. 12/2003 Art. 218** | OHS committee (50+ workers) investigating incidents **and near misses**; documented recommendations | Near-miss register + corrective-action workflow |
| **Egypt Law No. 12/2003 Art. 229** | Injury report to Ministry of Manpower within **24 hours**; EGP 20,000 penalty | 24-hour notification workflow with countdown and evidence attachment |
| **ISO 31000 / IEC 31010** | Risk assessment; consequence/likelihood matrix; ISO 31000 mandates **no particular measurement method** but requires the organisation to customise and document its criteria | Our documented $Risk = P \times S$ severity weighting, 5×5 matrix, explicitly justified |
| **Prequalification (ISNetworld, Avetta, PICS)** | Rolling 3-year TRIR/DART/EMR, often with client-specific thresholds | Rolling-window rate computation and export |

**A note on ISO 31000 that works in our favour:** the standard explicitly does *not* prescribe a measurement method, instead requiring organisations to customise the process and **document their criteria**. It also acknowledges that highly uncertain events are difficult to quantify and suggests combining techniques. That is precise standards cover for an open, documented, uncertainty-carrying score — and precise standards *criticism* of the vendors' undocumented black boxes.

---

# 14. Open-Source Ecosystem

| Component | Package | License | Role |
| :--- | :--- | :--- | :--- |
| **API** | FastAPI + Pydantic | MIT | Ingestion + query, schema validation |
| **Event store** | PostgreSQL 16 | PostgreSQL | Relational + evidence metadata |
| **Time-series** | **TimescaleDB** | Apache 2.0 (community) | Hypertables, continuous aggregates, compression; ~1–2 M points/s batch insert on a 16-core box, consistent to 10 B rows |
| **Alt. analytics store** | ClickHouse | Apache 2.0 | 10–100× faster on huge aggregations; overkill below ~100 M rows; denormalised wide tables preferred |
| **Queue** | Redis | RSAL/SSPL (check) or Valkey (BSD) | Store-and-forward, pub/sub |
| **Gradient boosting** | XGBoost / LightGBM | Apache 2.0 / MIT | Severity + risk models (89% published accuracy) |
| **Explainability** | SHAP | MIT | Score attribution (published in this domain) |
| **Forecasting** | Prophet | MIT | Native uncertainty intervals, seasonality |
| **Stats / Bayesian** | statsmodels, SciPy, PyMC | BSD / Apache | Uncertainty propagation |
| **BI (option)** | **Apache Superset** | Apache 2.0 | 63k+ GitHub stars; production at Airbnb, Dropbox, Lyft; but needs Docker + Redis + Celery + Python ops |
| **BI (option)** | **Metabase** | AGPL / commercial | 60k+ orgs; **more mature embedding**, easier for non-technical users; embedding gated to Pro/Enterprise |
| **BI (not recommended)** | Grafana | AGPL | Observability-first; wrong tool for business BI — you end up writing SQL in tiny panel boxes and missing chart types |
| **Custom UI** | React + Recharts / Visx | MIT | **Recommended** — full control, native embedding, no ops burden |
| **PDF** | WeasyPrint / ReportLab | BSD | Statutory form rendering |
| **LLM (optional)** | Qwen2.5-7B-Instruct, Llama-3.x | Apache 2.0 / Llama license | Narrative generation (viGENT/Chief analogue) |

> ⚠️ **Licence note:** Metabase's core is AGPL and its embedding features are commercial-tier; Superset is Apache 2.0 throughout. If the dashboard is to be embedded in a product, **Superset or a custom React app are the clean choices**. This mirrors the RF-DETR-vs-Ultralytics licensing decision in issue #16 — a consistent project-wide preference for permissive licences.

**Reusable references:** `Ansarimajid/Construction-PPE-Detection` provides a production-shaped FastAPI multi-camera backend with a persistent violation log, WebSocket counts, MJPEG streaming and pluggable alert handlers over SQLite/PostgreSQL — the closest existing template to our ingestion tier.

---

# 15. Minimum Viable Prototype (MVP)

## 15.1 Scope

The MVP delivers **leading indicators, the composite score with uncertainty, trend/forecast, and one statutory report**, driven by a synthetic event generator plus whatever real detector feeds exist. It **excludes** validated injury prediction (no outcome data) and multi-tenant SaaS concerns.

## 15.2 MVP architecture

```
[ Synthetic event generator ]  ---+
                                  |--> [ FastAPI ingestion ] --> [ Postgres + TimescaleDB ]
[ Real detector feed (#16 etc.) ]-+                                        |
                                                                           v
                                                     [ Metrics engine: UER, NMR, coverage,
                                                       repeat index, TRIR/DART/LTIFR ]
                                                                           |
                                                     [ Uncertainty engine: beta-binomial
                                                       CI on every KPI ]
                                                                           |
                                                     [ Score engine: S in (0,100] + CI ]
                                                                           |
                                                     [ Prophet forecast + SHAP attribution ]
                                                                           |
                                        +----------------------------------+----------------+
                                        v                                                   v
                              [ React dashboard ]                              [ PDF report generator ]
                              - live score + CI band                            - weekly site report
                              - trend with breakpoints                          - ISO 45001 Cl.9 evidence pack
                              - zone heatmap                                    - Egypt MoL bi-annual template
                              - scorecard table                                 - data-quality statement
                              - data-quality panel
```

## 15.3 Deliverables and success criteria

| Deliverable | Success criterion |
| :--- | :--- |
| Event schema + ingestion API | Accepts and validates events; idempotent on `event_id`; handles out-of-order arrival |
| Camera-native exposure calculation | Person-hours computed from tracker output; matches injected ground truth within 5% on synthetic data |
| Leading-indicator metrics | UER, NMR, coverage, repeat index, time-to-correction all computed per zone/shift |
| **Uncertainty propagation** | **95% CIs cover the injected true rate in ≥93% of synthetic trials** — this is the headline scientific result |
| Composite score | Bounded, monotonic, exposure-normalised, coverage-discounted; documented formula; behaves correctly on all §5.1 edge cases |
| Observability correction | Doubling simulated camera count changes the score by <10% (vs >100% for a naive count) |
| Forecast | Prophet 7-day forecast with intervals; MAPE reported honestly |
| Attribution | SHAP top-3 drivers per period |
| Statutory outputs | OSHA 300A summary + ISO 45001 Cl.9 evidence pack + Egypt MoL bi-annual template, all as PDF |
| Data-quality panel | Camera uptime, detector version, coverage %, ID-switch rate, `LOW_CONFIDENCE` flags |

## 15.4 Estimated difficulty

🟢 **Low–Medium** — realistically **3–4 weeks** for a 2-person team, and it can proceed **entirely in parallel with the detection issues** thanks to the synthetic generator. This is the least risky schedule of any issue in our set.

---

# 16. Reproduction Strategy

**Option B (Combine) + strong Option C (Improve).**

```
[ Standard analytics stack: FastAPI + TimescaleDB + React ]
                          +
[ Statutory formulas: OSHA 29 CFR 1904, ISO 45001 Cl.9, ISO 31000 ]
                          +
[ Published ML: XGBoost/LightGBM + SHAP + Prophet ]
                          +
[ CAMERA-NATIVE EXPOSURE DENOMINATOR          <- improvement 1 ]
                          +
[ UNCERTAINTY-PROPAGATED KPIs (every number   <- improvement 2 ]
  is an interval, not a point)
                          +
[ OBSERVABILITY-CORRECTED SCORING             <- improvement 3 ]
                          +
[ OPEN, DOCUMENTED, REPRODUCIBLE FORMULA      <- improvement 4 ]
                          =
[ An auditable camera-based safety quantification engine ]
```

We are not out-engineering Voxel or Intenseye. We are doing the one thing none of them do: **making the number defensible.**

---

# 17. Potential Improvements (What We Could Realistically Add)

### 1. Uncertainty-propagated safety metrics — **the flagship contribution**
Every KPI reported as a calibrated interval derived from the detectors' measured precision/recall, not as a point estimate. Method: beta-binomial posteriors over the confusion matrix, propagated through the rate and score computation.
- **Why it's novel:** no surveyed vendor does this; vendor accuracy claims come with no protocol at all.
- **Why it's important:** these numbers drive insurance decisions, prequalification bids, and resource allocation. Point estimates from an 80%-precision classifier presented as facts are actively misleading.
- **Why it's evaluable:** synthetic data gives known ground truth, so we can measure whether our 95% intervals actually achieve 95% coverage. **This is a clean, quantitative, publishable result.**
- **Consistency with the rest of the project:** this is the same philosophy as the `UNKNOWN` state proposed for issue #16 — *the system should say what it doesn't know.*

### 2. Camera-native exposure denominator
Derive person-hours from tracked person-frames rather than payroll. Solves the denominator problem with no HR integration, gives per-zone and per-shift resolution that payroll cannot, and is arguably the *more correct* denominator for leading indicators because it measures exposure within the observed system.

### 3. Observability-corrected scoring
An explicit $\gamma(\text{coverage})$ term so a site cannot improve its score by removing cameras, and so cross-site benchmarking compares safety rather than surveillance intensity. Simple to state, unaddressed anywhere we looked, and it removes a genuine perverse incentive.

### 4. An open, documented, reproducible score
Publish the formula, the weights, and their justification (hazard-energy magnitude + OSHA case hierarchy + ISO 31000 matrix). ISO 31000 itself requires organisations to document their evaluation criteria — so the open formula is not merely nice, it is **more standards-conformant than the black boxes**.

### 5. Regulatory report generators, Egypt-first
The **Egypt MoL bi-annual electronic report** (Law 14/2025), the 24-hour Article 229 notification workflow, plus OSHA 300/300A/301 and an ISO 45001 Clause 9 evidence pack. Nobody is building the Egyptian one.

### 6. Tamper-evident evidence chain
Hash-chained event log so evidence integrity is provable even after clips are deleted for storage reasons. Precedent exists: blockchain-based near-miss monitoring has been published in JCEM. A simple Merkle/hash-chain gives 90% of the benefit at 5% of the complexity, and directly serves the insurance/liability use case.

### 7. Natural-language reporting layer
An LLM co-pilot answering "which zone got worse this month and why?" over the event store — the viGENT / Chief analogue. Cheap, demo-friendly, and genuinely useful for the EHS manager who does not want to navigate dashboards.

### 8. Gaming-resistance diagnostics
Automatic detection of suspicious configuration changes (threshold raised, camera disabled, zone redrawn) and of exposure-distribution shifts suggesting work has been relocated out of view. Surfaced as integrity warnings on the report.

## Most promising improvement
**Uncertainty-propagated metrics (#1), enabled by the camera-native denominator (#2) and observability correction (#3).** Together they form one coherent thesis: *a safety metric derived from an imperfect sensor must report its own error, its own coverage, and its own denominator — or it is not a measurement.* That is a defensible, evaluable, and genuinely un-served research claim.

---

# 18. Required Tech Stack

- **Backend:** Python 3.11+, FastAPI, Pydantic v2, Celery or RQ, Redis/Valkey
- **Data:** PostgreSQL 16 + TimescaleDB (hypertables, continuous aggregates, compression, retention policies)
- **Analytics:** pandas, NumPy, SciPy, statsmodels, XGBoost, LightGBM, SHAP, Prophet, PyMC (optional)
- **Frontend:** React 18, TypeScript, Recharts or Visx, TanStack Query, WebSockets
- **Reporting:** WeasyPrint / ReportLab, Jinja2 templates
- **LLM (optional):** Qwen2.5-7B-Instruct 4-bit via llama.cpp / vLLM
- **Storage:** S3-compatible (MinIO locally) for evidence clips
- **Ops:** Docker Compose, Alembic migrations, pytest + Hypothesis (property-based tests are ideal for verifying score monotonicity and boundedness)
- **Experiment tracking:** MLflow for score-variant ablations

---

# 19. Estimated Cost & Complexity

| Category | Estimate | Notes |
| :--- | :--- | :--- |
| **Data acquisition** | 🟢 **Very low** | Self-generated + free public benchmarks (BLS, CPWR, OSHA) |
| **Annotation** | 🟢 **None** | No image labelling whatsoever — the single biggest cost advantage over every detection issue |
| **Training compute** | 🟢 **Very low** | CPU-only; XGBoost on <10k rows takes seconds |
| **Inference compute** | 🟢 **Very low** | SQL + light ML; optional 7B LLM fits RTX 3090 |
| **Cloud** | 🟢 **< $10** | Or zero on local hardware |
| **Backend engineering** | 🟡 **Medium** | The bulk of the effort: schema design, ingestion, aggregation, RBAC |
| **Frontend** | 🟡 **Medium** | Dashboard + report views |
| **Statistical design** | 🟡 **Medium–High** | The score, the calibration, the uncertainty model — *this is the research* |
| **Deployment** | 🟢 **Low** | It's a containerised web app |
| **Maintenance** | 🟡 **Medium** | Recalibration whenever a detector is retrained |
| **Total hardware/cloud** | **< $20** | |

**Overall complexity: 🟡 Medium**, but with an unusual profile — **low technical risk, moderate engineering volume, high intellectual content in a small part of the system** (the scoring and uncertainty design).

---

# 20. Feasibility Assessment

| Criterion | Weight | Score (1–5) | Weighted | Reasoning |
| :--- | :---: | :---: | :---: | :--- |
| **Data availability** | 20% | **3** | 0.60 | We generate our own event data (huge advantage) and public benchmarks are free — but **no paired camera-event/injury-outcome dataset exists anywhere**, so predictive validity cannot be established. Also dependent on teammates' detectors |
| **Model availability** | 15% | **5** | 0.75 | XGBoost, LightGBM, SHAP, Prophet, TimescaleDB — all mature, permissively licensed, and published in this exact domain |
| **Compute feasibility** | 15% | **5** | 0.75 | CPU-only for everything essential; ~1% of the detection issues' compute |
| **Reproducibility** | 15% | **5** | 0.75 | Statutory formulas are public; our architecture is standard; and unlike the vendors, **our score will be published and reproducible by design** |
| **Technical complexity** | 10% | **4** | 0.40 | Engineering is standard web/data work; the statistical design is the only hard part |
| **Edge-case manageability** | 10% | **3** | 0.30 | Observability bias, gaming, silent under-detection and the denominator are real and only *partly* solvable. Camera-outage-as-good-score is a genuine hazard requiring careful design |
| **Real-time feasibility** | 5% | **5** | 0.25 | Near-real-time is sufficient; no latency pressure at all |
| **Deployment feasibility** | 5% | **5** | 0.25 | A containerised web app. The easiest deployment in our whole issue set |
| **Industrial adoption** | 5% | **5** | 0.25 | Table stakes for every vendor; documented outcomes at Americold, Carlex, Koçtaş, PCL; carrier partnerships with Tokio Marine, AXA, Safety National; **new Egyptian legal mandate** |
| **TOTAL** | **100%** | | **4.30 / 5.0** | **86.0%** |

### Comparison across our three researched problems

| Problem | Score | Binding constraint |
| :--- | :---: | :--- |
| Proximity / heavy machinery (baseline) | 87.8% | Monocular depth calibration |
| **Risk Quantification & Reporting (#25)** | **86.0%** | **Statistical validity + upstream dependency** |
| Work at Height & Fall Protection (#16) | 77.0% | Data scarcity + unsolvable tie-off verification |

This ranking is coherent. #25 is the *easiest to build* and the *hardest to build well*. Its 86% reflects near-perfect scores on compute, deployment, models and adoption, dragged down by the absence of outcome data for validation and by the genuine difficulty of the observability/gaming problems.

---

# 21. Round-2 Completion Criteria — Direct Answers

| Question | Answer |
| :--- | :--- |
| **What exactly are we detecting?** | Nothing directly — we **estimate quantities**: observed exposure (person-hours), unsafe-exposure and near-miss rates, control effectiveness, repeat-violation index, time-to-correction, coverage, TRIR/DART/LTIFR when injury data exists, and a composite score $S \in (0,100]$ — **each with a confidence interval**. |
| **How do existing companies solve it?** | Intenseye: Safety Score + Scorecard + Global View (leading indicators, explicitly positioned against TRIR/LTIR). Voxel: Safety Scoring + Trend Reports + Heatmaps + Highlighted Incidents + Actions. viAct viHUB: dynamic safety scores merging TRIR/DART/LTI, site scorecards, audit-ready exports for MOM/OSHA/ISO 45001, permit cross-referencing, RBAC by stakeholder, viGENT NL queries. **All keep their formulas private.** |
| **What does the likely architecture look like?** | Event ingestion API → normalisation & quality (dedup, cooldown, exposure calc, uptime) → TimescaleDB event store with continuous aggregates → parallel metrics / uncertainty / forecasting / evidence engines → composite score engine → RBAC dashboard + scheduled statutory reports. |
| **What models can perform each component?** | XGBoost / LightGBM (severity & risk, 89% published accuracy on 203 samples), SHAP (attribution, published with LightGBM in this domain), Prophet (forecast with native intervals), beta-binomial Bayesian model (uncertainty), Isolation Forest (anomaly), optional Qwen2.5-7B (narratives). **No deep learning required.** |
| **What data do we need?** | Typed event stream + tracker output for exposure + per-class detector precision/recall + camera uptime + zone config; injury records only for the lagging metrics; public BLS/CPWR/OSHA data for benchmarks. |
| **Are suitable datasets available?** | 🟢 For benchmarks: yes, free (BLS CFOI/SOII, CPWR Chart Book, OSHA enforcement DB). 🟡 For model fitting: small published sets (Saudi 203-incident; Korean LightGBM/SHAP feature schema). 🔴 **For validation: no public camera-event↔injury-outcome paired dataset exists.** We generate our own event data synthetically and from teammates' detectors. |
| **Do we need to train from scratch?** | **No.** Everything is library-provided; we *fit* small models on our own data. The only bespoke artefact is the scoring function — design and statistics, not training. |
| **What compute is required?** | **CPU-only** for all essential components; XGBoost fits in seconds; optional 7B LLM needs ~6–8 GB VRAM. |
| **Can our hardware handle it?** | ✅ **Trivially.** ~1% of the detection issues' requirement. Total cloud cost if fully outsourced: **< $10**. |
| **What are the major edge cases?** | Camera outage reading as "safe" (most dangerous); coverage changes; detector retraining/threshold changes shifting all metrics silently; loitering inflating counts; ID switches; night/weather recall collapse; small-sample rate instability; a real injury with no camera event; multi-tenant attribution; privacy/individual attribution; evidence retention vs cost; deliberate gaming. |
| **What causes FP/FN?** | Reframed as **bias**: upward from detector FPs, double counting, loitering, added cameras; downward from detector FNs, downtime, night/dust, blind spots, raised thresholds, relocated work. Corrected via $\hat{N}_r = n_r p_r / \rho_r$ with propagated intervals, plus uptime-adjusted denominators and observability normalisation. |
| **How does detection become a safety event / report?** | Detection → dedup & cooldown → exposure-minute accrual → shift/zone rollup → divide by camera-derived observed person-hours → calibrate by detector precision/recall → interval-valued rate → coverage-discounted composite score → SHAP attribution → forecast → evidence pack → scheduled PDF with a mandatory **data-quality statement**. |
| **How would it be deployed?** | Central cloud-or-on-prem analytics tier with **edge store-and-forward** for intermittent connectivity; idempotent ingestion; not latency-critical (seconds–minutes acceptable); 5-year metadata retention per Egyptian law; evidence clips 90–180 days with permanent hashes. |
| **Is it adopted in industry?** | ✅ **Universally.** Table stakes for Intenseye, Voxel, viAct, Protex, Everguard; plus the entire enterprise EHS suite category. Documented outcomes at Americold ($1.1 M/yr, 77% injury reduction), Carlex, Verst, Piston, Koçtaş, a Singapore GC (10× safety score), PCL. Insurers Tokio Marine, AXA and Safety National partner with these platforms. |
| **Adoption in MENA / Egypt?** | 🟢 **GCC: strong** — Aramco/ADNOC/QatarEnergy use TRIR/LTIFR for prequalification; viAct viHUB deployed across six GCC states with Aramco-framework and NEBOSH compliance support; active Saudi academic work on incident prediction. 🟢🔴 **Egypt: legally mandated but commercially unserved** — Law 14/2025 (effective 1 Sep 2025) requires bi-annual electronic accident reports for 30+ employee organisations, 5-year retention, and increased penalties; Art. 229 requires 24-hour injury notification with EGP 20,000 penalties; Art. 218 requires OHS committees to investigate near misses. **No vendor documents an Egyptian deployment.** |
| **Can we reproduce the core functionality?** | ✅ **Yes, fully.** Every component is standard, permissively licensed, and CPU-cheap. This is the most reproducible problem in our set. |
| **What would our MVP look like?** | §15: synthetic generator + FastAPI ingestion + TimescaleDB + metrics/uncertainty/score/forecast engines + React dashboard + PDF report generator (OSHA 300A, ISO 45001 Cl.9, Egypt MoL). 3–4 weeks, 2 people, parallelisable with the detection issues. |
| **What could we realistically add?** | Uncertainty-propagated KPIs (flagship); camera-native exposure denominator; observability-corrected scoring; an **open, documented, reproducible score formula**; Egypt-first regulatory report generators; hash-chained tamper-evident evidence; NL reporting co-pilot; gaming-resistance diagnostics. |
| **Feasible enough for Round 3?** | ✅ **Yes — 86.0%, and it is the lowest-risk item in our set.** Recommended as the **integration backbone** for the whole project. |

---

# 22. Final Round-2 Verdict

### What we now understand

- **This is not a computer-vision problem.** It is a measurement, statistics and software-engineering problem sitting on top of computer vision. That reframing is the most important output of this research.
- **The market is saturated with the feature and empty of rigour.** Intenseye, Voxel and viAct all ship a "safety score"; none publishes a formula, an uncertainty estimate, an exposure denominator definition, or an observability correction. The gap is not capability — it is **defensibility**.
- **Three specific technical traps decide whether this is real:** the denominator problem (solvable elegantly and camera-natively), observability bias (solvable with an explicit correction term), and unpropagated detector uncertainty (solvable with a beta-binomial model, and nobody is doing it).
- **The theoretical foundation of the whole category is contested.** Heinrich's pyramid has been substantially dismantled; TRIR is a lagging indicator that obscures SIF exposure; the leading/lagging taxonomy is unstable. We must build on *exposure measurement*, which the SIF literature endorses, rather than on incident-count reduction, which it criticises.
- **Compute and data cost are near zero.** No annotation. No GPU. No licensing. This is by far the cheapest problem in our candidate set.
- **Egypt just made the output legally mandatory** — Law No. 14 of 2025, effective 1 September 2025, requiring bi-annual *electronic* accident and occupational-illness reports for organisations with 30+ employees, 5-year retention, and materially increased penalties. Combined with the 24-hour Article 229 notification requirement and the Article 218 near-miss investigation duty, Egypt now has a digital-first HSE reporting regime and **no local product built for it**.
- **The one structural weakness is dependency.** This layer consumes events it does not produce. Mitigated — but not eliminated — by building against a formal schema with a synthetic generator from day one.

### Verdict questions

- **Can we reproduce it?** 🟢 **Yes, completely.** Every component is off-the-shelf and CPU-cheap.
- **Can we build an MVP?** 🟢 **Yes** — 3–4 weeks, 2 people, < $20, and it can run in parallel with all detection work.
- **Is there real novelty available?** 🟢 **Yes** — uncertainty-propagated, exposure-normalised, observability-corrected, openly documented metrics. Not incremental: **structurally absent from the entire commercial field.**

### Core metrics summary

| | |
| :--- | :--- |
| **What we'd add** | Uncertainty-propagated KPIs; camera-native exposure denominator; observability correction; open documented score; Egypt-first regulatory reporting; tamper-evident evidence chain |
| **Estimated difficulty** | 🟢 **Low–Medium** (3–4 weeks, 2 engineers) |
| **Estimated cost** | 🟢 **Very low** (< $20; no annotation, no GPU) |
| **Feasibility score** | **86.0 / 100** |
| **Biggest risk** | **Dependency on upstream detection issues** — mitigated by the synthetic event generator |
| **Biggest intellectual risk** | Building something that looks rigorous but is statistically meaningless — mitigated by making uncertainty the flagship feature rather than an afterthought |

### Final decision

> ## 🟢 **KEEP — strongest integration candidate; recommended as the project backbone for Round 3.**
>
> **Carry forward:** camera-native exposure denominator, uncertainty-propagated leading indicators, observability-corrected composite score, trend + Prophet forecast with SHAP attribution, audit-ready evidence packs, and the Egypt MoL / OSHA 300A / ISO 45001 Clause 9 report generators.
>
> **Scope carefully:** do **not** claim validated injury prediction. No public dataset pairs camera events with injury outcomes, so predictive validity is untestable within this project. Present the forecasting module as *trend projection of observed leading indicators*, with the NIOSH mining study (24,910 establishments, 12 years) as the citation supporting that injuries and near misses are associated with future fatal events — but explicitly note that this association has not been established for camera-derived indicators specifically.
>
> **Manage the dependency:** define and freeze the event schema in week 1, ship the synthetic generator in week 1, and require every detection issue to publish a per-class confusion matrix. Without those confusion matrices, the uncertainty engine — our flagship contribution — has no inputs.
>
> **Rationale:** highest reproducibility, lowest compute and data cost, universal industrial adoption, a brand-new Egyptian legal mandate with no incumbent, and a clear, evaluable, genuinely un-served research contribution. It also functions as the integration layer that gives every other team member's detector a destination — which makes it the highest-leverage item in the portfolio even independent of its own merits.

---

# 23. References

## 23.1 Regulations, standards & official statistics

1. OSHA — *29 CFR Part 1904, Recording and Reporting Occupational Injuries and Illnesses.* https://www.osha.gov/laws-regs/regulations/standardnumber/1904
2. U.S. Bureau of Labor Statistics — *Census of Fatal Occupational Injuries (CFOI) 2024.* https://www.bls.gov/news.release/pdf/cfoi.pdf
3. U.S. Bureau of Labor Statistics — *Survey of Occupational Injuries and Illnesses (SOII).* 2024 private-sector TRIR 2.3; DART 1.5. https://www.bls.gov/iif/
4. CPWR — *The Construction Chart Book, 7th ed. (interactive), Focus Four Injuries*, BLS CFOI 2011–2024. **Note: OIICS 3.0 changes make pre-2023 and post-2023 estimates non-comparable.** https://www.cpwr.com/research/data-center/the-construction-chart-book/
5. **ISO 45001:2018** — Occupational health and safety management systems, **Clause 9: Performance Evaluation** (9.1 monitoring/measurement/analysis/evaluation; 9.2 internal audit; 9.3 management review). https://www.iso.org/standard/63787.html
6. **ISO 31000:2018** — Risk management guidelines; and **IEC 31010** — Risk assessment techniques (consequence/likelihood matrix, Table A.2). https://www.iso.org/iso-31000-risk-management.html
7. **Egypt — Labour Law No. 14 of 2025.** Published Official Gazette 3 May 2025; effective 1 September 2025; replaces Law No. 12 of 2003. EY technical alert: https://www.ey.com/en_gl/technical/tax-alerts/egypt-enacts-new-labor-law-with-changes-affecting-employers-beginning-1-september-2025
8. Andersen Egypt — *Egypt's New Labour Law No. 14 of 2025* (occupational safety and inspection provisions). https://eg.andersen.com/egypts-labour-law-14-2025/
9. Shand & Partners — *New Labour Law No. 14 of 2025* (enhanced penalties for non-compliance with occupational safety standards). https://www.shandpartners.com/insights/firm-news/new-labour-law-no-14-of-2025/
10. Lexis Middle East — *New Labour Law: Key Reporting and Internal Regulation Obligations for Employers* (Adsero – Ragy Soliman & Partners). https://www.lexismiddleeast.com/eJournal/2025-09-24_37/en
11. Orgarise — *Understanding Egypt's New Labor Law (2025)*: **bi-annual electronic accident/illness reports for 30+ employee organisations; 5-year record retention.** https://orgarise.org/
12. SmartQHSE — *Egyptian Labour Law HSE Guide*: **Art. 218** (OHS committee, 50+ workers, investigates incidents and near misses), **Art. 226** (first aid 1:200), **Art. 229** (24-hour injury reporting, EGP 20,000 penalty). https://www.smartqhse.com/safety-blog/egyptian-labour-law-hse-guide
13. SmartQHSE — *The Complete Guide to HSE in Egypt.* https://www.smartqhse.com/safety-blog/complete-guide-hse-egypt

## 23.2 Metric definitions & benchmarks

14. EHS Insight — *TRIR Calculation.* https://www.ehsinsight.com/blog/trir-calculation-how-to-calculate-total-recordable-incident-rate
15. Creative Safety Supply — *Calculating OSHA Incident Rates: TRIR, DART, LTIFR, LTIIR.* https://www.creativesafetysupply.com/articles/osha-incident-rates-calculators-formulas/
16. Safety Evolution — *OSHA Incident Rates: TRIR, DART + 2024 Benchmarks* (prequalification context: ISNetworld, Avetta, PICS; EMR linkage). https://www.safetyevolution.com/blog/osha-incident-rates-a-guide-to-assessing-workplace-safety
17. SmartQHSE — *How to Calculate TRIR & LTIFR — Complete HSE KPI Guide* (200,000 vs 1,000,000 base; **Aramco, ADNOC, QatarEnergy, Bechtel, Fluor, Kiewit prequalification usage**). https://www.smartqhse.com/safety-blog/how-to-calculate-trir-ltifr-guide
18. SmartQHSE — *OSHA Incident Rate Calculator* (TCIR ⊇ DART ⊇ DAFW hierarchy; OSHA 300A column H). https://www.smartqhse.com/osha-incident-rate-calculator

## 23.3 Leading vs lagging indicators & the pyramid debate

19. *Constructs of leading indicators: A synthesis of safety literature.* **Journal of Safety Research (2023).** https://doi.org/10.1016/j.jsr.2023.02.014 — the leading/lagging boundary is unstable; a near miss is leading or lagging depending on the purpose of measurement.
20. Yorio, P. L., et al. — *Lagging or leading? Exploring the temporal relationship among lagging indicators in mining establishments 2006–2017.* **PMC9877915** — 24,910 establishments, 12 years; **reported injuries and near misses associated with future fatal events** controlling for hours worked.
21. Yorio, P. L., & Moore, S. M. (2018). *Examining factors that influence the existence of Heinrich's safety triangle using site-specific H&S data from more than 25,000 establishments.* **Risk Analysis 38(4), 839–852.**
22. Evotix — *Serious Injuries and Fatalities (SIF) Prevention: A Complete Guide* — serious harm is driven by specific exposures and weak controls, not injury frequency; TRIR-only reporting gives a partial picture. https://www.evotix.com/resources/serious-injuries-and-fatalities-prevention-a-complete-guide
23. Forwood Safety — *Leading vs Lagging Indicators for SIF Prevention* (Critical Risk Management framing). https://forwoodsafety.com/leading-vs-lagging-indicators-whats-the-difference-for-sif-prevention/
24. iFactory — *Near Miss Reporting Culture and the Incident Pyramid Reality* — the literal ratio has been dismantled; near-miss reports remain valuable as weak-signal surfacing. https://ifactoryapp.com/industries/oil-and-gas/near-miss-reporting-culture-incident-pyramid
25. Evotix — *The Heinrich Safety Pyramid Explained.*

## 23.4 Machine learning for safety risk prediction

26. *Machine learning applications for predicting safety incidents in construction industry.* **Scientific Reports (2026).** https://doi.org/10.1038/s41598-025-34763-0 — **203 Saudi incidents (2018–2024), 14 variables; XGBoost 89% on severity prediction.**
27. *A Machine Learning Approach for Factor Analysis and Scenario-Based Prediction of Construction Accidents.* **Buildings 15(23): 4343 (2025).** https://doi.org/10.3390/buildings15234343 — **LightGBM + SHAP**; Type of Accident, Accident Object and Work Process drive fatal outcomes; Safety Management Plan mitigates.
28. *Predicting Serious Injury and Fatality Exposure Using Machine Learning in Construction Projects.* **JCEM 150(3) (2024).** https://doi.org/10.1061/JCEMD4.COENG-13741 — argues for predictive models built on **objective, real-time, consequential-risk data**.
29. *Machine learning-based construction site dynamic risk models.* **Automation in Construction (2023).** https://doi.org/10.1016/j.autcon.2023.104742
30. *Comparative evaluation of machine learning and LLM-based approaches for construction accident prediction.* **J. Asian Architecture & Building Engineering (2026).** https://doi.org/10.1080/13467581.2026.2622236 — critiques use of post-incident predictors as limiting proactive applicability.
31. *Application of machine learning technology for occupational accident severity prediction in the case of construction collapse accidents.* **Safety Science (2023).** https://doi.org/10.1016/j.ssci.2023.106138
32. Baker, H., Hallowell, M. R., & Tixier, A. J.-P. (2020). *AI-based prediction of independent construction safety outcomes from universal attributes.* **Automation in Construction.**

## 23.5 Camera-based near-miss quantification

33. *Enhancing Construction Safety: A Computer Vision Approach for Proactive Near-Miss Events Identification.* **ASCE Construction Research Congress (2025).** https://doi.org/10.1061/9780784485910.081 — **hazard energy source analysis + CV**; provides a physics-grounded severity taxonomy.
34. *Proximity hazard indicator for workers-on-foot near miss interactions with construction equipment and geo-referenced hazard areas.* **Automation in Construction (2015).** https://doi.org/10.1016/j.autcon.2015.09.006
35. *Real-Time Digital Twin–Driven 3D Near-Miss Detection System at Construction Sites.* **JCEM 151(4) (2025).** https://doi.org/10.1061/JCEMD4.COENG-15583
36. Li, M., Lin, Q., & Jin, H. (2023). *Research on near-miss incidents monitoring and early warning system for building construction sites based on blockchain technology.* **JCEM 149(12): 04023124.** https://doi.org/10.1061/JCEMD4.COENG-13979 — **tamper-evident near-miss records.**
37. *AR-enhanced near-miss incident alert system for onsite moving equipment.* **Safety Science (2025).** https://doi.org/10.1016/j.ssci.2025.106847

## 23.6 Commercial platforms — quantification & reporting

38. **Intenseye** — *Prevent: Track & Improve Workplace Safety in Real-Time with AI.* https://www.intenseye.com/products/prevent
39. **Intenseye** — *Latest AI-Powered Innovations Set New Benchmark for Workplace Safety Management at Scale* (Leading Indicators module: Safety Score, Scorecard, Global View; EY Global EHS Maturity finding that only 43% of mature EHS functions report company-wide). Business Wire, 9 July 2024. https://www.businesswire.com/news/home/20240709140277/en/
40. **Voxel AI** — *AI for Risk Management.* https://www.voxelai.com/solutions-risk-management
41. **Voxel AI** — *How to Reduce Workers Comp Claims with AI* (Safety Scoring, Trend Reports, Heatmaps, Highlighted Incidents; **Tokio Marine, AXA, Safety National** carrier partnerships). https://www.voxelai.com/industry-insights/reduce-workers-comp-claims-with-ai
42. **Voxel AI** — *50 Workers Compensation Statistics* (Americold: 77% injury reduction, $1.1 M annual EBITDA savings, 288 → 0 lost-time days; WC combined ratio 88.8% in 2024). https://www.voxelai.com/industry-insights/workers-compensation-statistics
43. **Voxel AI** — *Best Safety KPI Dashboard Software for Multi-Site Operations.* https://www.voxelai.com/industry-insights/safety-kpi-dashboard-software
44. **viAct** — *viHUB: Centralized Management Platform* (ECMP; role-scoped views incl. regulator access; viGENT NL queries). https://www.viact.ai/vihub
45. **viAct** — *Video Analytics Solution* (**"Mixes TRIR, DART & LTI into one powerful pulse check on safety"**; SIF flagging; repeat non-compliance tracking). https://www.viact.ai/video-analytics-solution
46. **viAct** — *EHS Reporting for Construction: Why Traditional Methods Fail* (safety scoring as KPI, trend reports as pattern intelligence, site-wise scorecards as benchmarking). https://www.viact.ai/post/ehs-reporting-for-construction
47. **viAct** — *AI Modules* (viHUB unified compliance records exportable for **MOM, OSHA, ISO 45001**; cross-site trend analysis; permit cross-referencing). https://www.viact.ai/aimodules
48. **viAct** — *Singapore Construction Giant Increases Safety Score by 10×.* https://www.viact.ai/case-studies/singapore-construction-giant
49. **viAct** — *Near Miss Detection.* https://www.viact.ai/video-analytics-solution/near-miss-detection
50. **Intenseye** — *Koçtaş: Managing missing PPE and work at height risks with AI.* https://www.intenseye.com/case-studies/koctas-managing-missing-ppe-and-work-at-height-risks-with-ai

## 23.7 Enterprise EHS software landscape

51. Reliable — *Best EHS / Safety Management Software 2026* (consolidation around VelocityEHS, Cority, Intelex, Enablon, Sphera, Benchmark Gensuite + SafetyCulture). https://reliamag.com/guides/best-ehs-software/
52. SkillSignal — *Best Construction Safety Software 2026* (construction safety vs enterprise EHS distinction; **OSHA 300/300A/301 support varies by vendor**; published pricing). https://www.skillsignal.com/best-construction-safety-software/
53. Cority — *Construction EHS Software* (contractor prequalification; embedded AI for risk-pattern identification). https://www.cority.com/industries/construction-ehs-software/
54. EcoOnline — *Best EHS Software of 2026* (frontline adoption as the primary failure mode). https://www.ecoonline.com/en-us/blog/best-ehs-software/
55. Market Data Forecast — *Environmental Health and Safety Software Market* (USD 1.73 bn 2025 → USD 4.15 bn 2034, 12.8% CAGR; **PCL Construction ↔ HammerTech multi-year deal, Oct 2024**). https://www.marketdataforecast.com/market-reports/environmental-health-and-safety-software-market
56. AI4HSE — *AI HSE Tools 2026* (Verdantix Green Quadrant positioning; pricing models: per-user, per-site, **per-camera**, per-credit, enterprise). https://ai4hse.com/topics/ai-in-hse/ai-hse-tools-2026
57. ComplianceQuest — *Leading vs Lagging Indicators for SIF Prevention* (SIF Contribution metrics; customised dashboards). https://www.compliancequest.com/blog/leading-vs-lagging-indicators-sif-prevention/

## 23.8 Risk scoring methodology

58. Vector Solutions — *Risk Matrix: Types, Scoring, and What to Do Next* (**Risk Level = Probability × Severity**; 5×5 matrix, 1–25 score, four action bands; Avoid/Transfer/Mitigate/Accept). https://www.vectorsolutions.com/resources/blogs/risk-matrix-calculations-severity-probability-risk-assessment/
59. ICAO — *Safety Risk Management Methodologies: ISO 31000 practical examples* (ISO 31000 mandates no particular measurement method; IEC 31010 §B.10.3 consequence/likelihood matrix; suggests combining techniques where events are highly uncertain). https://www.icao.int/
60. DuraLabel — *Risk Management with ISO 31000* (hazard/control/opportunity classification; risk matrix as communication tool, not a decision tool on its own). https://resources.duralabel.com/articles/risk-management-with-iso-31000

## 23.9 Data platform & dashboard tooling

61. QuestDB — *The Best Time-Series Databases in 2026 (and How to Choose).* https://questdb.com/blog/best-time-series-databases/
62. *ClickHouse vs TimescaleDB* — architectural comparison (columnar MergeTree vs PostgreSQL hypertables; continuous aggregates; TimescaleDB ~1–2 M points/s batch insert, consistent to 10 B rows). https://tasrieit.com/blog/clickhouse-vs-timescaledb-2026
63. *ClickHouse vs PostgreSQL for Analytics in 2026* (10–100× faster on large aggregations; PostgreSQL wins on mixed OLTP/OLAP and ecosystem depth — TimescaleDB, PostGIS, pgvector). https://www.kunalganglani.com/blog/clickhouse-vs-postgres-analytics
64. Basedash — *Best open source BI tools compared 2026* (Metabase 60,000+ orgs; Superset 63,000+ GitHub stars, production at Airbnb/Dropbox/Lyft; Dresner: 41% of organisations run at least one OSS BI tool in production). https://www.basedash.com/blog/best-open-source-bi-tools-compared-2026
65. *Metabase vs Apache Superset: Open-Source BI Compared (2026)* (Metabase has more mature embedding; Superset scales more cleanly). https://fastero.com/blog/metabase-vs-superset-open-source-bi-compared
66. *Grafana vs Apache Superset* (Grafana is observability-first and a poor fit for business BI). https://fastero.com/blog/grafana-vs-apache-superset-which-open-source-dashboard
67. Knowi — *Best Grafana Alternatives for Business Analytics in 2026.* https://www.knowi.com/blog/grafana-alternatives-business-analytics/

## 23.10 Reusable open-source projects

68. `Ansarimajid/Construction-PPE-Detection` — FastAPI multi-camera backend: async camera manager, persistent violation log, REST + MJPEG + WebSocket counts, pluggable alert handlers, SQLite/PostgreSQL. **Closest existing template to our ingestion tier.** https://github.com/Ansarimajid/Construction-PPE-Detection
69. Apache Superset. https://github.com/apache/superset
70. TimescaleDB. https://github.com/timescale/timescaledb
71. SHAP. https://github.com/shap/shap
72. Prophet. https://github.com/facebook/prophet
73. Insurnest — *Workplace Safety Scoring AI Agent for Workers Compensation Underwriting* (OSHA citation analysis + DART benchmarking against BLS averages for schedule credit/debit decisions; US WC market USD 56.7 bn in 2025). https://insurnest.com/

---

## Appendix A — Git workflow for this issue

```bash
git checkout main
git pull origin main

# branch name: <yourname>_<problemname>
git checkout -b adham_riskquantification_dashboard

mkdir -p research
cp Round2_Risk_Quantification_Reporting_Dashboard.md research/

git add research/Round2_Risk_Quantification_Reporting_Dashboard.md
git commit -m "Round 2 research: Risk Quantification & Reporting (camera-based dashboard)

- Reframes the problem as measurement/statistics, not computer vision
- Q0-Q6 quantity hierarchy; statutory formulas (TRIR/DART/LTIFR, both bases)
- Vendor survey: Intenseye Safety Score, Voxel Insights, viAct viHUB/viGENT,
  plus the enterprise EHS suite category (Cority, Intelex, Enablon, ...)
- Academic survey: XGBoost 89% severity (Saudi n=203), LightGBM+SHAP,
  NIOSH temporal-relationship study (24,910 establishments)
- Identifies 3 unaddressed flaws in every commercial product:
  denominator problem, observability bias, unpropagated detector uncertainty
- Proposes camera-native exposure denominator (person-frames / FPS)
- Proposes uncertainty-propagated KPIs and an open, documented score formula
- Egypt: Law No. 14/2025 mandates bi-annual ELECTRONIC accident reporting
  (30+ employees, effective 1 Sep 2025) - no local product exists
- Compute: CPU-only, no annotation, <$20 total
- Feasibility 86.0/100 -> KEEP, recommended as project integration backbone

Closes #25"

git push -u origin adham_riskquantification_dashboard
```

Then open a PR against `main`, link it to issue **#25**, and request review.

> **Coordination note to include in the PR description:** this issue depends on a frozen event schema (§9.2) and on every detection issue publishing a **per-class confusion matrix**. Without those matrices the uncertainty engine — the flagship contribution — has no inputs. Raise this in the next team sync.

---

*Document prepared for Research Round 2 — Issue #25, Risk Quantification & Reporting (Dashboard).*
*All statistics, formulas, vendor capabilities and legal provisions cited above are traceable to the numbered references in §23. Vendor-published accuracy and outcome figures (Voxel's 77% / $1.1 M, Intenseye's 25% / 90%, viAct's 10×, "95%+ / 96%+ / 99.4% accuracy") are recorded as **vendor-reported claims**, not independently validated results, because no dataset, evaluation protocol, or confidence interval accompanies any of them — which is itself the central finding of §4.2.*
