"""Production object detector contract and ONNX Runtime adapter."""

from ai_detector.detector.base import (
    CANONICAL_CLASS_NAMES,
    Detection,
    IObjectDetector,
    ModelMetadata,
)
from ai_detector.detector.onnx_detector import OnnxDetector

__all__ = [
    "CANONICAL_CLASS_NAMES",
    "Detection",
    "IObjectDetector",
    "ModelMetadata",
    "OnnxDetector",
]
