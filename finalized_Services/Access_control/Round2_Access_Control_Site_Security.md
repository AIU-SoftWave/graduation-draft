# Round 2 — Technical Feasibility Research: Camera-Based Access Control & Site Security

**Scope constraint (per issue):** camera-based only. This problem is researched as an extension of the Worker Location & Zone Detection doc — it reuses the Zone Rule Engine but introduces **identity** and **entry-point integrity** as new technical ingredients that the zones problem did not need.

---

## 1. Problem Definition

**Technical definition:** Given one or more fixed camera feeds covering a site's perimeter and controlled entry points, determine (a) whether a detected person or vehicle is **authorized** to be at that location at that time, and (b) whether the manner of entry itself was legitimate (single authorized entry per credential, entry through a designated point, entry within permitted hours) — using visual input alone, optionally cross-referenced against existing badge/turnstile access-control events.

This decomposes into three sub-problems, each meaningfully different from continuous zone-occupancy detection:
1. **Identity resolution:** determining *who* (or at least *whether a known worker*) is present, as opposed to zones' anonymous "a worker is present."
2. **Entry-event integrity:** detecting breach *events* at a specific point in time and space (tailgating, perimeter climbing, wrong-door entry) rather than continuous dwell-time inside a polygon.
3. **Time-conditioned authorization:** the same physical zone can be "allowed" or "breach" depending on shift schedule, not just spatial position.

## 2. Problem Description

Physical access control on construction/industrial sites is traditionally enforced by badges, turnstiles, and manned gates. These systems reliably answer "was a valid credential presented?" but not "did only one person enter on that credential?", "did anyone bypass the gate entirely?", or "is the person visually consistent with the badge holder?" Camera-based access security automates exactly this gap — passive, continuous verification layered on top of (not replacing) existing access-control hardware.

Value to the industrial sector: reduces reliance on manned gate checks, catches tailgating and perimeter bypass that badge logs alone cannot see, produces an auditable visual record tied to every entry event, and — combined with the zones work — lets "unauthorized person" become a input into the same safety-event pipeline (an unrecognized/unbadged person inside a hazardous zone is both a security and a safety event).

The catch, which is the main thing this research needs to stress-test: unlike zone-breach detection, this problem cannot stay fully anonymous. The moment you ask "is this person allowed here," you are doing some form of identity work, and identity work over camera feeds is a different regulatory and technical category (biometric data) than anonymous detection/tracking.

## 3. Existing Solutions

### 3.1 Two distinct architectures, not one

| Approach | What it does | Identity required? | Regulatory weight |
| :--- | :--- | :--- | :--- |
| **A. Face recognition against enrolled worker gallery** | Detect face → embed → nearest-neighbor match against a database of enrolled worker photos → accept/flag | Yes — full biometric identity | High (biometric/special-category data) |
| **B. Turnstile/badge + camera cross-check (tailgating detection)** | Badge swipe generates an authorized-entry event; camera at the same choke point counts actual bodies crossing in that window; mismatch = flag | No — count only, no identity resolution | Low (no biometric storage) |

### 3.2 Providers
| Provider | What it does | Approach | Notes |
| :--- | :--- | :--- | :--- |
| **Everguard.ai (SafetyNet)** | Sensor fusion incl. CV + RTLS + wearables for site safety/security | Multimodal, not camera-only | Carried over from prior round; relevant since it fuses identity-adjacent signals rather than pure vision |
| **Generic commercial access-control CV vendors (e.g., Genetec, Avigilon, Verkada)** | Tailgating/piggybacking detection at doors, unauthorized-access alerts | Camera + door/turnstile sensor fusion, Option B pattern | Mature in office/commercial security; **not construction-specific** — no confirmed construction-site deployment found in this pass |
| **viAct AI / Intenseye** (from prior rounds) | Zone-breach, PPE — do not currently market face-recognition-based worker identification | Anonymous detection only | Confirms that mainstream construction-safety vendors deliberately avoid identity/biometric features, likely for the compliance reasons below |

**Important finding:** none of the construction-safety vendors already reviewed in this project (viAct, Intenseye, Voxel) market face-recognition-based access control. Tailgating/access-control CV is a mature category, but it lives in the *general commercial/office security* vendor space, not the construction-safety vendor space reviewed so far. This is itself a signal worth carrying forward — it may mean construction sites don't adopt Option A in practice, for reasons this round could not fully confirm.

### 3.3 Likely architecture, either approach
- **Option A:** face detector (RetinaFace/MTCNN, pretrained) → face embedding model (ArcFace/FaceNet-class, pretrained) → cosine-similarity nearest-neighbor search against an enrolled gallery → threshold accept/reject/unknown.
- **Option B:** person detector (YOLO-family, already scoped) + a fixed-choke-point counting logic (line-crossing count within a time window) → compare count to badge-event count from existing access-control system (external integration, not vision).
- Both are pretrained/fine-tunable; no architecture here requires training from scratch, mirroring the pattern from the zones and PPE docs.

## 4. Limitations and Weaknesses

- **PPE occludes the face** — helmets, safety goggles, dust masks are mandatory site equipment and directly degrade face-recognition accuracy. This is a construction-specific failure mode not present in typical face-recognition deployment contexts (offices, airports).
- **Option A requires an enrollment process** — every worker must be photographed and consented before the system has anything to match against; workforce turnover on construction sites (subcontractors, day labor) makes this an ongoing operational burden, not a one-time setup.
- **Option B only covers controlled choke points** — it says nothing about someone bypassing the gate entirely (fence climbing, unmonitored access road), which is a separate perimeter-breach problem.
- **No anonymous middle ground confirmed** — an "unrecognized person" alert (flagging anyone not in the gallery without needing to resolve identity) would reduce compliance burden but no vendor was confirmed in this pass to market this explicitly for construction; it remains an open question rather than a validated pattern.
- **Regulatory burden is structural, not incidental** — Option A is not a "harder model" problem, it is a legal/compliance project layered on top of an easy model.

## 5. Edge Cases and Bottlenecks

- **Face occlusion by required safety equipment** (see above) — the site's own safety rules work against Option A's accuracy.
- **Lighting/angle at entry points** — turnstile/gate cameras are often mounted for badge-reader sightlines, not ideal face-recognition angles; retrofitting camera position may be needed.
- **Tailgating with visually similar people** — two workers in identical PPE crossing close together can be undercounted by a simple body-count line-crossing method (same look-alike-uniform issue flagged in the zones doc's re-ID discussion).
- **Shift-based authorization edge cases** — a worker legitimately staying late or arriving early for a valid reason will be a false positive under naive time-window rules unless exceptions are configurable.
- **Perimeter bypass is invisible to both approaches** — climbing a fence or using an unmonitored access road defeats Option A and Option B equally, since both assume entry happens at a monitored point.

## 6. How Detection Becomes a Security Event

```
[ Per-Camera Person/Face Detection ] (reuses YOLO stack; face detector only if Option A pursued)
              ↓
[ Identity / Count Check at Entry Point ] (Option A: gallery match — Option B: body-count vs. badge-count)
              ↓
[ Authorization Rule Check ] (time-window / zone-permission — reuses Zone Rule Engine from worker-location doc)
              ↓
[ Security Event Generation ] (tailgating flag / unrecognized person / after-hours entry / perimeter breach)
              ↓
[ Alert/Dashboard Dispatch ] (same downstream stack as safety events — can feed the same pipeline)
```

## 7. Adopters

- **Tailgating/access-control CV (Option B pattern):** commercially mature in general commercial/office security (confirmed vendor category), but **no confirmed construction-site-specific deployment** found in this research pass.
- **Face-recognition-based worker access control (Option A):** no confirmed deployment found among the construction-safety vendors already reviewed (viAct, Intenseye, Voxel do not market this feature).
- **Egypt/Middle East:** no evidence found of camera-based access/tailgating security deployed on construction sites regionally in this pass — this needs a dedicated vendor/market search in Round 3, separate from the zone-breach search already done.

## 8. Data, Compute, and Reproducibility

- **Option A (face recognition):** pretrained embedding models (ArcFace, FaceNet) are freely available and require no training from scratch; the real data requirement is the **enrollment dataset** (consented worker photos), which is operational, not a technical dataset problem, and does not exist as an open dataset (nor should it, given biometric sensitivity).
- **Option B (tailgating count):** no new dataset needed at all — reuses the existing person detector/tracker; the "ground truth" comes from the existing badge/access-control system, which is an integration task, not a data-collection task.
- **Compute:** both approaches are lightweight relative to full-site multi-camera re-ID; face embedding extraction at a single choke point is far cheaper than site-wide continuous re-ID matching.

## 9. Feasibility Assessment (broad-perspective)

| Sub-problem | Feasibility | Why |
| :--- | :---: | :--- |
| Tailgating detection via body-count + badge cross-check (Option B) | 🟢 Easy–Medium | Mature pattern elsewhere, no biometric data, reuses existing detector; main gap is confirming construction-specific adoption |
| Time-conditioned zone authorization | 🟢 Easy | Directly reuses the Zone Rule Engine from the worker-location doc; just adds a schedule dimension |
| Face-recognition-based access control (Option A) | 🟡 Medium | Technically mature (pretrained models), but blocked on enrollment logistics, PPE occlusion, and biometric-data compliance — not a modeling problem |
| Perimeter/line-crossing breach (fence climbing, unmonitored road) | 🟡 Not yet scoped | Separate line-crossing-event problem, not researched in depth this round — flagged for Round 3 |

## 10. Verdict

- **Can we reproduce core functionality?** 🟢 Yes for Option B (tailgating/count-check) and time-conditioned zone rules — these reuse pipelines already validated as feasible elsewhere in this project. 🟡 Partially for Option A (face recognition) — the model is easy, but the surrounding compliance/enrollment work is a separate, non-trivial project.
- **Is it too complex to handle?** Not if scoped correctly, and only if Option A is treated as a clearly separate, higher-risk track from Option B.
  - **Phase 1 (low risk):** time-conditioned authorization rules layered on the existing Zone Rule Engine, plus Option B-style tailgating/count-check where badge/turnstile hardware already exists.
  - **Phase 2 (stretch, real risk):** face-recognition-based access control — technically feasible but gated on legal/compliance review (Egypt PDPL, GCC equivalents) and an enrollment workflow, plus the PPE-occlusion problem which has no confirmed vendor solution yet.
  - **Unscoped (deferred to Round 3):** perimeter/fence-line breach detection — a distinct line-crossing-event problem not covered by either option above.
- **Recommendation: 🟢 KEEP for Round 3**, explicitly split into the same low-risk/high-risk phase structure used for the zones doc, with Option A's compliance burden flagged as the primary reason it cannot be scored as simply "feasible" the way the model alone would suggest.

---

## 11. Round 3 — Open Research Questions (flagged, not yet resolved)

1. **Face recognition (Option A) vendor landscape** — which access-control/construction-safety vendors ship enrolled-face-database matching on site cameras (vs. badge/turnstile only), and what accuracy do they report under PPE-heavy conditions?
2. **PPE-vs-face-recognition conflict** — does any vendor document a fallback (partial-face embeddings, gait/body recognition) for helmet/goggle/mask occlusion, or is this use case quietly excluded for site workers?
3. **Turnstile/badge + camera tailgating detection (Option B) vendor landscape** — who sells this specifically for construction/industrial sites (vs. generic office security), and is it sold as a bolt-on to existing access-control hardware or standalone?
4. **Perimeter/line-crossing breach detection** — fence climbing, unauthorized vehicle entry, walking around a checkpoint. Separate literature/vendor search required — this is a line-crossing-event problem, distinct from both zone-dwell (worker-location doc) and count-mismatch (tailgating).
5. **"Unrecognized/unknown person" middle-ground pattern** — is there an industry-named or marketed feature that flags anyone not matching an enrolled gallery without resolving who they are, reducing biometric-compliance burden while retaining the "stranger on site" signal? Confirm whether this exists as a real product pattern or would be a novel design choice on our part.
6. **Egypt/GCC biometric regulation specifics** — confirm exact consent, licensing, and storage requirements under Egypt's Personal Data Protection Law (2020) for face-embedding databases, and equivalent GCC rules (Saudi/UAE) if regional deployment is in scope. Needed before Option A can be scored as genuinely feasible rather than just technically easy.
7. **After-hours/restricted-time access rules** — is this typically bundled into the same rule engine as zone/tailgating rules in existing products, or treated as a separate scheduling layer?
8. **Asset/vehicle security via camera** — unauthorized vehicle entry/exit, equipment leaving site without authorization. Flagged as a possible adjacent sub-problem, not yet scoped in either this doc or the worker-location doc.

---

## 12. References

**Industry / vendor sources**
- viAct AI, Intenseye, Voxel AI — carried over from prior rounds; confirmed to not market face-recognition-based access control.
- Everguard.ai (SafetyNet) — sensor-fusion safety/security platform, carried over from prior round.
- General commercial access-control/tailgating-detection vendor category (Genetec, Avigilon, Verkada) — identified as the home of Option B pattern; construction-specific adoption not yet confirmed, flagged for Round 3.

**Regulatory sources**
- Egypt Personal Data Protection Law No. 151 of 2020 — classifies biometric data as sensitive/special-category data.
- GDPR Art. 9 — biometric data as special category, requiring explicit consent (used as comparison baseline; not directly applicable but commonly referenced by vendors).

**Related internal research**
- Round 2 — Camera-Based Worker Location & Zone Detection (this project) — source of the reused Zone Rule Engine and the anonymous re-ID precedent this doc contrasts against.