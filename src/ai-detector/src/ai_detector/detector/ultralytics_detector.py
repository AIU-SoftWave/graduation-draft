"""Research/export wrapper around Ultralytics YOLO models (not used in production runtime)."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np
from numpy.typing import NDArray

from ai_detector.detector.base import (
    CANONICAL_CLASS_NAMES,
    Detection,
    FireDetector,
    ModelMetadata,
)


class UltralyticsFireDetector(FireDetector):
    """Thin research wrapper for YOLOv8 / YOLO11 / YOLO26 PyTorch inference & ONNX export."""

    def __init__(
        self,
        weights_path: str | Path,
        *,
        name: str | None = None,
        device: str = "cuda:0",
        half: bool = True,
        input_size: tuple[int, int] = (640, 640),
        class_names: dict[int, str] | None = None,
    ) -> None:
        try:
            import torch
            from ultralytics import YOLO
        except ImportError as exc:
            raise ImportError(
                "ultralytics and torch are required for UltralyticsFireDetector. "
                "Install with `uv sync --extra research`."
            ) from exc

        self._weights_path = Path(weights_path)
        self._model: Any = YOLO(str(weights_path))
        use_cuda = device.startswith("cuda") and torch.cuda.is_available()
        self._device = device if use_cuda else "cpu"
        self._half = bool(half and use_cuda)
        self._input_size = input_size

        model_names = getattr(self._model, "names", None)
        resolved_names: dict[int, str]
        if class_names is not None:
            resolved_names = dict(class_names)
        elif isinstance(model_names, dict):
            resolved_names = {int(k): str(v).lower() for k, v in model_names.items()}
        else:
            resolved_names = dict(CANONICAL_CLASS_NAMES)

        self._metadata = ModelMetadata(
            name=name or self._weights_path.stem,
            backend="ultralytics",
            device="cuda" if use_cuda else "cpu",
            input_size=self._input_size,
            class_names=resolved_names,
        )

    @property
    def metadata(self) -> ModelMetadata:
        return self._metadata

    def predict(
        self,
        frame: NDArray[np.uint8],
        conf_threshold: float = 0.25,
    ) -> list[Detection]:
        results = self._model.predict(
            source=frame,
            conf=conf_threshold,
            imgsz=list(self._input_size),
            device=self._device,
            half=self._half,
            verbose=False,
        )
        if not results:
            return []

        boxes = results[0].boxes
        if boxes is None or len(boxes) == 0:
            return []

        xyxy = boxes.xyxy.detach().cpu().numpy()
        confs = boxes.conf.detach().cpu().numpy()
        cls_ids = boxes.cls.detach().cpu().numpy()

        detections: list[Detection] = []
        for box, conf, cls_raw in zip(xyxy, confs, cls_ids, strict=False):
            cls_id = int(cls_raw)
            detections.append(
                Detection(
                    class_id=cls_id,
                    class_name=self._metadata.class_names.get(cls_id, f"class_{cls_id}"),
                    confidence=float(np.clip(conf, 0.0, 1.0)),
                    bbox_xyxy=(float(box[0]), float(box[1]), float(box[2]), float(box[3])),
                )
            )
        detections.sort(key=lambda d: d.confidence, reverse=True)
        return detections

    def export_onnx(
        self,
        *,
        imgsz: int = 640,
        half: bool = False,
        simplify: bool = True,
        opset: int = 17,
        nms: bool = False,
    ) -> Path:
        """Export the loaded Ultralytics model to ONNX and return the exported path."""
        exported = self._model.export(
            format="onnx",
            imgsz=imgsz,
            half=half,
            simplify=simplify,
            opset=opset,
            nms=nms,
            device=self._device if half else "cpu",
        )
        return Path(str(exported))
