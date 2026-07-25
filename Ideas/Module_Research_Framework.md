# Module Feasibility Research Framework

**Purpose:** A single, repeatable process every team member runs on their assigned module, so results come back comparable — not sixteen different levels of depth and format.
**Output of this process:** an updated verdict (in / stretch / cut) for each module in the BRD, backed by actual evidence instead of gut feel.

---

## How This Works

1. Each module gets **one researcher** (assignment table below).
2. Every researcher answers the **same six questions**, in the same order, for their module.
3. Everyone fills the same **Research Log table** (Section 3) — one row per module — so results sit side by side in one place.
4. The team reconvenes, compares rows, and updates the BRD's MVP table (Section 3.1) based on what actually came back — not what was assumed on day one.

**Timebox:** give this 2–3 days per person, not longer. This is a feasibility scan, not the actual build — the goal is a go/no-go signal, not a finished dataset.

---

## 1. Module Assignments

| Module | BRD ref | Suggested researcher | Why them |
|---|---|---|---|
| Person/vehicle detection (core) | BR-001 | AI person | Owns the model either way |
| Intrusion alerts | BR-002, BR-007 | AI person or a software member comfortable with CV | Needs to understand tracking + zone logic together |
| PPE / safety compliance | BR-008 | AI person (or a second person, in parallel, if bandwidth allows) | Highest-uncertainty module — worth two sets of eyes if possible |
| Central dashboard | BR-004 | Software member 1 | Pure frontend/software research |
| Event schema + config-driven rules | BR-003, BR-006 | Software member 2 | Needs to think about how every other module plugs in |
| Raw event API | BR-005 | Software member 2 or 3 | Pairs naturally with schema research |
| Flow analytics (stretch) | — | Software member 3 or 4 | Lowest-priority — only research if time allows after the above |

*Adjust names to your actual team — the point is one clear owner per row, not shared ambiguous ownership.*

---

## 2. The Six Questions (ask these for every module, no exceptions)

### Q1 — What exactly are we claiming this module does?
Restate the module's scope in one sentence, pulling directly from the BRD requirement it maps to. If you can't state it in one sentence, the scope itself isn't defined yet — flag that before researching anything else.

### Q2 — Is there existing data for this, and how good is it really?
- Search **Roboflow Universe**, **Kaggle**, **Papers with Code**, and **HuggingFace Datasets** for anything matching your module (e.g., "hard hat detection dataset," "warehouse person detection," "restricted zone intrusion").
- For each candidate dataset found, record: size (image/video count), label quality (are boxes accurate? is it labeled for *your* classes, not just adjacent ones?), license (can we legally use/publish it in an academic project?), and how close the environment is to our target vertical (warehouse lighting, camera angle, clutter) vs. something like a construction site or generic street scene.
- If nothing usable exists: can we generate our own data (phone footage, lab mockup, synthetic augmentation)? Estimate how many labeled examples we'd realistically need and how long that labeling would take one person.

### Q3 — Does a pretrained model already solve most of this?
- Check whether a general-purpose model (YOLOv8/v11, existing PPE-detection checkpoints, existing pose-estimation models like MediaPipe for fall/PPE-adjacent tasks) gets us most of the way with zero or light fine-tuning.
- If yes: the module's real cost is *integration*, not *training* — this changes the effort estimate a lot.
- If no: are we training from scratch, or fine-tuning a pretrained backbone? Fine-tuning is almost always the right answer for a project this size — flag it clearly if your research suggests otherwise.

### Q4 — Has someone already built this commercially, and what does that tell us?
- Check the competitors already in our BRD references (Protex AI, Gather AI, Cognex, etc.) and search for 1–2 more specific to your exact module if relevant.
- What does their existence/non-existence tell us? (e.g., if three companies sell PPE detection as a mature product, the underlying CV problem is solved territory — our risk is mostly in our own execution, not in whether it's *possible*.)

### Q5 — What's the realistic effort, revised?
Using what you found in Q2–Q4, give a revised effort estimate: **Low / Medium / Medium-High / High**, plus one sentence on what's actually driving that number (data scarcity? labeling time? model complexity? pure integration work?). This directly updates the BRD's MVP table.

### Q6 — Your verdict: In, Stretch, or Cut — and your confidence in that verdict
- One of: **In (build for real)** / **Stretch (build if time allows)** / **Cut (not worth it given findings)**.
- Confidence: **High / Medium / Low** — be honest here. "Low confidence, in" is a useful signal for the team to double-check before the whole plan depends on it.

---

## 3. Research Log — One Row Per Module

Fill this in as you go; bring the completed table to the team meeting.

| Module | Researcher | Data found (source + quality) | Pretrained model available? | Commercial precedent? | Revised effort | Verdict | Confidence |
|---|---|---|---|---|---|---|---|
| Person/vehicle detection | | | | | | | |
| Intrusion alerts | | | | | | | |
| PPE / safety compliance | | | | | | | |
| Central dashboard | | | | | | | |
| Event schema + config rules | | | | | | | |
| Raw event API | | | | | | | |
| Flow analytics | | | | | | | |

---

## 4. Module-Specific Starting Points

A few concrete leads so nobody starts from a blank search bar — treat these as a first pass, not the final answer.

**Person/vehicle detection**
- Pretrained: YOLOv8/v11 (COCO-pretrained) already detects "person" and common vehicle classes out of the box.
- Datasets to check: COCO, existing warehouse/retail surveillance datasets on Roboflow Universe.
- Key open question: does a COCO-pretrained model perform well enough on *our actual camera footage* (angle, lighting, resolution), or does it need fine-tuning on footage from our specific test environment?

**Intrusion alerts**
- This is less a data problem, more a tracking + geometry problem: person detection + a tracker (ByteTrack) + a point-in-polygon check against a configured zone.
- Key open question: how stable is tracking across occlusion (people briefly hidden behind shelving/pallets) — a false "exit and re-entry" could cause duplicate/missed alerts.

**PPE / safety compliance (stretch)**
- Datasets to check: several hard-hat/PPE datasets exist publicly on Roboflow Universe and Kaggle (search "hard hat detection," "construction PPE dataset," "safety vest detection").
- Key open question: do these datasets match *our* vertical (warehouse) or are they construction-site-specific — and how much would that domain gap hurt real-world accuracy on our own footage?

**Central dashboard**
- This is a build-feasibility question, not a data one: what's the simplest real-time stack that shows live alerts without over-engineering (e.g., a lightweight web frontend + WebSocket/polling against the event log)?
- Key open question: do we need true real-time push, or is short-interval polling good enough for a grad demo?

**Event schema + config-driven rules**
- Research existing event-schema conventions for inspiration (e.g., the CloudEvents spec, or how Siemens' Information Hub structures its unified event model) rather than inventing a schema from nothing.
- Key open question: what's the minimum field set every module actually needs (type, zone_id, timestamp, confidence, metadata), and is anything in our current draft schema already overspecified?

**Raw event API**
- Key open question: REST polling vs. webhook push — which is actually simpler to demo convincingly in the time we have, given nobody has a real external client system to push to yet?

**Flow analytics (stretch)**
- Nearly free once tracking works — the main research question is just: do we have (or can we simulate) enough multi-person footage to make a heatmap/dwell-time visualization look meaningful, rather than sparse and unconvincing?

---

## 5. What Happens After Research

Bring the filled-in Research Log to the next team meeting. For each module:
- If verdict = **Cut**, move it explicitly into the BRD's Out-of-Scope table (Section 3.2), with the researcher's one-line reasoning attached — not silently dropped.
- If verdict = **In** or **Stretch** with **Low confidence**, flag it for a follow-up spike (a very short, timeboxed proof-of-concept) before fully committing engineering time.
- Update the BRD's MVP table (Section 3.1) and the Master Overview's Service Menu (Section 9) to match what was actually found — these documents should reflect evidence, not the original guesses.

---
*Companion process document to BRD-2026-Q3-001 and the Project Master Overview. Use alongside both — this framework doesn't replace either, it's the process for generating the evidence that keeps them accurate.*
