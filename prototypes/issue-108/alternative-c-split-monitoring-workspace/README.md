# Prototype C — Split Monitoring Workspace (Issue #108)

Standalone, dependency-free HTML/CSS/JS prototype for the view-only **Fire Alert Feed**
(Issue #108, GP1). The main pane presents the selected alert's single JPEG evidence and
metadata; the secondary pane is a compact, independently scrollable Fire alert feed.
No build step, backend, network requests, or production code are involved.

## Local preview

From the repository root:

```bash
cd prototypes/issue-108/alternative-c-split-monitoring-workspace
python3 -m http.server 8094 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8094/>.

## Demo states and query parameters

| Query | Purpose |
|---|---|
| `/` (default) | Ready state with 10 strict seven-field mock Fire events, newest first |
| `?state=loading` | Initial loading skeletons + `Connecting` badge |
| `?state=empty` | Valid zero-alert state + `Live` badge |
| `?state=error` | Non-destructive feed error state + `Unavailable` badge |
| `?connection=live\|connecting\|reconnecting\|unavailable` | Override the connection badge on a ready feed (existing alerts stay visible) |
| `?arrival=1` | Prepend one new Fire alert after 1.5 s without changing the selected alert or an open modal |

Mock `StandardEvent` items contain exactly the seven canonical fields
(`event_id`, `event_type`, `timestamp`, `camera_id`, `zone_id`, `source`, `snapshot_ref`),
are Fire-only, and include a tied-timestamp pair to exercise deterministic `event_id`
ordering. Snapshots are 1280×720 JPEG data URLs generated locally at runtime and reused
for each alert's feed thumbnail, main evidence preview, and single-JPEG modal.

## Keyboard and focus behavior

- `Tab` moves through the main evidence button and the feed items; focus is always visible.
- `Enter` / `Space` select a focused feed item (or open the full-size JPEG from the main preview).
- `ArrowUp`, `ArrowDown`, `Home`, and `End` move focus and selection within the feed.
- The modal contains a single focusable Close button, traps `Tab` there, closes on `Escape`,
  backdrop click, or Close, and returns focus to the main evidence button.
- New arrivals never change the selected alert, close the modal, or swap its JPEG.

This directory is an isolated design prototype and does not modify `src/web/` or the
approved Direction B implementation plan.
