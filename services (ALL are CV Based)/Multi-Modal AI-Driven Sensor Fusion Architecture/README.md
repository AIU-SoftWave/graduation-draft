# Multi-Modal AI-Driven Sensor Fusion Architecture

## Round 2 — Technical Feasibility Research Criteria: Construction Site AI Safety & Proximity Risk System

---

## Objective

The objective of this research project is to develop a **Multi-Modal AI-Driven Sensor Fusion Architecture** capable of tracking dynamic physical hazards while simultaneously diagnosing early-stage environmental anomalies in complex, high-risk industrial environments.

Rather than deploying isolated computer vision or physical sensor platforms, this project aims to reproduce, combine, and advance edge-computing safety pipelines. By **fusing standard RGB video streams with raw radiometric infrared/thermal matrices**, the system will achieve three core breakthroughs:

- **Eliminate Cross-Spectrum Blind Spots:** Use thermal cameras to track anomalies under low-light or smoke-filled conditions, while leveraging RGB deep learning models (YOLO) to provide critical semantic classification of _what_ objects or machines are overheating.
- **Radically Minimize False Alarms:** Build a unified late-fusion logic core that cross-references spatial worker-machinery interaction paths with live environmental data (temperature rates-of-rise and toxic gas thresholds) to suppress false alerts triggered by welding arcs, exhaust heat, or steam clouds.
- **Deliver Sub-Second Edge Interventions:** Deploy lightweight, high-throughput deep-learning network variants (YOLOv11/ByteTrack) capable of local edge inference on hybrid GPU-NPU hardware configurations to trigger automated machinery shutdowns and audible alerts before catastrophic incidents occur.

---

## 1. Problem & Scope

### 1.1 What exactly is the problem?

**The critical delay in identifying early-stage structural, thermal, and ambient hazards in complex, high-risk industrial and construction environments leads to catastrophic life, environmental, and financial losses.**

Traditional monitoring relies heavily on human inspections or isolated physical sensors. These methods fail because:

- **Visual Blind Spots:** Standard optical cameras are blinded by nighttime conditions, dust clouds, and heavy smoke plumes, failing to recognize when an active fire or structural collapse is occurring.
- **Semantic Blind Spots:** Standalone thermal sensors can detect a sudden temperature spike but cannot identify _what_ is overheating (e.g., distinguishing a critical machine failure from a worker standing near a safe exhaust pipe), causing rampant false alarms or dangerous "alarm fatigue."
- **Proximity Hazards:** Existing heavy machinery monitoring lacks the contextual awareness to simultaneously cross-reference mechanical failures (such as engine fires) with spatial worker proximity zones.

### 1.2 What exactly needs to be detected/predicted?

#### A. Computer Vision Analytics (Standard RGB Optical Scope)

- **Active Flames:** Visual pixel-level identification of fire sources, tracking distinct color profiles and flame flicker frequencies (5–15 Hz) to eliminate false triggers from high-visibility clothing or flashing lights.
- **Visible Smoke Plumes:** Real-time tracking of spatial expansion, opacity, and upward turbulent motion vectors via pixel segmentation.
- **Explosive Blast Triggers:** Rapid frame-differencing algorithms to detect sudden visual displacement, airborne debris fields, or instant structural shattering.
- **Proximity Hazards:** 2D/3D tracking of workers, heavy equipment, and PPE compliance inside dynamically generated site safety zones.

#### B. Environmental & Thermal Analytics (Radiometric/IR Sensor Scope)

- **Pre-Combustion Thermal Anomalies:** Identifying localized heat signatures in electrical panels, vehicle manifolds, or fuel storage lines _before_ visual smoke or open flames manifest.
- **Thermal Rate-of-Rise (Δ T/Δ t):** Mathematical tracking of temperature changes over time to flag rapid, dangerous heat spikes rather than static ambient fluctuations.
- **Gas Accumulation & Vapor Concentrations:** Ingesting atmospheric data to track toxic or volatile compounds (e.g., CO, Methane) as they approach their Lower Explosive Limit (LEL).
- **Structural Compromise & Micro-Shifting:** Tracking minor physical displacements or heat-stress fracturing in building supports following an impact or minor deflagration.

### 1.3 Input

- **Image:** Static inspection photos and periodic safety snapshot captures from compliance check-ins.
- **Video:** H.264 / H.265 RTSP/WebRTC live video streams from fixed site cameras (1080p to 4K resolution @ 15–30 FPS).
- **CCTV:** Fixed legacy analog/digital site surveillance feeds converted via network video encoders.
- **IP camera:** Fixed high-definition Pan-Tilt-Zoom (PTZ) IP cameras focused on critical danger zones.
- **Thermal camera:** Live radiometric video streams capturing raw temperature pixel matrices (\(\Delta T\)) from night-shift operations or low-visibility machinery monitoring.
- **Drone:** Periodic aerial orthomosaic mapping and live overhead monitoring feeds during high-risk site shifts.
- **Wearable:** Optional Bluetooth Low Energy (BLE) tags or GPS transponders attached to worker helmets for multimodal spatial cross-referencing.
- **IoT sensor:** Fixed atmospheric sensors tracking gas PPM telemetry and equipment CAN-bus status registers.
- **Multimodal:** Co-registered monocular video streams structurally fused with spatial site layout maps, thermal matrix transformations, and extrinsic camera calibration parameters.

### 1.4 Output

- **Detection:** 2D/3D bounding boxes around workers, heavy machinery, PPE components, visible fire cores, and volatile smoke plumes.
- **Classification:** Worker state (Compliant vs. Non-Compliant), Machinery state (Active, Idle, Overheating), and Incident state (Normal, Thermal Anomaly, Active Fire, Explosion).
- **Tracking:** Unique Persistent Object IDs (\(ID_{k}\)) maintaining smooth spatial trajectory vectors across temporal frames to calculate path intersection.
- **Safety event:** Categorical incident alerts fusing visual and environmental rules (e.g., `"WORKER_IN_EXCAVATOR_SWING_ZONE"` or `"ZONE_B_THERMAL_RUNAWAY_SMOKE_CONFIRMED"`).
- **Risk score:** A quantitative, frame-by-frame Dynamic Safety Index **0 to 100** computed by weighing spatial violations against environmental sensor thresholds.
- **Alert:** Low-latency PagerDuty/Twilio SMS dispatches, live WebSocket state updates pushed to the supervisor dashboard, and automated MQTT triggers to activate local edge sirens, strobes, or PLC machinery cut-offs.
- **Report:** Automated post-shift compliance PDF audit logs, historical spatial risk heatmaps, near-miss statistics, and environmental sensor trend analytics.

### 1.5 Real-Time Requirement

- **Real-time:** Crucial for immediate proximity collision warnings, blast detection, and rapid thermal runaways dispatched directly to equipment operators
- **Near real-time:** Dedicated to remote supervisor dashboard updates, site-wide gas buildup trends, and regional fire dispatch routing
- **Offline:** Applied to end-of-shift compliance logging, machine maintenance forecasting, post-incident forensic reconstruction, and longitudinal safety analytics.
- **Required FPS:** > 15 FPS per stream (Optimal: 25 to 30 fps to prevent tracking ID fragmentation across heavy machinery movements).
- **Maximum acceptable latency:** < 100 ms for edge local alerting

---

## 2. Existing Solutions

### 2.1 Providers

| Provider         | Product                                                                               | Capability                                                                                                  | Target Industry                                         | Deployment                                    |
| ---------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------- |
| **Voxel AI**     | Voxel Platform                                                                        | Real-time vehicle proximity, PPE monitoring, and hazardous layout change tracking.                          | Warehousing, Logistics, Civil Engineering               | Hybrid / Cloud                                |
| **viAct AI**     | viAct Safety Platform                                                                 | Generative & Vision AI tracking worker hazard zones, chemical leaks, and early-stage fire/smoke indicators. | Civil Construction, Heavy Manufacturing, Infrastructure | Edge (Mobile Units) / Cloud                   |
| **Everguard.ai** | [Sentri360 Platform](https://www.everguard.ai/)                                       | Full multi-modal sensor fusion combining computer vision, thermal data, and environmental telemetry.        | Steel Mills, Metals, Heavy Industrial Construction      | On-Premises Edge Hardware                     |
| **Hikvision**    | [Fire & Explosion-Proof Series](https://www.hikvision.com/en/products/fire-products/) | ATEX-certified bi-spectrum (RGB + Thermal) optical fire, smoke, and radiometric rate-of-rise tracking.      | Oil & Gas, Chemical Plants, Heavy Manufacturing         | Local Edge Hardware (Smart IP & Thermography) |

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
- **What it detects:** Workers breaching danger zones (trenching bounds, heavy equipment blind spots), height-safety compliance (harness hooks), gas/chemical leaks, and open fires or smoke plumes.
- **How it works:** Leverages solar-powered mobile edge enclosures deployment units ("viBox") packing localized 5G modems and edge compute architectures to analyze video signals right on-site.
- **Inputs:** IP camera feeds, mobile optical camera trailers, and low-resolution thermal vision inputs.
- **Outputs:** Site audio-visual alarms, instant WhatsApp/SMS supervisor alerts, and immediate central dashboard logs.
- **Real-time capabilities:** Edge inference under 50 ms targeting localized strobe and siren overrides.
- **Additional systems/features:** Incorporates automated aerial drone monitoring modules to track high-risk progress blind spots. [[1](https://www.riodatos.com/post/11-cctv-ai-safety-platforms-that-turn-cameras-into-workplace-safety-systems)]

#### Provider: Everguard.ai

- **Product:** Sentri360 Proactive Safety Platform
- **What it detects:** Multi-variable industrial threats including machinery overheating, dangerous proximity vectors, worker heat stress indexes, and atmospheric gas build-up anomalies.
- **How it works:** Uniquely acts as a true sensor-fusion engine. It feeds standard computer vision object bounds alongside real-time location metrics (RTLS) and environmental data into an integrated threat scoring engine.
- **Inputs:** Fixed RGB surveillance video, radiometric thermal arrays, CAN-bus equipment data, and environmental IoT monitoring sensors.
- **Outputs:** Vibrational wearable worker alerts, immediate machine power cut-off directives, and dynamic site-wide safety scoring logs.
- **Real-time capabilities:** Near-instantaneous response loops utilizing localized edge networks to protect technicians around high-temperature environments. [[1](https://www.everguard.ai/)]

#### Provider: Hikvision (New Benchmark Addition)

- **Product:** [Hikvision Fusion Detection & Explosion-Proof Thermography Series](https://www.hikvision.com/en/products/fire-products/fusion-detection-camera/)
- **What it detects:** Bi-spectral early-stage smoke plumes, active flame ignition points, localized equipment hotspots (using precise Celsius target measurements), area invasion, and blockages.
- **How it works:** Uses specialized hardware (like the [Hikvision HeatPro Series](https://www.youtube.com/watch?v=r9PFLxQOvVg) or ATEX/IECEx certified 316L stainless steel enclosures) to house dual-spectrum sensors. The embedded edge firmware uses frame-differencing alongside **radiometric temperature threshold checking** (e.g., triggering a pre-alarm at 80°C and a critical alarm at 100°C).
- **Inputs:** Dual-channel feeds (simultaneous Optical RGB + Infrared Thermal).
- **Outputs:** Real-time HEOP (Hikvision Embedded Open Platform) smart alerts, PC Client/Mobile push streams, and hardwired I/O relay closures to local sirens.
- **Real-time capabilities:** Localized hardware-level threshold alarms execute within milliseconds directly on the camera chip before transmitting metadata.
- **Additional systems/features:** Integrates with third-party software layers via partner frameworks like [iThermAI](https://tpp.hikvision.com/solution/SolutionDetail?Id=3c3a9953-f653-45ad-917e-9fb395e317c0&v=en) to deploy specialized deep-learning models for massive industrial plants. [[1](https://www.hikvision.com/en/products/Thermal-Products/Thermography-thermal-cameras/Special-industry-series/), [2](https://www.hikvision.com/en/products/fire-products/fusion-detection-camera/flame-series/hf-vr343/), [3](https://tpp.hikvision.com/solution/SolutionDetail?Id=3c3a9953-f653-45ad-917e-9fb395e317c0&v=en), [4](https://www.youtube.com/watch?v=FqJtSQ7h8iA), [5](https://www.youtube.com/watch?v=r9PFLxQOvVg), [6](https://www.securitywholesalers.com.au/product-category/hikvision/hikvision-explosion-proof-cameras/?srsltid=AfmBOoqzGPfsMpdrNfI1yDAXdbdF-gu2iLy9ihZdaJ89R-JY0e3CSj9n), [7](https://www.hikvision.com/en/products/Thermal-Products/), [8](https://www.hikvision.com/sa/core-technologies/), [9](https://www.hikvision.com/europe/newsroom/latest-news/2024/hikvision-and-ithermai-work-together-to-provide-ai-based-fire-and-smoke-detection-solutions/)]

---

## 3. Existing System Architecture

### 3.1 Pipeline

This pipeline details how dual-channel edge devices process asynchronous visual frames and radiometric data, aligning them spatially before evaluating dynamic zone risks.

```
                  [ DUAL-SPECTRUM EDGE HARDWARE / RECEPTOR LAYER ]
                           │                             │
        (RGB Optical Stream)                             (Radiometric Infrared Stream)
                           │                             │
                           ▼                             ▼
       [ Preprocessing & Decoders ]                  [ Thermal Data Extraction ]
       - FFmpeg / NVDEC                              - FLIR / Hikvision SDK Ingestion
       - CUDA Frame Resizing (640/1024px)            - Raw 16-bit Temperature Arrays
                           │                             │
                           ▼                             ▼
        [ Parallel Visual Inference ]                 [ Thermal Metric Calculations ]
       - YOLOv11x-seg (PPE & Heavy Machinery)        - Hotspot Clustering (NumPy)
       - ByteTrack (Persistent ID Tracking)          - Rate-of-Rise (RoR) Tracker (ΔT/Δt)
       - Smoke Plume Contours Detection              - Fixed High-Temp Thresholding (>80°C)
                           │                             │
                           └──────────────┬──────────────┘
                                          │
                                          ▼
                         [ SPATIOTEMPORAL DATA ALIGNMENT ]
                         - Planar Homography Mapping (OpenCV)
                         - Pixel-to-Temperature Matrix Projection
                                          │
                                          ▼
                           [ MULTI-MODAL FUSION LAYER ]
                           - Cross-Spectrum Verification Logic
                           - False Positive Filtering (e.g., Steam vs Smoke)
                                          │
                                          ▼
                            [ SAFETY RULES & ZONE ENGINE ]
                            - Shapely Polygon Geofencing
                            - Dynamic Machinery Danger Radii
                                          │
                                          ▼
                             [ RISK EVALUATION MATRIX ]
                             - Quantitative Safety Index Score Calculation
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
| **Input Ingestion**                   | RTSP / H.264 Stream via FFmpeg     | Yes                     | GStreamer / OpenCV VideoCapture      | Simultaneous capture of **RGB video feeds** and raw **16-bit thermal video streams** over unified local networks.                           |
| **Preprocessing**                     | CUDA Frame Resize, Normalization   | Yes                     | NVIDIA DALI / TorchVision Transforms | Custom CUDA kernels to normalize visual layouts while maintaining raw radiometric integrity.                                                |
| **Object Detection & Tracking**       | YOLOv8x / YOLOv10 / ByteTrack      | Yes (Voxel / viAct)     | RT-DETR-L / DeepOCSORT               | **YOLOv11** paired with **ByteTrack** for real-time tracking of persistent worker IDs (\(ID_{k}\)) and heavy machinery bounds.              |
| **Hazardous Element Detection**       | Mask R-CNN / Custom Heuristics     | Yes (viAct / Hikvision) | Custom OpenCV Contours               | **YOLOv11-seg** trained explicitly for fine-grained segmentation masks of volatile smoke plumes and fire cores.                             |
| **Thermal Matrix Processing**         | Raw Radiometric Array Ingestion    | Yes (Hikvision / FLIR)  | Standard Thermal Video Recorders     | **FLIR Thermal SDK + NumPy / SciPy** to process raw temperature arrays, finding hotspots and computing \(\Delta T/\Delta t\) differentials. |
| **Spatiotemporal Alignment**          | Geometric Camera Calibration       | Inferenced              | Rigid Matrix Transforms              | **OpenCV Planar Homography Matrix (\(H\))** to warp and map thermal hotspot coordinates directly onto the RGB video frame coordinates.      |
| **Spatial Rules Engine**              | Shapely / OpenCV Polygon Collision | Yes (Voxel)             | SciPy Spatial Spatial Tree           | **Python Shapely Library** to construct dynamic safety buffers around moving machinery based on velocity and active thermal conditions.     |
| **Risk Scoring & Inference**          | Heuristic Matrix Analysis          | Inferenced              | Linear Regression Score              | Custom **Decision Fusion Engine** that calculates a frame-by-frame Quantitative Risk Score relative to spatial overlaps and thermal values. |
| **Industrial Notification Interface** | WebSockets / Webhooks / Twilio     | Yes                     | RabbitMQ / Kafka                     | **Eclipse Mosquitto (MQTT)** for low-latency hardware relays (sirens/PLCs) plus **FastAPI WebSockets** for live UI tracking.                |

### 3.3 Minimum Architecture Required to Reproduce Core Functionality

#### Hardware Requirements (The Edge Nodes)

You do not need industrial  housing for a prototype. Your minimum required physical stack is:

- **Compute Node:** **NVIDIA Jetson Orin Nano (8GB)** or an **NVIDIA RTX 3060/4060 Laptop**. Running on a standard CPU will not meet your real-time latency target (\(\le 100\text{ ms}\)).
- **RGB Input Source:** Any standard **1080p IP Camera** supporting RTSP or a high-definition USB Web Camera (\(30\text{ FPS}\)).
- **Thermal/IR Input Source:** A budget-friendly radiometric development module like the **FLIR Lepton 3.5** mounted on a PureThermal breakout board (outputs raw \(160 \times 120\) pixels of \(16\text{-bit}\) temperature values via USB/UVC), or a **Hikvision HeatPro** entry-level test camera.

#### Minimum Component Breakdown

| Pipeline Stage        | Minimum Component                            | Why It's Chosen                                                                                                                                             |
| --------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Video Decoding**    | `OpenCV VideoCapture`                        | Free, natively supports RTSP/UVC streams, and easily binds with CUDA.                                                                                       |
| **Core AI Model**     | **YOLOv11n-seg** (Nano Segmentation Variant) | It has an ultra-small memory footprint. It runs fast on edge hardware while generating polygon masks for smoke/fire instead of clunky boxes.                |
| **Object Tracking**   | **ByteTrack**                                | A prediction-based tracker. It uses simple bounding-box overlap tracking instead of heavy feature matching (like DeepSORT), saving immense processing time. |
| **Spatial Alignment** | `cv2.findHomography`                         | Basic matrix multiplication (\(3 \times 3\) warp matrix). Aligns your separate RGB and thermal camera fields of view without requiring a complex 3D engine. |
| **Geometry Rules**    | `Shapely` Library                            | Python package that instantly calculates if two polygons overlap (e.g., worker boundary intersecting a machine's dynamic swing perimeter).                  |
| **Local Messaging**   | `FastAPI + WebSockets`                       | Eliminates heavy cloud dependencies. Delivers sub-\(10\text{ ms}\) threat alerts straight to a web dashboard using lightweight JSON packets.                |

#### Minimum Success Thresholds for Your Prototype

To prove feasibility to your graduation committee, your code must satisfy these limits during live testing:

- **Inference Speed:** \(\ge 15\text{ FPS}\) on your chosen hardware node.
- **Local System Latency:** \(\le 100\text{ ms}\) from the moment an anomaly enters a camera lens to the moment the WebSocket alert code executes.
- **Core Logic Function:** The system must trigger a critical risk alert **only** when a worker intersects a hazard zone _or_ when a localized radiometric matrix cluster records a sudden temperature change (\(\Delta T/\Delta t \ge \text{Threshold}\)).

---

## 4. Models & Algorithms

### Component: Primary Dual-Spectrum Detector & Fusion Pipeline

- **Name:** YOLOv11-seg (Small/Medium) + NumPy Radiometric Matrix Fusion
- **Task:** Spatial Object/PPE Segmentation, Thermal Alignment, and Early Fire/Gas Tracking.
- **Architecture:** CNN with C3k2 blocks and SPPF, augmented by an OpenCV Planar Homography matrix translation layer.
- **Backbone/Encoder:** Modified CSPDarknet with a Path Aggregation Network (PANet).
- **Decoder / Head:** Anchor-free decoupled head outputting bounding boxes, tracking vectors, and custom polygon segmentation masks (crucial for dynamic smoke plumes).
- **Pretrained?** Yes (COCO-80 weights).
- **Fine-tuned?** Yes (Fine-tuned on combined construction, PPE, fire, and smoke datasets).
- **Open source?** Yes (AGPL-3.0 via Ultralytics).
- **Inference speed:** ~ 6–12 ms per frame on an NVIDIA RTX 3090 / Jetson Orin.
- **Model size:** \(\sim 30\text{ MB (v11s-seg)}\) to \(\sim 45\text{ MB (v11m-seg)}\).
- **VRAM requirements:** ~ 1.5–3 GB VRAM for continuous streaming.
- **Why is it suitable?** Yields the optimal throughput balance (>60 FPS) required to calculate real-time spatial violations while simultaneously running localized mathematical temperature array filters.

### 4.1 Candidate Open-Source Alternatives

| Component                | Existing Approach     | Candidate 1                  | Candidate 2            | Candidate 3               |
| ------------------------ | --------------------- | ---------------------------- | ---------------------- | ------------------------- |
| **Detection & Tracking** | Custom CNN / DeepSORT | **YOLOv11 + ByteTrack**      | RT-DETR + BoT-SORT     | YOLOv10 + DeepOCSORT      |
| **Fire/Smoke Tracking**  | Fixed Spot Sensors    | **YOLOv11-seg Masks**        | Mask R-CNN             | Segment Anything 2 (SAM2) |
| **Thermal Alignment**    | Manual Overlay        | **OpenCV Homography (H)**    | Affine Transformations | 3D Point-Cloud Fusion     |
| **Thermal Math**         | Visual Guessing       | **SciPy Clusters + Δ T/Δ t** | PyTorch Thresholding   | Custom OpenCV Contours    |

### Key Question

**Do we actually need to train a model ourselves, or can we combine pretrained/open-source components?**
**Answer:** We **do not need to train a model architecture from scratch**. We achieve optimal multi-modal capability by fine-tuning a pretrained YOLOv11-seg model on specialized visual assets (PPE, Machinery, Fire, Smoke), then pairing it directly with ByteTrack and mathematical Python tools (`SciPy` for temperature metrics, `Shapely` for spatial polygon checks).

---

## 5. Data Feasibility

### 5.1 Existing Datasets

| Dataset             | Size        | Target Classes                                 | Modality    | Source/License    |
| ------------------- | ----------- | ---------------------------------------------- | ----------- | ----------------- |
| **SODA / Pictorv2** | 24,000+ images | Workers, Heavy Machinery, PPE compliance       | RGB Images  | Academic / Open   |
| **VisiFire / MIVIA**| 15,000+ frames | Active Flames, Turbulent Smoke Plumes, False Alarms | RGB Video | Academic Research |
| **FLIR Thermal / KAIST** | 10,000+ frames | Aligned Radiometric Heat Signatures & Hotspots | Infrared / IR | Commercial / Open |

**Data Assessment Attributes:**

- **Site Relevance:** Extremely high environmental coverage.
- **Camera Diversity:** Merges fixed CCTV feeds, handheld mobile checks, and thermal infrared array grids.
- **Occlusion & Weather:** High resilience against rain, dark night-shift frames, and steam-based visual noise.

### 5.2 Data Availability

- **Good** (Pre-existing public open repositories cover >85% of our cross-spectrum target parameters).

**Can we collect additional data?**

- **Yes.** (Scraping industrial live feeds, building synthetic scenes in Unreal Engine 5, or local testing with a development thermal lens).

**Annotation requirements:**

- **Bounding boxes & Masks:** Required for workers, machinery, safety gear, and active visual flame clusters.
- **Tracking IDs:** Multi-frame sequence labels for continuous worker identity retention.
- **Matrices:** Calibrated pixel-to-temperature mappings for spatial synchronization.

**Estimated annotation difficulty:**

- **Medium** (Standard box and polygon segmentation tools like CVAT or Label Studio).

---

## 6. Pretrained vs. Training From Scratch

| Component               | Pretrained Available | Fine-tuning Required                      | From Scratch Required      |
| ----------------------- | -------------------- | ----------------------------------------- | -------------------------- |
| **Object & PPE Detector** | Yes (COCO weights)   | **Yes** (Fine-tune on SODA/PPE)           | No                         |
| **Smoke/Fire Segmenter**  | Yes                  | **Yes** (Fine-tune on VisiFire)           | No                         |
| **Object Tracker**        | Yes (Algorithmic)    | **No** (Parameter Tuning Only)            | No                         |
| **Thermal Matrix Logic**  | N/A (Mathematical)   | **No** (Threshold Tuning Only)            | **Yes** (Custom Python Script) |
| **Multi-Modal Risk Core** | N/A (Heuristic Matrix)| **No**                                   | **Yes** (Custom Fusion Rules)  |

### Conclusion

**Can the majority of the system be constructed using pretrained models?**

- **Yes.** Over 90% of our pipeline relies on fine-tuning robust open-source base models, tying them together using customized geometric and thermal calculations.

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
| **Homography/Thermal Math**  | N/A        | < 100 MB   | > 400 FPS           | ~2.0 ms             |
| **Shapely Rules / Fusion Matrix** | N/A    | < 50 MB    | > 500 FPS           | ~1.2 ms             |

**Optimization Techniques:**

- **NVIDIA TensorRT:** Model conversion to FP16 optimization, cutting localized latency in half.
- **Resolution Matrix Downscaling:** Scaling RGB video streams to a unified 640×640 matrix for maximum inference throughput.
- **NumPy Vectorization:** Processing 16-bit thermal grid temperatures as direct multi-dimensional arrays to bypass slow loop cycles.

---

## 8. Hardware Feasibility

### Our Available Hardware

- **Local Compute:** NVIDIA RTX 3090 / RTX 4080 (16–24 GB VRAM).
- **CPU / RAM Infrastructure:** High-performance AMD/Intel multicore setups with 32–64 GB system RAM.

### Cloud Alternatives

- **Instances:** AWS g5.xlarge or Vast.ai environments (NVIDIA A10G / RTX 4090 hosting). Cost: ~$0.40–$1.00/hour.

### Deployment Targets

- **Edge Prototyping:** **NVIDIA Jetson Orin Nano (8GB)** or **Orin NX (16GB)** for compact, on-site live dual-stream inference.

### Feasibility Verdict

- **Easily possible locally:** Our local hardware setup is fully capable of managing model fine-tuning and hosting real-time multi-modal pipeline execution under the required 100 ms threshold.
