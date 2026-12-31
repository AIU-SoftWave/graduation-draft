# Issue #108 — Fire Alert Feed Design Review Package

A presentation-ready design review package for [Issue #108](https://github.com/AIU-SoftWave/graduation-draft/issues/108): a view-only live Fire alert feed with one JPEG snapshot per alert. It places the three standalone UI prototypes side by side — **A · Dense Monitoring Table**, **B · Visual Alert Cards**, and **C · Split Monitoring Workspace** — with real captured screenshots, measured observations and open review questions.

> **Status — pre-decision.** Direction B was approved **in principle** by the Tech Lead in the PR #148 review on 2026-12-31. **Final team selection is still pending.** This package does not declare a winner, approve implementation, or change any requirement, ADR or API contract.
>
> **Evidence note.** Prototype snapshot images are synthetic runtime-generated mock JPEGs — **not real CCTV footage**. Every screenshot in `assets/screenshots/` is a real capture of the live standalone prototypes in their ready state; no screenshot was fabricated and no placeholder image is used.

---

## Open the presentation

No build step, no install and no external network requests are required. The deck is one standalone `index.html` with inline CSS and JS and relative PNG screenshots.

### Option 1 — open the file directly (fastest)

```bash
xdg-open prototypes/issue-108/design-review-package/index.html
```

You can also double-click `index.html` in a file manager. Navigation, screenshots, slide index and print styles work from `file://` in Chromium-based browsers.

### Option 2 — serve over local HTTP (recommended for presenting)

From the repository root:

```bash
python3 -m http.server 8096 --bind 127.0.0.1 --directory prototypes/issue-108
```

Then open:

```text
http://127.0.0.1:8096/design-review-package/
```

Deep links use the slide number: `http://127.0.0.1:8096/design-review-package/#10` opens slide 10. Stop the server with `Ctrl+C`.

### Presenting and printing

| Action | Control |
|---|---|
| Next / previous slide | **Next** / **Previous** buttons, `→` / `←`, `PageDown` / `PageUp`, `Space` (next) / `Shift+Space` (previous) |
| First / last slide | `Home` / `End` |
| Slide index | **Slides** button or `?`; close with `Esc`, the Close button, or a click on the backdrop |
| Touch | Swipe left / right on the slide area (horizontal scroll regions are excluded) |
| Print / export PDF | **Print** button or `Ctrl+P` — A4 landscape, one slide per page (15 pages), deck chrome hidden |

The slide index dialog traps focus per the browser's native `<dialog>` behaviour and returns focus to the **Slides** button when closed. A **Skip to slides** link is the first focusable element. `prefers-reduced-motion` disables animations and transitions. All slides remain reachable on screen at 390px and 320px wide; tables that carry comparison detail scroll inside their own panel rather than causing page-level horizontal overflow.

---

## What is in this package

| File | Purpose |
|---|---|
| `index.html` | Standalone 15-slide review deck (inline CSS/JS, relative screenshots) |
| `README.md` | This file: how to open, present, print and verify |
| `presenter-notes.md` | Per-slide talking points, timing suggestions and Q&A prompts |
| `comparison.md` | Detailed A/B/C comparison matrix, measurements, guardrail checks, open questions and limitations |
| `assets/screenshots/a-desktop-1440x900.png` | Alternative A — ready state, desktop 1440 × 900 (10 alerts) |
| `assets/screenshots/a-mobile-390x844.png` | Alternative A — ready state, mobile 390 × 844 |
| `assets/screenshots/a-modal-1440x900.png` | Alternative A — snapshot modal open for the newest alert, desktop 1440 × 900 |
| `assets/screenshots/b-desktop-1440x900.png` | Alternative B — ready state, desktop 1440 × 900 (10 alerts) |
| `assets/screenshots/b-mobile-390x844.png` | Alternative B — ready state, mobile 390 × 844 |
| `assets/screenshots/b-modal-1440x900.png` | Alternative B — snapshot modal open for the newest alert, desktop 1440 × 900 |
| `assets/screenshots/c-desktop-1440x900.png` | Alternative C — ready state, desktop 1440 × 900 (10 alerts) |
| `assets/screenshots/c-mobile-390x844.png` | Alternative C — ready state, mobile 390 × 844 |
| `assets/screenshots/c-modal-1440x900.png` | Alternative C — snapshot modal open for the newest alert, desktop 1440 × 900 |

### Deck structure (15 slides)

1. **Cover** — Issue #108, the three directions, pre-decision status, synthetic evidence note.
2. **Review frame** — confirmed requirements vs. design proposals; Direction B approved in principle, final selection pending.
3. **Scope & guardrails** — what the screen must do and hard exclusions anchored to `MVP-C01`–`MVP-C14`; prototype audit counts.
4. **Alternatives at a glance** — A, B and C side by side with one screenshot each.
5. **Alternative A — desktop 1440 × 900** — Dense Monitoring Table.
6. **Alternative A — mobile + snapshot modal** — horizontal table scroll and image-only dialog.
7. **Alternative B — desktop 1440 × 900** — Visual Alert Cards.
8. **Alternative B — mobile + snapshot modal** — stacked cards and context-header dialog.
9. **Alternative C — desktop 1440 × 900** — Split Monitoring Workspace.
10. **Alternative C — mobile + snapshot modal** — single-column collapse and context-header dialog.
11. **Desktop → mobile comparison** — the three 390 × 844 mobile captures and what changes.
12. **A / B / C comparison matrix** — criteria, measured density, evidence prominence, mobile behaviour, edge-case hooks, complexity and risks.
13. **Strengths, weaknesses & trade-offs** — design judgement for each direction plus best-fit notes.
14. **Review questions & decision status** — approved-in-principle status, open implementation question, five questions for the team and next steps.
15. **Appendix** — screenshot manifest, package files, unchanged prototype sources and limitations.

---

## Confirmed baseline vs. design proposals

**Confirmed (source of truth: `docs/01-requirements/requirements.md`, `docs/02-architecture/issue-108-ui-design-brief.md`, `docs/02-architecture/interfaces.md`, `docs/02-architecture/openapi-mvp.yaml`):**

- View-only Fire alert feed for the Supervisor in GP1 (`FR-11`, `FR-25`); Fire-only, no hazard switcher, no tabs, filters, search or extra navigation.
- REST `GET /api/events?limit=50` + SSE `GET /api/events/stream`, newest first by `timestamp` descending, deduplicated by `event_id`, deterministic tie-break, initial/reconnect/30-second reconciliation.
- Alert facts: Fire label, local 24-hour timestamp from ISO-8601 UTC, resolved camera/zone names with raw-ID fallback, source, one 16:9 JPEG thumbnail.
- One accessible JPEG-only snapshot modal per alert; connection badge `Connecting` / `Live` / `Reconnecting` / `Unavailable`; loading, empty and error states; snapshot loading/unavailable placeholder.
- Strict seven-field `StandardEvent`; no action controls or records (`MVP-C12`), no video/replay (`MVP-C13`), no login/RBAC (`MVP-C14`), no new cameras/sensors, biometrics, thermal, RFID or physical actuation (`MVP-C01`–`MVP-C05`).
- Implementation target is React + Vite + TypeScript + Tailwind under `src/web/` per ADR-006. The prototypes are standalone HTML/CSS/JS review artifacts, not production code.

**Design proposals under review (not requirements, not implementation commitments):**

- **A — Dense Monitoring Table:** dark six-column single table; 9 of 10 rows visible at 1440 × 900; row thumbnails open a large image-only modal; mobile scrolls the table horizontally with a hint.
- **B — Visual Alert Cards:** warm light single-column feed of horizontal cards; 3 complete cards at 1440 × 900; each leads with JPEG, Fire badge and local time; modal adds a time/camera/zone header; cards stack on mobile. **Approved in principle by the Tech Lead (PR #148, 2026-12-31); final team selection pending.**
- **C — Split Monitoring Workspace:** cool slate master-detail workspace; dominant selected-evidence pane with full metadata plus independently scrolling compact feed; collapses to one column (detail first) at ≤900px; keyboard feed navigation, focus-managed modal and `?arrival=1` stability fixture.

Prototype QA hooks (`?state=ready|loading|empty|error`, `&connection=live|connecting|reconnecting|unavailable`, plus `?arrival=1` on B and C) are design-review fixtures, not production behaviour.

---

## Screenshot capture

Screenshots were captured on **2026-12-31 (UTC)** with **Playwright** driving **system Google Chrome (headless)** against local HTTP servers serving the prototypes under `prototypes/issue-108/`. Every capture used the same ready state with 10 synthetic Fire alerts, the same timezone (`UTC`), and one of two viewports; modal captures open the newest alert.

| Screenshot | Viewport | State | PNG dimensions | What it shows |
|---|---|---|---|---|
| `a-desktop-1440x900.png` | 1440 × 900 | ready | 1440 × 900 | Dark six-column table, 10 Fire rows, newest at 14:22:08 |
| `a-mobile-390x844.png` | 390 × 844 | ready | 390 × 844 | Compact dark table with horizontal scroll hint |
| `a-modal-1440x900.png` | 1440 × 900 | modal | 1440 × 900 | Native dialog: one synthetic JPEG + Close over dimmed table |
| `b-desktop-1440x900.png` | 1440 × 900 | ready | 1440 × 900 | Warm feed, three complete cards + fourth beginning |
| `b-mobile-390x844.png` | 390 × 844 | ready | 390 × 844 | Stacked card with full-width thumbnail and metadata |
| `b-modal-1440x900.png` | 1440 × 900 | modal | 1440 × 900 | Context header + one synthetic JPEG + Close |
| `c-desktop-1440x900.png` | 1440 × 900 | ready | 1440 × 900 | Detail pane left (preview + metadata), feed pane right |
| `c-mobile-390x844.png` | 390 × 844 | ready | 390 × 844 | Single column: selected detail first, feed below |
| `c-modal-1440x900.png` | 1440 × 900 | modal | 1440 × 900 | Context header + one synthetic JPEG + Close |

Capture run results: **9/9 screenshots written**, **0 console errors**, **0 page errors**, **0 external network requests**. Modal image sources: A generates synthetic 640 × 360 JPEGs; B and C generate synthetic 1280 × 720 JPEGs — all runtime Canvas mock images, not real CCTV footage.

Measured observations recorded during capture and used in the deck/comparison:

- **A desktop:** 10 alerts; 9 fully visible; document height 951px; 0 horizontal overflow; first thumbnail 94 × 52; modal image displayed 1040 × 585; 10 thumbnail buttons, 0 action controls, 0 `<video>`; focus on Close with body scroll locked. **A mobile:** document height 988px; 0 page horizontal overflow; 8 rows fully visible.
- **B desktop:** 10 alerts; 3 fully visible; document height 2,310px; 0 horizontal overflow; first thumbnail 297 × 166; modal image displayed 1118 × 629; metadata header `14:22:08 Today · Warehouse Aisle 01 · Storage Zone A`; 0 action controls, 0 `<video>`. **B mobile:** document height 3,996px; 1 complete card; first image 330 × 185.
- **C desktop:** document height 900px; 0 horizontal overflow; detail pane 902 × 793 and feed pane 392 × 793 side by side with 18px gap; in-page preview 852 × 479; feed pane scrollable; 7 feed rows fully visible; modal image displayed 1038 × 584; 0 action controls, 0 `<video>`. **C mobile:** document height 1,641px; detail 362 × 459 above feed 362 × 1074; single-column collapse at ≤900px; 0 page horizontal overflow.

---

## Verification

### Prototype and package checks

- `python3 .github/scripts/check-docs.py` — **PASSED**: 0 broken relative links, 0 docs/ hygiene violations, PlantUML parity clean, Draw.io SVG hygiene clean.
- `git diff --check` — clean (exit 0).
- Original prototypes and production files were **not modified**; their SHA-256 hashes were compared against a baseline recorded before this package was created.
- Prototypes A/B/C were opened in Chrome headless to confirm they still render and behave as before; see `comparison.md` for behaviour details.

### Deck verification (Playwright + system Chrome, 2026-12-31)

The package `index.html` was served from `http://127.0.0.1:8096/design-review-package/` and checked across desktop (1440 × 900), mobile (390 × 844), tablet (768 × 1024) and `file://`:

- All 15 slides visited via **Next**; titles, counters (`01 / 15` … `15 / 15`), progress bar, disabled states of Previous/Next and active-slide uniqueness matched the expected sequence.
- All 18 `<img>` elements on slides loaded with natural dimensions matching their PNG files; all have alt text; each slide containing screenshots rendered them at visible sizes (the cover preview stack is hidden below 960px by design).
- Keyboard navigation verified: `Home`, `End`, `ArrowRight`, `ArrowLeft`, `PageUp`, `PageDown`, `Space` handling; `?` opens the slide index; clicking an index item navigates and closes the dialog; `Esc` closes and returns focus to **Slides**; `#10` deep link opens slide 10.
- Print media emulation: all 15 slides visible, topbar/navbar hidden, slides statically positioned; exported PDF has **15 A4 landscape pages** with the dark cover preserved.
- Mobile 390 × 844: document width stays 390px, no page-level horizontal overflow on any slide; bottom nav targets at least 36px; slide index fits the viewport and lists all 15 items. Tablet 768 × 1024: no page-level horizontal overflow on any slide; topbar collapses to the status chip. Narrow 320 × 720: document width stays 320px with zero inner overflow on all 15 slides, nav fits and the slide index fits the viewport.
- `file://` open: deck loads, screenshots load and **Next** navigates.
- **0 console errors · 0 page errors · 0 external network requests** across the HTTP runs.
- Print/PDF export: `Ctrl+P` or **Print** → A4 landscape, 15 pages, backgrounds preserved.

> Firefox and Safari were not available in this environment; verification is Chrome-only. No live backend, SSE stream or snapshot route exists yet — these are mock-first prototypes for design review.

---

## Remaining limitations

- Chrome only (system Google Chrome via Playwright); Firefox and Safari were not run.
- Prototypes are standalone HTML/CSS/JS mock-first artifacts; no live backend, SSE stream or snapshot endpoint exists in the repository yet.
- Prototype stack differs from the confirmed React + Vite + TypeScript + Tailwind target under `src/web/`.
- Snapshot imagery is synthetic Canvas-generated mock evidence (A 640 × 360; B/C 1280 × 720) and is not real CCTV footage or production image-quality evidence.
- This is a visual/design review: no usability testing, alert-volume study or latency measurement was performed.
- Mock timestamps are fixed around 2026-12-31; the "Today" label depends on when a prototype is opened.
- No changes were committed, staged, pushed or made to GitHub Issues/PRs as part of creating this package.
