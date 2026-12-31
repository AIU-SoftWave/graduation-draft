# Presenter Notes — Issue #108 Fire Alert Feed Design Review

These notes accompany the 15-slide deck in [`index.html`](./index.html). Suggested total runtime: **20–25 minutes** plus discussion. Timing is a guide, not a script.

> **Say this up front (and repeat when status comes up):** Direction B was approved **in principle** by the Tech Lead in the PR #148 review on 2026-12-31. **Final team selection is still pending.** This is a pre-decision design review, not an implementation approval.
>
> **Evidence caveat:** Prototype snapshot images are synthetic runtime-generated mock JPEGs — not real CCTV footage. Requirements are confirmed; A, B and C are design proposals.

---

## Slide 1 — Cover · ~1 min

- Frame the session: three ways to arrange the same confirmed Issue #108 Fire alert feed, compared with real screenshots from the live standalone prototypes.
- Read the three labels: A · Dense table, B · Visual alerts, C · Split workspace.
- Point out the **Pre-decision** chip and the on-slide status: Direction B approved in principle · selection pending.
- Mention the 9 captured screenshots are real captures from the prototypes, but the images inside them are synthetic mock evidence.

## Slide 2 — What is fixed — and what is still a proposal · ~2 min

- Left column is **confirmed**: one job/one screen, newest-first deduplication, consistent alert facts, JPEG-only modal, connection state, recovery + 30-second reconciliation, strict seven-field event.
- Right column is **proposal**: A, B and C are three arrangements, not requirements.
- Explicitly state Direction B's status: approved in principle by the Tech Lead (PR #148, 2026-12-31); final team selection pending.
- Note the target production stack (React + Vite + TypeScript + Tailwind under `src/web/`); the prototypes are standalone review artifacts.

## Slide 3 — Guardrails narrow the design space · ~2 min

- Walk the in-scope column, then the out-of-scope tags: no confirm/dismiss/escalate, no action records, no video/replay, no filters/search/tabs/extra navigation, no login/RBAC, no new sensors/biometrics/thermal/RFID/PLC, no exports or AI assistant.
- Link guardrails to IDs: `MVP-C01`–`MVP-C05`, `MVP-C12`–`MVP-C14`; evidence strictly one JPEG per alert (`OPR-01`).
- Read the audit strip: 0 alert-action controls, 0 `<video>` elements, 1 JPEG per alert/modal, 9/9 screenshots with 0 console errors and 0 external requests. These are design-review checks, not production compliance certification.

## Slide 4 — Three proposals, one shared baseline · ~2 min

- All three use the same 10 synthetic Fire events and single-JPEG evidence rule; only hierarchy, density and interaction state change.
- A: row comparison first, 9 alerts + 1 partial in first view.
- B: newest alert first, 3 cards + 1 partial; note Tech Lead approval in principle and pending team selection.
- C: detail + live feed, selected preview plus 7 feed rows.
- Don't declare a winner here — the point is to see the trade-offs.

## Slide 5 — Alternative A · Desktop 1440 × 900 · ~2 min

- Dark six-column table: Snapshot, Fire type, Timestamp, Camera, Zone, Source.
- 10 rows, 9 fully visible; page height 951px; no horizontal overflow at 1440 × 900.
- Row thumbnails are 94 × 52; the modal shows a 1040 × 585 JPEG and Close only.
- Strength: scanning and comparing rows across one predictable schema. Potential concern: the table idiom invites sort/filter/action expectations that are out of scope.

## Slide 6 — Alternative A · Mobile & modal · ~1.5 min

- At 390 × 844 the table stays intact and scrolls horizontally with an explicit hint; document height 988px, 8 rows fully visible before scrolling.
- Only Snapshot, Fire Type and Timestamp show initially; camera, zone and source require horizontal scroll.
- Modal is a native `<dialog>` over the dimmed table; one JPEG + Close; Escape/backdrop dismiss and focus returns to the thumbnail.
- Trade-off to name: metadata stays behind the overlay, so the Supervisor must remember row context while viewing evidence.

## Slide 7 — Alternative B · Desktop 1440 × 900 · ~2 min

- Warm light single-column feed of horizontal cards; each card leads with JPEG, Fire pill and local time (`14:22:08 Today`).
- 10 alerts, 3 complete cards and part of a fourth visible; document height 2,310px; first thumbnail 297 × 166.
- Modal keeps title + `14:22:08 Today · Warehouse Aisle 01 · Storage Zone A` above the single JPEG (1118 × 629 at desktop).
- Trade-off: strongest newest-alert hierarchy and lowest state complexity, at the cost of density and scrolling.
- Reiterate: approved in principle by Tech Lead (PR #148); **final team selection pending**.

## Slide 8 — Alternative B · Mobile & modal · ~1.5 min

- Cards stack into one column; image goes full width (330 × 185); 1 complete card visible; document height 3,996px (about 4.7 viewport heights).
- Modal header preserves time, camera and zone; single JPEG only; Close auto-focused.
- Edge-case hooks in the prototype: `?arrival=1` injects a new alert (~0.9s); a tied-timestamp pair exercises deterministic `event_id` ordering; re-render leaves an open modal untouched.
- Ask: is the long mobile feed acceptable for 10 alerts, or does it become painful at higher volume?

## Slide 9 — Alternative C · Desktop 1440 × 900 · ~2 min

- Two-pane master-detail workspace: selected alert's large preview (852 × 479) and metadata grid (time, camera, zone, source, Event ID) on the left; compact scrolling feed on the right.
- Detail pane 902 × 793 and feed 392 × 793 side by side (18px gap); page height 900px; feed pane scrolls independently; 7 feed rows visible.
- Selected feed row is outlined and marked `SELECTED`.
- Trade-off: largest in-page evidence and richest inspection context, but two reading paths and selection state add cognitive and implementation load.

## Slide 10 — Alternative C · Mobile & modal · ~1.5 min

- At ≤900px the workspace collapses to one column: detail pane (362 × 459) first, feed (362 × 1074) below; document height 1,641px at 390 × 844.
- Modal: 1038 × 584 JPEG with context header; focus is trapped on Close and returns to the main evidence button; Close target 44 × 44.
- `?arrival=1` prepends a new Fire alert without changing selection or swapping an open modal's JPEG.
- Discuss: selection can lag the newest alert — is that acceptable for a one-job feed, or does it create ambiguity?

## Slide 11 — Desktop density vs. mobile behaviour · ~2 min

- Same 390 × 844 viewport, same 10 mock alerts, same ready state.
- A: table scrolls horizontally inside its panel; hint explains the gesture; 8 rows visible; no page overflow.
- B: cards stack, full-width image, 1 complete card, 3,996px document; clear but long.
- C: detail first then feed, 1,641px document; in-pane feed scroll becomes ordinary page scroll.
- Prompt the room: which mobile behaviour would a Supervisor actually use on shift?

## Slide 12 — A / B / C comparison matrix · ~2.5 min

- Remind the audience the confirmed requirements are identical for all three; the matrix compares layout emphasis, density, evidence prominence, mobile behaviour, interaction state, edge-case hooks, complexity and main risk.
- Density counts are **measurements**; complexity and risk are **design judgements**, not usability findings.
- Read the `Edge-case hooks` row: A has unique timestamps and state previews; B adds `?arrival=1` and a tie pair; C adds arrival, tie pair and focus trap.
- Mention the matrix note: Direction B approved in principle; final team selection pending.

## Slide 13 — Strengths, weaknesses & trade-offs · ~2 min

- A: buys compact comparison at the cost of evidence prominence and mobile comfort.
- B: buys evidence-first scanning and low implementation risk at the cost of density. Status: approved in principle by Tech Lead (PR #148); final team selection pending.
- C: buys inspection depth at the cost of simplicity, state and mobile feed access.
- Use the **Best fit** lines to prompt discussion rather than to recommend a winner.

## Slide 14 — Review questions & decision status · ~3–4 min

- Read the decision panel as-is: Direction B approved in principle; final team selection still pending; A/B/C remain proposals until the team records its choice.
- Open implementation question: define the SSE `Unavailable` threshold (EventSource `CLOSED` vs. N failed retries) while keeping 30-second REST reconciliation active.
- Work through the five questions:
  1. **Direction** — which fits the Supervisor's one-job workflow?
  2. **Evidence vs. volume** — is B's 3-card first view enough, or does C's larger preview justify selection state?
  3. **Mobile & density** — is A's horizontal scroll acceptable, and does a table invite scope drift?
  4. **Edge cases** — are modal stability on arrival, tie-break and the SSE `Unavailable` threshold covered in the implementation plan?
  5. **Sign-off** — what evidence would reopen the direction, and who records the final decision?
- Next steps if the team confirms Direction B: record the selection, close edge-case decisions, then start implementation planning for `src/web/`. This review does not approve or begin implementation.
- Re-state guardrails: Fire-only, view-only, one JPEG per alert, no action controls, no video, no filters/search/tabs/navigation, no login/RBAC; images are synthetic mock evidence.

## Slide 15 — Evidence, files & limitations · ~1 min

- Nine screenshots, ready state, UTC, captured 2026-12-31 with Playwright + Chrome headless from local servers; 0 console errors, 0 page errors, 0 external requests.
- Modal sources: A synthetic 640 × 360; B and C synthetic 1280 × 720 — all mock evidence, not CCTV.
- Preview state hooks: `?state=ready|loading|empty|error`, `&connection=…`, plus `?arrival=1` on B and C.
- Limitations: Chrome only; mock-first with no live backend/SSE/snapshot route; prototype stack is not the target React/Vite/TypeScript/Tailwind app; no usability/volume/latency study; synthetic snapshots.

---

## Likely questions and suggested answers

**"So are we choosing B?"**
> Not yet. The Tech Lead approved Direction B in principle in the PR #148 review on 2026-12-31. Final team selection is still pending and needs to be recorded by the team before implementation planning.

**"Why is A's modal missing metadata?"**
> That is a design choice in prototype A, not a requirement. The confirmed brief requires the modal to show the alert's single JPEG accessibly; B and C choose to repeat time/camera/zone as a context header. Whether A's image-only modal is acceptable is one of the review questions.

**"Can we add filters or acknowledge buttons?"**
> No. Those are explicitly out of scope: `MVP-C12` view-only, no action controls or records; filters/search/tabs/extra navigation are also excluded by the Issue #108 brief.

**"Are these screenshots from the real app / real cameras?"**
> No. They are real captures of the three standalone prototypes, which generate synthetic mock JPEG snapshots at runtime. No real CCTV footage is used, and no production app exists for this screen yet.

**"Why only 10 alerts?"**
> Ten synthetic Fire events are the shared design-review fixture across all three prototypes, with one tied timestamp on B and C. Alert-volume behaviour was not tested; that is a limitation and a review question.

**"Which one won on mobile?"**
> A is most compact but requires horizontal table scrolling; B is clearest per alert but has the longest page (3,996px); C collapses detail-first and keeps the feed below (1,641px). Each buys something at a cost; the team needs to weigh them.
