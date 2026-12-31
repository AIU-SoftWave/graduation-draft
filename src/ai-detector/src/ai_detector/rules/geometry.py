"""ROI polygon and bounding-box geometry helpers (zero external geometry dependencies)."""

from __future__ import annotations

from collections.abc import Sequence

import cv2
import numpy as np
from numpy.typing import NDArray

from ai_detector.rules.base import validate_strict_float

BBoxXYXY = tuple[float, float, float, float]
Point2D = tuple[float, float]


def normalized_polygon_to_pixels(
    roi_polygon: Sequence[Sequence[float]],
    width: int,
    height: int,
) -> NDArray[np.float32]:
    """Scale a normalized ``[0.0, 1.0]`` ROI polygon into pixel coordinates for ``(width, height)``."""
    if width <= 0 or height <= 0:
        raise ValueError(f"Frame dimensions must be > 0, got ({width}, {height})")
    if len(roi_polygon) < 3:
        raise ValueError(f"roi_polygon must have at least 3 vertices, got {len(roi_polygon)}")

    pts = np.empty((len(roi_polygon), 2), dtype=np.float32)
    for idx, pt in enumerate(roi_polygon):
        pts[idx, 0] = float(pt[0]) * float(width)
        pts[idx, 1] = float(pt[1]) * float(height)
    return pts


def _orientation(a: Point2D, b: Point2D, c: Point2D) -> float:
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def _on_segment(a: Point2D, b: Point2D, p: Point2D, eps: float = 1e-9) -> bool:
    return (
        min(a[0], b[0]) - eps <= p[0] <= max(a[0], b[0]) + eps
        and min(a[1], b[1]) - eps <= p[1] <= max(a[1], b[1]) + eps
    )


def _segments_intersect(p1: Point2D, p2: Point2D, q1: Point2D, q2: Point2D) -> bool:
    """Return True if closed 2D line segments ``[p1, p2]`` and ``[q1, q2]`` intersect."""
    eps = 1e-9
    o1 = _orientation(p1, p2, q1)
    o2 = _orientation(p1, p2, q2)
    o3 = _orientation(q1, q2, p1)
    o4 = _orientation(q1, q2, p2)

    if ((o1 > eps and o2 < -eps) or (o1 < -eps and o2 > eps)) and (
        (o3 > eps and o4 < -eps) or (o3 < -eps and o4 > eps)
    ):
        return True

    if abs(o1) <= eps and _on_segment(p1, p2, q1, eps):
        return True
    if abs(o2) <= eps and _on_segment(p1, p2, q2, eps):
        return True
    if abs(o3) <= eps and _on_segment(q1, q2, p1, eps):
        return True
    return abs(o4) <= eps and _on_segment(q1, q2, p2, eps)


def bbox_intersects_polygon(
    bbox_xyxy: BBoxXYXY,
    polygon_px: NDArray[np.float32],
) -> bool:
    """Return True iff pixel bounding box ``(x1, y1, x2, y2)`` intersects polygon ``polygon_px``.

    Handles arbitrary convex and concave polygons via exact 3-part test:
    1. Any bbox corner is inside or on the boundary of the polygon.
    2. Any polygon vertex is inside or on the boundary of the bbox.
    3. Any bbox edge intersects any polygon edge.
    """
    if polygon_px.ndim != 2 or polygon_px.shape[0] < 3 or polygon_px.shape[1] != 2:
        raise ValueError(f"polygon_px must have shape (N >= 3, 2), got {polygon_px.shape}")

    x1, y1, x2, y2 = bbox_xyxy
    contour = polygon_px.astype(np.float32, copy=False)

    # Fast AABB rejection before exact polygon tests.
    poly_min_x = float(contour[:, 0].min())
    poly_max_x = float(contour[:, 0].max())
    poly_min_y = float(contour[:, 1].min())
    poly_max_y = float(contour[:, 1].max())
    if x2 < poly_min_x or x1 > poly_max_x or y2 < poly_min_y or y1 > poly_max_y:
        return False

    bbox_corners: tuple[Point2D, ...] = (
        (x1, y1),
        (x2, y1),
        (x2, y2),
        (x1, y2),
    )

    # 1. Any bbox corner inside or on polygon boundary.
    for corner in bbox_corners:
        if cv2.pointPolygonTest(contour, corner, False) >= 0.0:
            return True

    # 2. Any polygon vertex inside or on bbox.
    poly_vertices: list[Point2D] = [(float(p[0]), float(p[1])) for p in contour]
    for vx, vy in poly_vertices:
        if x1 <= vx <= x2 and y1 <= vy <= y2:
            return True

    # 3. Any bbox edge intersects any polygon edge.
    bbox_edges = (
        (bbox_corners[0], bbox_corners[1]),
        (bbox_corners[1], bbox_corners[2]),
        (bbox_corners[2], bbox_corners[3]),
        (bbox_corners[3], bbox_corners[0]),
    )
    num_verts = len(poly_vertices)
    for idx in range(num_verts):
        p1 = poly_vertices[idx]
        p2 = poly_vertices[(idx + 1) % num_verts]
        for b1, b2 in bbox_edges:
            if _segments_intersect(b1, b2, p1, p2):
                return True

    return False


def boxes_are_nearby(
    bbox_a: BBoxXYXY,
    bbox_b: BBoxXYXY,
    *,
    expand_ratio: float = 0.25,
) -> bool:
    """Return True if ``bbox_a`` and ``bbox_b`` overlap after expanding each by ``expand_ratio``.

    Used by ``SmokePolicy.CORROBORATE_ONLY`` so smoke plumes rising immediately above or adjacent
    to a visible flame corroborate the fire detection while distant unrelated smoke does not.
    """
    ratio = validate_strict_float(expand_ratio, "expand_ratio", minimum=0.0)
    ax1, ay1, ax2, ay2 = bbox_a
    bx1, by1, bx2, by2 = bbox_b

    pad_ax = (ax2 - ax1) * ratio
    pad_ay = (ay2 - ay1) * ratio
    pad_bx = (bx2 - bx1) * ratio
    pad_by = (by2 - by1) * ratio

    return not (
        (ax2 + pad_ax) < (bx1 - pad_bx)
        or (bx2 + pad_bx) < (ax1 - pad_ax)
        or (ay2 + pad_ay) < (by1 - pad_by)
        or (by2 + pad_by) < (ay1 - pad_ay)
    )
