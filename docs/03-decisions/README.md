# Architecture & Scope Decision Records (ADRs)

This folder tracks every binding technical and scope decision for the **AI-Powered Industrial Safety & Surveillance System**, mapped directly to the **18 Open Items** in [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md#7-open-decisions-118).

> **Rule:** A decision discussed in a meeting or chat is **not final** until its ADR is merged into `main` via PR (at least 2 peer approvals for blocking MVP items) and the linked Open Item in `requirements.md` is updated.

## Blocking Open Items (#1–#9) — Must Close in Research Round 4

| ADR | Covers Open Item(s) | Topic | Status | Owner |
|---|---|---|---|---|
| [`adr-001-deployment-topology.md`](./adr-001-deployment-topology.md) | **#8, #9** (+ GP1 `#10` exception) | Deployment topology (GP1 single-device direct-`.mp4` baseline; Edge–Cloud split for GP2) & pilot camera capacity | `Accepted` | `@AbooSalh` |
| [`adr-002-evidence-and-privacy.md`](./adr-002-evidence-and-privacy.md) | **#4, #7** | Alert snapshot specification (1 annotated JPEG `<=1280x720` Q80 on local volume behind `ISnapshotPersistence`), static reference frame (`MVP-C13`) & on-premise privacy | `Accepted` | `@AbooSalh` |
| [`adr-003-config-and-shift-model.md`](./adr-003-config-and-shift-model.md) | **#5, #6** | Direct LAN IT config, hybrid `IConfigSync`, GP1 Fire rules (`IRuleEvaluator` / `FireRule`), and GP2 shift-to-zone crew mapping | `Accepted` | `@AbooSalh` |
| [`adr-004-fire-detection-baseline.md`](./adr-004-fire-detection-baseline.md) | **#3** (Fire) | Visual fire detection model, temporal debounce & false-alert threshold *(validated FIRST per `MVP-C09`)* | `Proposed` | TBD |
| [`adr-005-access-control-method.md`](./adr-005-access-control-method.md) | **#1** | Detection method for unauthorized presence (restricted zone vs. vest/schedule) | `Proposed` | TBD |
| [`adr-006-tech-stack-and-latency.md`](./adr-006-tech-stack-and-latency.md) | **#2** + Stack/Repo | End-to-end latency budget (`p95 ≤ 5 s`, isolated telemetry), ASP.NET Core / Postgres / Local Volume / React / SSE stack & `src/` monorepo contract | `Accepted` | `@AbooSalh` |

## Non-Blocking Open Items (#10–#18) — Defaults Active Unless Overridden

| Open # | Topic | Active Proposed Default (`requirements.md` §8) |
|---|---|---|
| **#10** | Recorded video support | Live RTSP camera feeds for full MVP; **explicit GP1 exception (`ADR-001`):** direct local `.mp4` feed in GP1, live RTSP/MediaMTX deferred to GP2 |
| **#11** | Alert filtering & search | Basic reverse chronological (newest-first) alert list only; filtering/search later |
| **#12** | Facility layout on dashboard | Risk by zone without a floor-plan layout |
| **#13** | Event interface docs & versioning | Document concrete MVP fields (`interfaces.md` §6.1); defer versioning |
| **#14** | User-controlled service toggle | All 4 services configured on shared platform; no end-user toggle |
| **#15** | Event & snapshot retention | Retain for validation and review period |
| **#16** | Cost / affordability target | No numeric cost target for MVP |
| **#17** | Validation start & end dates | Follow academic schedule; confirm with graduation supervisor |
| **#18** | Demo mode | Deferred |

## Creating a New ADR

1. Open an issue using `.github/ISSUE_TEMPLATE/decision-adr.md`.
2. Copy [`TEMPLATE.md`](./TEMPLATE.md) to `adr-NNN-short-kebab-title.md`.
3. Submit a PR and update the status table above once approved.
