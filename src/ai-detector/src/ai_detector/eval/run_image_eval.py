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
    samples: list[ImageEvalSample] = []

    for item in raw["images"]:
        image_id = str(item["image_id"])
        width = int(item["width"])
        height = int(item["height"])
        label_path = labels_dir / f"{Path(image_id).stem}.txt"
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


def main() -> None:
    parser = argparse.ArgumentParser(description="Run canonical image fire/smoke evaluation.")
    parser.add_argument("--labels-dir", type=Path, required=True)
    parser.add_argument("--predictions-json", type=Path, required=True)
    parser.add_argument("--conf", type=float, default=0.25)
    parser.add_argument("--no-dfire-remap", action="store_true")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()

    summary = evaluate_predictions_json(
        args.labels_dir,
        args.predictions_json,
        conf_threshold=args.conf,
        dfire_remap=not args.no_dfire_remap,
    )
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
