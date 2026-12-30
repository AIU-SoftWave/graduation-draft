"""Unified fire/smoke detector interfaces and runtime adapters."""

from ai_detector.detector.base import (
    CANONICAL_CLASS_NAMES,
    Detection,
    FireDetector,
    ModelMetadata,
)
from ai_detector.detector.detr_detector import (
    DetrFireDetector,
    validate_checkpoint_provenance,
)
from ai_detector.detector.onnx_detector import OnnxFireDetector
from ai_detector.detector.ultralytics_detector import UltralyticsFireDetector

__all__ = [
    "CANONICAL_CLASS_NAMES",
    "Detection",
    "DetrFireDetector",
    "FireDetector",
    "ModelMetadata",
    "OnnxFireDetector",
    "UltralyticsFireDetector",
    "validate_checkpoint_provenance",
]
