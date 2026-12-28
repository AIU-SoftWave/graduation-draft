[← Decisions Hub](./README.md) | [Interface Catalog](../02-architecture/interfaces.md)

# ADR-002: Alert Evidence Snapshot & Privacy Controls

| Field | Value |
|---|---|
| **Status** | Accepted |
| **Owner** | `@AbooSalh` (`squad:software`) |
| **Linked BRD Items** | `Open #4` (Alert evidence), `Open #7` (Privacy & security), `CR-02`, `FR-07`, `FR-09`, `OPR-01`, `OPR-06`, `MVP-C02`, `MVP-C13`, `MVP-C14` |
| **Research Input** | [`tech-stack-spike.md`](../04-research/04-deployment-and-stack/tech-stack-spike.md) |

## 1. Context
Supervisors need visual proof to judge alerts quickly (`CR-02`) without live or replay video viewing (`MVP-C13`). Meanwhile, the MVP excludes RBAC (`MVP-C14`), face recognition/biometrics (`MVP-C02`), and automated redaction (`FR-23` deferred), requiring clear, enforceable evidence and privacy contracts before implementation.

## 2. Options Considered
| Area | Option A *(Selected)* | Option B |
|---|---|---|
| **Evidence (`Open #4`)** | Strictly **1 annotated JPEG snapshot per alert** (`<=1280x720`, quality 80) stored on a private on-premise Docker volume (`LocalSnapshotStore` behind `ISnapshotPersistence`) and proxied by Backend | 5–10 s video clip per alert (higher storage, violates `MVP-C13`) |
| **ROI Setup (`MVP-C13`)** | **1 static reference frame JPEG per camera** (`GET /api/cameras/{id}/reference-frame`) for ROI polygon drawing | Embedded live/replay video player in UI (violates `MVP-C13`) |
| **Privacy (`Open #7`)** | **On-premise/local storage only** (persistent Docker volume mounted privately in `backend`); zero identity/face features; Backend proxy URLs | Cloud object storage with public presigned URLs (requires data-residency approval and expires old alert links) |

## 3. Decision
1. **Alert Evidence Specification (`Open #4`, `OPR-01`):**
   - Strictly **1 JPEG snapshot per alert**, uploaded atomically with the 7-field JSON payload on `POST /api/events` (`multipart/form-data`).
   - **Encoding & Annotation:** Max resolution **`<= 1280x720`**, **JPEG quality `80`**, with the detection bounding box, class/confidence label, and UTC timestamp rendered onto the frame by `ai-detector` prior to upload.
   - **Storage & Reference (`ISnapshotPersistence`):** Stored on a private on-premise **local filesystem Docker volume** (`/data/snapshots/{camera_id}/{event_id}.jpg`) via `LocalSnapshotStore`. MinIO Community Edition was rejected because [`minio/minio`](https://github.com/minio/minio) was archived (EOL) in April 2026 with no official community Docker images or CVE patches; because storage is isolated behind `ISnapshotPersistence`, GP2 can swap to a maintained S3 store ([RustFS](https://github.com/rustfs/rustfs) or [SeaweedFS](https://github.com/seaweedfs/seaweedfs)) with zero API/UI changes. Backend canonicalizes `snapshot_ref` to `/api/snapshots/{event_id}.jpg` and streams `image/jpeg` bytes so disk paths stay private and alert links never expire.
2. **Static Reference Frame for ROI Drawing (`MVP-C13`):**
   - To draw zone polygons without a video player, `ai-detector` extracts frame 1 (`<= 1280x720` JPEG, quality 80) when loading a video source and uploads it once via `PUT /internal/cameras/{camera_id}/reference-frame`.
   - Backend caches it on the same private volume (`/data/reference-frames/{camera_id}.jpg`) and serves it to `Operator Web UI` at `GET /api/cameras/{camera_id}/reference-frame`.
3. **Privacy & Security Boundaries (`Open #7`, `OPR-06`):**
   - **On-premise/local storage only** for MVP — raw video never leaves the local machine/site LAN.
   - **Zero biometrics or worker identity fields** in any event, snapshot metadata, or database table (`MVP-C02`).
   - **Zero video clip storage or playback endpoints** (`MVP-C13`).
   - Site supervisor/legal sign-off remains required before running on real factory footage in GP2.

## 4. Impacted Artifacts
- [x] [`docs/02-architecture/openapi-mvp.yaml`](../02-architecture/openapi-mvp.yaml) (`POST /api/events`, `GET /api/snapshots/{event_id}.jpg`, `GET /api/cameras/{camera_id}/reference-frame`)
- [x] [`experiments/fire-detection/samples/sample-fire-event.json`](../../experiments/fire-detection/samples/sample-fire-event.json)
- [ ] [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md) (sync snapshot proxy & reference-frame endpoints)
- [ ] [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md) (close `Open #4`, update `Open #7`)
