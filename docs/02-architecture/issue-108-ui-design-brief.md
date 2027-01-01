# Issue #108 — View-Only Fire Alert Feed: UI Design Brief

**Status:** Consolidated engineering and design brief for [Issue #108](https://github.com/AIU-SoftWave/graduation-draft/issues/108) (GP1, Fire-only). It separates confirmed requirements and accepted decisions from repository observations, proposals, and unresolved decisions. It does not approve a design direction or change requirements, ADRs, or API contracts. Consolidated from the earlier Issue #108 audit, product-understanding, and design-research drafts, which remain unchanged.

**Repository snapshot:** branch `108-ui-view-only-live-fire-alert-feed-1-jpeg-snapshot-modal` at `8d46b35` (2026-12-30).

---

## 1. Purpose, Scope and Explicit Exclusions

**Purpose:** Deliver the Supervisor's view-only Fire Alert feed for GP1 in `src/web/`: live incoming alerts, newest-first history, camera/zone context, connection feedback, and a single-JPEG evidence modal. Build mock-first against the OpenAPI contract, then wire REST + SSE when backend endpoints are available.

**In scope (confirmed):**
- View-only Fire alert list fed by `GET /api/events` and SSE `GET /api/events/stream`.
- Newest-first ordering by `timestamp` descending, with `event_id` deduplication and initial/reconnect/periodic REST reconciliation.
- Alert display of `event_type`, `timestamp`, resolved camera/zone names (raw ID fallback), `source`, and exactly one JPEG thumbnail.
- Connection status badge and a full-size modal for that alert's single JPEG.
- Frontend build and unit tests verifying zero alert-action buttons and zero `<video>` tags.
- Mock-first development behind an adapter matching [`openapi-mvp.yaml`](./openapi-mvp.yaml), with a canonical path under `src/web/`.

**Explicitly out of scope for Issue #108:**
- Access-control and housekeeping alerts, or any hazard-type switcher/tabs.
- Confirm, dismiss, escalate, acknowledge, or any action controls/records (`MVP-C12`, `FR-11.3`); the Supervisor responds outside the system.
- Live or replay video, video clips, `<video>` players, or non-JPEG media fallback (`MVP-C13`, `OPR-01`).
- Login, user accounts, permissions, or RBAC (`MVP-C14`).
- The zone-level Risk Summary remains a separate GP1 deliverable under `FR-12`/`FR-14`, but is outside Issue #108 scope; the same applies to configuration screens (`FR-19`), filtering/search (`Open #11`), exports/reports, agentic AI, multi-site, new cameras/sensors, biometrics/thermal/RFID, and physical actuation (`MVP-C01`–`MVP-C05`).
- Backend implementation, new API endpoints, `Last-Event-ID` replay, audio/push notifications, background operation, or invented reconciliation timing.

---

## 2. Confirmed Requirements, Accepted Decisions and Contracts

| Area | Confirmed baseline | Source |
|---|---|---|
| Roles and posture | Two roles only: Supervisor (view-only alerts and risk views; acts outside the system) and IT / Maintenance (LAN configuration). | [`requirements.md`](../01-requirements/requirements.md) §2; `MVP-C12` |
| GP1 deployment | Single local device, four Compose containers (`web`, `backend`, `ai-detector`, `postgres`), one direct local `.mp4` input; live RTSP and GP2 hazards are deferred. | [`requirements.md`](../01-requirements/requirements.md) §1.1; [`ADR-001`](../03-decisions/adr-001-deployment-topology.md) |
| Frontend stack and location | React + Vite + TypeScript + Tailwind in [`src/web/`](../../src/web/), with SSE push and Nginx reverse proxy (`proxy_buffering off;` for SSE). | [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md) §2.2–2.3; Issue #108 maintainer confirmation |
| Event contract | Strictly seven fields, no additional properties, no telemetry/action/biometric/video fields: `event_id`, `event_type`, `timestamp`, `camera_id`, `zone_id`, `source`, `snapshot_ref`. `timestamp` is an ISO-8601 UTC detection timestamp; GP1 emits `event_type: "fire"`. | `FR-07.2`, `FR-07.4`; [`interfaces.md`](./interfaces.md) §4; [`openapi-mvp.yaml`](./openapi-mvp.yaml) `StandardEvent` |
| Evidence | Exactly one annotated JPEG per alert (`≤1280×720`, Q80), served via `GET /api/snapshots/{event_id}.jpg` (`200 image/jpeg`, `404 ProblemDetails`) from a private backend volume. A separate static reference JPEG per camera exists only for ROI configuration, not as an alert image. | `OPR-01`, `FR-07.3`, `FR-09.2`; [`ADR-002`](../03-decisions/adr-002-evidence-and-privacy.md) |
| Alert list and live transport | `GET /api/events` returns newest-first (`timestamp` descending) strict seven-field events; `limit` is `1..200`, default `50`. SSE `GET /api/events/stream` sends `event: alert` frames whose `data:` is the exact seven-field JSON, plus keepalive comments. | `FR-08.1`, `FR-11.1`; [`openapi-mvp.yaml`](./openapi-mvp.yaml) `/api/events`, `/api/events/stream` |
| Recovery and deduplication | Reconcile persisted recent alerts via `GET /api/events` on initial SSE connection, reconnect, and periodically; merge by `event_id`; preserve newest-first order. GP1 has no `Last-Event-ID` replay. | `FR-11.1`; Issue #108 maintainer confirmation (2026-12-30) |
| Camera and zone names | Resolve `camera_id` and `zone_id` through `GET /api/cameras` and `GET /api/zones`; display raw ID strings when lookup fails. | `FR-11.2`; Issue #108 maintainer confirmation; [`openapi-mvp.yaml`](./openapi-mvp.yaml) |
| Display requirements | Show `event_type`, `timestamp`, camera/zone name, `source`, and one JPEG snapshot per alert; include a connection status badge; stay strictly view-only. | `FR-11.2`–`FR-11.3`; Issue #108 |
| Latency targets | End-to-end `p95(T4 − T0) ≤ 5 s`; React `EventSource` receive + card render + JPEG fetch `T3 → T4 < 50 ms` (targets, not measured here). | `NFR-01`; [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md) §2.1 |
| ADR status | Accepted: ADR-001, ADR-002, ADR-003, ADR-006. Proposed, not approved: ADR-004 (Fire baseline) and ADR-005 (access method); neither blocks this UI brief. | [`docs/03-decisions/`](../03-decisions/README.md) |

**Canonical event shape:**

```json
{
  "event_id": "uuid",
  "event_type": "fire",
  "timestamp": "2026-12-26T14:22:08.412Z",
  "camera_id": "cam-warehouse-01",
  "zone_id": "zone-storage-a",
  "source": "edge-node-01/fire-rule-v1",
  "snapshot_ref": "/api/snapshots/<event_id>.jpg"
}
```

**Resolution of Issue #108 wording:** the Issue body still says `src/frontend/` and "chronological order." Maintainer confirmation and merged [PR #142](https://github.com/AIU-SoftWave/graduation-draft/pull/142) establish `src/web/` and reverse chronological/newest-first order; follow those canonical decisions.

---

## 3. Current Implementation Status and Actual Gaps

Repository observation at the audited revision; runtime behavior was not boot-tested during this consolidation.

| Area | Current state | Gap / implication |
|---|---|---|
| Documentation and contracts | Requirements, accepted ADRs, interface catalog, OpenAPI, and UML views exist. | Issue #108 source drafts and this brief are untracked; documentation review/merge still needed. |
| Compose / deployment scaffold | `compose.yaml` defines `postgres`, `backend`, `ai-detector`, `web`; GPU override, `.env.example`, and [`local-dev.md`](../06-runbooks/local-dev.md) exist. | Runtime boot/health not verified here. |
| `web` container | Nginx static shell with placeholder [`index.html`](../../src/web/index.html), static-only [`Dockerfile`](../../src/web/Dockerfile), and non-buffered `/api/` proxy in [`nginx.conf`](../../src/web/nginx.conf). | No `package.json`, lockfile, Vite/TypeScript/Tailwind configuration, React source, build script, or frontend test runner; Dockerfile does not yet build/serve a React app. |
| Issue #108 UI | None of the feed, SSE client, connection badge, snapshot modal, camera/zone resolution, dedupe, or reconciliation exists. | Entire Issue #108 UI remains to be implemented and tested. |
| Backend API | [`Program.cs`](../../src/backend/Program.cs) exposes only `GET /health`. | No event ingest/query, SSE stream, snapshot route, camera/zone endpoints, or persistence; mock-first adapter is required until backend work lands. |
| AI Detector | Frame ingestion, detector adapters, evaluation, health server, and pytest files exist; Dockerfile copies only `health_server.py`. | No pipeline runner, Fire rule/debounce, event publisher, or SQLite retry buffer in tracked `src/`; full live E2E is not yet available. |
| CI / quality gates | Workflows cover docs/diagram hygiene, secrets/hygiene, Ruff, and optional SonarCloud pytest. | No frontend or backend build/test CI job exists; Issue #108 unit tests and build are not yet wired into CI. |

**Delivery state:** Issue #108 is `OPEN`, assigned to `Mostafa-abozead`, labels `type:feat`, `priority:p0`, `squad:software`, milestone `GP1 Final (Jan 21)`; all three checklist boxes are unchecked and no PR exists for the current branch. Project #14 board fields could not be verified because the available `gh` token lacks `read:project`.

---

## 4. Supervisor Workflow, Information Hierarchy and UI States

### Confirmed behavior

1. Open the web feed in a browser: load recent alerts through `GET /api/events`, connect to SSE `GET /api/events/stream`, and load camera/zone names through the documented list endpoints.
2. View Fire alerts newest-first; each alert shows event type, timestamp, camera/zone context (resolved name or raw ID), source, and one JPEG thumbnail.
3. Click the thumbnail to open a full-size modal showing only that alert's single JPEG.
4. On reconnect or periodic reconciliation, merge persisted alerts by `event_id` without duplicates and preserve newest-first ordering.
5. The Supervisor responds outside the platform; no alert action or action record exists.

### Proposed screen structure (not approved)

```text
Fire Alert Feed (single screen)
├── Header: title + connection status badge
├── Alert list (newest-first; one card per event_id)
│   └── Alert card: single JPEG thumbnail → Fire + timestamp → camera/zone → source → low-emphasis event_id (optional)
└── Single-JPEG modal (opened from thumbnail)
```

**Card hierarchy proposal:** (1) accessible single-JPEG thumbnail, (2) Fire label + readable timestamp, (3) camera and zone names with raw-ID fallback, (4) source as secondary provenance, (5) `event_id` only if useful for support/dedupe debugging. Keep the screen to one column/job; no navigation, tabs, filters, search, grouping, or extra widgets.

**Modal proposal:** accessible dialog opened from the thumbnail; shows only the same `event_id` JPEG; clear close control, keyboard dismissal, focus containment/return; no gallery, video, action controls, or other alerts.

### UI states

| State | Trigger | Confirmed behavior | UX proposal |
|---|---|---|---|
| Loading | Initial events/name requests or first stream connection pending | Data comes only from documented endpoints | Show loading indication and `Connecting`; do not prematurely show "no alerts" |
| Empty | Request succeeds with zero alerts | Empty persisted list is valid | Show neutral "No fire alerts"; keep badge visible |
| Connection | Client stream lifecycle changes | Connection status badge is required; SSE is the transport | Labels such as `Connecting`, `Live`, `Reconnecting`, `Unavailable`, derived only from client/EventSource lifecycle |
| Reconnecting / reconciling | SSE drops or REST reconciliation runs | Reconcile via `GET /api/events`, dedupe by `event_id`, preserve order | Keep existing cards visible; no blanking or duplicate cards; show modest reconnecting status |
| API error | Events request or SSE connection fails | Name failure degrades to raw IDs; no GP1 replay | Non-destructive error/badge; retain last safe cards; recover via client reconnect/reload |
| Snapshot loading | JPEG fetch pending | Image comes from the documented snapshot URL/`snapshot_ref` | Placeholder/loading affordance while rest of card remains readable |
| Snapshot unavailable / displayed | JPEG returns 404/fails, or loads | 404 documented as `ProblemDetails`; exactly one JPEG per alert | Explicit unavailable placeholder, no video/other alert image; loaded thumbnail and modal tied to same `event_id` |

State labels and transition presentation are proposals; `Live`, `Connecting`, etc. must not claim backend health, replay, or action status not present in the contract.

---

## 5. Design Research: Findings That Affect Our Design

Research inputs are guidance, not requirements. External links and observations below are carried from the existing Issue #108 design research (sources accessed 2026-12-30).

**UI UX Pro Max (external design guidance, not an authoritative project source):** read-only searches from the globally installed `ui-ux-pro-max` skill (`~/.config/opencode/skills/ui-ux-pro-max/`) surfaced general suggestions for a calm neutral operational surface, one clear typographic hierarchy, explicit status text rather than color alone, accessible focus/modal handling, restrained arrival motion, and reduced-motion support. Its catalog has no dedicated industrial-safety alarm category and gave no SSE/reconnect-specific guidance. The skill is external to this repository and is not a source of truth for project requirements, architecture, or acceptance decisions; its suggestions do not replace requirements, ADRs, contracts, or project review.

| Source | Relevant pattern | Design takeaway for Issue #108 | Scope guardrail |
|---|---|---|---|
| [Ignition Perspective — Alarm Status Table](https://www.docs.inductiveautomation.com/docs/8.1/appendix/components/perspective-components/perspective-display-palette/perspective-alarm-status-table) | Tabular alarm list with detail-on-demand and strong state emphasis | Give operators a scannable list and focused detail | Ignition's acknowledge/shelve, filters, search, and paging are out of scope here |
| [Grafana Alerting — Alert view](https://grafana.com/docs/grafana/latest/alerting/monitor-status/alerts-page/) | Alerts foreground what happened and when; status is separate from history | Put "what/where/when" and evidence first; keep connection state secondary | No grouping, time-range, RBAC, or response workflow |
| [ThingsBoard — Alarms](https://thingsboard.io/docs/user-guide/alarms/) | Consistent row schema and focused detail dialog | Keep card fields predictable and open the single image in a focused modal | Do not add assignee/status/acknowledge/clear fields absent from `StandardEvent` |
| [ISA-18.2 — Alarm Management](https://www.isa.org/standard/isa-18-2) | Reduce alarm noise and make meaningful alerts unmistakable | Suppress chrome and competition; make Fire alerts easy to recognize | Alarm lifecycle/acknowledgement/shelving is not implemented |
| [ISA-101 — HMI Standards](https://www.isa.org/standards/isa-101-series-of-standards) | Glanceable situational awareness and consistent, explicit state cues | Use stable hierarchy, high-emphasis Fire treatment, and modest status indicators | Does not authorize extra controls, analytics widgets, or navigation |

**Synthesis for our brief:** use medium-density cards rather than an ultra-dense table; keep camera and zone visible together; reserve the strongest alert accent for Fire and distinguish connection status with text/icon in a lower-emphasis style; show single-image evidence and enlarge it in a modal; merge updates without reordering, duplication, or full-list flashing; use semantic headings, accessible thumbnail controls, visible focus, keyboard-dismissible modal, and reduced-motion respect (all design proposals).

---

## 6. Three Design Alternatives and Preliminary Recommendation

All three alternatives are proposals and must fit the confirmed scope: Fire-only, view-only, newest-first, one JPEG, no filters/search/tabs/navigation/action controls. The direction names, A/B/C comparison, and Direction B recommendation below are research-based design judgments, not usability-test findings or an approved team decision.

| Criterion | A. Dense Monitoring Table | B. Visual Alert Cards | C. Split Monitoring Workspace |
|---|---|---|---|
| Alert visibility | Medium–High; top row visible, but many columns/small thumbnails compete | **High**; newest card is unmistakable and leads with thumbnail + Fire/time | High for selected alert, Medium for list scanning; selection can lag behind newest arrival |
| Density | **High**; many alerts per viewport | Medium–Low; comfortable cards, fewer alerts per viewport | Medium; compact list + detail pane, depends on screen width |
| Usability | Good for row-by-row comparison, weaker for evidence scanning; narrow widths need wrapping/hiding | **Strong** for one-job control-room feed and modal evidence lookup | Good for deep inspection, but adds selection state and two reading paths |
| Feasibility | Medium–High; semantic table, but responsive column behavior/row heights add work | **High**; list/card + modal in existing React + Tailwind stack, no extra state library | Medium; master-detail state, responsive collapse, focus synchronization |
| Constraint fit | Medium; easy to drift into out-of-scope sort/filter/ack controls, image prominence suffers | **High**; direct fit for one JPEG, newest-first, view-only modal | Medium–High; risk of implying an action or distracting from newest arrival |
| Main risk | Dense console drift; evidence too small | Lower density at high alert volume | Over-engineered for a single Fire feed |

- **A. Dense Monitoring Table:** one semantic row per alert with fixed columns (thumbnail, Fire, timestamp, camera, zone, source), no action or sort/filter columns; row/thumbnail opens the single-image modal. Best if row-by-row comparison becomes more important than image prominence.
- **B. Visual Alert Cards:** single feed column; header title + connection badge; stacked cards with a consistent single-JPEG area, Fire label/time, camera/zone names, and source; thumbnail opens the modal. Best balance of scanning, evidence visibility, and low implementation risk.
- **C. Split Monitoring Workspace:** compact newest-first list on the left, selected alert's larger JPEG preview and metadata on the right, with the full-size modal still available. More state and responsive complexity than the one-job feed needs.

**Preliminary recommendation — not approved:** **Direction B — Visual Alert Cards.** It gives the newest Fire alert the strongest emphasis, matches the proposed card hierarchy and single-image modal workflow, avoids the forbidden controls common to alarm tables, and adds the least state/complexity for a `T3 → T4` budget. Direction A remains a future option only if evidence shows high alert volume or row comparison needs; Direction C adds selection ambiguity before proving the basic feed. **This recommendation requires team/Issue #108 review before prototyping or implementation.**

**Proposed Direction B guardrails:** max-readable-width feed spacing; calm neutral surface; highest-emphasis warm Fire accent with a text label and accessible contrast; separate lower-emphasis connection status with text/icon; reserved aspect-ratio thumbnail area; subtle arrival cue rather than whole-list flashing; preserve existing cards and scroll position where practical during reconciliation; semantic headings, accessible thumbnail button/control, visible focus, modal focus management, and reduced-motion support.

---

## 7. Open Decisions, Assumptions, Risks and Required Reviews

### Unresolved decisions / assumptions

| Type | Item | Status / handling |
|---|---|---|
| Open decision | Final design direction (A/B/C) | Direction B is preliminary and **unapproved**; resolve via team/Issue #108 review before implementation. |
| Open decision | Timestamp display format and timezone | `StandardEvent.timestamp` is confirmed ISO-8601 UTC; UI display format/timezone (absolute vs relative, UTC vs local) is unresolved. Do not silently choose one. |
| Open decision | Periodic reconciliation interval | Periodic reconciliation is confirmed; exact interval is unspecified. |
| Open decision | `GET /api/events` `limit` used by UI | Contract accepts `1..200` (default `50`); choose and document a UI value within contract. |
| Open decision | Snapshot loading/caching/retry strategy | Loading strategy is an implementation decision, not a confirmed requirement; must still avoid other-alert/video fallback. |
| Assumption | Access boundary | Browser runs on a trusted-LAN/control-room client and reaches the `web` container; no login/RBAC by design (`MVP-C14`). Do not add auth UI. |
| Assumption | Viewing environment | Alert volume, control-room viewing distance, and target screen sizes are unknown; card density may need review if volume grows. |
| Assumption | Event/snapshot identity | One event maps to one JPEG at the canonical snapshot path; no multi-image or history/gallery surface. |

### Risks and required reviews

- **Backend dependency risk:** backend endpoints are not implemented; only mock-first UI work and contract tests can proceed now. Live E2E verification is blocked until backend work lands. Use only documented endpoints and keep mock fixtures aligned with `openapi-mvp.yaml`.
- **Approval risk:** implementing Direction B before review risks rework; keep the recommendation explicitly provisional.
- **Stale Issue wording:** Issue #108 still references `src/frontend/` and chronological order; use `src/web/` and newest-first and have a maintainer correct the Issue body when permitted.
- **Safety/contract UX risk:** connection badge must not imply backend health/replay; snapshot failures must show an unavailable placeholder, never video or another alert's image; no filters/actions/video/extra event fields may leak into the UI.
- **Tooling risk:** no frontend manifest, test runner, or frontend CI exists yet; Issue #108's build and unit tests must be created and actually pass.
- **Unverified board state:** Project #14 fields/status could not be read with the current token; do not assume sprint/board state. Current branch does not use the `<type>/` naming convention and has no PR yet.
- **Required review/process:** team/Issue #108 approval for the direction and unresolved UI decisions; any change to `requirements.md`, `interfaces.md`, ADRs, or API contract is a separate reviewed change (Tech Lead review for requirements/interfaces per [`CONTRIBUTING.md`](../../CONTRIBUTING.md)); implementation PR requires peer approval and passing hygiene/docs CI.

---

## 8. Implementation Sequence and Acceptance Criteria

### Recommended sequence

1. **Resolve the review gates:** select the design direction; decide timestamp presentation, periodic reconciliation interval, list `limit`, and snapshot loading/caching/retry policy. Keep Direction B provisional until approved.
2. **Scaffold `src/web/`:** add the React + Vite + TypeScript + Tailwind app, package manifest/lockfile, build script, and test runner. Update the `web` Dockerfile to build and serve the app through Nginx while preserving `/health` and the non-buffered `/api/` proxy.
3. **Define the contract layer:** typed strict seven-field `StandardEvent` model; OpenAPI-aligned adapter with mock fixtures; camera/zone lookup adapter; snapshot URL handling; SSE parser (`event: alert`) and REST reconciliation logic. Do not add fields or endpoints.
4. **Build the UI:** header + connection badge, newest-first alert list/card, thumbnail + single-JPEG modal, loading/empty/reconnecting/error/snapshot states, raw-ID fallback, accessible keyboard/focus behavior, and stable merge/scroll behavior.
5. **Wire live path when available:** connect the adapter to backend REST/SSE/snapshot/cameras/zones, run a live smoke check, and retain mock mode for tests/local development.
6. **Test and verify:** add unit/component tests for ordering, dedupe, reconciliation triggers, name fallback, snapshot modal and edge states; add structural assertions for zero action buttons and zero `<video>` elements; run the frontend build/tests and required PR hygiene checks.

### Acceptance criteria for Issue #108

- [ ] React + Vite + TypeScript + Tailwind app lives under `src/web/`; production build succeeds and is served by the `web` container with `/api/*` SSE proxy configuration preserved.
- [ ] Initial `GET /api/events` load plus SSE `event: alert` delivery shows new Fire alerts without a manual refresh; list remains newest-first by `timestamp` descending, including after merging SSE and REST results.
- [ ] Duplicate `event_id` deliveries never create duplicate cards; initial, reconnect, and periodic REST reconciliation are implemented and tested; no dependency on GP1 `Last-Event-ID` replay.
- [ ] Every card shows `event_type`, timestamp, resolved camera/zone names with raw-ID fallback, `source`, and exactly one JPEG thumbnail; event handling preserves the strict seven-field contract and leaks no extra fields.
- [ ] Clicking a thumbnail opens an accessible modal showing only that alert's single JPEG; closing returns to the feed; snapshot loading/404/error shows an explicit unavailable state with no video, gallery, or other alert image.
- [ ] Connection badge reflects connecting/live/reconnecting/unavailable client state without claiming backend health or replay; existing alerts stay visible through reconnect/reconciliation; loading, empty, and error states are handled.
- [ ] Zero alert-action buttons/action records, zero `<video>` tags, no login/RBAC screens, and no filters/search/tabs/risk/config navigation; unit tests explicitly assert zero action buttons and zero `<video>` tags.
- [ ] Frontend build and unit tests pass; live E2E smoke is completed once backend endpoints exist; latency targets (`p95(T4 − T0) ≤ 5 s`, `T3 → T4 < 50 ms`) are measured separately and not claimed before measurement.
- [ ] PR links Issue #108, passes peer review and required CI (`Hygiene & Secret Scan` and `Docs & Diagram Hygiene`), and follows repository branch/commit conventions.
