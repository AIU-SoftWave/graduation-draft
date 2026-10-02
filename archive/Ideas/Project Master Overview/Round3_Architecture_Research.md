# Round 3 Architecture Research — Modular, Scalable, "Lego-like" System

## Goal of this document
Translate the Round 3 architecture work into a practical delivery plan that prioritizes:
- **Value delivery speed** (usable MVP fast)
- **Scalability** (more cameras/sites/modules later)
- **Convenience** (easy to configure, easy to operate)
- **Modularity** (services composed like Lego blocks, not hardcoded one-offs)

---

## 1) Available architecture patterns for AI-first multimodal systems

## Pattern A — Edge-first modular pipeline (recommended for MVP)
- Camera feeds are processed close to source (edge)
- Models output detections/events, not raw video to cloud by default
- Rules engine converts detections into business events
- Cloud/dashboard consumes structured events for monitoring and reporting

**Pros:** low latency, better privacy posture, works with unstable internet, easy phased rollout.  
**Trade-offs:** edge fleet management complexity; model updates need orchestration.

## Pattern B — Cloud-centralized inference
- Streams/frames go to cloud for inference and orchestration

**Pros:** easier centralized model lifecycle, simpler device operations.  
**Trade-offs:** higher bandwidth cost/latency, weaker privacy/data-residency fit for many factories.

## Pattern C — Cloud-edge-terminal collaborative (hybrid)
- Time-critical tasks run at edge
- Heavy analytics/retraining/orchestration run in cloud
- Terminal/UI layer handles operations and intervention workflows

**Pros:** best scalability/performance balance for industrial deployments.  
**Trade-offs:** requires clear contracts between layers and strong observability.

---

## 2) Our abstraction layers (what each contains)

## Layer 0 — Inputs & Connectors
- RTSP/ONVIF camera connectors
- Optional non-video inputs (permit schedule, PLC state, IoT alerts)
- Stream health checks (fps, reconnect, drift)

## Layer 1 — Perception (AI inference)
- Shared object detectors/segmenters (person, vehicle, PPE, smoke/fire)
- Optional trackers (ID continuity across frames)
- Confidence filtering + model routing

**Where camera feed belongs:** here as decoded frames.  
**Where AI models belong:** here as runtime inference services.

## Layer 2 — Scene Understanding & Rules
- Zone geometry (polygons), line crossing, dwell time
- Rule templates (restricted-zone, PPE-required-in-zone, proximity)
- Debounce/hysteresis to reduce alert noise

## Layer 3 — Event & Context Fabric (core contract)
- Canonical event schema (who/what/where/when/confidence)
- Context enrichment (camera/site/shift/rule metadata)
- Event bus/API/webhook contracts

## Layer 4 — Applications
- Real-time alert console
- Dashboard/KPIs/trends
- Agentic AI assistant over structured events/documents

## Layer 5 — Platform & Operations
- Device/module registry (enable/disable modules per camera)
- Model/version rollout
- Access control, audit, retention policies
- Monitoring: latency, false-alert ratio, uptime

---

## 3) Full pipeline overview

```mermaid
flowchart LR
    A[Camera Feed RTSP/ONVIF] --> B[Ingestion + Decode]
    B --> C[Perception Models\nDetection/Tracking]
    C --> D[Rules + Zone Engine]
    D --> E[Canonical Event Schema]
    E --> F[Alerting Service]
    E --> G[Dashboard + Reporting]
    E --> H[Agentic AI Layer]
    E --> I[Client Systems API/Webhook]
```

## Control-plane (configuration) flow

```mermaid
flowchart LR
    P[Ops/Admin UI] --> Q[Policy Config\nZones/Rules/Thresholds]
    Q --> R[Module Orchestrator]
    R --> S[Edge Runtime]
    R --> T[Cloud Analytics]
```

---

## 4) Technical dependencies (minimal practical stack)

- **Video ingest/processing:** RTSP, OpenCV/FFmpeg/GStreamer
- **Inference runtime:** ONNX Runtime / TensorRT / PyTorch runtime
- **Tracking & geometry:** ByteTrack-like tracking, polygon/geometry library
- **Event transport:** REST + WebSocket and/or message bus (Kafka/NATS/RabbitMQ)
- **Storage:** time-series/events DB + object storage for clipped evidence
- **Applications:** dashboard frontend + backend API gateway
- **Ops:** model registry/versioning, observability stack, IAM/RBAC

---

## 5) Modular "Lego" design and trade-offs

## Proposed module contract (per service)
Each service module should expose:
1. **Input contract** (event/frame type expectations)
2. **Config contract** (zones, thresholds, active schedule)
3. **Output contract** (canonical event fields)
4. **SLO targets** (latency, precision/false-alert bounds)

This lets services be plugged/unplugged without rewriting other layers.

## Key trade-offs
- **Single shared model family vs many specialized models**
  - Shared: lower maintenance, faster delivery
  - Specialized: potentially better accuracy per task
- **Edge-heavy vs cloud-heavy inference**
  - Edge-heavy: better latency/privacy
  - Cloud-heavy: easier centralized operations
- **Strict canonical schema vs service-specific payloads**
  - Canonical: interoperability and scale
  - Service-specific: short-term speed but long-term integration debt
- **Rule-based first vs end-to-end learned behavior models**
  - Rule-based first: explainable and low-risk for MVP
  - Learned behavior models: richer insight but higher data/MLOps cost

---

## 6) How viAct / Voxel / Protex operate (operating model extraction)

## Common operating model (all three)
1. Connect existing CCTV/IP cameras
2. Run edge/local inference for real-time signals
3. Convert detections to configurable safety/ops rules
4. Aggregate into unified dashboard and workflows
5. Provide reporting/analytics and external integrations

## Protex-style case study (architecture behavior)
- **Core idea:** configurable rules engine on top of pretrained CV detections
- **Deployment shape:** edge processing appliance + cloud reporting/control
- **Why it scales:** one reusable event/rules backbone across many use cases
- **Why it is convenient:** safety teams configure zones/rules without rebuilding models
- **Key lesson for us:** product value comes from the **configurable event/rules layer** as much as model accuracy

---

## 7) Research papers to anchor implementation choices

- Video Analytics in Cloud-Edge-Terminal Collaborative Systems — https://arxiv.org/abs/2502.06581
- Shoggoth: Towards Operationalizing Responsible AI in Real-World Edge Video Analytics — https://arxiv.org/pdf/2306.15333
- Ekya: Continuous Learning of Video Analytics Models on Edge Compute Servers — https://arxiv.org/pdf/2012.10557
- A Review on Edge Analytics — https://arxiv.org/pdf/2107.06835

## Data-collection questions to validate in our design
- Can we unify heterogeneous module outputs into one canonical event schema?
- What should be offloaded (edge vs cloud) under different latency/bandwidth constraints?
- How should orchestrator↔edge communication handle retries, backpressure, and partial connectivity?

---

## 8) Simple delivery blueprint (phased)

## Phase 1 (MVP)
- Shared detection + restricted-zone + PPE baseline
- Canonical event schema + basic dashboard + alerts
- Config-driven rules (no code change per new zone)

## Phase 2
- Add module registry/orchestrator for per-camera module toggling
- Add richer observability + alert quality feedback loop
- Add agentic assistant over event history and safety docs

## Phase 3
- Controlled multimodal expansion (IoT/permit/PLC context)
- Better offloading policies and fleet-level model lifecycle automation

This sequencing maximizes early value while keeping architecture ready for scale.
