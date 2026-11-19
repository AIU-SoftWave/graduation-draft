---
title: "Deployment Topologies"
status: "current"
last_updated: "2026-11-18"
tags:
  - diagrams
  - deployment
  - mvp
---

# Deployment Topologies

Three deployment styles for the same MVP platform ([`../../BRD_MVP_v2.md`](../../BRD_MVP_v2.md)). Deployment model is Open item #8 (cloud vs on-prem TBD); these diagrams compare the options, they do not commit to one.

| Style | Source | Rendered | Summary |
|---|---|---|---|
| Edge–cloud (reference) | [`deployment_topology.puml`](./deployment_topology.puml) | `rendered/deployment_topology.png` / `.svg` | Detection and rules run on edge nodes at the site; only events and evidence refs go to the cloud. Lowest bandwidth, most on-site compute. |
| Cloud-based | [`deployment_cloud_based.puml`](./deployment_cloud_based.puml) | `rendered/deployment_cloud_based.png` / `.svg` | All processing in the cloud; cameras stream over the WAN. Simplest to operate, highest bandwidth, most sensitive to alert latency. |
| Fog computing | [`deployment_fog_computing.puml`](./deployment_fog_computing.puml) | `rendered/deployment_fog_computing.png` / `.svg` | Three tiers: edge boxes gate on scene change, the on-site fog node runs detection + rules, the cloud stores and presents. Middle ground on bandwidth and complexity. |
| One-glance comparison (slide) | [`deployment_styles_comparison.puml`](./deployment_styles_comparison.puml) | `rendered/deployment_styles_comparison.png` / `.svg` | Each style as a self-contained card: verdict badge (recommended / fallback / rejected), mini topology, pros/cons footer. Intended for the midterm design slide. |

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
java -jar /usr/share/plantuml/plantuml.jar -tpng -o rendered deployment_topology.puml
java -jar /usr/share/plantuml/plantuml.jar -tpng -o rendered deployment_cloud_based.puml
java -jar /usr/share/plantuml/plantuml.jar -tpng -o rendered deployment_fog_computing.puml
java -jar /usr/share/plantuml/plantuml.jar -tpng -o rendered deployment_styles_comparison.puml
```

SVG: same commands with `-tsvg`.
