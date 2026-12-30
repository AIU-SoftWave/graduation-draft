# Use Case Diagram — MVP

**Diagram:** [`use-case-mvp.drawio.svg`](./use-case-mvp.drawio.svg) *(editable in VS Code Draw.io Integration; renders natively on GitHub)*

![Use Case Diagram — AI Safety & Surveillance Platform (MVP)](./use-case-mvp.drawio.svg)

**Source of truth:** [`docs/01-requirements/requirements.md`](../../01-requirements/requirements.md). The diagram shows **MVP-only features** — no dashed future elements. Deferred capabilities are listed at the bottom of this page, in text only.

The BRD-v1.3-based version of this diagram (13 use cases, 7 actors) is recoverable in git history.

## Modeling Rules Applied

- **Goal level only:** each bubble is an actor goal, not a feature.
- **MVP-only:** what the MVP commits to; nothing future is drawn.
- **View-only alerts:** the Supervisor reviews alerts and acts **outside the system**; the system does not record or perform alert actions (MVP-C12).
- **No role-based access in the MVP** (MVP-C14): there is no authentication/RBAC use case; configuration ownership is Open item #6 (default: IT configures directly, no approval workflow).
- **No deferred machinery drawn:** assistant, alert actions, feeds, reports, demo replay are absent from the diagram by design.

---

## UC-M1 — View safety alerts

- **Use Case Name:** View safety alerts
- **Description:** See access, housekeeping and fire alerts as they are detected, in one operator interface, each alert carrying one snapshot, so the condition can be judged quickly without watching raw video.
- **Actors:** Supervisor (primary); the system
- **Trigger:** A monitored condition is detected on a connected camera feed and an alert arrives — or the Supervisor opens the alert list.
- **Preconditions:** A camera is connected (FR-01); the relevant rule set is configured for the zone (FR-19); the Supervisor has access to the operator interface (single shared access; no RBAC, MVP-C14).
- **Main Success Scenario:**
  1. The system processes the camera feed and detects a relevant condition (FR-02, FR-04, FR-25, FR-26).
  2. The system creates a structured event — type, time, camera or zone, source — with one snapshot per alert (FR-07, CR-02).
  3. The system stores the event and snapshot so the interface and dashboard can retrieve them (FR-09).
  4. The alert appears in the operator interface (FR-11).
  5. The Supervisor reviews the alert and its snapshot.
- **Alternative / Exception Flows:**
  - A1 — Detection confidence low or ambiguous: the system still records the event; validation thresholds (Open item #3) decide pass/fail per service.
  - A2 — Camera unreachable: no alerts are produced from that feed; troubleshooting is IT's job (no auto-recovery claim in the MVP — NFR-05 deferred).
- **Postconditions:** The alert (with snapshot) is visible in the operator interface and the event is stored for the dashboard. The Supervisor acts outside the system; no action record is kept (MVP-C12).
- **Traces to:** FR-11, FR-07, FR-09, FR-02, FR-04, FR-25, FR-26 · CR-01, CR-02 · BR-01, BR-03 · S-01, S-02 · Open items #2, #3, #4, #11.

## UC-M2 — Review facility risk views

- **Use Case Name:** Review facility risk views
- **Description:** See risk aggregated per zone, per shift and per crew, and whether it is improving — instead of paper logs and spreadsheets.
- **Actors:** Supervisor
- **Trigger:** The Supervisor opens the risk dashboard.
- **Preconditions:** Events are stored (FR-09); a shift-schedule-to-zone mapping exists as the crew/shift data source (Open item #5 default).
- **Main Success Scenario:**
  1. The system aggregates stored events into per-zone risk views (FR-12; facility layout without a floor plan — Open item #12 default).
  2. The system aggregates events into per-zone, per-shift and per-crew views and shows whether risk is improving (FR-14).
  3. The Supervisor reviews where risk is concentrated and follows up outside the system.
- **Alternative / Exception Flows:**
  - A1 — No events for a zone/shift/crew: the view shows zero or empty rather than an error.
  - A2 — Shift data unavailable: per-shift and per-crew views degrade to per-zone until the mapping is provided (Open item #5).
- **Postconditions:** The risk picture reflects stored events; no data is modified.
- **Traces to:** FR-12 (`Should`), FR-14, FR-09 · CR-03, CR-04 · BR-03, BR-05 · S-01 · Open items #5, #12.

## UC-M3 — Connect and configure cameras, zones and rule sets

- **Use Case Name:** Connect and configure cameras, zones and rule sets
- **Description:** Connect the cameras already on site and configure zones and rule sets in one place, without code changes.
- **Actors:** IT / maintenance
- **Trigger:** IT connects a camera or starts configuring a zone or rule set for a service.
- **Preconditions:** IT has access to the configuration interface (single shared access, MVP-C14; ownership per Open item #6 default: IT configures directly); a camera is available on site (MVP-C01).
- **Main Success Scenario:**
  1. IT connects the platform to an existing camera feed (FR-01; live feeds only — recorded video is Open item #10, default out).
  2. IT configures zones on the camera feeds.
  3. IT configures the rule sets for the MVP services — access control (FR-04), housekeeping (FR-26), fire detection (FR-25) — without code changes (FR-19, BR-07).
  4. The system applies the configuration to the shared detection and rules capability (MVP-C08).
- **Alternative / Exception Flows:**
  - A1 — Configuration invalid: the error is reported; the previous configuration stands (no approval workflow in the MVP, Open item #6).
  - A2 — A service underperforms during validation: it is descoped with a documented reason and revisited later (MVP-C07); the shared platform is unaffected.
- **Postconditions:** The camera is connected and the rule sets are active as configuration; no code changed (S-05).
- **Traces to:** FR-01, FR-19, FR-04, FR-25, FR-26 · CR-06, CR-08 · BR-02, BR-07, BR-08 · S-04, S-05 · Open items #6, #10.

## UC-M4 — Consume standardized event stream

- **Use Case Name:** Consume standardized event stream
- **Description:** Connect existing alarm, dashboard or reporting tools to the standard event interface so they can consume safety events.
- **Actors:** External systems (alarm / dashboard / reporting tools)
- **Trigger:** An external tool consumes the event interface (CR-12).
- **Preconditions:** The event interface exposes the event fields the MVP uses (FR-08; documentation kept, versioning deferred — Open item #13 default).
- **Main Success Scenario:**
  1. The system publishes events through the standard event interface (FR-08, BR-04).
  2. The external tool consumes the events for its own alarm, dashboard or reporting purposes.
- **Alternative / Exception Flows:**
  - A1 — Interface fields change during validation: the documented field list is updated (versioning deferred, Open item #13).
- **Postconditions:** The external tool receives the MVP event stream; the platform remains independent of consumer implementations.
- **Traces to:** FR-08, FR-07 · CR-12 · BR-04 · NFR-10 · Open item #13.

---

## Actor Overview

| Actor | Use cases | MVP source |
|---|---|---|
| Supervisor | UC-M1, UC-M2 | `requirements.md` §2.1 |
| IT / maintenance | UC-M3 | `requirements.md` §2.1 |
| External systems | UC-M4 | CR-12 |

## Deferred to Later Phases (text only — not drawn)

| Capability | Why deferred | Would appear as |
|---|---|---|
| Alert actions — confirm / dismiss / escalate (FR-13) | MVP-C12: view-only; Supervisor acts outside the system | Supervisor use case + action record |
| Live and replay feed viewing (FR-10) | MVP-C13 | Supervisor use cases |
| Audit / regulatory reports and export (FR-15) | Deferred with G-04, S-06 | Manager/Auditor use case |
| Agentic AI assistant — ask questions, draft reports (FR-16–18) | Future scope; external LLM API when built | Manager use cases + external LLM system |
| Role-based access, audit log, redaction (FR-21–23, NFR-06/07) | MVP-C14; legal review pending (Open item #7) | Admin use cases |
| Demo replay (FR-24) | Open item #18: deferred | Graduation supervisor use case |
| Service enable/disable toggle (FR-20) | Open item #14 default: all four configured, no end-user toggle | Owner/Admin use case |
| Missing PPE, work at height, machine proximity (FR-03/05/06) | Replaced by the MVP service set (Q-02) | Service rule sets |

## Editing & Validation

Edit [`use-case-mvp.drawio.svg`](./use-case-mvp.drawio.svg) directly in VS Code using **Draw.io Integration** (or at `app.diagrams.net`) using the shared `#1D4ED8` / `#EFF6FF` palette and zero-clutter rules. Run `python3 .github/scripts/check-docs.py` before committing.
