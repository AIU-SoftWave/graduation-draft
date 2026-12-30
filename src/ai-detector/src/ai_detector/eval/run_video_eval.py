"""CLI runner for video-level TTFA and FA/cam/hr evaluation."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from ai_detector.eval.metrics import compute_video_metrics
from ai_detector.eval.schema import VideoClipResult


def evaluate_video_results_json(results_json: Path) -> dict:
    """Compute aggregate video metrics from a per-clip results JSON file."""
    raw = json.loads(results_json.read_text(encoding="utf-8"))
    clips: list[VideoClipResult] = []
    for c in raw["clips"]:
        has_fire = c["has_fire"]
        if not isinstance(has_fire, bool):
            raise ValueError(
                f"clip {c.get('clip_id')!r}: has_fire must be a JSON boolean, got {has_fire!r}"
            )
        clips.append(
            VideoClipResult(
                clip_id=str(c["clip_id"]),
                has_fire=has_fire,
                duration_s=float(c["duration_s"]),
                fire_onset_s=float(c["fire_onset_s"])
                if c.get("fire_onset_s") is not None
                else None,
                first_alert_s=float(c["first_alert_s"])
                if c.get("first_alert_s") is not None
                else None,
                alert_count=int(c.get("alert_count", 0)),
                confounder_tags=tuple(str(t) for t in c.get("confounder_tags", [])),
            )
        )
    return compute_video_metrics(clips)


def _resolve_cli_path(path: Path) -> Path:
    base = Path.cwd().resolve()
    resolved = path.resolve()
    if not resolved.is_relative_to(base):
        raise ValueError(f"CLI path must stay within working directory {base}: {path}")
    return resolved


def main() -> None:
    parser = argparse.ArgumentParser(description="Run video-level TTFA and FA/cam/hr evaluation.")
    parser.add_argument("--results-json", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()

    results_json = _resolve_cli_path(args.results_json)
    out_path = _resolve_cli_path(args.out)

    summary = evaluate_video_results_json(results_json)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
