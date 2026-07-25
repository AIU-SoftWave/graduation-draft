# Automated Industrial Surveillance & Logistics System
## Master Overview — The Idea, The Model, The Offer

**Prepared by:** Adham Ashraf / Team
**Status:** Consolidated reference — synthesizes the BRD (v0.3.0), Brief, Siemens research, and platform-strategy discussion
**Date:** July 25, 2026

---

## Table of Contents

1. [The Idea](#1-the-idea)
2. [The Problem We're Solving](#2-the-problem-were-solving)
3. [Our Constraint: 1 AI, 5 Software](#3-our-constraint-1-ai-5-software)
4. [How the System Works, End to End](#4-how-the-system-works-end-to-end)
5. [Siemens: What They Actually Offer](#5-siemens-what-they-actually-offer)
6. [Siemens' Business Model](#6-siemens-business-model)
7. [The Strategic Fork: Generic Platform vs. Deep Integration](#7-the-strategic-fork-generic-platform-vs-deep-integration)
8. [What We Offer vs. What the Client Does](#8-what-we-offer-vs-what-the-client-does)
9. [Services We Can Realistically Offer](#9-services-we-can-realistically-offer)
10. [MVP Scope Decisions](#10-mvp-scope-decisions)
11. [Competitive Landscape](#11-competitive-landscape)
12. [Our Recommended Path](#12-our-recommended-path)
13. [Open Questions & Next Steps](#13-open-questions--next-steps)

---

## 1. The Idea

A camera watches a facility. An AI model detects people and vehicles in each frame. Those detections pass through a rules layer that turns them into meaningful events — an intrusion, a missing hard hat, a zone violation. Events get logged and shown on one dashboard.

This replaces the status quo: security (CCTV, reviewed *after* something goes wrong) and operations (manual counts, paper logs) running as two disconnected systems that never talk to each other.

The product isn't "watch more cameras better" — it's **turning passive footage into structured, actionable events.**

---

## 2. The Problem We're Solving

Small and mid-sized factories and warehouses typically run:

- **Security** as CCTV reviewed reactively, after an incident — not in real time
- **Operations** as manual counts, paper logs, and siloed spreadsheets

This causes:
- Delayed incident response
- Safety blind spots (violations go unnoticed until an audit or accident)
- Inventory drift and discrepancies
- No unified view of what's actually happening on-site

**Business goals:** real-time visibility, less manual tracking, faster incident response, and — for this project specifically — a working demo that proves the concept is technically feasible.

---

## 3. Our Constraint: 1 AI, 5 Software

This shapes almost every decision in this document.

- **The 1 AI person is the bottleneck.** Not because writing model code is slow, but because the collect → label → test → relabel loop on real footage is inherently slow and iterative.
- **The 5 software people** can cover everything downstream of detection — the rules/event layer, the dashboard, camera ingestion, infrastructure — none of which needs ML expertise.
- **Practical consequence:** the fewer distinct things we ask the model to detect well, the more real reliability we get. Reuse person-detection as the shared base for both intrusion and PPE modules, rather than treating them as separate ML problems.
- **The event schema is the critical unlock.** It's the contract between the AI person's output and everyone else's input. Settling it in week one lets the software team build against mocked events immediately, instead of sitting idle waiting on the AI pipeline.

---

## 4. How the System Works, End to End

```
Camera captures video
        ↓
Frames pulled from the stream
        ↓
Detection model draws boxes around people/vehicles
        ↓
Rules layer turns a detection into a meaningful event
   ("person entered restricted zone A", "person in zone B has no hard hat")
        ↓
Event logged (timestamp, zone, type, confidence)
        ↓
Dashboard: alert list + KPI tile + (optional) raw event API
```

Every module discussed — intrusion, PPE, inventory, flow analytics — is just a different interpretation of the same middle step: *what do we do with a detected person once we have one.*

---

## 5. Siemens: What They Actually Offer

Siemens isn't a competitor — it's a benchmark. Their architecture (local inference → unified event model → one dashboard, with pluggable detection modules) is the same shape our project independently converged on, just built for thousands of factories instead of one.

**Company, briefly:** founded 1847, ~€92.6B trailing revenue, five business segments (Digital Industries, Smart Infrastructure, Mobility, Healthineers, Financial Services). Digital Industries — home of the Industrial Edge/AI software stack — is the relevant one for us.

### Layer by layer, what Siemens sells:

| Layer | What it does | Local or Cloud |
|---|---|---|
| **Industrial Edge Devices** | Physical/virtual devices at the field level; run AI inference locally, close to the machine, using the AI SDK + AI Inference Server | **Local (edge)** |
| **Industrial Edge Management (IEM)** | Central dashboard for managing devices, apps, and users across a shopfloor; deploys apps, pushes firmware/config, monitors device health | Local device management, centrally administered |
| **Industrial Edge Hub** | Global app repository / marketplace for Industrial Edge apps | Cloud-hosted catalog |
| **AI Asset Manager** | Operational hub for model distribution, deployment, and monitoring. **Does not** train models — that's the customer's own MLOps workflow, in the cloud or on-prem | Bridges cloud (dev) → edge (deployment) |
| **Insights Hub** (formerly MindSphere) | Unified IoT analytics/dashboard layer; industrial application suite for turning asset/operational data into actionable insights, at scale across sites | **Cloud** |
| **Industrial AI Suite** | Newest layer (GA as of Hannover Messe 2026): inference server + vision connector for cameras + data collector for retraining + an "Information Hub" that maps everything into one consistent event/data model before it leaves the device | Local processing, cloud-coordinated |
| **Opcenter (MES integration)** | Connects inference results to work orders / manufacturing execution | Enterprise/cloud-adjacent |
| **Partner ecosystem** | 36Zero Vision, MVTec, Basler (vision specialists), NVIDIA (AI-factory compute) — Siemens doesn't build every detection model itself | N/A — ecosystem layer |

### The local/cloud split, in plain terms

- **Local (edge):** inference happens on a physical or virtual device *at the facility* — this is what keeps latency low and lets the system keep working during a connectivity drop. The customer hosts and owns this hardware; Siemens supplies and remotely manages the software running on it.
- **Cloud:** everything that benefits from centralization — cross-site analytics, long-term storage, fleet-wide model rollout and monitoring.
- **The pattern for us:** local inference → structured events → dashboard (which can itself be local or cloud-hosted depending on scale). We're borrowing the *shape*, not the actual product stack — our version is far leaner (one facility, one small team) than Siemens' real industrial IT/OT footprint (PLCs, SCADA, existing device fleets).

---

## 6. Siemens' Business Model

**One-line summary:** Siemens shifted from one-time software licenses to subscription/ARR revenue specifically to reach small-to-mid-sized customers at scale — 74% of their newer SaaS customers are SMEs.

This only works because:
- The **core platform is generic** enough to sell to virtually anyone, regardless of industry
- Anything **customer-specific** (a particular company's ERP, workflows, business rules) is left to **partners** or the **customer's own team** to build on top
- Siemens' own R&D effort goes into the boring, universal 80% — detection infra, a stable event/data model, a base analytics layer — not into any one customer's bespoke logic

This is the single business insight our own strategy is built around.

---

## 7. The Strategic Fork: Generic Platform vs. Deep Integration

Every platform like this eventually faces a choice: **build a generic core that works for anyone, or go deep and bespoke on one specific client's systems** (e.g. wiring directly into their SAP/ERP instance).

### Option: Deep ERP/SAP Integration
- Requires building against *one specific client's* system, data model, and workflows
- Every hour spent on connector work is an hour not spent on detection accuracy — and detection accuracy is our actual bottleneck (1 AI person)
- Only pays off if we *have* that specific client — and our own top risk is: **no pilot facility secured**. Building deep integration for a hypothetical client is building for nothing
- Directly contradicts our own reasoning for excluding ERP/WMS integration from scope in the first place: high integration effort, low CV learning value, adds breadth not depth
- Weaker academically: "we integrated with one company's ERP" demonstrates plumbing, not architectural thinking

### Option: Siemens-Style Generic Platform (Recommended)
- Build the boring 80% once — detection, event schema, base dashboard — and it works for **any** facility, not one
- Matches our team constraint exactly: the software team builds against a mocked event schema from day one, instead of waiting on both the model *and* on negotiating access to a real client's ERP
- Keep every event available raw via an API, so **any** client system (SAP or otherwise) can consume it — we don't have to build that integration ourselves
- Stronger academically: demonstrates a reusable, well-designed architecture rather than one-off plumbing

### The verdict

**Go generic-platform, hybrid model.** Deep SAP/ERP integration isn't a *better* version of this strategy — it's the strategy we already deliberately excluded, for reasons that still hold. The only place "SAP" (or any ERP) should appear is as a **label on the architecture diagram** — "Client Systems: Custom BI / ERP" — sitting on the *other side* of our API boundary. We point at it; we don't build it.

---

## 8. What We Offer vs. What the Client Does

Every platform has to draw a responsibility line. Ours is drawn at the API.

### The three options considered

| Option | What it means | Verdict |
|---|---|---|
| **A — Raw output only** | We expose detections via API; client builds all meaning, rules, dashboards themselves | Least effort, but no demo-able dashboard — weak for a defense, doesn't show the "unified visibility" pitch |
| **B — Full analytics** | We own detection, rules, alerts, and the entire dashboard; client only configures zones | Strongest demo, but most engineering risk, and ironically makes *us* the bespoke, non-generic side |
| **C — Hybrid (recommended)** | We process detections into structured events and ship a base dashboard — but every event is also available raw via API | Matches the generic-platform principle: a good default for most users, without locking anyone out of building their own thing on top |

### Our side — what we specifically offer

1. **Camera ingestion + detection engine** — connects to camera streams, runs person/vehicle/PPE detection
2. **Standardized event schema** — one consistent event format (type, zone, timestamp, confidence) regardless of facility
3. **Configurable rules engine** — zone violations, PPE checks, etc. defined as data, not hardcoded logic
4. **Base dashboard & analytics** — live feed, alert list, KPI tiles, usable without any client engineering
5. **Event API (REST/webhook)** — both processed events and raw detections, queryable or pushed in real time
6. **Face-blur / redaction option** — configurable privacy control on the video pipeline itself

### Their side — what the client is responsible for

1. **Cameras & network** — physical hardware, placement, power, connectivity on their site
2. **Zone definitions** — drawing/configuring which areas map to which rules (they know their floor plan, we don't)
3. **Rule selection & thresholds** — deciding which alert types matter and how sensitive triggers should be
4. **User access & roles** — who on their team sees what
5. **Response to alerts** — actually acting on a violation — we surface it, they decide what happens next
6. **Deeper ERP/business logic** — anything tied to their specific systems, built on our generic API, not by us

### The boundary, visually

```
 FACILITY (CLIENT)          OUR PLATFORM              CLIENT SYSTEMS
 ─────────────────          ────────────              ──────────────
 Cameras                    Detection engine           Custom BI / ERP
 Network              →     Event schema          →    Response protocol
 Physical zones             Rules engine               Business-specific logic
                             Base dashboard
                             Event API
```

**The API is the boundary:** everything left of it is our job; everything right of it is theirs to build.

### Why this split matters

- We don't own their business logic — same reason Siemens doesn't build to one customer's ERP; that's theirs or a partner's job
- Our value is the boring 80%: detection, event structure, a usable base dashboard — the part every facility needs, regardless of industry
- It's the same reasoning that let Siemens reach SMEs at scale: a bespoke system doesn't reuse across customers; a generic core with an open API does

---

## 9. Services We Can Realistically Offer

Given the team's actual capacity, here's the realistic service menu, roughly in order of what's cheapest to deliver well:

| Service | Description | Effort | Confidence |
|---|---|---|---|
| **Person/vehicle detection** | Core CV pipeline, foundation for everything else | Medium | High — well-trodden ML problem |
| **Intrusion / restricted-zone alerts** | Detect + flag when a person enters a defined zone | Low, once detection exists | High — cheapest, most demo-friendly |
| **PPE / safety compliance detection** | Flag missing hard hats/vests etc. | Medium-high — needs custom labeling | Medium — closest match to real commercial products (Protex AI) |
| **Central dashboard** | Live feed, alert list, KPI tiles | Medium (pure software) | High — effectively mandatory |
| **Event API (raw + processed)** | Queryable/webhookable event stream for downstream systems | Low-medium if scoped minimally | High if kept minimal, risky if gold-plated |
| **Redaction / privacy controls** | Face-blur toggle on the video pipeline | Low-medium | Medium |
| **Flow analytics (heatmaps/dwell time)** | Nearly free once person-tracking exists | Low-medium | Medium — good bonus, not core |
| **Zone/rule configuration UI or file** | Config-driven, not hardcoded, zone and rule definitions | Low | High — core to the generic-platform story |
| ~~Asset/inventory tracking~~ | Counting stock via CV and/or RFID | High | Low — worst effort-to-reliability ratio with one AI person; cut or stretch-only |
| ~~Deep ERP/WMS integration~~ | Wiring directly into a client's SAP/business systems | High | Low — explicitly out of scope, see Section 7 |
| ~~Multi-site management~~ | Fleet-wide device/app management across facilities | High | Low — solves a problem we don't have (one facility) |

---

## 10. MVP Scope Decisions

### Modules

| Module | Effort (given 1 AI person) | Verdict |
|---|---|---|
| Camera-based detection | Medium | **In** — the foundation everything else needs |
| Intrusion alerts | Low once detection exists | **Strong in** — cheapest, most demo-friendly |
| PPE / safety compliance | Medium-high | **Good second module** — stretch goal if bandwidth allows |
| Asset/inventory tracking | High | **Cut or stretch-goal only** |
| Flow analytics | Low-medium | **Easy add-on**, not core |
| Central dashboard | Medium | **Mandatory** |

**Recommended MVP:** person-detection + intrusion alerts + dashboard, with PPE as a stretch second module, and flow analytics as a cheap bonus once tracking works. Inventory tracking stays out of MVP scope.

### In-Scope Features & Workflows (BRD §3.1 — confirmed)

* Camera-based surveillance with real-time object/person detection
* Perimeter/unauthorized zone intrusion alerts
* Safety compliance monitoring (PPE detection, restricted area violations) — **stretch goal**
* Personnel/vehicle flow analytics (heatmaps, dwell time) — **stretch/bonus**
* Central dashboard for live monitoring, alerts, and KPIs
* Standardized event schema + config-driven zones/rules
* Raw event API (REST/webhook) — minimal scope

*Note: the original BRD candidate list also included asset/inventory tracking as an in-scope candidate; it has since been moved to Out-of-Scope below, for the reasons stated there.*

### Out-of-Scope (BRD §3.2 — Exclusions, with reasoning)

| Excluded | Why |
|---|---|
| **Asset/inventory tracking** (CV and/or RFID) | Worst effort-to-reliability ratio given one AI person; high effort for low demo payoff relative to intrusion/PPE |
| **Predictive maintenance** (vibration/thermal sensor ML) | A different sensing and ML problem entirely — effectively a second project |
| **Full AGV/forklift autonomous routing** | A robotics/controls problem with safety-certification risk, outside CV/ML scope |
| **Multi-facility / multi-site deployment** | Solves a fleet-management problem we don't have — one facility (or one lab mockup) only |
| **Third-party ERP/WMS integrations** (e.g., SAP EWM, Manhattan Associates, Fishbowl) | Client's responsibility, built on our event API — not ours to build; only justifiable with a real client/system to integrate against, which we don't have secured |

*Every exclusion above is a deliberate scope decision with reasoning that still holds — not something cut because we ran out of time.*

### How generic do we actually build it?

**Worth building for real, even on our timeline:**
- A stable, documented event schema
- A config file (not hardcoded values) for zones and active rule types
- Clear separation between the detection layer and the dashboard/rules layer in the codebase

**Not worth over-investing in:**
- A full plugin marketplace or UI for editing rules — a hand-edited JSON/YAML file proves the point
- Multi-facility management — we have one facility; skip it entirely
- A fully productionized raw-event API with auth, rate limiting, etc. — document the contract, build a minimal working version, don't gold-plate it

### Target vertical

**Recommendation: distribution/logistics warehouse** (or a lab mockup styled as one) — easiest to benchmark against real competitor numbers (Protex AI, Gather AI both concentrate here), and best matches the recommended MVP (intrusion + PPE, not inventory-heavy).

---

## 11. Competitive Landscape

| Company | Focus | Relevance |
|---|---|---|
| **Protex AI** | Safety — connects to existing CCTV, configurable rules engine, on-site processing box with redaction | Closest match to our safety-compliance module |
| **Gather AI** | Inventory — drone/forklift-mounted scanning | Shows fixed-camera inventory counting is the "harder mode" version |
| **Hellbender** | Own-brand AI camera hardware | Hardware-first alternative to a software-only approach |
| **Cognex / Keyence / Omron / Zebra** | Mature machine-vision/automation tooling | Reference for off-the-shelf components, not direct competitors |

*Pattern worth noting: every commercial product picks one focus — safety OR inventory, not both — which supports scoping our own MVP to one detection domain rather than trying to cover everything.*

---

## 12. Our Recommended Path

Putting every decision above together:

1. **Vertical:** distribution/logistics warehouse (or lab mockup styled as one)
2. **MVP modules:** person-detection → intrusion alerts → dashboard, with PPE as stretch
3. **Responsibility split:** hybrid — base dashboard shipped for real, raw event API built minimally or at least clearly specified
4. **Architecture discipline:** event schema designed and agreed on in week one; zones/rules live in config, not code, from the start
5. **Team allocation:** 1 AI person owns detection (+ optional PPE classifier); software team splits across rules engine, dashboard, and camera ingestion/infra — building against mocked events from day one
6. **What we explicitly don't build:** inventory tracking, multi-site management, ERP/WMS integration, RFID — all documented as deliberate exclusions with reasoning, not "ran out of time"

This gives a defensible, demo-able scope *and* a genuine architectural story for the defense: **"we built the generic 80% the way Siemens does, and left the facility-specific 20% as configuration, not hardcoded logic."**

---

## 13. Open Questions & Next Steps

1. Confirm the MVP module list — sign off or push back
2. Confirm hybrid vs. another responsibility split
3. Lock the target vertical
4. Decide how much of "generic" is worth building vs. just designing
5. Assign module owners against the team allocation above
6. Set real SMART numbers — latency, accuracy metric definition, demo scope, concurrent streams
7. Resolve the test-data question — real facility, lab mockup, or public dataset
8. Confirm the supervisor and review cadence
9. For the demo specifically: do we simulate a "client system" consuming our raw API, or is the base dashboard enough?
10. How much of the rules engine do we expose as client-editable vs. preset by us?
11. Where does redaction/privacy control live — always on, or a client toggle?

---

*This document consolidates the BRD, Project Brief, Full Summary & Options, and the "What We Offer vs. What Clients Do" discussion into a single reference. References to external companies (Siemens, Protex AI, Gather AI, etc.) reflect publicly available information as of July 2026, for internal team discussion only.*