# Danger / Restricted Zone Enforcement

> A computer-vision safety system that detects unauthorized entry into hazardous zones around heavy construction equipment and flags missing or removed barricades.

---

## Overview

Danger / Restricted Zone Enforcement continuously monitors CCTV/IP video feeds to determine whether a person, vehicle, or object occupies a geometrically defined hazardous region and triggers an alert when an unauthorized presence is confirmed. Unlike most construction-safety CV modules, the core logic is **deterministic geometry** (point-in-polygon), not a trained model -- making it one of the lowest-cost, fastest-to-build modules in the project.

| Attribute | Value |
|---|---|
| **Feasibility Score** | 92 / 100 |
| **Difficulty** | Low -- Medium (1 -- 2 weeks) |
| **Cost** | Low |
| **Verdict** | Strong Round 3 candidate |

---

## Problem Statement

Struck-by and caught-in-between incidents around heavy plant and lifting equipment are a leading cause of construction fatalities. Physical barricades are passive, wearable tags depend on universal compliance, and human spotters are limited by fatigue and cost. This module replaces constant manual monitoring with **24/7 automated zone-breach detection and instant multi-channel alerting**.

---

## What It Detects

| Hazard Source | Zone Behavior | Notes |
|---|---|---|
| Excavators, piling rigs | Dynamic -- follows machine | Modeled as a moving "safety bubble" |
| Tower / mobile cranes | Dynamic, geometry-driven | Radius depends on boom length and configuration |
| Concrete pours / mixers | Time-activated static zone | Active only during pour window |
| Electrical / utility infrastructure | Static, permit-linked | Best enforced with external permit / PLC state |
| Chemical storage | Static, access-control style | Vision enforces presence; does not detect leaks |
| Missing / removed barricades | Object-absence detection | Distinct technique; ~60 -- 75% accuracy ceiling |

---

## System Pipeline

```
RTSP / IP camera stream
        |
Object detection (YOLO11 / YOLOv8 -- person, vehicle, machinery)
        |
Multi-object tracking (ByteTrack -- persistent IDs)
        |
Zone containment test (point-in-polygon on tracked entity anchor point)
        |
Dwell-time / hysteresis filter (suppresses single-frame noise)
        |
Zone-state check (permit / schedule-aware, optional)
        |
Alert dispatch (siren, SMS / webhook, dashboard log)
```

For dynamic zones (crane swing radius, hoisting path), the polygon is recomputed each cycle from machine geometry before the containment test runs.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Detection** | Ultralytics YOLO11 / YOLOv8 (pretrained on COCO, optional fine-tune) |
| **Tracking** | ByteTrack (via Roboflow Supervision) |
| **Zone Engine** | `sv.PolygonZone` / `sv.time_in_zone` (Roboflow Supervision, MIT) |
| **Geometry** | Shapely (BSD) -- alternative polygon library |
| **Backend** | Python 3.11+, FastAPI, WebSockets |
| **Frontend** | HTML5 / React dashboard with live video overlay |
| **Infrastructure** | Docker; Redis for multi-camera deduplication (optional) |

---

## MVP Architecture

```
MP4 / RTSP input
        |
YOLO11m detector (pretrained; optional light fine-tune)
        |
ByteTrack
        |
sv.PolygonZone (manually drawn per camera; boom-angle slider for dynamic demo)
        |
Dwell-time filter (N >= 5 frames)
        |
WebSocket alert + simple web dashboard
```

---

## Key Design Decisions

- **No dedicated model required** -- zone containment is deterministic geometry on top of the shared detector/tracker already needed for other modules.
- **Manual polygon configuration** -- a site manager draws zones per camera; no annotation effort for zone definition.
- **Simplified dynamic zones** -- crane swing radius recomputed from a manually entered boom angle, not full BIM/GPS fusion.
- **Permit/schedule-aware zones** (improvement path) -- zones toggle active/inactive based on maintenance windows, mirroring Protex AI's pattern at a fraction of the cost.

---

## Open-Source Building Blocks

| Project | Function | License |
|---|---|---|
| [Ultralytics YOLO11 / YOLOv8](https://docs.ultralytics.com) | Detection backbone (shared across all modules) | AGPL-3.0 / Commercial |
| [ByteTrack](https://github.com/ifzhang/ByteTrack) | Persistent multi-object tracking | MIT |
| [Roboflow Supervision](https://github.com/roboflow/supervision) | `PolygonZone`, `LineZone`, `time_in_zone`, annotators | MIT |
| [Shapely](https://shapely.readthedocs.io) | General-purpose polygon geometry | BSD |

---

## Limitations

- **Static-boundary bias** -- most deployed systems rely on fixed polygons; genuinely dynamic hazards (crane swing, moving loads) require manual parameterization or BIM/GPS fusion.
- **Vision-only blind spots** -- camera detection depends on visibility (dust, fog, glare); thermal cameras extend coverage but add cost.
- **Missing-barricade accuracy** -- the founding academic benchmark reports only 57.9% AP and 73.6% recall for the best approach.
- **Zones do not validate hazard state** -- a geometric zone does not know whether an area is actually de-energized or whether a permit is active.

---

## Potential Improvements

1. **Permit / schedule-aware zone toggle** -- cheap to build, directly addresses a documented limitation of pure-geometry systems.
2. **Simplified dynamic swing-radius zone** -- recomputes polygon from estimated boom angle without full BIM/GPS fusion.
3. **Missing-barricade add-on** -- treats expected-but-absent barricades as a detection target (~60 -- 75% expected accuracy).

---

## Cost & Complexity

| Category | Estimate | Notes |
|---|---|---|
| Dataset | Low | Reuses detector datasets; zone definition needs no data |
| Modeling | Low | No dedicated model; detector fine-tuning optional and shared |
| Compute | Low | Zone containment adds negligible overhead |
| Engineering | Low -- Medium | Effort concentrated on rules / dashboard / alerting layer |
| Missing barricade (stretch) | Medium | Genuine modeling work with modest published accuracy ceiling |

---

## References

This directory contains the full Round 2 technical feasibility research document:

- [`Round2_Danger_Restricted_Zone_Enforcement.md`](./Round2_Danger_Restricted_Zone_Enforcement.md) -- complete feasibility analysis including provider landscape, architecture, datasets, computational requirements, edge cases, and bibliography.

### Commercial Solutions Reviewed

- [viAct -- Danger Zone Detection](https://www.viact.ai/dangerzonedetection)
- [Protex AI -- Area Control](https://www.protex.ai/product/area-control)
- [Voxel AI -- Pedestrian Detection](https://www.voxelai.com/industry-insights/pedestrian-detection-software-warehouse-aisles)
- [Strata Worldwide -- HazardAI](https://www.strataworldwide.com/news/blog-how-ai-driven-proximity-cameras-support-safety-policy)

### Video Demos

| Source | Description | Link |
|---|---|---|
| viAct | AI-Powered Tower Crane Lifting Zone Monitoring | [YouTube](https://www.youtube.com/shorts/gFCLjYz0bXw) |
| viAct | AI-Powered Red Zone Monitoring -- Drilling Rigs | [YouTube](https://www.youtube.com/shorts/m7RkBuvo5ss) |
| Protex AI | Machine Area Control Detection | [YouTube](https://www.youtube.com/watch?v=ufr-qULO30I) |
| Roboflow | How to Detect People in Danger Zones with AI | [YouTube](https://www.youtube.com/watch?v=1N8JKCqR5Xg) |




