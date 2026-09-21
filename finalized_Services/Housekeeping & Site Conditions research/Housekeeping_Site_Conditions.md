# [Project / house keeping]

---

## 1. Problem Definition (Formal / Textbook Description)

Housekeeping and site-condition monitoring is the task of determining, from visual observations of a workspace, whether the current physical state of a zone deviates from its expected or desired state in ways that indicate clutter, disorganization, or hazard (unstably stacked materials, blocked pathways, misplaced objects). Formally, given an image or video stream of a monitored zone at time t, the task is to classify or localize deviations between the observed state and a reference/expected state, and to categorize each deviation according to its severity ranging from normal operational variation to safety-critical hazard.

---

## 2. Problem Description & Industrial Motivation

mian issue here is factories used to manual inspection but alone manual inspection on the different
zones of the factory doesn't catch every thing which could cause , blocked time workers on the next shift

distingushing between normal mess or excess in material and areal hazard will be an issue

detecting early with speed action is missing (because of perioridic inspections)

---

## 3. Existing Solutions & State-of-the-Art (SOTA) Analysis

-general pattern

- Across the factories, the common solving pattern is: retrofit existing CCTV rather than requiring new hardware, apply a pretrained object detector to identify predefined hazard classes, let the client configure zone-specific rules, and issue rule-violation alerts to a dashboard. None of the surveyed vendors grade severity detection is binary (violation / no violation).

## protex ai

-it uses the cctv camera infrastructure that already exists in the factory to data streaming and processing
-custom rule builder you can create to suit your case and you define these rules by the type of hazard you want to detect
-what is configured is the event feed (source of the vision),dashboard,reports
-case studies shows different outcomes "bendix commercial vehicle systems : 84 percent reduction in targeted behaviours"
-detection categories are : spills, clutter and obstructions in walkways/aisles/emergency exits, improper storage where materials
aren't stacked or stored properly, and waste accumulation

---

## 4. Limitations and Weaknesses of Existing Solutions

- you can't determine the severity of the hazard
- doesn't tell how it deals with scalability , tracking trends

---

## 5. Edge Cases, Bottlenecks & Mitigation Strategies

1-lighting changes -> result of detector trained on day time conditions

- mitigation strategy: training with different lighting in mind for night zones
  2-the camera not being able to see the zone clearly -> may lead to a false positive , negative and miss the a real hazard , normal site
- mitigation strategy: adding confidence/ visibility flag so it doesn't classify when view is being blocked
  3-new object that wasn't in the train data set -> detector fails or output a missclassification
- mitigation strategy:periodicly retraining pipeline fall back when unfamiliar object is identified to be routed to human review
  4-the degree of severity -> there is no baseline to for you to check and compare to it
- mitigation strategy:define measearable severity criteria(hight , path-width blocked)
  5-scalability across the zones -> compute cost and false alert volume grow with camera count
- mitigation strategy: edge inference to reduce central compute load(this is Protex/Voxel way )
  -Each edge case above corresponds to a specific false-positive or false-negative mechanism: lighting changes and occlusion primarily drive false negatives
  -Distinguishing which failure mode a given edge case produces matters because the mitigation differs
  -false negatives need better sensing/confidence handling, false positives need better baseline/threshold calibration.

---

## 6. Industrial Adoption & Market Landscape

-"Voxel AI's industry analysis cites the AI safety monitoring market at $2.48B in 2024, projected to reach $29.82B by 2033"
-Bendix Commercial Vehicle Systems, Cummins, General Motors, DHL, Marks & Spencer, a UK packaging manufacturer a global food distributor
-Egypt is explicitly named alongside Saudi Arabia, the UAE, and South Africa as a country aggressively investing in automation to diversify its economy and modernize manufacturing.
-Adoption is currently concentrated in oil & gas, mining, and large-scale manufacturing, driven mostly by government-level AI strategies

---

## 7. Our Proposed System & Reproduction Plan (Internal Feasibility)

-overview

- the system is a module inside factory how does it work it takes it is input data from
  normal factory cameras that shows 2,3 zones from this data is being trained on judging the current one based on comparing it with the desired version when a negative scenario occurs an alert is being sent to the dashboard of the operator to alert him of this hazard and it is serverity to act , or it can sent alert for a worker to go their directly and solve the issue based on it is category.
-
- **Capture** camera feed (staged/self-captured footage per your scope) → frame sampled at fixed interval.
- **Detection** YOLO26 (fine-tuned) identifies objects/regions relevant to each hazard class (materials, obstructions, spill regions) within the frame.
- **State comparison** detected object layout for the zone is compared against the stored reference/desiredstate baseline for that zone type.
- **Deviation classification** if a deviation is found, it's categorized into one of your defined hazard classes (spill / zone violation / obstruction).
- **Severity scoring** rule-based logic (% of walkway width blocked, proximity to exit) converts the classified deviation into a severity tier.
- **Event generation** this is the exact moment a detection becomes a _safety event_: severity tier + hazard class + zone + timestamp gets packaged into an alert object.
- **Routing** — low/medium severity → dashboard log for operator review; high severity → direct alert push (e.g., simulated notification) for immediate worker action.

-scope definition

- 3 zones
- - Zone type 1: a walkway/aisle (tests obstruction detection)
- Zone type 2: a material staging/storage area
- Zone type 3: an area near an emergency exit or equipment
- hazards : spills ,zone violattion, obstructions
- it will not be tested against real cctv infrastructure cameras if you think of anything else put it

-Technical Approach:

- model : YOLO26 what do you think of this pretrianed model
- data set : can it be used or no COCO / do we need to make our own data set or just make the tests?
- apply the severity using a rule based approach at first till finding a more
  stable solution
  -YOLO26's nano/small variants are explicitly optimized for CPU/edge inference an 8GB+ VRAM card

Feasibility justification:

- risk factors -> new object that wasn't in the train data set,the camera not being able to see the zone clearly : i don't have a fall back plan

-what can be added :

- multi-camera/multi-zone fusion
- trend tracking (analyzing the pattern of the data collecting in the factory)
- integrating with alerting channel

## refrences

https://www.protex.ai/safety/housekeeping
https://www.viact.ai/post/computer-vision-in-manufacturing-complete-guide
https://www.bendix.com/en/
