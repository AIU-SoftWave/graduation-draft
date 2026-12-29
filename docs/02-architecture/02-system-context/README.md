# Level 0: System Context Diagram (UML 2.x) — MVP

Source: [`system-context.puml`](./system-context.puml) · Rendered: [`rendered/system-context.png`](./rendered/system-context.png) (also SVG)

> **Migration note:** This native UML 2.x Level 0 System Context diagram replaces the earlier C4 Level 1 view (recoverable in git history).

**Source of truth:** [`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md). The context diagram models the MVP platform as a single `<<system>>` component with explicit boundary ports and UML 2.x provided/required interfaces, answering **what is inside vs. outside, and what crosses the boundary.** MVP-only — no dashed future elements.

## GP1 Context (T4 Accepted)

Source: [`system-context-gp1.puml`](./system-context-gp1.puml) · [PNG](./rendered/system-context-gp1.png) · [SVG](./rendered/system-context-gp1.svg).

The GP1 view follows [T4 #119](https://github.com/AIU-SoftWave/graduation-draft/pull/119). It retains the same five boundary interfaces as the [GP1 L1 container view](../03-containers/container-gp1.puml). The existing full-MVP context below remains the full-MVP / GP2 reference; its earlier open-decision notes are superseded by the accepted ADRs.

| Port | GP1 boundary | GP2 extension |
|---|---|---|
| `IAlertView` | Supervisor, view-only Fire alerts and one JPEG | Access and housekeeping alerts |
| `IRiskView` | Supervisor, zone-only risk summary | Shift/crew aggregation and extended trends |
| `IPlatformConfig` | IT source/ROI/Fire rules, static reference JPEG | Live cameras, schedules and additional rules |
| `IRtspStream` | Authorized local RGB `.mp4` input (canonical interface name retained) | Live RTSP camera streams |
| `IStandardEvent` | Optional read-only consumer, seven-field events | Site integration, still no actuation |

One device, no new cameras, no raw-video viewer or recording, no biometric identification or actuation. A separate distributed `ILocalSiteOps` interface is GP2-only. See [semester scope](../../01-requirements/requirements.md#11-semester-delivery-scope).

## The System Under Design

| Element | Description |
|---|---|
| **`<<system>>` AI Safety & Surveillance Platform (MVP)** | Shared detection and rules capability (access control, housekeeping, fire), standard event interface, operator interface, risk quantification dashboard (MVP-C06, BR-01, BR-03, BR-04, BR-05). |

## Actors (People)

| Actor | Uses the MVP for | MVP limits | Traces to |
|---|---|---|---|
| **Supervisor** | Reviews alerts (view-only) and risk views by zone, shift and crew | Acts outside the system; no action record; no live/replay feeds | CR-01, CR-02, CR-03, CR-04 · MVP-C12, MVP-C13 |
| **IT / Maintenance** | Connects and troubleshoots cameras; configures cameras, zones and rule sets without code changes | No approval workflow (Open #6 default); health, backups, updates TBD; no user-account management (no RBAC) | CR-06, CR-08 · FR-01, FR-19 |

## External Systems

| External System (`<<external>>`) | Direction | What crosses the boundary | Traces to |
|---|---|---|---|
| **Existing CCTV / IP Cameras** | In only (Platform requires `IRtspStream`) | Live RTSP streams (recorded video out of MVP — Open #10) | MVP-C01, FR-01, BR-02 |
| **External Alarm / Dashboard / Reporting Tools** | Out only (Platform provides `IStandardEvent`) | Standard event interface (documented fields; versioning deferred — Open #13) | CR-12, FR-08, NFR-10 |

## Boundary Interfaces

All five system-boundary contracts are cataloged across architecture levels in [`../interfaces.md`](../interfaces.md).

| Interface | Provider | Consumer | Direction / UML 2.x Wiring | Purpose | BRD Traceability |
|---|---|---|---|---|---|
| `IAlertView` | AI Safety & Surveillance Platform (MVP) | Supervisor | Platform provides (`sup --( IAlertView -- p_alerts`) | View-only safety alerts (access control, housekeeping, fire) with snapshots and metadata; Supervisor acts outside the system | CR-01, CR-02, CR-03, BR-01, BR-03, BR-04, MVP-C12, MVP-C13 |
| `IRiskView` | AI Safety & Surveillance Platform (MVP) | Supervisor | Platform provides (`sup --( IRiskView -- p_risk`) | Risk quantification dashboard views aggregated by zone, shift, and crew (no live/replay video feeds) | CR-04, BR-05, MVP-C06, MVP-C13 |
| `IPlatformConfig` | AI Safety & Surveillance Platform (MVP) | IT / Maintenance | Platform provides (`it --( IPlatformConfig -- p_config`) | Camera connection/troubleshooting, zone setup, and rule-set configuration without code changes (single shared access; no RBAC or approval workflow) | CR-06, CR-08, FR-01, FR-19, MVP-C14, Open #6 |
| `IRtspStream` | Existing CCTV / IP Cameras (`<<external>>`) | AI Safety & Surveillance Platform (MVP) | Platform requires (`p_rtsp -(0- cameras`) | Live RTSP stream ingestion from existing site cameras only; raw video stays on-site (recorded video out of MVP) | MVP-C01, FR-01, BR-02, Open #10 |
| `IStandardEvent` | AI Safety & Surveillance Platform (MVP) | External Alarm / Dashboard / Reporting Tools (`<<external>>`) | Platform provides (`p_events -0)- tools`) | Outbound standard event interface (events and snapshots with documented fields; no autonomous actions; versioning deferred) | CR-12, FR-08, NFR-10, BR-09, MVP-C03, Open #13 |

## Boundary Rules

- **No new cameras or sensors** (MVP-C01); thermal, RFID/UWB/BLE/GPS and face recognition are not used (MVP-C02).
- **No autonomous actions** — no access denial, no machinery shutdown; the system does not act on its own (BR-09, MVP-C03).
- **Alerts are view-only** — the Supervisor reviews and acts outside the system; no action record is kept (MVP-C12).
- **No role-based access in the MVP** (MVP-C14) — single shared access; configuration ownership Open #6; legal/privacy review pending (Open #7).
- **Raw video stays at the source;** only events and snapshots leave the pipeline. Storage default is on-premise (Open #7).
- **Deployment model (`Open #8` closed via [`ADR-001`](../../03-decisions/adr-001-deployment-topology.md)):** **Edge–Cloud split** for full MVP (self-hosted models on an on-site edge PC), instantiated in **GP1** as a single-device 4-container Docker Compose stack (+ GPU override).
- **No LLM in the MVP.** The agentic assistant is future scope; when built it would use an external LLM API (decided separately).

## Rendering Notes

- Built with **native UML 2.x PlantUML** (`skinparam componentStyle uml2` with `portin` / `portout`, lollipop/socket notation, and ball-and-socket assembly connectors `-(0-` / `-0)-`) — **no C4-PlantUML macros** or external includes.
- Requires **PlantUML `1.2023+`** (verified on **`1.2026.10`** with GraphViz `dot`); legacy `/usr/bin/plantuml` (`1.2020.02`) does not support `portin` / `portout`.
- Visual palette: blue = actors and `<<system>>` under design, slate/gray = `<<external>>` systems, white/navy squares = boundary ports.
- Deployment topology (edge/cloud placement) is intentionally **not** shown here; see [`../06-deployment/deployment-edge-cloud.puml`](../06-deployment/deployment-edge-cloud.puml) and [`ADR-001`](../../03-decisions/adr-001-deployment-topology.md) for the locked Edge–Cloud topology and GP1 single-device instantiation.

## Render

```bash
plantuml -tpng -o rendered system-context.puml system-context-gp1.puml
plantuml -tsvg -o rendered system-context.puml system-context-gp1.puml
```
