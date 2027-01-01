# A / B / C Comparison — Issue #108 Fire Alert Feed

Supporting review document for the [Design Review Package](./index.html). It compares the three standalone UI prototypes for [Issue #108](https://github.com/AIU-SoftWave/graduation-draft/issues/108) — **Dense Monitoring Table (A)**, **Visual Alert Cards (B)**, and **Split Monitoring Workspace (C)** — against the confirmed UI brief.

> **Status:** Direction B was approved **in principle** by the Tech Lead in the PR #148 review on 2026-12-31. **Final team selection is still pending.** Nothing in this document is a final recommendation or an implementation approval.
>
> **Evidence note:** All prototype snapshot images are synthetic runtime-generated mock JPEGs — **not real CCTV footage**. Screenshots in this package are real captures of the live local prototypes in their `?state=ready` state; no screenshots were fabricated.

---

## 1. Confirmed baseline vs. design proposals

### Confirmed for Issue #108 (not up for redesign)

| Area | Confirmed baseline |
|---|---|
| Scope | View-only Fire alert feed for the Supervisor in GP1 (`FR-11`, `FR-25`). Fire-only; no access-control or housekeeping alerts, no hazard switcher. |
| Data & ordering | `GET /api/events?limit=50` and SSE `GET /api/events/stream`; newest-first by `timestamp` descending; `event_id` deduplication; deterministic tie-break; initial + reconnect + 30-second reconciliation. |
| Alert facts | `event_type`, local browser timestamp in 24-hour format inside `<time dateTime>` with raw ISO-8601 UTC in `title`; resolved camera/zone names with raw-ID fallback; `source`; one JPEG thumbnail. |
| Evidence | Exactly one annotated JPEG per alert (≤1280×720, Q80); fixed 16:9 area; accessible modal showing only that alert's JPEG; new arrivals must not close the modal or swap its image. |
| States | Loading, empty, connection (`Connecting`, `Live`, `Reconnecting`, `Unavailable`), API error, snapshot loading/unavailable. |
| Guardrails | Strict seven-field `StandardEvent`; no action controls or records (`MVP-C12`); no video or replay (`MVP-C13`); no login/RBAC (`MVP-C14`); no filters/search/tabs/extra navigation; no new cameras/sensors/biometrics/thermal/RFID or physical actuation (`MVP-C01`–`MVP-C05`). |
| Implementation target | React + Vite + TypeScript + Tailwind under `src/web/` (per ADR-006 and the brief). Prototypes are standalone HTML/CSS/JS review artifacts. |

### Design proposals under team review

| ID | Proposal | Core idea |
|---|---|---|
| A | Dense Monitoring Table | Dark single table with six fixed columns; row comparison first; small row thumbnails open an image-only modal. |
| B | Visual Alert Cards | Warm single-column feed of compact horizontal cards; each card leads with a large JPEG, Fire pill and time; modal keeps a context header. |
| C | Split Monitoring Workspace | Master-detail workspace; selected alert's large JPEG and full metadata sit beside an independently scrolling compact feed. |

---

## 2. Snapshot comparison

All screenshots in this package were captured on 2026-12-31 (UTC) with Playwright + system Chrome (headless), viewport `1440×900` or `390×844`, timezone UTC, from the prototypes served locally in `?state=ready` with 10 mock Fire alerts. Modal screenshots use the newest alert. Capture runs recorded **0 console errors, 0 page errors and 0 external requests**.

### At-a-glance measurements

| Measure | A · Dense Monitoring Table | B · Visual Alert Cards | C · Split Monitoring Workspace |
|---|---|---|---|
| Primary surface | One semantic table | One card feed | Detail pane + feed pane |
| Document height · 1440×900 | 951px | 2,310px | 900px (fits viewport; feed pane scrolls) |
| Alerts fully visible at 1440×900 | **9 of 10** rows | **3 of 10** cards | **7** feed rows + selected preview |
| Desktop evidence | 94×52 row thumbnail → 1040×585 modal | 297×166 card thumbnail → 1118×629 modal | 852×479 in-page preview → 1038×584 modal |
| Modal context | Image + Close only (no metadata block) | Title + `14:22:08 Today · Warehouse Aisle 01 · Storage Zone A` + Close | Title + `14:22:08 Today · Warehouse Aisle 01 · Storage Zone A` + Close |
| Mobile · 390×844 | Table scrolls horizontally with hint; document 988px | Cards stack; full-width image; document 3,996px | One column at ≤900px: detail first, feed below; document 1,641px |
| Mobile alerts visible at 390×844 | 8 rows fully visible (first 3 columns only) | 1 complete card (330×185 image) | Detail pane first; feed starts below the fold |
| Horizontal page overflow at 390×844 | 0px | 0px | 0px |
| Interaction state | Single view; thumbnail → modal | Single feed; thumbnail → modal | Selection state; preview button → modal; keyboard list navigation |
| Prototype state hooks | `?state=ready\|loading\|empty\|error`, `&connection=…` | Ready/loading/empty/error, connection override, `?arrival=1`, tied-timestamp pair | Ready/loading/empty/error, connection override, `?arrival=1`, tied-timestamp pair, keyboard nav/focus trap |
| Modal snapshot source | Synthetic 640×360 JPEG | Synthetic 1280×720 JPEG | Synthetic 1280×720 JPEG |

> Density counts are measurements from the captured ready state, not usability-test findings. Complexity and risk below are design judgements.

### Detailed matrix

| Criterion | A — Dense Monitoring Table | B — Visual Alert Cards | C — Split Monitoring Workspace |
|---|---|---|---|
| **Layout** | Dark console; header with View-only tag + connection badge; six-column table (Snapshot, Fire Type, Timestamp, Camera, Zone, Source). | Warm light page with graphite header; single column of horizontal cards on desktop; card stacks vertically on narrow screens. | Cool slate two-pane workspace; dominant selected-evidence pane on the left, compact feed on the right; collapses to one column at ≤900px. |
| **Primary job** | Compare many alerts row by row across one predictable schema. | See the newest Fire alert first, with evidence and time most prominent, then scan down the feed. | Inspect one selected alert deeply while keeping the recent feed alongside. |
| **Density** | **High.** 9 complete rows visible at 1440×900; 8 at 390×844 (before horizontal scroll). | **Low–Medium.** 3 complete cards at 1440×900; 1 at 390×844. | **Medium.** Detail + 7 feed rows visible at 1440×900; detail-first at 390×844. |
| **Evidence prominence** | Low in the feed (small thumbnails); high only after opening the modal. Modal shows the JPEG without repeating time/camera/zone. | High in the feed (large card thumbnail); modal keeps time, camera and zone in a header. | Highest in-page prominence (852×479 preview and metadata grid). Full-size modal repeats the same single JPEG at 1038×584. |
| **Mobile behaviour** | Table keeps all columns and scrolls horizontally; explicit hint `Scroll horizontally to view all columns →`. Only Snapshot, Fire Type, Timestamp fit at 390×844. | Cards stack; thumbnail becomes full-width (330×185). Comfortable reading, but a 3,996px document for 10 alerts. | ≤900px collapses to one column: detail pane (362×459) first, then feed (362×1074); 1,641px document. |
| **Ordering & edge cases** | 10 mock events with unique timestamps; states + connection preview. No arrival injection or tied timestamp fixture in the prototype. | 10 mock events including a tied pair sorted by `event_id`; states + connection override; `?arrival=1` adds a new alert after ~0.9s. Modal is keyed so list re-renders do not touch it. | 10 mock events including a tied pair sorted by `event_id`; states + connection override; `?arrival=1` adds a new alert after ~1.5s without changing selection or an open modal. |
| **Keyboard & focus** | Native `<dialog>` with Close control; Escape/backdrop dismiss; focus returns to the triggering thumbnail. Row thumbnails are buttons. | Close control auto-focused; modal keydown keeps Tab on Close; Escape/backdrop dismiss; focus returns to snapshot button. | Main evidence button + feed items use Enter/Space; ArrowUp/Down/Home/End move focus and selection; modal traps focus on Close and returns it to the preview button. |
| **Accessibility strengths** | Semantic table, column headers, accessible thumbnail labels; native modal semantics. | Semantic list/cards and headings; direct, readable hierarchy; clear timestamp `<time>` markup with ISO title. | Selectable list semantics, visible focus, keyboard list navigation, detail metadata in a definition-style grid. |
| **Interaction complexity** | Low: single view and one modal. | Low: single feed and one modal. | Medium–High: selection state, two reading paths, independent pane scrolling, synchronized focus. |
| **Constraint fit** | Meets confirmed scope, but table idioms can invite out-of-scope sort/filter/action controls later. Evidence is visually secondary. | Meets confirmed scope; matches the brief's approved card hierarchy and one-job posture. | Meets confirmed scope, but adds the most state and visual emphasis; risks feeling over-built for a one-job feed. |
| **Strengths** | Highest density; immediate row comparison; low-glare console mood; simple single-view model. | Clearest newest-alert hierarchy; evidence and context together; calm surface; simple responsive stack. | Largest in-page evidence; full metadata including event ID; compact feed with working keyboard navigation. |
| **Weaknesses** | Small thumbnails; image-only modal drops metadata context; horizontal scroll on mobile hides most columns; console drift risk. | Lowest density; long feed scrolls (2,310px desktop / 3,996px mobile); large images may slow high-volume scanning. | Selection can lag a new arrival; selected pane is not automatically the newest alert; two reading paths add cognitive load; modal duplicates the large preview; detail-first mobile pushes feed down. |
| **Trade-off** | Buys compact row comparison at the cost of evidence prominence and mobile comfort. | Buys evidence-first scanning and low implementation risk at the cost of density. | Buys inspection depth and workspace feel at the cost of simplicity, state and mobile feed access. |
| **Best fit (judgement)** | Situations where comparing rows across timestamps/cameras/zones matters more than image-first triage. | The one-job Supervisor feed where the newest alert and its image should command attention. | Wide-screen contexts where an operator inspects selected evidence continuously while watching a compact feed. |

---

## 3. Alternative-by-alternative review

### A — Dense Monitoring Table

- **Source:** [`../alternative-a-dense-monitoring-table/index.html`](../alternative-a-dense-monitoring-table/index.html)
- **Screenshots:** [`a-desktop-1440x900.png`](./assets/screenshots/a-desktop-1440x900.png), [`a-mobile-390x844.png`](./assets/screenshots/a-mobile-390x844.png), [`a-modal-1440x900.png`](./assets/screenshots/a-modal-1440x900.png)
- **Strengths:** highest density (9 complete rows at 1440×900); row-to-row comparison is immediate; dark console treatment is coherent and keeps Fire pills/timestamps legible; native dialog keeps the modal focused on the single image.
- **Weaknesses / risks:** evidence is small (94×52 thumbnail); the modal has no visible time/camera/zone context, so the Supervisor must remember the row behind the overlay; mobile needs horizontal scrolling with only three columns visible at once; table affordances may invite out-of-scope filters, sorting or action controls in later iterations.
- **Review note:** A remains a useful reference for a future high-volume comparison view, but it currently prioritises rows over evidence.

### B — Visual Alert Cards

- **Source:** [`../alternative-b-visual-alert-cards/index.html`](../alternative-b-visual-alert-cards/index.html)
- **Screenshots:** [`b-desktop-1440x900.png`](./assets/screenshots/b-desktop-1440x900.png), [`b-mobile-390x844.png`](./assets/screenshots/b-mobile-390x844.png), [`b-modal-1440x900.png`](./assets/screenshots/b-modal-1440x900.png)
- **Strengths:** the newest alert is unmistakable (JPEG + Fire pill + `14:22:08 Today`); card metadata is readable; modal retains time/camera/zone beside the single JPEG; simple card stack adapts cleanly to 390×844; low state complexity suits React + Tailwind.
- **Weaknesses / risks:** lowest density — 3 complete cards at 1440×900 and a 3,996px mobile document; 10 alerts already need substantial scrolling; at higher alert volumes, large images could slow scanning.
- **Review note:** Direction B was approved **in principle** by the Tech Lead in the PR #148 review (2026-12-31). Final team selection remains pending; if confirmed, it should proceed into implementation planning with the brief's confirmed behaviors and edge cases.

### C — Split Monitoring Workspace

- **Source:** [`../alternative-c-split-monitoring-workspace/index.html`](../alternative-c-split-monitoring-workspace/index.html), with preview notes in its [`README.md`](../alternative-c-split-monitoring-workspace/README.md)
- **Screenshots:** [`c-desktop-1440x900.png`](./assets/screenshots/c-desktop-1440x900.png), [`c-mobile-390x844.png`](./assets/screenshots/c-mobile-390x844.png), [`c-modal-1440x900.png`](./assets/screenshots/c-modal-1440x900.png)
- **Strengths:** largest in-page evidence preview (852×479) with camera, zone, source and Event ID alongside; compact scrolling feed keeps 7 items visible; keyboard list navigation and focus containment are well developed; responsive collapse to detail-first is deliberate.
- **Weaknesses / risks:** adds selection state and two reading paths; new arrivals do not change selection, so the detail pane can show an older alert while a newer one waits at the top of the feed; full-size modal duplicates the already-large preview; on mobile the detail-first stack pushes the feed below the initial fold; more state and responsive logic to implement than the one-job feed needs.
- **Review note:** C is the richest exploration and a useful evidence-first reference, but it carries the most interaction and implementation load.

---

## 4. Requirement and guardrail coverage notes

| Check | A | B | C | How observed |
|---|---|---|---|---|
| Fire-only, view-only prototypes | Yes | Yes | Yes | Page copy, source inspection, visible controls; no action labels found. |
| Strict seven-field mock events | Yes | Yes | Yes | Prototype source: `event_id`, `event_type`, `timestamp`, `camera_id`, `zone_id`, `source`, `snapshot_ref`. |
| Zero action controls (`MVP-C12`) | Yes | Yes | Yes | 0 visible buttons matching confirm/dismiss/escalate/acknowledge/resolve/clear labels; no action rows. |
| Zero `<video>` elements (`MVP-C13`) | Yes | Yes | Yes | `document.querySelectorAll('video').length === 0` in all captured states. |
| One JPEG per alert & modal | Yes | Yes | Yes | Exactly one `<img>` in each open modal; same snapshot source reused for the alert. |
| Connection badge / states | Yes | Yes | Yes | `?state=ready\|loading\|empty\|error`, `&connection=live\|connecting\|reconnecting\|unavailable`. |
| Keyboard-dismissible modal + focus return | Yes | Yes | Yes | Native dialog / keydown trap; Escape and Close; focus returns to trigger (C returns to evidence button). |
| Deterministic tie-break fixture | No (unique timestamps) | Yes | Yes | Tied timestamp pair ordered by `event_id`. |
| Arrival-stability hook | No | Yes (`?arrival=1`) | Yes (`?arrival=1`) | B injects after ~0.9s; C after ~1.5s. |
| Horizontal page overflow at 390×844 | 0px | 0px | 0px | Screenshot/capture metrics; A's table scrolls inside its panel. |

> Prototype QA hooks are design-review fixtures, not production behavior. Production must still implement the confirmed React/Vite/TypeScript/Tailwind app, REST/SSE adapter, snapshot retry/placeholder behavior, and tests described in the brief.

---

## 5. Questions the team still needs to settle

1. **Direction:** Which option best fits the Supervisor's one-job Fire alert workflow — A's row density, B's visual cards, or C's evidence workspace?
2. **Evidence vs. volume:** Is B's 3-card first viewport enough, or does C's larger preview justify the added selection state and second reading path?
3. **Mobile & density:** Is A's horizontal scroll acceptable on mobile, and does the table pattern risk drifting toward out-of-scope sort/filter/action controls?
4. **Edge cases:** Are modal stability on live arrival, deterministic tie-break and the SSE `Unavailable` threshold explicitly covered in the implementation plan?
5. **Sign-off:** What evidence — alert volume, target screen sizes, control-room viewing distance — would reopen the direction, and who records the final team decision?

Direction B remains **approved in principle only**. Final team selection is pending and should be recorded before implementation proceeds.

---

## 6. Limitations

- Only system Chrome (headless, via Playwright) was available; Firefox and Safari were not run.
- Prototypes are mock-first standalone HTML/CSS/JS artifacts; there is no live backend, SSE stream or snapshot endpoint in this repository yet.
- Prototype stack differs from the confirmed React + Vite + TypeScript + Tailwind target in `src/web/`.
- Snapshots are synthetic runtime JPEGs generated with Canvas (A: 640×360; B and C: 1280×720) — not real CCTV footage and not production image-quality evidence.
- This is a visual/design review: no usability testing, alert-volume study or latency measurement was performed.
- Prototypes use fixed mock timestamps around 2026-12-31; the "Today" relative label depends on when a prototype is opened.
