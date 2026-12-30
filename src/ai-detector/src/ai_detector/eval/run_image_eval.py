"""CLI runner for canonical image-level fire/smoke evaluation."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from ai_detector.eval.metrics import compute_image_metrics
from ai_detector.eval.schema import (
    DFIRE_NATIVE_TO_CANONICAL,
    ImageEvalSample,
    PredictionBox,
    parse_yolo_label_file,
)


def evaluate_predictions_json(
    labels_dir: Path,
    predictions_json: Path,
    *,
    conf_threshold: float = 0.25,
    dfire_remap: bool = True,
) -> dict:
    """Evaluate a saved predictions JSON file against a YOLO labels directory."""
    raw = json.loads(predictions_json.read_text(encoding="utf-8"))
    remap = DFIRE_NATIVE_TO_CANONICAL if dfire_remap else None
    resolved_labels_dir = labels_dir.resolve()
    samples: list[ImageEvalSample] = []

    for item in raw["images"]:
        image_id = str(item["image_id"])
        width = int(item["width"])
        height = int(item["height"])
        label_path = (resolved_labels_dir / f"{Path(image_id).stem}.txt").resolve()
        if not label_path.is_relative_to(resolved_labels_dir):
            raise ValueError(f"Label path escapes labels_dir: {label_path}")
        gts = parse_yolo_label_file(label_path, width, height, class_remap=remap)
        preds = [
            PredictionBox(
                class_id=int(p["class_id"]),
                confidence=float(p["confidence"]),
                bbox_xyxy=tuple(float(v) for v in p["bbox_xyxy"]),
            )
            for p in item.get("predictions", [])
        ]
        samples.append(
            ImageEvalSample(
                image_id=image_id,
                width=width,
                height=height,
                ground_truths=gts,
                predictions=preds,
            )
        )

    return compute_image_metrics(samples, conf_threshold=conf_threshold)


def _resolve_cli_path(path: Path) -> Path:
    base = Path.cwd().resolve()
    resolved = path.resolve()
    if not resolved.is_relative_to(base):
        raise ValueError(f"CLI path must stay within working directory {base}: {path}")
    return resolved


def main() -> None:
    parser = argparse.ArgumentParser(description="Run canonical image fire/smoke evaluation.")
    parser.add_argument("--labels-dir", type=Path, required=True)
    parser.add_argument("--predictions-json", type=Path, required=True)
    parser.add_argument("--conf", type=float, default=0.25)
    parser.add_argument("--no-dfire-remap", action="store_true")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()

    labels_dir = _resolve_cli_path(args.labels_dir)
    predictions_json = _resolve_cli_path(args.predictions_json)
    out_path = _resolve_cli_path(args.out)

    summary = evaluate_predictions_json(
        labels_dir,
        predictions_json,
        conf_threshold=args.conf,
        dfire_remap=not args.no_dfire_remap,
    )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
