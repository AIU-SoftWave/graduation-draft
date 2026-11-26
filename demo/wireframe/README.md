# SafeSite AI — clickable wireframe

A no-build, dependency-free prototype of the **AI-Powered Industrial Safety & Surveillance System** for the GP midterm (19 Nov 2026). It demonstrates the end-to-end story — detection → event → operator decision → risk → report → audit — with fully mocked data, photoreal-leaning SVG camera scenes (true perspective, lighting, workers in PPE, forklift, racking, fire and smoke) and a presenter storyboard.

- **Stack:** plain HTML, CSS and classic `<script>` files. No framework, bundler or package install. Inter and JetBrains Mono load from Google Fonts when online; offline it falls back to system fonts.
- **Mock only:** there is no model, camera, broker, database or LLM behind this UI. All state lives in `window.SS.engine.state` and resets on reload.
- **Audience:** supervisors, IT administrators, managers, auditors and QA/safety operators (role definitions from the BRD).

## Run it

```bash
cd demo/wireframe
python3 -m http.server 8000
# open http://localhost:8000
```

Any static server works (`npx serve`, `php -S`, etc.). Opening `index.html` directly may work in most browsers, but a local server is recommended so hash routing and `sessionStorage` behave consistently.

**Demo controls**
- Role switcher: top-right select (labeled “demo” in the UI; there is no real login).
- Simulator pause/resume: status bar, bottom left.
- Demo reset: **Replay & storyboard → Reset demo data** (restores seed data, 12 s event interval and the Supervisor role).
- `Esc` closes modals; the mobile menu button appears below 960 px.

## Screens

| Route | Screen | Roles with access |
|---|---|---|
| `#/dashboard` | Safety overview — KPIs, live tiles, active alerts, services | All |
| `#/live` / `#/live/:cameraId` | Live feeds — camera rail, zones/detections, playback scrubber, rules | Supervisor, IT admin |
| `#/alerts` | Alerts & events — filters, search, simulate, CSV export | Supervisor |
| `#/alerts/:id` | Alert detail — evidence, detection/rule trace, decision, timeline | Supervisor |
| `#/risk` | Risk dashboard — weighted risk by zone/type/shift, trend, focus list | Supervisor, manager, QA |
| `#/reports` | Reports & audit — report preview, issue/export, audit trail | Supervisor, manager, auditor |
| `#/config` | Configuration — cameras, zones, rules, services, users | IT admin, QA |
| `#/assistant` | Safety assistant — grounded Q&A, citations, draft reports | Supervisor, manager, QA |
| `#/health` | System health — pipeline, edge nodes, storage, camera diagnostics | IT admin |
| `#/demo` | Demo & replay — 5-minute presenter storyboard and scenario triggers | Every role (presenter tool) |

Role enforcement is demonstrated live: a denied route shows an access-restricted screen, a quick role-switch shortcut and a note that the attempt was written to the audit log (FR-21).

## Five-minute demo script

The **Demo & replay** screen contains the timed storyboard and presenter notes. The intended flow:

1. **Overview (0:00)** — open alerts, critical count, offline camera banner, risk-by-zone.
2. **Triage (0:45)** — fire alert detail, evidence, detection rule trail, confirm violation (writes audit entry).
3. **Assistant (1:45)** — ask “Which zone is riskiest this week?” and follow citations back to alerts.
4. **Risk (2:30)** — severity-weighted zone ranking, event mix and shift load; “not just raw alerts”.
5. **Configuration (3:15)** — toggle a service, edit a rule/zone, show role-gated access.
6. **Reports (4:00)** — generate a draft, preview, issue and export; open the audit tab.
7. **Health (4:30)** — pipeline health, edge node gauges, offline camera and reconnect.
8. **Close (5:00)** — mock-vs-pilot table and service coverage.

Scenario buttons on the same screen create one of the five event types immediately, so the presentation never depends on the random simulator.

## Coverage against the BRD

This prototype illustrates the midterm full-vision UX built around the service set recorded in [`docs/overview/scope-mvp.md`](../../docs/overview/scope-mvp.md) and the full-vision BRD ([`docs/brd/full/`](../../docs/brd/full/README.md)). Note that the narrowed implementation scope is governed by [`docs/brd/mvp/brd-mvp.md`](../../docs/brd/mvp/brd-mvp.md) (`BRD-MVP-2026-11` v2.0), which defers live/replay feeds, alert actions, audit reports, RBAC, and the assistant.

| BRD requirement | Demonstrated in the wireframe |
|---|---|
| FR-01, FR-10 — camera streams and live/recorded feeds | Live feeds, camera health, snapshot/clip evidence views |
| FR-04, FR-07, FR-09 — zone intrusion, structured events, storage | Alerts list/detail, event schema (ID, severity, confidence, camera, zone, timestamps, evidence) |
| FR-11–13 — filterable alerts, facility overview, decisions | Alerts table/filters, dashboard, confirm/escalate/dismiss modals |
| FR-14 — facility risk indicators | Risk dashboard: severity-weighted zone score, event mix, shift load, 7/30/90-day filters |
| FR-15 — audit reports | Reports & audit: generate, preview, issue, export HTML/CSV, audit log |
| FR-16–18 — assistant, interpretation, draft reports | Assistant screen with templated, cited answers and draft report action |
| FR-19, FR-20 — configuration and service toggles | Configuration tabs: cameras, zones (editable polygons), rules, services, users |
| FR-21, FR-22 — RBAC and audit log | Role switcher, nav filtering, access-denied screen, audit entries for decisions/config |
| FR-23 — face redaction | Redaction toggle on evidence views (visual demo only) |
| FR-24 — replay demo footage | Demo & replay storyboard, playback scrubber on live feeds |
| CR-01–CR-12 | Screens above collectively; the on-screen demo script names the CRs in presenter notes |

**Not in this wireframe:** PPE detection, work-at-height, person–machine proximity (excluded from the MVP scope); real model inference; MQTT/event-stream consumers; SSO; persistent storage; biometric redaction.

## Mock vs. pilot

| Area | This prototype | Pilot target |
|---|---|---|
| Camera feeds | Perspective SVG scenes with scripted detections | RTSP streams via edge agents |
| Detections | Hard-coded boxes/confidence values | YOLOv8s-safety on edge GPU |
| Event bus | In-browser state + change bus | MQTT broker + durable queue |
| Evidence storage | Demo references only | Object storage, 30-day retention |
| Assistant | Templated answers over demo data | Retrieval + LLM service (future) |
| Identity | Topbar role switcher | SSO / RBAC provider |

## Project structure

```
demo/wireframe/
├── index.html              app shell and script order
├── assets/styles.css       graphite + cobalt theme, camera post-processing, layout, responsive rules
└── js/
    ├── data.js             seed site, zones, cameras, rules, services, events, reports, audit
    ├── scenes.js           perspective camera scenes (pinhole model), zone/detection overlays
    ├── engine.js           state, simulator, risk analytics, audit, export/reset APIs
    ├── components.js       icons, badges, tables, charts, modal, toast, chrome
    ├── app.js              hash router, role gating, simulator tick, auto-refresh
    └── screens/            one file per screen (10 screens) + denied/not-found states
```

All modules attach to a single `window.SS` namespace. Screens expose `{ title, render(param), mount(param) }` and call `SS.app.refresh()` after mutations. The engine owns all domain mutations so the prototype can be swapped for a real API later.

## Known limitations

- State is in memory; a reload or **Reset demo data** returns to the seed state. Exports are browser downloads generated from the same mock state.
- Camera scenes are generated SVG (`js/scenes.js`) rather than external image/video assets, so the demo works offline and under `file://`. Each scene uses a pinhole camera model in metres; detection boxes and zone polygons in `data.js` come from `SS.scenes.layout()`. If you move an object in a scene, re-run that function and copy the new coordinates into `data.js`.
- The assistant explains *how* it is grounded but is intentionally not an LLM; answers are deterministic templates over `SS.engine.state`.
- RBAC is client-side only and exists to demonstrate the UX and audit behavior, not to secure data.
- Layout targets 1366×768 and above; responsive fallbacks are included down to 390 px for tablet/mobile review.

## Related documents

- Active MVP BRD: [`docs/brd/mvp/brd-mvp.md`](../../docs/brd/mvp/brd-mvp.md)
- Full-Vision Reference BRD: [`docs/brd/full/`](../../docs/brd/full/README.md) (FR/CR/NFR IDs above), traceability: [`docs/brd/full/appendix-a-traceability-matrix.md`](../../docs/brd/full/appendix-a-traceability-matrix.md)
- MVP scope and roles: [`docs/overview/scope-mvp.md`](../../docs/overview/scope-mvp.md), [`docs/overview/users-and-roles.md`](../../docs/overview/users-and-roles.md)
- UML 2.x Architecture Diagrams & Interface Catalog: [`docs/diagrams/`](../../docs/diagrams/README.md) (`01-use-case/` through `06-deployment/`, plus [`interfaces.md`](../../docs/diagrams/interfaces.md))
