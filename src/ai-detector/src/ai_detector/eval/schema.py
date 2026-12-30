"""Canonical fire/smoke evaluation schemas and YOLO label conversion."""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from pathlib import Path

CANONICAL_CLASSES: dict[int, str] = {
    0: "fire",
    1: "smoke",
}

# D-Fire (and rabahdev/fire-smoke-yolov8n) natively use 0=smoke, 1=fire.
DFIRE_NATIVE_TO_CANONICAL: dict[int, int] = {
    0: 1,  # smoke -> 1
    1: 0,  # fire -> 0
}


@dataclass(frozen=True, slots=True)
class GroundTruthBox:
    """Single ground-truth bounding box in pixel xyxy coordinates."""

    class_id: int
    bbox_xyxy: tuple[float, float, float, float]

    def __post_init__(self) -> None:
        if self.class_id not in CANONICAL_CLASSES:
            raise ValueError(
                f"class_id must be in {sorted(CANONICAL_CLASSES)}, got {self.class_id}"
            )
        x1, y1, x2, y2 = self.bbox_xyxy
        if x2 < x1 or y2 < y1:
            raise ValueError(f"invalid bbox_xyxy: {self.bbox_xyxy}")

    @property
    def area(self) -> float:
        x1, y1, x2, y2 = self.bbox_xyxy
        return max(0.0, x2 - x1) * max(0.0, y2 - y1)


@dataclass(frozen=True, slots=True)
class PredictionBox:
    """Single predicted bounding box in pixel xyxy coordinates."""

    class_id: int
    confidence: float
    bbox_xyxy: tuple[float, float, float, float]

    def __post_init__(self) -> None:
        if self.class_id not in CANONICAL_CLASSES:
            raise ValueError(
                f"class_id must be in {sorted(CANONICAL_CLASSES)}, got {self.class_id}"
            )
        if not 0.0 <= self.confidence <= 1.0:
            raise ValueError(f"confidence must be in [0, 1], got {self.confidence}")
        x1, y1, x2, y2 = self.bbox_xyxy
        if x2 < x1 or y2 < y1:
            raise ValueError(f"invalid bbox_xyxy: {self.bbox_xyxy}")


@dataclass(slots=True)
class ImageEvalSample:
    """Ground-truth and predicted boxes for one image."""

    image_id: str
    width: int
    height: int
    ground_truths: list[GroundTruthBox] = field(default_factory=list)
    predictions: list[PredictionBox] = field(default_factory=list)


@dataclass(frozen=True, slots=True)
class VideoClipResult:
    """Per-clip temporal detection outcome for TTFA and FA/cam/hr calculation."""

    clip_id: str
    has_fire: bool
    duration_s: float
    fire_onset_s: float | None = None
    first_alert_s: float | None = None
    alert_count: int = 0
    confounder_tags: tuple[str, ...] = ()


def parse_yolo_label_file(
    label_path: Path,
    width: int,
    height: int,
    *,
    class_remap: dict[int, int] | None = None,
) -> list[GroundTruthBox]:
    """Parse a YOLO-format label file (cls cx cy w h normalized) to canonical GroundTruthBoxes."""
    if not label_path.is_file():
        return []
    boxes: list[GroundTruthBox] = []
    text = label_path.read_text(encoding="utf-8").strip()
    if not text:
        return boxes

    for line in text.splitlines():
        parts = line.strip().split()
        if len(parts) < 5:
            continue
        raw_cls = int(float(parts[0]))
        cls_id = class_remap.get(raw_cls, -1) if class_remap is not None else raw_cls
        if cls_id not in CANONICAL_CLASSES:
            continue
        cx, cy, bw, bh = (float(parts[1]), float(parts[2]), float(parts[3]), float(parts[4]))
        if not all(math.isfinite(v) for v in (cx, cy, bw, bh)) or bw <= 0.0 or bh <= 0.0:
            continue
        x1 = max(0.0, (cx - bw / 2.0) * width)
        y1 = max(0.0, (cy - bh / 2.0) * height)
        x2 = min(float(width), (cx + bw / 2.0) * width)
        y2 = min(float(height), (cy + bh / 2.0) * height)
        if x2 > x1 and y2 > y1:
            boxes.append(GroundTruthBox(class_id=cls_id, bbox_xyxy=(x1, y1, x2, y2)))
    return boxes
