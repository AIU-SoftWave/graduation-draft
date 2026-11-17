@startuml
skinparam backgroundColor #FFFFFF
skinparam shadowing false
skinparam componentStyle uml2
skinparam defaultTextAlignment center
skinparam ArrowColor #455A64
skinparam component {
BackgroundColor #FFFFFF
BorderColor #607D8B
}
skinparam package {
BorderColor #607D8B
BackgroundColor #FFFFFF
}
skinparam database {
BackgroundColor #FFFFFF
BorderColor #607D8B
}

title Components - Edge node (AI detection service + Edge backend)

component "Existing CCTV / IP cameras" as cameras #EEEEEE
component "Local edge UI" as edgeui #EEEEEE
component "Backend API (central)" as api #EEEEEE
database "Edge local store" as edgestore #EEEEEE

package "AI detection service" {
component "RTSP Ingestion\n(FR-01)" as ingest
component "Detector\n(YOLO, FR-02)" as detector
component "Tracker\n(ByteTrack, FR-02)" as tracker
}

package "Edge backend" {
component "Local API" as localapi
component "Access rule set\n(FR-04)" as access
component "Housekeeping rule set\n(FR-26)" as house
component "Fire rule set\n(FR-25)" as fire
component "Configuration\n(BR-07, MVP-C08)" as config
component "Sync" as sync
}

' ---- AI detection service ----
cameras -0)- ingest : Live RTSP in
ingest -0)- detector
detector -0)- tracker
tracker -0)- localapi : Tracks and\ndetections

' ---- Edge backend ----
localapi -0)- edgeui : Local alerts +\nsite config

localapi -0)- access : Detections
localapi -0)- house : Detections
localapi -0)- fire : Detections

access -0)- localapi : Events +\nsnapshots
house -0)- localapi : Events +\nsnapshots
fire -0)- localapi : Events +\nsnapshots

localapi -0)- config : Site config
api -0)- config : Syncs camera, zone +\nrule-set config
config -0)- access : Applies zone +\nrule-set config
config -0)- house : Applies zone +\nrule-set config
config -0)- fire : Applies zone +\nrule-set config

edgestore -0)- localapi : Events +\nsnapshots
edgestore -0)- sync : Buffered events\n+ snapshots
sync -0)- api : Syncs events +\nsnapshots

@enduml
