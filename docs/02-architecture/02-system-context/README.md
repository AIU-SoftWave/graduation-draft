# Level 0: System Context Diagram (UML 2.5) — MVP

**Diagram:** [`system-context.drawio.svg`](./system-context.drawio.svg) *(editable in VS Code Draw.io Integration; renders natively on GitHub)*

![Level 0: System Context Diagram — AI Safety & Surveillance Platform](./system-context.drawio.svg)

**Source of truth:** [`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md) · **Canonical contracts:** [`../interfaces.md`](../interfaces.md)

The Level 0 System Context diagram models the MVP platform as a single `<<system>>` component with five explicit UML 2.5 boundary ports and ball-and-socket lollipop (`O`) / socket (`(`) interfaces. One canonical diagram covers both **GP1** (40% Fire vertical slice) and **GP2** (100% MVP) — the outer boundary never changes.

---

## GP1 (40% Fire Slice) vs. GP2 (100% MVP) Boundary Mapping

Following the accepted T4 baseline ([#119](https://github.com/AIU-SoftWave/graduation-draft/pull/119): [`ADR-001`](../../03-decisions/adr-001-deployment-topology.md), [`ADR-002`](../../03-decisions/adr-002-evidence-and-privacy.md), [`ADR-003`](../../03-decisions/adr-003-config-and-shift-model.md), [`ADR-006`](../../03-decisions/adr-006-tech-stack-and-latency.md)):

| Boundary Port | GP1 Active Behavior (Fire Vertical Slice) | GP2 Full-MVP Extension |
|---|---|---|
| `IAlertView` | Supervisor view-only Fire alerts + 1 annotated JPEG snapshot | Adds Access Control and Housekeeping alerts |
| `IRiskView` | Supervisor zone-only risk summary | Adds per-shift and per-crew aggregation & trends |
| `IPlatformConfig` | IT source, ROI polygon & Fire rule config + static reference JPEG | Adds live RTSP cameras, shift schedules & all rule sets |
| `IRtspStream` | Authorized local RGB `.mp4` input (`source_type: "mp4_file"`, canonical name retained) | Live RTSP camera streams over site LAN |
| `IStandardEvent` | Read-only HTTP/JSON polling (`GET /api/events`, 7 fields) | Site integration / optional webhook (still zero actuation) |

A separate on-site offline fallback interface (`ILocalSiteOps`) activates in GP2 under the distributed Edge–Cloud deployment (`ADR-001`). See [semester delivery scope](../../01-requirements/requirements.md#11-semester-delivery-scope).

---

## System, Actors & External Systems

| Element | Stereotype | Role & MVP Guardrails | Traces to |
|---|---|---|---|
| **AI Safety & Surveillance Platform** | `<<system>>` | Config-driven detection & rules platform (`fire`, `access`, `housekeeping`), operator alert/risk UI, and standard event interface. | `MVP-C06`, `MVP-C08`, `BR-01`, `BR-03`–`BR-05` |
| **Supervisor** | Actor | Reviews view-only safety alerts (with 1 JPEG snapshot) and risk views. Acts **outside** the system — no confirm/dismiss/escalate controls or live/replay video. | `CR-01`–`CR-04`, `MVP-C12`, `MVP-C13` |
| **IT / Maintenance** | Actor | Registers/troubleshoots existing video sources and configures zones, rules, and shifts directly without code changes (single shared access; no RBAC or approval workflow). | `CR-06`, `CR-08`, `FR-01`, `FR-19`, `MVP-C14`, `Open #6` |
| **Existing CCTV / Video Sources** | `<<external>>` | Provides `IRtspStream` into the platform (local `.mp4` in GP1; live RTSP in GP2). Existing cameras only; raw video stays on-site. | `MVP-C01`, `FR-01`, `BR-02`, `Open #10` |
| **External Alarm & Reporting Systems** | `<<external>>` | Consumes `IStandardEvent` (outbound safety events only; strictly no access denial, PLC actuation, or machinery shutdown). | `CR-12`, `FR-08`, `NFR-10`, `BR-09`, `MVP-C03` |

---

## Boundary Rules (MVP Guardrails)

- **Existing cameras only (`MVP-C01`, `MVP-C02`):** No new cameras/sensors, thermal imaging, RFID/UWB/BLE/GPS tags, or face recognition/biometrics.
- **No autonomous actions (`BR-09`, `MVP-C03`):** Outbound integrations emit safety events only — no access denial or machinery shutdown.
- **View-only alerts & 1 JPEG evidence (`MVP-C12`, `MVP-C13`, `OPR-01`):** No in-app alert actions, no live or replay video viewer; strictly 1 annotated JPEG per alert.
- **No RBAC (`MVP-C14`):** Single shared trusted-LAN access in MVP (`Open #6`).
- **On-site privacy (`ADR-001`, `ADR-002`):** Raw video stays on-site; on-premise storage default (`Open #7`). No LLM/agentic assistant, multi-site, ERP/WMS, or event bus (`MVP-C04`, `MVP-C05`).

## Editing & Validation

- Edit [`system-context.drawio.svg`](./system-context.drawio.svg) directly in VS Code using the **Draw.io Integration** extension (or at `app.diagrams.net`) and save in place — do not add sticky notes, legend tables, or FR-ID walls inside the canvas.
- Validate before committing:
  ```bash
  python3 .github/scripts/check-docs.py
  ```
