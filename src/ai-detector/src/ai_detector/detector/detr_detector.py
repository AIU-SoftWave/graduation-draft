"""Research/export wrapper for DEIM-D-FINE-S (strictly COCO-only Apache-2.0 weights)."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import cv2
import numpy as np
from numpy.typing import NDArray

from ai_detector.detector.base import (
    Detection,
    FireDetector,
    ModelMetadata,
)

FORBIDDEN_PROVENANCE_TOKENS: tuple[str, ...] = ("obj365", "obj2coco")


def validate_checkpoint_provenance(checkpoint_ref: str | Path) -> None:
    """Reject non-COCO D-FINE/DEIM checkpoints (e.g. *_obj365 / *_obj2coco)."""
    lowered = str(checkpoint_ref).lower()
    for token in FORBIDDEN_PROVENANCE_TOKENS:
        if token in lowered:
            raise ValueError(
                f"Forbidden checkpoint provenance token {token!r} in {checkpoint_ref!s}. "
                "DEIM-D-FINE-S must use strictly COCO-only Apache-2.0 weights (e.g. dfine_s_coco.pth)."
            )


class DetrFireDetector(FireDetector):
    """Research wrapper for PyTorch D-FINE / DEIM-D-FINE-S models implementing FireDetector.

    Prefer :meth:`from_pretrained` so checkpoint provenance is validated before loading weights.
    Direct ``__init__`` is reserved for research wrappers and unit tests with pre-built modules.
    """

    @classmethod
    def from_pretrained(
        cls,
        checkpoint_ref: str | Path,
        *,
        name: str = "deim-d-fine-s",
        device: str = "cuda:0",
        half: bool = True,
        input_size: tuple[int, int] = (640, 640),
        class_names: dict[int, str] | None = None,
    ) -> DetrFireDetector:
        """Validate COCO-only provenance before loading a Hugging Face D-FINE checkpoint."""
        validate_checkpoint_provenance(checkpoint_ref)
        try:
            from transformers import AutoImageProcessor, DFineForObjectDetection
        except ImportError as exc:
            raise ImportError(
                "transformers is required for DetrFireDetector.from_pretrained(). "
                "Install with `uv sync --extra research`."
            ) from exc
        image_processor = AutoImageProcessor.from_pretrained(str(checkpoint_ref))
        model = DFineForObjectDetection.from_pretrained(str(checkpoint_ref))
        return cls(
            model,
            checkpoint_ref=checkpoint_ref,
            image_processor=image_processor,
            class_names=class_names,
            name=name,
            device=device,
            half=half,
            input_size=input_size,
        )

    def __init__(
        self,
        model: Any,
        *,
        checkpoint_ref: str | Path,
        image_processor: Any | None = None,
        class_names: dict[int, str] | None = None,
        name: str = "deim-d-fine-s",
        device: str = "cuda:0",
        half: bool = True,
        input_size: tuple[int, int] = (640, 640),
    ) -> None:
        if not checkpoint_ref or not str(checkpoint_ref).strip():
            raise ValueError("checkpoint_ref is required to enforce COCO-only provenance.")
        validate_checkpoint_provenance(checkpoint_ref)

        try:
            import torch
        except ImportError as exc:
            raise ImportError(
                "torch is required for DetrFireDetector. Install with `uv sync --extra research`."
            ) from exc

        self._torch = torch
        use_cuda = device.startswith("cuda") and torch.cuda.is_available()
        self._device = torch.device(device if use_cuda else "cpu")
        self._half = bool(half and use_cuda)
        self._input_size = input_size
        self._image_processor = image_processor

        self._model = model.to(self._device).eval()
        if self._half:
            self._model = self._model.half()

        resolved_names: dict[int, str]
        if class_names is not None:
            resolved_names = dict(class_names)
        else:
            id2label = getattr(getattr(model, "config", None), "id2label", None)
            if isinstance(id2label, dict) and id2label:
                resolved_names = {int(k): str(v).lower() for k, v in id2label.items()}
            else:
                raise ValueError(
                    "class_names must be provided when model.config.id2label is absent "
                    "to avoid mislabeling COCO categories as fire/smoke."
                )

        self._metadata = ModelMetadata(
            name=name,
            backend="detr",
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
        if frame.ndim != 3 or frame.shape[2] != 3:
            raise ValueError(f"Expected BGR frame with shape (H, W, 3), got {frame.shape}")

        orig_h, orig_w = frame.shape[:2]
        if self._image_processor is not None:
            rgb_full = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            raw_inputs = self._image_processor(
                images=rgb_full,
                return_tensors="pt",
                size={"height": self._input_size[0], "width": self._input_size[1]},
            )
            model_inputs: dict[str, Any] = {}
            for key, value in raw_inputs.items():
                if hasattr(value, "to"):
                    if self._half and getattr(value, "is_floating_point", lambda: False)():
                        model_inputs[key] = value.to(self._device, dtype=self._torch.float16)
                    else:
                        model_inputs[key] = value.to(self._device)
                else:
                    model_inputs[key] = value

            target_sizes = self._torch.tensor(
                [[orig_h, orig_w]], device=self._device, dtype=self._torch.int64
            )
            with self._torch.inference_mode():
                outputs = self._model(**model_inputs)
            processed = self._image_processor.post_process_object_detection(
                outputs, target_sizes=target_sizes, threshold=conf_threshold
            )[0]
            labels = processed["labels"]
            boxes = processed["boxes"]
            scores = processed["scores"]
        else:
            resized = cv2.resize(
                frame,
                (self._input_size[1], self._input_size[0]),
                interpolation=cv2.INTER_LINEAR,
            )
            rgb = cv2.cvtColor(resized, cv2.COLOR_BGR2RGB)
            tensor = (
                self._torch.from_numpy(np.ascontiguousarray(rgb.transpose(2, 0, 1)))
                .unsqueeze(0)
                .to(self._device, dtype=self._torch.float16 if self._half else self._torch.float32)
                / 255.0
            )
            orig_sizes = self._torch.tensor(
                [[orig_w, orig_h]], device=self._device, dtype=self._torch.int64
            )

            with self._torch.inference_mode():
                outputs = self._model(tensor, orig_sizes)

            labels, boxes, scores = outputs

        labels_np = labels.detach().cpu().numpy().reshape(-1)
        boxes_np = boxes.detach().cpu().numpy().reshape(-1, 4)
        scores_np = scores.detach().cpu().numpy().reshape(-1)

        detections: list[Detection] = []
        for cls_raw, box_raw, score_raw in zip(labels_np, boxes_np, scores_np, strict=False):
            conf = float(score_raw)
            if conf < conf_threshold:
                continue
            cls_id = int(cls_raw)
            x1 = float(np.clip(box_raw[0], 0.0, float(orig_w)))
            y1 = float(np.clip(box_raw[1], 0.0, float(orig_h)))
            x2 = float(np.clip(box_raw[2], x1, float(orig_w)))
            y2 = float(np.clip(box_raw[3], y1, float(orig_h)))
            detections.append(
                Detection(
                    class_id=cls_id,
                    class_name=self._metadata.class_names.get(cls_id, f"class_{cls_id}"),
                    confidence=float(np.clip(conf, 0.0, 1.0)),
                    bbox_xyxy=(x1, y1, x2, y2),
                )
            )
        detections.sort(key=lambda d: d.confidence, reverse=True)
        return detections
