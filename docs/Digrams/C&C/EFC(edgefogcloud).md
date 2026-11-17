@startuml
!include <C4/C4_Container.puml>

skinparam backgroundColor #FFFFFF
skinparam shadowing false
skinparam defaultTextAlignment center

title Containers - MVP (Edge / Fog / Cloud)

Person(sup, "Supervisor", "Reviews alerts (view-only)\nand risk views by zone,\nshift and crew (MVP-C12)")
Person(it, "IT / maintenance", "Connects cameras; configures\ncameras, zones and rule sets\nwithout code changes")

System_Ext(cameras, "Existing CCTV / IP cameras", "Source only - live RTSP feeds.\nNo new cameras or sensors (MVP-C01).")
System_Ext(tools, "External alarm / dashboard /\nreporting tools", "Consume the standard event\ninterface (CR-12, FR-08, NFR-10).")

System_Boundary(platform, "AI Safety & Surveillance Platform (MVP)", "Edge, fog and cloud tiers") {

rectangle "EDGE tier - small compute box next to the cameras\ndeployment placement TBD (Open #8)" as EDGE #FFFFFF;line.dashed {
Container(capture, "Edge capture agent", "service", "Decodes RTSP (FR-01); motion gating\n+ periodic keyframe; zone masking;\nsnapshot ring buffer; camera health checks\n(proposed - not in the earlier diagram)")
}

rectangle "FOG tier - on-site node, more compute than edge\ndeployment placement TBD (Open #8)" as FOG #FFFFFF;line.dashed {
Container(det, "AI detection service", "service", "Self-hosted fine-tuned models:\nYOLO + ByteTrack (FR-02)")
Container(fogapi, "Fog backend", "service", "Local API + configured rule sets:\naccess (FR-04), housekeeping (FR-26),\nfire (FR-25). Configuration, not code\n(BR-07, MVP-C08)")
ContainerDb(fogstore, "Fog local store", "store", "Buffers events + snapshots\nwhen the cloud is unreachable")
Container(fogui, "Local site UI", "web app", "On-site panel: local alerts +\nsite config; works offline\n(IT/maintenance + site staff)")
}

rectangle "CLOUD tier - highest compute, central\ncloud or on-prem (Open #8)" as CLOUD #FFFFFF;line.dashed {
Container(api, "Backend API", "service", "Standard event interface (FR-08, NFR-10);\noperator endpoints (FR-11, FR-12);\nrisk aggregation (FR-14); config endpoints (FR-19)")
ContainerDb(eventsdb, "Events database", "database", "Structured events\n(FR-09; retention Open #15)")
ContainerDb(snaps, "Snapshot store", "object store (TBD)", "One snapshot per alert\n(CR-02, FR-07, FR-09)")
Container(ui, "Operator web UI", "web app", "Alerts view-only (FR-11);\nrisk views (FR-12, FR-14);\nconfig screens (FR-19)")
}

}

Rel(cameras, capture, "Live RTSP in", "RTSP / site LAN")
Rel(capture, det, "Candidate frames\n(motion-gated, zone-masked)", "site LAN")
Rel(det, fogapi, "Tracks and detections")
Rel(fogapi, capture, "Alert trigger +\nzone mask config", "site LAN")
Rel(capture, fogapi, "Best snapshot +\ncamera health", "site LAN")
Rel(fogapi, fogstore, "Events + snapshots")
Rel(fogui, fogapi, "Local alerts +\nsite config", "HTTP / site LAN")
Rel(fogapi, api, "Syncs events + snapshots", "buffered; tolerates offline")
Rel(api, fogapi, "Syncs camera, zone +\nrule-set config", "on save")
Rel(api, eventsdb, "Persists events")
Rel(api, snaps, "Persists snapshots")
Rel(ui, api, "Alerts, risk views, config", "HTTP")
Rel(api, tools, "Standard event\ninterface out", "Event API")
Rel(sup, ui, "Views alerts\nand risk views")
Rel(it, ui, "Connects cameras;\nconfigures zones, rule sets")
Rel(it, fogui, "On-site maintenance\nand config")

Lay_D(capture, det)
Lay_D(fogstore, api)
Lay_D(fogui, ui)
Lay_R(fogui, det)

SHOW_LEGEND()

@enduml
