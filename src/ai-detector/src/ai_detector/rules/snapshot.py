"""Single annotated JPEG snapshot encoder for confirmed safety alerts (OPR-01, MVP-C13)."""

from __future__ import annotations

from collections.abc import Sequence

import cv2
import numpy as np
from numpy.typing import NDArray

from ai_detector.detector.base import Detection
from ai_detector.rules.base import validate_strict_int
from ai_detector.rules.geometry import normalized_polygon_to_pixels

DEFAULT_MAX_WIDTH = 1280
DEFAULT_MAX_HEIGHT = 720
DEFAULT_JPEG_QUALITY = 80

# High-contrast BGR colors for overlay annotations.
_CLASS_COLORS_BGR: dict[str, tuple[int, int, int]] = {
    "fire": (0, 69, 255),  # bright orange-red
    "smoke": (0, 215, 255),  # amber-yellow
}
_DEFAULT_BOX_COLOR_BGR: tuple[int, int, int] = (255, 144, 30)
_ROI_COLOR_BGR: tuple[int, int, int] = (235, 99, 37)
_TEXT_COLOR_BGR: tuple[int, int, int] = (255, 255, 255)


def encode_annotated_snapshot(
    frame: NDArray[np.uint8],
    detections: Sequence[Detection],
    *,
    roi_polygon: Sequence[Sequence[float]] | None = None,
    max_width: int = DEFAULT_MAX_WIDTH,
    max_height: int = DEFAULT_MAX_HEIGHT,
    quality: int = DEFAULT_JPEG_QUALITY,
) -> bytes:
    """Render bounding boxes (and optional ROI polygon) onto a copy of ``frame`` and encode 1 JPEG.

    Guarantees:
    - Never mutates the input ``frame`` (safe with read-only ``FramePacket.frame`` arrays).
    - Proportionally downscales frames larger than ``max_width x max_height`` (never upscales).
    - Encodes strictly one JPEG at ``quality`` (default 80) per ``openapi.yaml`` & ``OPR-01``.
    """
    if frame is None or frame.size == 0 or frame.ndim not in (2, 3):
        raise ValueError("frame must be a non-empty 2D or 3D image array")
    max_w = validate_strict_int(max_width, "max_width", minimum=1)
    max_h = validate_strict_int(max_height, "max_height", minimum=1)
    jpeg_q = validate_strict_int(quality, "quality", minimum=1)
    if jpeg_q > 100:
        raise ValueError(f"quality must be in [1, 100], got {jpeg_q}")

    orig_h, orig_w = frame.shape[:2]
    scale = min(max_w / orig_w, max_h / orig_h, 1.0)
    if scale < 1.0:
        new_w = max(1, min(max_w, int(round(orig_w * scale))))
        new_h = max(1, min(max_h, int(round(orig_h * scale))))
        canvas = cv2.resize(frame, (new_w, new_h), interpolation=cv2.INTER_AREA)
    else:
        new_w, new_h = orig_w, orig_h
        # Always copy so read-only input frames (writeable=False) are never mutated.
        canvas = frame.copy()

    if canvas.ndim == 2:
        canvas = cv2.cvtColor(canvas, cv2.COLOR_GRAY2BGR)

    scale_x = new_w / float(orig_w)
    scale_y = new_h / float(orig_h)

    if roi_polygon is not None and len(roi_polygon) >= 3:
        roi_pts = np.round(normalized_polygon_to_pixels(roi_polygon, new_w, new_h)).astype(np.int32)
        cv2.polylines(canvas, [roi_pts], isClosed=True, color=_ROI_COLOR_BGR, thickness=2)

    for det in detections:
        x1, y1, x2, y2 = det.bbox_xyxy
        px1 = max(0, min(new_w - 1, int(round(x1 * scale_x))))
        py1 = max(0, min(new_h - 1, int(round(y1 * scale_y))))
        px2 = max(0, min(new_w - 1, int(round(x2 * scale_x))))
        py2 = max(0, min(new_h - 1, int(round(y2 * scale_y))))

        cls_key = det.class_name.strip().lower()
        color = _CLASS_COLORS_BGR.get(cls_key, _DEFAULT_BOX_COLOR_BGR)
        cv2.rectangle(canvas, (px1, py1), (px2, py2), color, thickness=2)

        label = f"{cls_key} {det.confidence:.2f}"
        font = cv2.FONT_HERSHEY_SIMPLEX
        font_scale = 0.55
        thickness = 1
        (text_w, text_h), baseline = cv2.getTextSize(label, font, font_scale, thickness)

        bg_y2 = py1 if py1 >= text_h + baseline + 4 else min(new_h - 1, py1 + text_h + baseline + 4)
        bg_y1 = max(0, bg_y2 - text_h - baseline - 4)
        bg_x2 = min(new_w - 1, px1 + text_w + 6)
        cv2.rectangle(canvas, (px1, bg_y1), (bg_x2, bg_y2), color, thickness=-1)
        cv2.putText(
            canvas,
            label,
            (px1 + 3, max(text_h + 1, bg_y2 - baseline - 2)),
            font,
            font_scale,
            _TEXT_COLOR_BGR,
            thickness,
            cv2.LINE_AA,
        )

    ok, encoded = cv2.imencode(
        ".jpg",
        canvas,
        [int(cv2.IMWRITE_JPEG_QUALITY), jpeg_q],
    )
    if not ok:
        raise RuntimeError("Failed to encode annotated alert snapshot as JPEG")
    return encoded.tobytes()
