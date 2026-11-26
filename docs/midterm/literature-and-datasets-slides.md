# Literature Review & Datasets — Slide Content + Speaker Notes

*Companion to the GP1 midterm presentation (Slides 10 and 13). Slide content = what goes on the slide (≤50% text). Speaker notes = what you say (~60–80 seconds each).*

---

## SLIDE 10 — Literature Review: A 4-Round Research Funnel

### Slide content

**Title: From Industry Scan to Locked Methodology — 4 Research Rounds**

```
R1 ✅            R2 ✅                R3 🔵 (current)        R4 ⬜ (next)
Industry    →    Filtering to 11  →   Business + technical  →   Per-service
scan             camera services      overview + factory        literature review
                                      tour → MVP locked
```

- **R1 — Explore the idea space:** analyzed **9 smart-factory categories** (worker safety, predictive maintenance, visual quality inspection, MES/OEE, energy, digital twin, robotics, connected worker, industrial edge) — ranked by buildability, demoability, market validation → **worker-safety AI camera monitoring ranked #1**
- **R2 — Filter to camera-based services:** thermal-camera services explored and **filtered out — scope locked to RGB-only**; output: **11 per-service feasibility studies**, one fixed template (problem scope → provider survey → architecture → models & data → compute → edge cases → Egypt/MENA → verdict); scored e.g. zone enforcement **92/100**, agentic layer **93/100**
- **R3 — Shape the project (current):** abstraction layers + full pipeline design; **Protex as platform case study**; Egypt/MENA/Europe market landscape; **factory tour → MVP = 4 services** (access control, housekeeping, fire detection, risk dashboard)
- **R4 — Per-service literature (next):** papers + architectures per MVP service → final technical decisions feeding implementation
- **Inclusion criteria (all rounds):** camera-only RGB · public dataset must exist · academic-team compute · evidence-backed sources · Egypt/MENA relevance

*(Visual: funnel diagram, 3 stages, with counts)*

### Speaker notes

> Our methodology wasn't picked from a paper — it was *survived into*. We ran four research rounds, each one filtering with evidence.
>
> **Round 1** explored the whole smart-factory industry — not surveillance yet, not cameras yet. We broke the industry into nine categories — predictive maintenance, visual quality inspection, digital twins, energy management, worker safety, and more — and scored each on buildability, demoability, and market validation. Worker-safety camera monitoring ranked first: cheapest to build, easiest to demo, and backed by real companies like Protex, Voxel, and viAct.
>
> **Round 2** filtered that down to eleven camera-based services. We explored thermal-camera approaches and deliberately filtered them out — locking the scope to normal RGB cameras only. Each of the eleven services got a full feasibility study with the same template — problem scope, provider survey, architecture, models and data, compute, edge cases, Egypt context, and a scored verdict — like zone enforcement at 92 out of 100.
>
> **Round 3 — the current round** — shaped the project: we defined our abstraction layers and the full pipeline, studied how Protex operates as a platform case study, mapped the Egyptian and MENA market, and visited a real factory — which gave us our MVP: access control, housekeeping, fire detection, and the risk dashboard.
>
> **Round 4, next,** is a per-service literature review — reading the papers behind each MVP service to lock the final technical decisions before implementation.
>
> Through all four rounds, the same inclusion criteria applied: camera-only, public dataset must exist, must run on academic hardware, and every claim must be evidence-backed. So the methodology you see is not an opinion — it's what survived the filter.

---

## SLIDE 13 — Data & Pipeline: Preprocessing, Flow & Datasets

### Slide content

**Title: From Camera Feed to Safety Event**

**The pipeline (one horizontal flow):**

```
RTSP/H.264 feed → decode & frame-sample → preprocess → YOLO (shared, fine-tuned)
  → ByteTrack → polygon-zone rules (Shapely) → dwell/debounce filter → event schema
  → event API → alerts + risk dashboard
```

**Preprocessing needed:**

- **Decode & downsample** — H.264/RTSP → frames at reduced FPS (detection doesn't need 30 FPS; dwell rules need *seconds*, not frames)
- **Resize / letterbox to 640×640** + pixel normalization — the model's expected input
- **Zone masking (ROI)** — only analyze configured polygons; cuts compute and false positives
- **Training-time augmentation** — mosaic, HSV shifts, blur + low-light simulation to mimic factory CCTV
- (Optional) **lens undistortion** for wide-angle cameras before zone geometry

**Datasets feeding the pipeline:**

| Stage in pipeline | Dataset | Role |
|---|---|---|
| PPE detection head | **SH17** [1] — 8,099 imgs / 75,994 instances / 17 classes | Primary baseline (manufacturing domain) |
| PPE augmentation | CHV [2], 11k construction set [3] | Real-site diversity |
| Person / vehicle backbone | COCO-family | Pretrained backbone → fine-tune |
| Fire / smoke head | public fire–smoke sets (Round 4 selection) | Highest-risk — validated first |
| All services | **Factory-frame fine-tune set** | Closes the web-photo → CCTV gap |

**Choice line on slide:** *SH17 as primary PPE baseline — manufacturing domain ✓ 17-class coverage ✓ reproducible (labels + weights + benchmark) ✓ — fine-tuned on target-factory frames; fire/smoke selection deferred, validated first (risk-driven).*

### Speaker notes

> Before talking about training, here's how a camera feed becomes a safety event in our system.
>
> The pipeline is: the RTSP stream is decoded and frame-sampled — we don't need all thirty frames per second, our rules work in seconds, not frames. Frames are resized and normalized to the model's input, and we only analyze inside configured zone polygons, which cuts compute and false positives. Then the shared YOLO detector runs, ByteTrack keeps identities across frames, the rules engine applies zones with dwell and debounce filtering, and every confirmed violation becomes a structured event with a timestamp, camera, zone, and evidence clip.
>
> On preprocessing for *training*, we use standard YOLO augmentation — mosaic, color shifts — plus blur and low-light simulation to mimic real factory CCTV, because that's the gap between public datasets and the real factory floor.
>
> For datasets: our primary PPE baseline is **SH17** — the only major public dataset collected from *manufacturing* environments, with seventy-six thousand annotated instances across seventeen classes, YOLO-format labels, and pretrained weights, so we're reproducible from day one. Construction datasets like CHV add real-site diversity, COCO-class weights give us the person-vehicle backbone, and fire-smoke sets are still being selected in Round 4 because that's our highest-risk class. And critically — all of this gets **fine-tuned on frames from our target factory**, which is what closes the gap between lab data and real CCTV.
>
> The point of this slide: every service shares this one pipeline — the only thing that changes per service is which dataset trains the head and which rules are configured.

---

## References (for the slide footer or references slide)

1. Ahmad, H.M., Rahimi, A., "SH17: A Dataset for Human Safety and Personal Protective Equipment Detection in Manufacturing Industry," *Journal of Safety Science and Resilience*, 6(2), 175–185, 2025. doi:10.1016/j.jnlssr.2024.09.002 — dataset: github.com/ahmadmughees/sh17dataset
2. Wang, Z., Wu, Y., Yang, L., Thirunavukarasu, A., Evison, C., Zhao, Y., "Fast Personal Protective Equipment Detection for Real Construction Sites Using Deep Learning Approaches," *Sensors*, 21(10):3478, 2021. doi:10.3390/s21103478
3. Lo, J.-H., Lin, L.-K., Hung, C.-C., "Real-Time Personal Protective Equipment Compliance Detection Based on Deep Learning Algorithm," *Sustainability*, 15(1):391, 2023. doi:10.3390/su15010391
4. Jocher, G. et al., *Ultralytics YOLOv8*, 2023 — github.com/ultralytics
5. Zhang, Y. et al., "ByteTrack: Multi-Object Tracking by Associating Every Detection Box," *ECCV*, 2022.
6. Provider architectures: Protex AI (protex.ai) · Voxel (voxelai.com) · viAct (viact.ai)
7. National Safety Council, *Injury Facts — Work Injury Costs* · Liberty Mutual *Workplace Safety Index 2026* · CAPMAS *Annual Bulletin of Work Injuries Statistics 2024*

## Design tips

- Keep verdict/stage columns colored (❌ red / ✅ green / 🔵 current / ⬜ next)
- The funnel (Slide 10) and pipeline (Slide 13) as images, not text blocks
- Say the "choice" sentences out loud — don't write long justifications on the slide
- Narrative lock: Slide 10 ends at "R4 will finalize per-service technical decisions" → Slide 13 shows exactly what those decisions operate on
