"""Research-only PyTorch/Transformers detector adapters (never shipped in production runtime)."""

from experiments.detectors.detr_detector import (
    DetrDetector,
    validate_checkpoint_provenance,
)
from experiments.detectors.ultralytics_detector import UltralyticsDetector

__all__ = [
    "DetrDetector",
    "UltralyticsDetector",
    "validate_checkpoint_provenance",
]
