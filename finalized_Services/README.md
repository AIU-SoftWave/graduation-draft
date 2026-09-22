# Finalized Services — Executive Summaries

Quick-glance overview of each Round 2 service research document. Full details live in each service's directory. Shared approach across all CV services: **RTSP camera → fine-tuned YOLO detector → ByteTrack → zone/rules engine → events → alerts + dashboard** (pretrained + fine-tune only; never train from scratch).

| # | Service | One-Liner | Feasibility | Status |
|---|---------|-----------|-------------|--------|
| 1 | **PPE Compliance** | Detect missing helmet/vest/gloves/boots/glasses per person on existing cameras; bottleneck is person↔PPE association, not detection. | 🟢 Strong data (SH17, Construction-PPE, CHVG) | Finalized |
| 2 | **Danger / Restricted Zone** | Point-in-polygon zone-breach detection with dwell/debounce filtering — geometry only, no dedicated model needed. | 🟢 **92/100** — cheapest & strongest candidate | Finalized |
| 3 | **Worker Location & Zones** | Where workers are vs. defined zones (camera-only); single-camera easy, cross-camera re-ID is research-heavy Phase 2. | 🟡 Phase 1 feasible; Phase 2 hard | Finalized |
| 4 | **Access Control & Security** | Tailgating + badge-count check (Option B, low-risk); face recognition (Option A) blocked by PPE occlusion + Egypt biometric law. | 🟡 Option B feasible; A blocked | Finalized |
| 5 | **Work at Height / Fall Protection** | Harness worn?, at-height?, fall/suspension events; perception reproducible, tie-off attachment verification unsolved by vision alone. | 🟡 77/100 — keep with scope reduction | Finalized |
| 6 | **Fire, Smoke & Proximity** | RGB-only flame/smoke segmentation + worker–machine proximity; YOLOv11-seg + ByteTrack + Shapely, edge target <100 ms. | 🟢 Feasible on standard RGB | Finalized |
| 7 | **Housekeeping & Site Conditions** | Spills, blocked aisles, improper stacking via rule-based severity scoring; less mature research doc. | 🟡 Less mature; heuristic-first | Finalized |
| 8 | **Agentic AI Chatbot Layer** | RAG/LLM layer interpreting CV events, Q&A, report drafting; consumes structured events only (no raw video). | 🟢 **93/100** — no training needed; OSHA corpus public | Finalized |
| 9 | **Risk Quantification Dashboard** | Exposure-normalized TRIR/DART scorecards with uncertainty propagation; consumes other services' events (produces no detections). | 🟢 86/100 — integration backbone | Finalized |
| 10 | **Behavioral Unsafe Act Detection** | Running, phone use, smoking via temporal action recognition; heuristic-first MVP possible. | 🟡 Data scarce, self-built datasets | Needs review |
| 11 | **Vehicle Safety** | Person↔vehicle distance-threshold alert; **out of scope** — simple rule-based stub only, no models required. | ⚪ Out of scope | Needs review |

## Key Constraints (from BRD)

- **Camera-based only** — no RFID/UWB/BLE/GPS tags
- **Team:** 1 AI + 5 software → reuse one detector, minimize distinct ML problems
- **Dashboard** consumes CV events (produces none); **Agentic layer** consumes structured events (no raw video)
- **MVP:** person/vehicle detection → intrusion alerts → dashboard; PPE as stretch
- **Out of scope:** inventory tracking, predictive maintenance, AGV routing, multi-site, ERP/SAP integration

## Shared Architecture

```
RTSP camera → YOLO (fine-tuned, shared) → ByteTrack → zone/rules engine (Shapely/Supervision PolygonZone)
  → dwell/debounce filter → event schema → alerts (WebSocket/SMS) + dashboard + event API
```

- **Compute:** single RTX 3090-class GPU for training; Jetson Orin for edge inference
- **Reference index:** see [`General_references.md`](./General_references.md) for all papers, models, vendors, and datasets

## Directory Map

```
finalized_Services/
├── PPE/
├── Danger- Restricted Zone Enforcement/
├── worker_location_zones/
├── Access_control/
├── Height_service/
├── Fire, Smoke & Proximity Detection/
├── Housekeeping & Site Conditions research/
├── Agentic_ai_chatbot_layer/
├── Dashboard/
├── NEEDS_FINAL_REVIEW/
│   ├── Behavioral_Unsafe_Act_Detection/
│   └── Vehicle_Safety/
├── General_references.md
└── README.md  (this file)
```
