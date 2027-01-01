"""Canonical IObjectDetector interface and Detection contract."""

from __future__ import annotations

import math
from abc import ABC, abstractmethod
from collections.abc import Mapping
from dataclasses import dataclass
from types import MappingProxyType, TracebackType

import numpy as np
from numpy.typing import NDArray

from ai_detector.ingest.frame_stream import FramePacket

CANONICAL_CLASS_NAMES: dict[int, str] = {
    0: "fire",
    1: "smoke",
}


@dataclass(frozen=True, slots=True)
class Detection:
    """Single object detection in original frame pixel coordinates (xyxy)."""

    class_id: int
    class_name: str
    confidence: float
    bbox_xyxy: tuple[float, float, float, float]

    def __post_init__(self) -> None:
        if self.class_id < 0:
            raise ValueError(f"class_id must be >= 0, got {self.class_id}")
        if not self.class_name:
            raise ValueError("class_name must be non-empty")
        if not math.isfinite(self.confidence) or not 0.0 <= self.confidence <= 1.0:
            raise ValueError(f"confidence must be finite in [0.0, 1.0], got {self.confidence}")
        x1, y1, x2, y2 = self.bbox_xyxy
        if not all(math.isfinite(v) for v in (x1, y1, x2, y2)):
            raise ValueError(f"bbox_xyxy coordinates must be finite: {self.bbox_xyxy}")
        if x2 < x1 or y2 < y1:
            raise ValueError(f"invalid bbox_xyxy (x2 < x1 or y2 < y1): {self.bbox_xyxy}")


@dataclass(frozen=True, slots=True)
class ModelMetadata:
    """Immutable metadata describing a loaded detector backend."""

    name: str
    backend: str
    device: str
    input_size: tuple[int, int]
    class_names: Mapping[int, str]

    def __post_init__(self) -> None:
        object.__setattr__(self, "class_names", MappingProxyType(dict(self.class_names)))


class IObjectDetector(ABC):
    """Unified object detector contract for ONNX production and PyTorch research wrappers."""

    @property
    @abstractmethod
    def metadata(self) -> ModelMetadata:
        """Return immutable backend/model metadata."""

    @abstractmethod
    def predict(
        self,
        frame: NDArray[np.uint8],
        conf_threshold: float = 0.25,
    ) -> list[Detection]:
        """Run detection on a single BGR uint8 frame of shape (H, W, 3)."""

    def predict_packet(
        self,
        packet: FramePacket,
        conf_threshold: float = 0.25,
    ) -> list[Detection]:
        """Run detection directly on an ingested FramePacket."""
        return self.predict(packet.frame, conf_threshold=conf_threshold)

    def warmup(self, runs: int = 3) -> None:
        """Run dummy inference passes to warm up execution providers/kernels."""
        if runs < 1:
            raise ValueError(f"runs must be >= 1, got {runs}")
        h, w = self.metadata.input_size
        dummy = np.zeros((h, w, 3), dtype=np.uint8)
        for _ in range(runs):
            self.predict(dummy, conf_threshold=0.99)

    def close(self) -> None:  # noqa: B027
        """Release any underlying runtime resources."""

    def __enter__(self) -> IObjectDetector:
        return self

    def __exit__(
        self,
        exc_type: type[BaseException] | None,
        exc_val: BaseException | None,
        exc_tb: TracebackType | None,
    ) -> None:
        self.close()
