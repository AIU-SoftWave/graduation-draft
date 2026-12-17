[← Decisions Hub](./README.md) | [Deployment Diagrams](../02-architecture/06-deployment/README.md)

# ADR-001: Deployment Topology & Pilot Camera Capacity

| Field | Value |
|---|---|
| **Status** | Proposed |
| **Linked BRD Items** | `Open #8` (Deployment model), `Open #9` (Concurrent cameras), `BR-02`, `MVP-C01`, `MVP-C04` |
| **Research Input** | [`docs/04-research/04-deployment-and-stack/`](../04-research/04-deployment-and-stack/README.md) |

## 1. Context
The MVP must run on existing site cameras with no new sensors (`MVP-C01`) and tolerate WAN drops while keeping raw video on-site (`Open #7`). Three candidate topologies are modeled in [`docs/02-architecture/03-containers/`](../02-architecture/03-containers/README.md) and [`docs/02-architecture/06-deployment/`](../02-architecture/06-deployment/README.md): Edge–Cloud split, Fog (Edge/Fog/Cloud), and Cloud-based.

## 2. Options Considered
| Option | Pros | Cons |
|---|---|---|
| **A. Edge–Cloud Split** *(Recommended)* | Raw video stays on site LAN; lowest WAN bandwidth; full offline operation via `Edge Local Store` + `Local Edge UI`; best latency | Requires on-site compute PC/GPU per site |
| **B. Fog Computing (3-tier)** | Offloads heavy AI to one shared on-site fog server; motion-gated candidate frames | Extra moving parts (`Edge Capture Agent` + `ICaptureControl`/`ICaptureTelemetry`) |
| **C. Cloud-Based** | Simplest site setup (no on-site compute) | Raw RTSP over WAN; highest bandwidth & latency risk; zero offline resilience |

## 3. Proposed Decision (Pending Team Sign-Off)
- **Topology:** Adopt **Edge–Cloud Split** (with on-premise single-box deployment as a valid MVP pilot instantiation using available site/lab compute).
- **Camera Capacity (`Open #9`):** Target `TBD` concurrent 1080p RTSP streams (record actual tested count during pilot validation).

## 4. Impacted Artifacts
- [ ] [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md) (close Open #8, update Open #9)
- [ ] [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md) (confirm active Level 1 topology)
