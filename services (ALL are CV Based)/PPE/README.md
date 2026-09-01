# PPE Compliance — Computer Vision Monitoring

**Personal Protective Equipment (PPE) Compliance Detection via Computer Vision**

A technical feasibility study for building an automated, camera-based system that detects whether workers on an existing industrial site are wearing their required Personal Protective Equipment (PPE) — including a full market survey, research-backed architecture, and a reproduction strategy for a graduation-project MVP.

---

## Table of Contents

- [Overview](#overview)
- [The Problem](#the-problem)
- [Existing Solutions](#existing-solutions)
- [Proposed Architecture](#proposed-architecture)
- [Models & Data](#models--data)
- [Feasibility Summary](#feasibility-summary)
- [MVP Scope](#mvp-scope)
- [Tech Stack](#tech-stack)
- [Documentation](#documentation)

---

## Overview

PPE compliance monitoring is a **multi-class object detection and association problem**. For every person visible in a camera frame, the system must:

1. Detect the person and each PPE item (helmet, hi-vis vest, gloves, safety glasses, boots).
2. **Associate** each detected item with the correct person and body region.
3. Evaluate a compliance rule: *all required items present = compliant*, *any missing = violation*.
4. Flag sustained violations in near real time with a timestamped audit trail.

The goal is to automate the repetitive act of checking every worker against a PPE checklist, on **existing camera infrastructure**, at a frequency no supervisor can sustain.

---

## The Problem

| Aspect | Detail |
| :--- | :--- |
| **Input** | Existing IP/CCTV camera streams (RTSP) or still images |
| **Output** | Bounding boxes, per-person compliance state, violation alerts, EHS audit reports |
| **Real-time need** | Near real-time (Google Cloud's own PPE detector runs at just 1 FPS by design) |
| **Core challenge** | Not raw detection — but correctly **associating** each item to the right person and confirming correct *placement*, not mere presence |
| **Risk level** | Binary per person (Compliant / Non-Compliant) |

---

## Existing Solutions

The category is commercially mature, with seven major providers surveyed:

| Provider | Capability |
| :--- | :--- |
| **viAct.ai** | PPE detection as one of 200+ CV modules on existing RTSP cameras |
| **Voxel AI** | Hard-hat/vest compliance with privacy-preserving body blurring |
| **Intenseye** | PPE compliance among 50+ EHS detection triggers |
| **Amazon Rekognition** | `DetectProtectiveEquipment` batch API (face/head/hand covers) |
| **Google Cloud Vision AI** | PPE Detector model for video streams (1 FPS, coverage score) |
| **VITechLab / Provectus** | Off-the-shelf PPE detector models (AWS Marketplace) |
| **VIVOTEK (VORTEX)** | Camera-manufacturer-native PPE detection with compliance audit logs |

**Key transparency gap:** no commercial provider discloses model architecture, training data, or accuracy benchmarks, making independent evaluation of cross-site generalization impossible.

---

## Proposed Architecture

```
[ RTSP / Image Input ]
        ↓
[ Person Detector ] — fine-tuned YOLOv8n / YOLOv11n
        ↓
[ PPE Item Detector ] — same single multi-class model pass
        ↓
[ Person ↔ PPE-Item Association ] — nearest-box / body-region matching
        ↓
[ Per-Person Compliance Rule Evaluation ]
        ↓
[ Temporal Filter ] — require N consecutive frames before alerting
        ↓
[ Alert / Dashboard / Report Dispatch ]
```

The minimal build is **small**: no tracker, camera calibration, or persistent multi-object ID system is required for basic per-frame compliance.

---

## Models & Data

**Approach:** Fine-tune a **pretrained YOLO-family** detector (smallest nano variants suffice given the loose real-time budget). Every reviewed research paper (2020–2026) follows the same pretrained-then-fine-tune pattern.

**Open data (zero collection cost to start):**

| Dataset | Size | Classes |
| :--- | :--- | :--- |
| **SH17** | 8,099 images / 75,994 instances | 17 PPE classes |
| **Ultralytics Construction-PPE** | 1,416 images / 11,521 boxes | Worn/missing PPE labels |
| **CHVG** | 1,699 images | 8 classes (helmet colors, vest, person) |

---

## Feasibility Summary

| Criterion | Assessment |
| :--- | :--- |
| Data availability | 🟢 Strong — three open, directly usable datasets |
| Model availability | 🟢 Strong — multiple confirmed YOLO implementations |
| Compute feasibility | 🟢 Strong — small model class, loose real-time need |
| Reproducibility | 🟢 Strong — consistent pretrained-then-fine-tune pattern |
| Edge-case management | 🟡 Moderate — "worn vs. merely present" is the open research gap |
| Adoption evidence | 🟡 Moderate — proven globally, no confirmed Egypt-specific deployment found |

**Main bottleneck:** correctly associating each item to the right person and confirming *correct placement* rather than mere presence in-frame — the highest-value improvement is **body-region-aware association**.

---

## MVP Scope

```
[ MP4 video or still images ]
        ↓
[ YOLOv8n/v11n fine-tuned on Construction-PPE + SH17 ]
        ↓
[ Person ↔ PPE-item spatial association ]
        ↓
[ Per-person compliance rule check ]
        ↓
[ Simple web dashboard listing violations with evidence frames ]
```

- **Input:** Recorded video or a folder of site images (live RTSP is a stretch goal).
- **Output:** Lightweight local Flask web page showing flagged frames and missing-item labels.
- **Difficulty:** 🟢 **Low-to-Medium** — achievable without novel model work.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **ML / CV** | PyTorch, Ultralytics YOLO (v8n/v11n), OpenCV |
| **Backend** | Python 3.x, FastAPI or Flask, SQLite/PostgreSQL |
| **Frontend** | Simple HTML/JS dashboard (no real-time stack required) |

---

## Documentation

The full, sourcing-complete research document is available in this directory:

- [`PPE_Compliance_Round2.md`](PPE_Compliance_Round2.md) — Round 2 technical feasibility research: problem scope, 7-provider market survey, architecture, models, data, edge cases, adoption evidence, reproduction strategy, and 23 references.
