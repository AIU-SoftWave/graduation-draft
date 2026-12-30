"""Canonical fire/smoke dataset leakage audit and evaluation harness (#98)."""

from ai_detector.eval.leakage_audit import (
    AuditRecord,
    build_leakage_free_splits,
    compute_dhash,
    extract_group_key,
    hamming_distance,
    write_split_manifest_csv,
)
from ai_detector.eval.metrics import (
    COCO_IOU_THRESHOLDS,
    compute_image_metrics,
    compute_iou_matrix,
    compute_video_metrics,
)
from ai_detector.eval.schema import (
    CANONICAL_CLASSES,
    DFIRE_NATIVE_TO_CANONICAL,
    GroundTruthBox,
    ImageEvalSample,
    PredictionBox,
    VideoClipResult,
    parse_yolo_label_file,
)

__all__ = [
    "AuditRecord",
    "CANONICAL_CLASSES",
    "COCO_IOU_THRESHOLDS",
    "DFIRE_NATIVE_TO_CANONICAL",
    "GroundTruthBox",
    "ImageEvalSample",
    "PredictionBox",
    "VideoClipResult",
    "build_leakage_free_splits",
    "compute_dhash",
    "compute_image_metrics",
    "compute_iou_matrix",
    "compute_video_metrics",
    "extract_group_key",
    "hamming_distance",
    "parse_yolo_label_file",
    "write_split_manifest_csv",
]
