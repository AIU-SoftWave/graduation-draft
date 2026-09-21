# Siemens' Business Model & What a "Generic Platform" Version of Our Project Would Look Like

**Companion to:** BRD-2026-Q3-001 and the Project Deep Dive
**Purpose:** Explain the actual business idea behind Siemens' industrial software strategy, then work out what our grad project looks like if we deliberately copy that strategy — generic connectors and swappable modules, not a system wired to one company's business logic.

---

## Table of Contents

1. [Siemens' Business Model, Explained](#1-siemens-business-model-explained)
2. [The Idea Behind It — Why "Generic" Is the Business Strategy](#2-the-idea-behind-it--why-generic-is-the-business-strategy)
3. [What Siemens Deliberately Does *Not* Do](#3-what-siemens-deliberately-does-not-do)
4. [Translating This Into Our Grad Project](#4-translating-this-into-our-grad-project)
5. [What Our System Would Actually Look Like](#5-what-our-system-would-actually-look-like)
6. [What Changes vs. Our Original BRD](#6-what-changes-vs-our-original-brd)
7. [If This Were a Real Business, Not Just a Grad Project](#7-if-this-were-a-real-business-not-just-a-grad-project)
8. [Trade-offs — Is "Generic" Actually the Right Call for a Grad Timeline?](#8-trade-offs--is-generic-actually-the-right-call-for-a-grad-timeline)
9. [Summary](#9-summary)

---

## 1. Siemens' Business Model, Explained

Siemens' industrial software business isn't organized around selling individual finished products to individual customers one at a time. It's organized around a **platform**, called **Siemens Xcelerator**, and the business model is platform economics, not product sales.

### 1.1 What Xcelerator actually is

Siemens describes Xcelerator as having three parts working together: a curated portfolio of Siemens' own software/hardware, a partner ecosystem of outside vendors building compatible add-ons, and a marketplace where customers discover and combine both. The explicit goal is to make Siemens' technology "easier, faster and more scalable" to adopt — for companies of any size, not just large industrial customers.

### 1.2 The revenue shift that explains why

The most telling detail is *how* Siemens is being paid now versus before. The company has been deliberately moving away from one-time software license sales toward **Software-as-a-Service (SaaS)**, tracked as **Annual Recurring Revenue (ARR)** — the same subscription-revenue model used by companies like Salesforce or Adobe, not the traditional "buy a perpetual license" model industrial software used to run on. By early 2022 cloud-related ARR had already passed $200 million and was accelerating quarter over quarter.

That shift matters because it changes what Siemens is actually optimizing for. A one-time license sale rewards closing the biggest possible individual deal. A subscription/platform model rewards **reach** — getting as many customers as possible onto the platform and keeping them there, because the money comes from ongoing usage, not a single transaction. That's the actual business logic behind why Siemens builds generic infrastructure instead of bespoke, one-off systems: bespoke doesn't scale into recurring revenue across thousands of customers, generic does.

### 1.3 Who they're actually chasing

The platform strategy explicitly targets a segment Siemens historically underserved: **small and mid-sized businesses.** By fiscal year 2022, roughly 3,100 companies were already using Siemens' newer SaaS offerings, and about three-quarters of them were SMEs, with a majority being entirely new Siemens customers rather than existing large accounts moving to a new billing model. In other words, the "generic, plug-and-play platform" approach isn't just a technical convenience — it's the mechanism Siemens is using to open up a customer segment (SMEs) that a traditional, expensive, bespoke-integration sales model could never reach profitably.

### 1.4 How the pieces make money together

- **The core platform** (Industrial Edge, Insights Hub, Xcelerator itself) is what Siemens sells directly, typically as a subscription.
- **The partner ecosystem** (companies like 36Zero Vision, MVTec, and Basler for machine vision) sell their own specialized capability *through* the platform — Siemens doesn't have to build every vision model itself, and in return the platform becomes more valuable to customers because more capability is available on it, which pulls in more customers, which attracts more partners. That loop is the actual engine of a platform business.
- **The marketplace** is the discovery layer that makes the ecosystem findable and (per Siemens' own framing) cuts the marketing and transaction costs of connecting a vendor with a buyer, compared to each partner having to sell independently.

---

## 2. The Idea Behind It — Why "Generic" Is the Business Strategy

Strip away the branding and the core idea is simple: **build the boring, universal 80% once, and let specialists (or the customer's own team) handle the specific 20%.**

The boring universal 80%, for Siemens, is: getting data off a sensor or camera reliably, translating it into one consistent data format regardless of source, running inference near the device for speed, and giving operators a place to see the results. Every factory needs that, regardless of what they manufacture or which ERP they run. Building it once and selling it to everyone is a far better business than custom-building it fresh for every customer.

The specific 20% — a particular company's ERP quirks, their exact approval workflows, their proprietary business rules — is different for every customer, expensive to build correctly, and doesn't reuse well from one customer to the next. Siemens deliberately **does not** try to own that part (see Section 3). They sell the platform that makes the specific part easier for someone else — a systems integrator, a partner, or the customer's own IT team — to build.

This is the same "generic connector, not bespoke integration" distinction you already put your finger on earlier: the connector is a product Siemens can sell a thousand times over. Custom ERP logic is a project only that one customer needs, and only that one customer would pay for.

---

## 3. What Siemens Deliberately Does *Not* Do

To make the "generic" strategy concrete, here's what falls outside Siemens' actual offering, based on how the platform is described:

- **They don't study a specific customer's ERP schema or business rules.** The Industrial Information Hub maps data into *one consistent semantic model* — a standard shape, not a shape customized to one company's internal logic.
- **They don't write a specific customer's approval workflows or purchasing logic.** That's exactly the "bespoke 20%" a systems integrator or the customer's own team builds on top of the generic connector.
- **They don't guarantee the platform works out of the box for every workflow.** The partner ecosystem exists precisely because Siemens can't (and doesn't try to) build every specialized capability — machine vision, quality inspection — themselves; they leave room for partners to fill those gaps.

This is the real lesson for us: a platform company's value isn't "we solved integration." It's "we made the generic 80% good enough that the remaining 20% is small, well-defined, and someone else's tractable problem."

---

## 4. Translating This Into Our Grad Project

If we deliberately copy this strategy, the core design decision is: **build our system as a generic detection-and-alerting platform, not as a system wired to one specific facility's rules.**

Concretely, that means separating our project into the same two layers Siemens separates theirs into:

| Layer | Siemens' version | Our version |
|---|---|---|
| **Generic core (we build this)** | Edge inference, Vision Connector, Information Hub's common data model, dashboard framework | Camera ingestion, person/object detection, a standard event schema, a dashboard that reads config instead of hardcoded rules |
| **Specific configuration (a "customer" supplies this)** | A partner's vision model, a customer's ERP mapping, their specific workflows | Zone definitions, which rule types are active (PPE vs. intrusion), alert thresholds, facility-specific labels |
| **Specialized add-ons (partners/others build this)** | 36Zero Vision, MVTec, Basler's vision modules | A second detection module (e.g., inventory counting) built later, by us or theoretically by someone else, using our event pipeline |

The key discipline this forces on us: **nothing facility-specific should be hardcoded into the detection or dashboard code.** If "Zone A is the loading dock" is a string literal buried in a Python file, we've built a bespoke system, not a generic one — and we've failed the actual design principle we're trying to demonstrate.

---

## 5. What Our System Would Actually Look Like

### 5.1 The generic core

- **Detection service:** takes a camera stream in, runs person/object detection, outputs raw detections (bounding box, class, confidence, timestamp) in one fixed format — this part knows nothing about "zones" or "rules," only "what did I see and where."
- **Event schema:** a small, stable, documented format every downstream piece agrees to — something like `{ type, zone_id, timestamp, confidence, metadata }`. This is our equivalent of Siemens' Information Hub semantic model. Design this *first*, before writing detection or dashboard code, because everything else depends on it staying stable.
- **Rules engine:** a configuration-driven layer that turns raw detections into events using rules that are *data*, not code — e.g., a JSON/YAML file defining "if a person is inside polygon X between 6pm–6am, emit an `unauthorized_entry` event." Swapping in a PPE rule means adding a new rule definition, not writing new core code.
- **Dashboard:** subscribes to the event stream and renders whatever event types exist — it shouldn't need to be told in code "here's what a PPE violation looks like" versus "here's what an intrusion looks like." It renders generically based on event metadata (type, severity, zone), the same way a Siemens Insights Hub dashboard doesn't need custom code for every customer's specific KPI.

### 5.2 The "specific configuration" layer

This is where a real facility's details live, entirely outside code:

- Zone polygons, drawn or entered per facility.
- Which rule types are enabled (a small warehouse might only want intrusion alerts; a factory floor might want PPE rules too).
- Alert routing/thresholds (who gets notified, how sensitive the trigger is).

If we build this correctly, **switching our demo from "warehouse" to "factory floor" should be a configuration change, not a code change** — that's the actual proof-of-concept for the whole "generic platform" idea, and it's a genuinely strong thing to demonstrate live in a defense.

### 5.3 The "specialized module" layer

This is where new detection capability plugs in without touching the core:

- A PPE classifier that consumes person-detections and adds a `ppe_status` field.
- An inventory-counting module that consumes detections crossing a zone boundary and emits count events.
- Hypothetically, someone else's model entirely — since the contract is just "emit events in our schema," a specialized module doesn't need to be built by the same person or even understand how the dashboard works.

---

## 6. What Changes vs. Our Original BRD

The BRD's current draft treats the six candidate features as a flat list to choose from. The generic-platform framing changes *how* we build whichever ones we choose:

- **BR-001 (detect/classify)** stays the same, but its output format becomes a first-class design artifact (the event schema), not an implementation detail.
- **BR-002 (real-time alerts)** stops being "hardcoded alert logic" and becomes "a rules engine reading configuration" — more upfront design work, but it's what makes the system demonstrably generic.
- **BR-004 (dashboard)** stops being "a dashboard for our specific demo facility" and becomes "a dashboard that renders whatever events exist" — a stronger, more defensible engineering claim for a grad project than a one-off UI.
- **Out-of-scope items (Section 4 of the Deep Dive)** don't change, but the *reasoning* for excluding ERP/WMS integration gets sharper: we're not excluding it because it's generically hard, we're excluding it because it's specifically the bespoke, customer-specific 20% that even Siemens doesn't try to own — a much stronger thing to say to a supervisor than "we ran out of time."

---

## 7. If This Were a Real Business, Not Just a Grad Project

Not required for the BRD, but worth understanding since it's the whole reason the generic strategy exists for Siemens in the first place: platform businesses make money differently than project-based businesses, and it explains *why* a generic architecture would matter beyond the academic exercise.

- **A bespoke, per-facility system** (build custom integration for Warehouse A, then again from scratch for Warehouse B) doesn't scale — each new customer costs roughly as much engineering effort as the last one.
- **A generic platform with a configuration layer** scales much better — the second, third, and hundredth customer mostly just need configuration (zones, rules) rather than new engineering, the same reason Siemens can profitably serve small/mid-sized customers it couldn't reach with a fully bespoke sales model.
- If we ever wanted to pitch this beyond the classroom, the generic-platform version is the one with an actual path to more than one customer without linearly scaling the engineering team — which is the same insight that drove Siemens toward Xcelerator and SaaS pricing in the first place, and it's the same reason focused competitors like Protex AI are built as a configurable rules engine over a shared detection pipeline (see the Deep Dive, Section 6.1) rather than a bespoke build per client.

---

## 8. Trade-offs — Is "Generic" Actually the Right Call for a Grad Timeline?

Worth being honest about this, since it's easy to over-engineer a student project chasing an enterprise pattern:

**Arguments for building it generically anyway:**
- It's not actually more work if you design the event schema and config layer *first* — it's more work if you bolt it on after building something hardcoded.
- It makes the demo more impressive (live zone reconfiguration, switching rule sets without redeploying code) for roughly the same effort as a hardcoded version.
- It gives the team a clean division of labor: the AI person only needs to honor a stable output contract, and the software team can build against a mocked version of it starting day one (this was already the plan from our earlier "1 AI, 5 software" discussion).

**Arguments for not over-investing in it:**
- A grad project demo only needs to prove the concept once, on one facility — the "config not code" discipline matters more as a design *principle* to articulate in your defense than as something you need five different configured facilities to prove.
- Don't let the abstraction layer become its own project. A minimal, clean event schema and a basic rules file are enough to make the point — a full plugin-marketplace architecture is not necessary and would eat time better spent on detection accuracy.

**The practical middle ground:** build the generic core and config layer for real (it's genuinely not much extra work if done from the start), but don't build actual "modularity" infrastructure beyond what's needed to demo it — e.g., a JSON rules file you edit by hand is enough; you don't need a UI for editing rules unless you have spare time.

---

## 9. Summary

Siemens' business isn't selling finished, customer-specific systems — it's selling a generic platform (Industrial Edge, Insights Hub, Xcelerator) that handles the universal 80% of the problem, priced as a scalable subscription, and deliberately leaves the customer-specific 20% (ERP quirks, business rules) to partners or the customer's own team. That's *why* the "generic connector, not bespoke integration" pattern exists — it's not a technical limitation, it's the business model.

Mimicking that for our grad project means designing a stable, facility-agnostic event schema and a configuration-driven rules/zone layer *before* writing detection or dashboard code, so that our system's "customer-specific" parts (which facility, which zones, which rules) are data, not code. Done right, this costs little extra effort, makes for a stronger demo, and gives us a genuinely defensible architectural story — "we built the generic 80% the way Siemens does, and left the bespoke 20% as configuration, not hardcoded logic."

---

*This document reflects publicly available information about Siemens' business strategy as of July 2026, for internal team discussion only — not a verified or complete account of Siemens' financials or strategy.*