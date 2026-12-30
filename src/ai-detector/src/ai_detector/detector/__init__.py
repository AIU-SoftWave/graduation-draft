"""Unified object detector interfaces and runtime adapters."""

from ai_detector.detector.base import (
    CANONICAL_CLASS_NAMES,
    Detection,
    IObjectDetector,
    ModelMetadata,
)
from ai_detector.detector.detr_detector import (
    DetrDetector,
    validate_checkpoint_provenance,
)
from ai_detector.detector.onnx_detector import OnnxDetector
from ai_detector.detector.ultralytics_detector import UltralyticsDetector

__all__ = [
    "CANONICAL_CLASS_NAMES",
    "Detection",
    "DetrDetector",
    "IObjectDetector",
    "ModelMetadata",
    "OnnxDetector",
    "UltralyticsDetector",
    "validate_checkpoint_provenance",
]
