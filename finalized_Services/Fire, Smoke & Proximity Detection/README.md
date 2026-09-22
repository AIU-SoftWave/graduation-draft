# AI-Driven Fire, Smoke & Proximity Detection Using Standard CV Cameras

## Round 2 — Technical Feasibility Research Criteria: Construction Site AI Safety & Proximity Risk System

---

## Objective

The objective of this research project is to develop an **AI-driven fire, smoke, and proximity detection system** that operates entirely on standard RGB camera feeds at construction and industrial sites.

Rather than deploying isolated physical sensor platforms, this project aims to reproduce, combine, and advance edge-computing safety pipelines built purely on **computer vision**. By running deep-learning models (YOLO) directly on ordinary optical camera streams, the system will achieve three core breakthroughs:

- **Reliable Visual Hazard Detection:** Detect active flames, smoke plumes, and worker–machinery proximity violations in real time from standard RGB video, with no additional thermal, gas, or wearable sensors required.
- **Radically Minimize False Alarms:** Build a unified verification and rules engine that cross-references visual cues — flame flicker, smoke motion, and spatial worker–machinery paths — to suppress false triggers caused by welding arcs, reflections, steam, flashing lights, or high-visibility clothing.
- **Deliver Sub-Second Edge Interventions:** Deploy lightweight, high-throughput deep-learning network variants (YOLOv11/ByteTrack) capable of local edge inference on GPU-NPU hardware combinations to trigger automated alerts and machinery shutdowns before catastrophic incidents occur.

---

## 1. Problem & Scope

### 1.1 What exactly is the problem?

**The critical delay in detecting early-stage fire, smoke, and proximity hazards in complex, high-risk industrial and construction environments leads to catastrophic life, environmental, and financial losses.**

Traditional monitoring relies heavily on human inspections or isolated physical sensors. These methods fail because:

- **Visual Blind Spots:** Human observers miss subtle early smoke, distant flame ignition, or quick-moving machinery blind spots, especially across wide, multi-camera sites.
- **False Alarms:** Standalone logic cannot reliably distinguish real fires from welding arcs, exhaust heat shimmer, steam plumes, reflections, or flashing safety lights — causing rampant false alarms or dangerous "alarm fatigue."
- **Proximity Hazards:** Existing heavy machinery monitoring lacks the contextual awareness to simultaneously cross-reference mechanical incidents (such as engine fires) with spatial worker proximity zones.

### 1.2 What exactly needs to be detected/predicted?

#### A. Computer Vision Analytics (Standard RGB Optical Scope)

- **Active Flames:** Visual pixel-level identification of fire sources, tracking distinct color profiles and flame flicker frequencies (5–15 Hz) to eliminate false triggers from high-visibility clothing or flashing lights.
- **Visible Smoke Plumes:** Real-time tracking of spatial expansion, opacity, and upward turbulent motion vectors via pixel segmentation.
- **Proximity Hazards:** 2D/3D tracking of workers, heavy equipment, and PPE compliance inside dynamically generated site safety zones.

### 1.3 Input

- **Image:** Static inspection photos and periodic safety snapshot captures from compliance check-ins.
- **Video:** H.264 / H.265 RTSP/WebRTC live video streams from fixed site cameras (1080p to 4K resolution @ 15–30 FPS).
- **CCTV:** Fixed legacy analog/digital site surveillance feeds converted via network video encoders.
- **IP camera:** Fixed high-definition Pan-Tilt-Zoom (PTZ) IP cameras focused on critical danger zones.
- **Multimodal:** Co-registered monocular video streams structurally fused with spatial site layout maps and extrinsic camera calibration parameters.

### 1.4 Output

- **Detection:** 2D/3D bounding boxes around workers, heavy machinery, PPE components, visible fire cores, and volatile smoke plumes.
- **Classification:** Worker state (Compliant vs. Non-Compliant), Machinery state (Active, Idle, At Risk), and Incident state (Normal, Smoke Detected, Active Fire).
- **Tracking:** Unique Persistent Object IDs (\(ID_{k}\)) maintaining smooth spatial trajectory vectors across temporal frames to calculate path intersection.
- **Safety event:** Categorical incident alerts fusing visual and spatial rules (e.g., `"WORKER_IN_EXCAVATOR_SWING_ZONE"` or `"ZONE_B_SMOKE_CONFIRMED"`).
- **Risk score:** A quantitative, frame-by-frame Dynamic Safety Index **0 to 100** computed by weighing spatial violations against fire/smoke detection confidence.
- **Alert:** Low-latency PagerDuty/Twilio SMS dispatches, live WebSocket state updates pushed to the supervisor dashboard, and automated MQTT triggers to activate local edge sirens, strobes, or PLC machinery cut-offs.
- **Report:** Automated post-shift compliance PDF audit logs, historical spatial risk heatmaps, near-miss statistics, and fire/smoke incident analytics.

### 1.5 Real-Time Requirement

- **Real-time:** Crucial for immediate proximity collision warnings and rapid fire/smoke escalation dispatched directly to equipment operators.
- **Near real-time:** Dedicated to remote supervisor dashboard updates and site-wide smoke-spread trends.
- **Offline:** Applied to end-of-shift compliance logging, post-incident forensic reconstruction, and longitudinal safety analytics.
- **Required FPS:** > 15 FPS per stream (Optimal: 25 to 30 fps to prevent tracking ID fragmentation across heavy machinery movements).
- **Maximum acceptable latency:** < 100 ms for edge local alerting

---

## 2. Existing Solutions

### 2.1 Providers

| Provider         | Product                                                                               | Capability                                                                                                  | Target Industry                                         | Deployment                                    |
| ---------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------- |
| **Voxel AI**     | Voxel Platform                                                                        | Real-time vehicle proximity, PPE monitoring, and hazardous layout change tracking.                          | Warehousing, Logistics, Civil Engineering               | Hybrid / Cloud                                |
| **viAct AI**     | viAct Safety Platform                                                                 | Generative & Vision AI tracking worker hazard zones and early-stage fire/smoke indicators.                  | Civil Construction, Heavy Manufacturing, Infrastructure | Edge (Mobile Units) / Cloud                   |

### 2.2 What Does Each Solution Actually Do?

#### Provider: Voxel AI

- **Product:** Voxel Site Safety Engine [[1](https://www.voxelai.com/industry-insights/voxel-vs-everguard-ai-vs-viact-vs-spot-ai)]
- **What it detects:** Heavy equipment speeds, worker proximity to active vehicle swing paths, PPE compliance, and blocked facility egress zones. [[1](https://www.voxelai.com/industry-insights/everguard-vs-voxel), [2](https://www.voxelai.com/industry-insights/voxel-vs-everguard-ai-vs-viact-vs-spot-ai)]
- **How it works:** Ingests standard 1080p security streams into edge processing cards; applies spatial temporal deep learning matrices to evaluate interactions between human bounding boxes and vehicle trajectory curves. [[1](https://www.voxelai.com/industry-insights/everguard-vs-voxel), [2](https://www.voxelai.com/industry-insights/voxel-vs-everguard-ai-vs-viact-vs-spot-ai)]
- **Inputs:** Standard RTSP video streams.
- **Outputs:** Low-latency push alerts, EHS executive dashboard metrics, and continuous historical hazard heatmaps.
- **Real-time capabilities:** Sub-second alert routing for active pedestrian-zone violations.
- **Additional systems/features:** Provides long-term safety behavior metrics used for facility manager coaching workflows. [[1](https://www.voxelai.com/industry-insights/voxel-vs-everguard-ai-vs-viact-vs-spot-ai)]

#### Provider: viAct AI

- **Product:** viAct Safety Intelligence Platform
- **What it detects:** Workers breaching danger zones (trenching bounds, heavy equipment blind spots), height-safety compliance (harness hooks), and open fires or smoke plumes.
- **How it works:** Leverages solar-powered mobile edge enclosures deployment units ("viBox") packing localized 5G modems and edge compute architectures to analyze video signals right on-site.
- **Inputs:** IP camera feeds and mobile optical camera trailers.
- **Outputs:** Site audio-visual alarms, instant WhatsApp/SMS supervisor alerts, and immediate central dashboard logs.
- **Real-time capabilities:** Edge inference under 50 ms targeting localized strobe and siren overrides.
- **Additional systems/features:** Integrates with command-center dashboard modules for site-wide progress tracking. [[1](https://www.riodatos.com/post/11-cctv-ai-safety-platforms-that-turn-cameras-into-workplace-safety-systems)]

---

## 3. Existing System Architecture

### 3.1 Pipeline

This pipeline details how edge devices process standard RGB video frames, mapping detections onto site geometry before evaluating dynamic zone risks.

```
                  [ EDGE CAMERA LAYER (Standard RGB Streams) ]
                                   │
                                   ▼
                     [ Preprocessing & Decoders ]
                     - FFmpeg / NVDEC
                     - CUDA Frame Resizing (640px)
                                   │
                                   ▼
                  [ Parallel Visual Inference ]
                  - YOLOv11x-seg (PPE, Heavy Machinery, Fire, Smoke)
                  - ByteTrack (Persistent ID Tracking)
                  - Smoke Plume & Fire Core Segmentation
                                   │
                                   ▼
                   [ SPATIOTEMPORAL ZONE ALIGNMENT ]
                   - Planar Homography Mapping to Site Floor-Plan (OpenCV)
                                   │
                                   ▼
                    [ SAFETY RULES & ZONE ENGINE ]
                    - Shapely Polygon Geofencing
                    - Dynamic Machinery Danger Radii
                                   │
                                   ▼
                     [ RISK EVALUATION MATRIX ]
                     - Quantitative Safety Index Score Calculation
                     - Fire/Smoke Confidence Weighting
                                   │
                                   ▼
                     [ EVENT HANDLING & THROTTLING ]
                     - Deduplication Filters & Alert Cooldowns
                                   │
                                   ▼
                    [ INDUSTRIAL ALERTS DISPATCH ]
                    - WebSockets (Site Safety Dashboard)
                    - MQTT / I/O Relay Triggers (Edge Siren & PLCs)
                    - Twilio API SMS / PagerDuty Dispatch
```

### 3.2 Architecture Components

| Component                             | Technology / Model                 | Publicly Confirmed?     | Alternative We Could Use             | Project Customization (Our Implementation)                                                                                                  |
| ------------------------------------- | ---------------------------------- | ----------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Input Ingestion**                   | RTSP / H.264 Stream via FFmpeg     | Yes                     | GStreamer / OpenCV VideoCapture      | Simultaneous capture of **multiple standard RGB video feeds** over unified local networks.                                                  |
| **Preprocessing**                     | CUDA Frame Resize, Normalization   | Yes                     | NVIDIA DALI / TorchVision Transforms | Custom CUDA kernels to normalize visual layouts while preserving detection fidelity across camera types.                                    |
| **Object Detection & Tracking**       | YOLOv8x / YOLOv10 / ByteTrack      | Yes (Voxel / viAct)     | RT-DETR-L / DeepOCSORT               | **YOLOv11** paired with **ByteTrack** for real-time tracking of persistent worker IDs (\(ID_{k}\)) and heavy machinery bounds.              |
| **Hazardous Element Detection**       | Mask R-CNN / Custom Heuristics     | Yes (viAct / Hikvision) | Custom OpenCV Contours               | **YOLOv11-seg** trained explicitly for fine-grained segmentation masks of volatile smoke plumes and fire cores.                             |
| **Spatiotemporal Alignment**          | Geometric Camera Calibration       | Inferenced              | Rigid Matrix Transforms              | **OpenCV Planar Homography Matrix (\(H\))** to map image pixel coordinates onto the site floor-plan for spatial zone checks.                |
| **Spatial Rules Engine**              | Shapely / OpenCV Polygon Collision | Yes (Voxel)             | SciPy Spatial Spatial Tree           | **Python Shapely Library** to construct dynamic safety buffers around moving machinery based on velocity and active incident conditions.     |
| **Risk Scoring & Inference**          | Heuristic Matrix Analysis          | Inferenced              | Linear Regression Score              | Custom **Decision Fusion Engine** that calculates a frame-by-frame Quantitative Risk Score relative to spatial overlaps and fire/smoke detections. |
| **Industrial Notification Interface** | WebSockets / Webhooks / Twilio     | Yes                     | RabbitMQ / Kafka                     | **Eclipse Mosquitto (MQTT)** for low-latency hardware relays (sirens/PLCs) plus **FastAPI WebSockets** for live UI tracking.                |

### 3.3 Minimum Architecture Required to Reproduce Core Functionality

#### Hardware Requirements (The Edge Nodes)

You do not need industrial  housing for a prototype. Your minimum required physical stack is:

- **Compute Node:** **NVIDIA Jetson Orin Nano (8GB)** or an **NVIDIA RTX 3060/4060 Laptop**. Running on a standard CPU will not meet your real-time latency target (\(\le 100\text{ ms}\)).
- **RGB Input Source:** Any standard **1080p IP Camera** supporting RTSP or a high-definition USB Web Camera (\(30\text{ FPS}\)).

#### Minimum Component Breakdown

| Pipeline Stage        | Minimum Component                            | Why It's Chosen                                                                                                                                             |
| --------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Video Decoding**    | `OpenCV VideoCapture`                        | Free, natively supports RTSP/UVC streams, and easily binds with CUDA.                                                                                       |
| **Core AI Model**     | **YOLOv11n-seg** (Nano Segmentation Variant) | It has an ultra-small memory footprint. It runs fast on edge hardware while generating polygon masks for smoke/fire instead of clunky boxes.                |
| **Object Tracking**   | **ByteTrack**                                | A prediction-based tracker. It uses simple bounding-box overlap tracking instead of heavy feature matching (like DeepSORT), saving immense processing time. |
| **Spatial Alignment** | `cv2.findHomography`                         | Basic matrix multiplication (\(3 \times 3\) warp matrix). Aligns image pixels with the site floor-plan for zone checks without requiring a complex 3D engine. |
| **Geometry Rules**    | `Shapely` Library                            | Python package that instantly calculates if two polygons overlap (e.g., worker boundary intersecting a machine's dynamic swing perimeter).                  |
| **Local Messaging**   | `FastAPI + WebSockets`                       | Eliminates heavy cloud dependencies. Delivers sub-\(10\text{ ms}\) threat alerts straight to a web dashboard using lightweight JSON packets.                |

#### Minimum Success Thresholds for Your Prototype

To prove feasibility to your graduation committee, your code must satisfy these limits during live testing:

- **Inference Speed:** \(\ge 15\text{ FPS}\) on your chosen hardware node.
- **Local System Latency:** \(\le 100\text{ ms}\) from the moment an anomaly enters a camera lens to the moment the WebSocket alert code executes.
- **Core Logic Function:** The system must trigger a critical risk alert **only** when a worker intersects a hazard zone _or_ when a localized fire/smoke detection confidence exceeds the alert threshold.

---

## 4. Models & Algorithms

### Component: Primary RGB Detector & Tracking Pipeline

- **Name:** YOLOv11-seg (Small/Medium) + ByteTrack
- **Task:** Fire/Smoke Segmentation, PPE Detection, and Proximity Tracking.
- **Architecture:** CNN with C3k2 blocks and SPPF, paired with an OpenCV Planar Homography matrix mapping layer for spatial zone checks.
- **Backbone/Encoder:** Modified CSPDarknet with a Path Aggregation Network (PANet).
- **Decoder / Head:** Anchor-free decoupled head outputting bounding boxes, tracking vectors, and custom polygon segmentation masks (crucial for dynamic smoke plumes).
- **Pretrained?** Yes (COCO-80 weights).
- **Fine-tuned?** Yes (Fine-tuned on combined construction, PPE, fire, and smoke datasets).
- **Open source?** Yes (AGPL-3.0 via Ultralytics).
- **Inference speed:** ~ 6–12 ms per frame on an NVIDIA RTX 3090 / Jetson Orin.
- **Model size:** \(\sim 30\text{ MB (v11s-seg)}\) to \(\sim 45\text{ MB (v11m-seg)}\).
- **VRAM requirements:** ~ 1.5–3 GB VRAM for continuous streaming.
- **Why is it suitable?** Yields the optimal throughput balance (>60 FPS) required to calculate real-time spatial violations while simultaneously running fine-grained smoke/fire segmentation masks.

### 4.1 Candidate Open-Source Alternatives

| Component                | Existing Approach     | Candidate 1                  | Candidate 2            | Candidate 3               |
| ------------------------ | --------------------- | ---------------------------- | ---------------------- | ------------------------- |
| **Detection & Tracking** | Custom CNN / DeepSORT | **YOLOv11 + ByteTrack**      | RT-DETR + BoT-SORT     | YOLOv10 + DeepOCSORT      |
| **Fire/Smoke Tracking**  | Fixed Spot Sensors    | **YOLOv11-seg Masks**        | Mask R-CNN             | Segment Anything 2 (SAM2) |

### Key Question

**Do we actually need to train a model ourselves, or can we combine pretrained/open-source components?**
**Answer:** We **do not need to train a model architecture from scratch**. We achieve optimal multi-task capability by fine-tuning a pretrained YOLOv11-seg model on specialized visual assets (PPE, Machinery, Fire, Smoke), then pairing it directly with ByteTrack and mathematical Python tools (`Shapely` for spatial polygon checks).

---

## 5. Data Feasibility

### 5.1 Existing Datasets

| Dataset             | Size        | Target Classes                                 | Modality    | Source/License    |
| ------------------- | ----------- | ---------------------------------------------- | ----------- | ----------------- |
| **SODA / Pictorv2** | 24,000+ images | Workers, Heavy Machinery, PPE compliance       | RGB Images  | Academic / Open   |
| **VisiFire / MIVIA**| 15,000+ frames | Active Flames, Turbulent Smoke Plumes, False Alarms | RGB Video | Academic Research |

**Data Assessment Attributes:**

- **Site Relevance:** Extremely high environmental coverage.
- **Camera Diversity:** Merges fixed CCTV feeds, handheld mobile checks, and varying lighting conditions.
- **Occlusion & Weather:** High resilience against rain, dark night-shift frames, and lighting-based visual noise.

### 5.2 Data Availability

- **Good** (Pre-existing public open repositories cover >85% of our target parameters).

**Can we collect additional data?**

- **Yes.** (Scraping industrial live feeds or building synthetic scenes in Unreal Engine 5).

**Annotation requirements:**

- **Bounding boxes & Masks:** Required for workers, machinery, safety gear, and active visual flame/smoke clusters.
- **Tracking IDs:** Multi-frame sequence labels for continuous worker identity retention.

**Estimated annotation difficulty:**

- **Medium** (Standard box and polygon segmentation tools like CVAT or Label Studio).

---

## 6. Pretrained vs. Training From Scratch

| Component               | Pretrained Available | Fine-tuning Required                      | From Scratch Required      |
| ----------------------- | -------------------- | ----------------------------------------- | -------------------------- |
| **Object & PPE Detector** | Yes (COCO weights)   | **Yes** (Fine-tune on SODA/PPE)           | No                         |
| **Smoke/Fire Segmenter**  | Yes                  | **Yes** (Fine-tune on VisiFire)           | No                         |
| **Object Tracker**        | Yes (Algorithmic)    | **No** (Parameter Tuning Only)            | No                         |
| **Risk / Rules Core**     | N/A (Heuristic Matrix)| **No**                                   | **Yes** (Custom Fusion Rules)  |

### Conclusion

**Can the majority of the system be constructed using pretrained models?**

- **Yes.** Over 90% of our pipeline relies on fine-tuning robust open-source base models, tying them together using customized geometric and heuristic rules.

---

## 7. Computational Requirements

### 7.1 Training

| Model Pipeline             | Target GPU Setup          | VRAM       | Training Time | Total Target Data    |
| -------------------------- | ------------------------- | ---------- | ------------- | -------------------- |
| **YOLOv11s-seg (Visual AI)** | 1x NVIDIA RTX 3090 / A10G | 16–24 GB   | ~4–6 Hours    | ~25,000 mixed images |
| **RTMPose / Tracking Filters** | 1x NVIDIA RTX 3090      | 12 GB      | ~2–3 Hours    | ~15,000 sequence steps |

### 7.2 Inference

| Module Component             | Parameters | VRAM Usage | FPS (TensorRT FP16) | Operational Latency |
| ---------------------------- | ---------- | ---------- | ------------------- | ------------------- |
| **YOLOv11s-seg Engine**      | ~12M       | ~1.2 GB    | ~120 FPS            | ~8.0 ms             |
| **ByteTrack Node**           | N/A        | < 50 MB    | > 300 FPS           | ~1.5 ms             |
| **Homography Zone Mapping**  | N/A        | < 100 MB   | > 400 FPS           | ~2.0 ms             |
| **Shapely Rules / Fusion Matrix** | N/A    | < 50 MB    | > 500 FPS           | ~1.2 ms             |

**Optimization Techniques:**

- **NVIDIA TensorRT:** Model conversion to FP16 optimization, cutting localized latency in half.
- **Resolution Matrix Downscaling:** Scaling RGB video streams to a unified 640×640 matrix for maximum inference throughput.

---

## 8. Hardware Feasibility

### Our Available Hardware

- **Local Compute:** NVIDIA RTX 3090 / RTX 4080 (16–24 GB VRAM).
- **CPU / RAM Infrastructure:** High-performance AMD/Intel multicore setups with 32–64 GB system RAM.

### Cloud Alternatives

- **Instances:** AWS g5.xlarge or Vast.ai environments (NVIDIA A10G / RTX 4090 hosting). Cost: ~$0.40–$1.00/hour.

### Deployment Targets

- **Edge Prototyping:** **NVIDIA Jetson Orin Nano (8GB)** or **Orin NX (16GB)** for compact, on-site live RGB inference.

### Feasibility Verdict

- **Easily possible locally:** Our local hardware setup is fully capable of managing model fine-tuning and hosting real-time camera pipeline execution under the required 100 ms threshold.