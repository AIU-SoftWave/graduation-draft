# Level 0: System Context Diagram (UML 2.5)

**Diagram:** [`system-context.drawio.svg`](./system-context.drawio.svg) *(editable in VS Code Draw.io Integration; renders natively on GitHub)*

![Level 0: System Context Diagram — AI Safety & Surveillance Platform](./system-context.drawio.svg)

**Source of truth:** [`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md) · **Canonical contracts:** [`../interfaces.md`](../interfaces.md)

The Level 0 System Context diagram models the platform as a single `<<system>>` component with five explicit UML 2.5 boundary ports and ball-and-socket lollipop (`O`) / socket (`(`) interfaces.

---

## Boundary Port Mapping

Following [`ADR-001`](../../03-decisions/adr-001-deployment-topology.md), [`ADR-002`](../../03-decisions/adr-002-evidence-and-privacy.md), [`ADR-003`](../../03-decisions/adr-003-config-and-shift-model.md), and [`ADR-006`](../../03-decisions/adr-006-tech-stack-and-latency.md):

| Boundary Port | Behavior & Contract |
|---|---|
| `IAlertView` | Supervisor view-only safety alerts (Fire, Access, Housekeeping) + 1 annotated JPEG snapshot |
| `IRiskView` | Supervisor risk views & trends by zone, shift, and crew (degrades to zone-only when shift schedules are unconfigured) |
| `IPlatformConfig` | IT direct LAN source, ROI polygon (on 1 static reference JPEG), rule, and shift configuration |
| `IRtspStream` | Live RTSP camera streams (`rtsp`) or authorized local RGB `.mp4` inputs (`mp4_file`); raw video stays on-site |
| `IStandardEvent` | Read-only HTTP/JSON polling (`GET /api/events`, 7 fields) + optional webhook (zero actuation) |

---

## System, Actors & External Systems

| Element | Stereotype | Role & MVP Guardrails | Traces to |
|---|---|---|---|
| **AI Safety & Surveillance Platform** | `<<system>>` | Config-driven detection & rules platform (`fire`, `access`, `housekeeping`), operator alert/risk UI, and standard event interface. | `MVP-C06`, `MVP-C08`, `BR-01`, `BR-03`–`BR-05` |
| **Supervisor** | Actor | Reviews view-only safety alerts (with 1 JPEG snapshot) and risk views. Acts **outside** the system — no confirm/dismiss/escalate controls or live/replay video. | `CR-01`–`CR-04`, `MVP-C12`, `MVP-C13` |
| **IT / Maintenance** | Actor | Registers/troubleshoots existing video sources and configures zones, rules, and shifts directly without code changes (single shared access; no RBAC or approval workflow). | `CR-06`, `CR-08`, `FR-01`, `FR-19`, `MVP-C14`, `Open #6` |
| **Existing CCTV / Video Sources** | `<<external>>` | Provides `IRtspStream` into the platform (live RTSP or authorized local `.mp4`). Existing cameras only; raw video stays on-site. | `MVP-C01`, `FR-01`, `BR-02`, `Open #10` |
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
