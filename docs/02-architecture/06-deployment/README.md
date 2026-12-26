# Deployment Topologies

Three deployment styles for the same MVP platform ([`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md)). Deployment model is Open item #8 (cloud vs on-prem TBD); these diagrams compare the options, they do not commit to one.

| Style | Source | Rendered | Summary |
|---|---|---|---|
| Edge–cloud (reference) | [`deployment-edge-cloud.puml`](./deployment-edge-cloud.puml) | [`rendered/deployment-edge-cloud.png`](./rendered/deployment-edge-cloud.png) (also SVG) | Detection and rules run on edge nodes at the site; only events and evidence refs go to the cloud. Lowest bandwidth, most on-site compute. |
| Cloud-based | [`deployment-cloud.puml`](./deployment-cloud.puml) | [`rendered/deployment-cloud.png`](./rendered/deployment-cloud.png) (also SVG) | All processing in the cloud; cameras stream over the WAN. Simplest to operate, highest bandwidth, most sensitive to alert latency. |
| Fog computing | [`deployment-fog.puml`](./deployment-fog.puml) | [`rendered/deployment-fog.png`](./rendered/deployment-fog.png) (also SVG) | Three tiers: edge boxes gate on scene change, the on-site fog node runs detection + rules, the cloud stores and presents. Middle ground on bandwidth and complexity. |
| One-glance comparison (slide) | [`deployment-comparison.puml`](./deployment-comparison.puml) | [`rendered/deployment-comparison.png`](./rendered/deployment-comparison.png) (also SVG) | Each style as a self-contained card: verdict badge (recommended / fallback / rejected), mini topology, pros/cons footer. Intended for the midterm design slide. |

## GP1 Single-Device Physical Mapping — Draft

[Semester requirements](../../01-requirements/requirements.md#11-semester-delivery-scope) constrain GP1 to one local device and one authorized recorded video file. The existing distributed deployment alternatives remain the full-MVP comparison for GP2, not the GP1 deployment claim.

| Node / execution environment | Deployed responsibilities | Boundary |
|---|---|---|
| One local workstation/laptop | AI video decode, Fire inference, debounce and evidence capture; durable retry buffer; Backend API; events database; snapshot store; web UI/browser | Local-only processing, storage, and communication; no WAN/cloud dependency |
| Local approved file input | One authorized recorded RGB source, provided as controlled input | No RTSP/MediaMTX required in GP1; not a platform video-recording or playback capability |
| Local persistent volumes | Buffer, structured events and one JPEG per accepted event | Approved retention and access; never Git or public storage |
| Local mock consumer (validation only) | Receives canonical `IStandardEvent` JSON | No actuator, PLC, or automatic response path |

Containers/services remain logically distinct even when co-located. Event/snapshot writes go through the Backend API and its persistence interfaces; AI retries do not bypass the API. A backend outage is handled by local buffering and idempotent retry, not by a second physical edge/cloud tier. Exact runtime/deployment artifact, volumes, endpoint bindings and technology labels are pending T4 ([#101](https://github.com/AIU-SoftWave/graduation-draft/issues/101)); finalize and re-render the UML deployment once that source of truth is locked.

## Tier split (fog style)

- **Edge (at the cameras):** motion/change gating, keyframe extraction, zone masking, snapshot buffer — no heavy AI.
- **Fog (on-site server):** AI detection (YOLO + ByteTrack) triggered by change, rules + event generation, local store, local site UI.
- **Cloud:** Backend API, events database, snapshot store, operator web UI, external event interface.

## Trade-offs

| Criterion | Edge–cloud | Fog | Cloud-based |
|---|---|---|---|
| WAN bandwidth | Lowest (events only) | Low (candidate frames on change) | Highest (all video) |
| Alert latency | Best | Good | Most exposed to WAN latency (NFR-01, Open #2) |
| On-site compute | Most | Medium | None |
| Operational complexity | Highest (many edge nodes) | Medium | Lowest |
| Offline behaviour | Full (edge keeps working) | Full at site (fog keeps working) | None (loss of WAN stops alerts) |

## Render

```bash
plantuml -tpng -o rendered deployment-edge-cloud.puml deployment-cloud.puml deployment-fog.puml deployment-comparison.puml
plantuml -tsvg -o rendered deployment-edge-cloud.puml deployment-cloud.puml deployment-fog.puml deployment-comparison.puml
```
