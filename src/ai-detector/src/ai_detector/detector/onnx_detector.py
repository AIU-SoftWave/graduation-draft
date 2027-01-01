"""Production ONNX Runtime IObjectDetector adapter (CUDA FP16 + CPU fallback, MIT)."""

from __future__ import annotations

import ast
import logging
from pathlib import Path
from typing import Any, Literal

import cv2
import numpy as np
from numpy.typing import NDArray

from ai_detector.detector.base import (
    CANONICAL_CLASS_NAMES,
    Detection,
    IObjectDetector,
    ModelMetadata,
)

logger = logging.getLogger(__name__)

OutputFormat = Literal["auto", "yolo_raw", "e2e_xyxy", "detr"]


def _letterbox(
    image: NDArray[np.uint8],
    new_shape: tuple[int, int],
    color: tuple[int, int, int] = (114, 114, 114),
) -> tuple[NDArray[np.uint8], float, tuple[float, float]]:
    """Resize and pad image while keeping aspect ratio (standard YOLO letterbox)."""
    orig_h, orig_w = image.shape[:2]
    target_h, target_w = new_shape

    scale = min(target_h / orig_h, target_w / orig_w)
    resized_w = round(orig_w * scale)
    resized_h = round(orig_h * scale)

    pad_w = (target_w - resized_w) / 2.0
    pad_h = (target_h - resized_h) / 2.0

    if (orig_w, orig_h) != (resized_w, resized_h):
        resized = cv2.resize(image, (resized_w, resized_h), interpolation=cv2.INTER_LINEAR)
    else:
        resized = image

    top = round(pad_h - 0.1)
    bottom = round(pad_h + 0.1)
    left = round(pad_w - 0.1)
    right = round(pad_w + 0.1)

    padded = cv2.copyMakeBorder(resized, top, bottom, left, right, cv2.BORDER_CONSTANT, value=color)
    return padded, scale, (pad_w, pad_h)


def _clip_box(
    x1: float, y1: float, x2: float, y2: float, width: int, height: int
) -> tuple[float, float, float, float]:
    cx1 = float(np.clip(x1, 0.0, float(width)))
    cy1 = float(np.clip(y1, 0.0, float(height)))
    cx2 = float(np.clip(x2, cx1, float(width)))
    cy2 = float(np.clip(y2, cy1, float(height)))
    return (cx1, cy1, cx2, cy2)


class OnnxDetector(IObjectDetector):
    """ONNX Runtime detector supporting CUDAExecutionProvider with CPU fallback."""

    def __init__(
        self,
        model_path: str | Path,
        *,
        name: str | None = None,
        input_size: tuple[int, int] = (640, 640),
        class_names: dict[int, str] | None = None,
        class_remap: dict[int, int] | None = None,
        iou_threshold: float = 0.45,
        prefer_cuda: bool = True,
        output_format: OutputFormat = "auto",
    ) -> None:
        try:
            import onnxruntime as ort
        except ImportError as exc:
            raise ImportError(
                "onnxruntime is required for OnnxDetector. "
                "Install with `uv sync --extra onnx-gpu` or `--extra onnx-cpu`."
            ) from exc

        self._model_path = Path(model_path)
        if not self._model_path.is_file():
            raise FileNotFoundError(f"ONNX model not found: {self._model_path}")

        self._input_size = input_size
        self._iou_threshold = iou_threshold
        self._output_format: OutputFormat = output_format
        self._class_remap: dict[int, int] = dict(class_remap) if class_remap else {}

        self._session, active_device = self._create_session(ort, prefer_cuda=prefer_cuda)
        raw_class_names = self._resolve_class_names(class_names)
        self._raw_num_classes = len(raw_class_names)
        self._class_names = raw_class_names
        if self._class_remap:
            remapped_names = {self._class_remap.get(k, k): v for k, v in self._class_names.items()}
            self._class_names = remapped_names
        input_meta = self._session.get_inputs()[0]
        self._input_name: str = input_meta.name
        self._input_dtype = np.float16 if input_meta.type == "tensor(float16)" else np.float32
        self._input_names = [inp.name for inp in self._session.get_inputs()]
        self._output_names = [out.name for out in self._session.get_outputs()]

        self._metadata = ModelMetadata(
            name=name or self._model_path.stem,
            backend="onnxruntime",
            device=active_device,
            input_size=self._input_size,
            class_names=self._class_names,
        )

    def _resolve_class_names(self, explicit: dict[int, str] | None) -> dict[int, str]:
        if explicit is not None:
            return dict(explicit)
        meta_map = self._session.get_modelmeta().custom_metadata_map
        raw_names = meta_map.get("names") if isinstance(meta_map, dict) else None
        if raw_names:
            try:
                parsed = ast.literal_eval(raw_names)
                if isinstance(parsed, dict):
                    return {int(k): str(v).lower() for k, v in parsed.items()}
                if isinstance(parsed, (list, tuple)):
                    return {idx: str(v).lower() for idx, v in enumerate(parsed)}
            except (ValueError, SyntaxError):
                logger.warning("Could not parse embedded ONNX 'names' metadata: %r", raw_names)
        return dict(CANONICAL_CLASS_NAMES)

    def _create_session(self, ort: Any, *, prefer_cuda: bool) -> tuple[Any, str]:
        sess_opts = ort.SessionOptions()
        sess_opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL

        available = ort.get_available_providers()
        if prefer_cuda and "CUDAExecutionProvider" in available:
            if hasattr(ort, "preload_dlls"):
                try:
                    ort.preload_dlls()
                except Exception as exc:
                    logger.debug("onnxruntime.preload_dlls() skipped: %s", exc)
            try:
                session = ort.InferenceSession(
                    str(self._model_path),
                    sess_options=sess_opts,
                    providers=["CUDAExecutionProvider", "CPUExecutionProvider"],
                )
                active = session.get_providers()
                device = "cuda" if "CUDAExecutionProvider" in active else "cpu"
                return session, device
            except Exception as exc:
                logger.warning("CUDAExecutionProvider failed (%s); falling back to CPU.", exc)

        session = ort.InferenceSession(
            str(self._model_path),
            sess_options=sess_opts,
            providers=["CPUExecutionProvider"],
        )
        return session, "cpu"

    @property
    def metadata(self) -> ModelMetadata:
        return self._metadata

    @property
    def providers(self) -> list[str]:
        return list(self._session.get_providers())

    def _is_detr_graph(self) -> bool:
        return (
            self._output_format == "detr"
            or len(self._output_names) >= 3
            or "orig_target_sizes" in self._input_names
        )

    def _preprocess(
        self, frame: NDArray[np.uint8]
    ) -> tuple[NDArray[np.floating[Any]], float, tuple[float, float]]:
        if frame.ndim != 3 or frame.shape[2] != 3:
            raise ValueError(f"Expected BGR frame with shape (H, W, 3), got {frame.shape}")

        if self._is_detr_graph():
            resized = cv2.resize(
                frame,
                (self._input_size[1], self._input_size[0]),
                interpolation=cv2.INTER_LINEAR,
            )
            scale = 1.0
            pad = (0.0, 0.0)
            prepared = resized
        else:
            prepared, scale, pad = _letterbox(frame, self._input_size)

        rgb = cv2.cvtColor(prepared, cv2.COLOR_BGR2RGB)
        chw = np.transpose(rgb, (2, 0, 1))
        tensor = np.ascontiguousarray(chw[None, ...], dtype=np.float32) / 255.0
        if self._input_dtype == np.float16:
            tensor = tensor.astype(np.float16)
        return tensor, scale, pad

    def predict(
        self,
        frame: NDArray[np.uint8],
        conf_threshold: float = 0.25,
    ) -> list[Detection]:
        orig_h, orig_w = frame.shape[:2]
        tensor, scale, (pad_w, pad_h) = self._preprocess(frame)

        feed: dict[str, Any] = {self._input_name: tensor}
        # Support D-FINE / RT-DETR ONNX graphs that expect an orig_target_sizes input.
        if len(self._input_names) > 1 and "orig_target_sizes" in self._input_names:
            feed["orig_target_sizes"] = np.array([[orig_w, orig_h]], dtype=np.int64)

        outputs = self._session.run(self._output_names, feed)
        fmt = self._resolve_output_format(outputs)

        if fmt == "detr":
            return self._postprocess_detr(outputs, conf_threshold, orig_w, orig_h)
        if fmt == "e2e_xyxy":
            return self._postprocess_e2e_xyxy(
                outputs[0], conf_threshold, scale, pad_w, pad_h, orig_w, orig_h
            )
        return self._postprocess_yolo_raw(
            outputs[0], conf_threshold, scale, pad_w, pad_h, orig_w, orig_h
        )

    def _resolve_output_format(self, outputs: list[NDArray[Any]]) -> OutputFormat:
        if self._output_format != "auto":
            return self._output_format
        if len(outputs) >= 3:
            return "detr"
        arr = outputs[0]
        if arr.ndim == 3 and arr.shape[2] == 6:
            return "e2e_xyxy"
        return "yolo_raw"

    def _postprocess_yolo_raw(
        self,
        raw: NDArray[Any],
        conf_threshold: float,
        scale: float,
        pad_w: float,
        pad_h: float,
        orig_w: int,
        orig_h: int,
    ) -> list[Detection]:
        preds = np.asarray(raw, dtype=np.float32)
        if preds.ndim == 3:
            preds = preds[0]
        # Ultralytics default export is (4 + num_classes, num_boxes); transpose to (N, 4 + C).
        expected_channels = 4 + self._raw_num_classes
        if preds.shape[1] != expected_channels and (
            preds.shape[0] == expected_channels or preds.shape[0] < preds.shape[1]
        ):
            preds = preds.T

        if preds.shape[1] < 5:
            return []

        boxes_xywh = preds[:, :4]
        class_scores = preds[:, 4:]
        class_ids = np.argmax(class_scores, axis=1)
        confidences = class_scores[np.arange(len(preds)), class_ids]

        keep = confidences >= conf_threshold
        if not np.any(keep):
            return []

        boxes_xywh = boxes_xywh[keep]
        class_ids = class_ids[keep]
        if self._class_remap:
            class_ids = np.array(
                [self._class_remap.get(int(cid), int(cid)) for cid in class_ids],
                dtype=np.int64,
            )
        confidences = confidences[keep]

        # Convert center-xywh in letterboxed space -> original pixel xyxy.
        x1 = (boxes_xywh[:, 0] - boxes_xywh[:, 2] / 2.0 - pad_w) / scale
        y1 = (boxes_xywh[:, 1] - boxes_xywh[:, 3] / 2.0 - pad_h) / scale
        x2 = (boxes_xywh[:, 0] + boxes_xywh[:, 2] / 2.0 - pad_w) / scale
        y2 = (boxes_xywh[:, 1] + boxes_xywh[:, 3] / 2.0 - pad_h) / scale

        nms_boxes = np.stack([x1, y1, np.maximum(0.0, x2 - x1), np.maximum(0.0, y2 - y1)], axis=1)
        indices = cv2.dnn.NMSBoxesBatched(
            bboxes=nms_boxes.tolist(),
            scores=confidences.tolist(),
            class_ids=class_ids.tolist(),
            score_threshold=conf_threshold,
            nms_threshold=self._iou_threshold,
        )
        if len(indices) == 0:
            return []

        detections: list[Detection] = []
        for idx in np.asarray(indices).reshape(-1):
            cls_id = int(class_ids[idx])
            conf = float(np.clip(confidences[idx], 0.0, 1.0))
            box = _clip_box(x1[idx], y1[idx], x2[idx], y2[idx], orig_w, orig_h)
            detections.append(
                Detection(
                    class_id=cls_id,
                    class_name=self._class_names.get(cls_id, f"class_{cls_id}"),
                    confidence=conf,
                    bbox_xyxy=box,
                )
            )
        detections.sort(key=lambda d: d.confidence, reverse=True)
        return detections

    def _postprocess_e2e_xyxy(
        self,
        raw: NDArray[Any],
        conf_threshold: float,
        scale: float,
        pad_w: float,
        pad_h: float,
        orig_w: int,
        orig_h: int,
    ) -> list[Detection]:
        preds = np.asarray(raw, dtype=np.float32)
        if preds.ndim == 3:
            preds = preds[0]

        detections: list[Detection] = []
        for row in preds:
            conf = float(row[4])
            if conf < conf_threshold:
                continue
            raw_cls_id = int(round(float(row[5])))
            cls_id = self._class_remap.get(raw_cls_id, raw_cls_id)
            x1 = (float(row[0]) - pad_w) / scale
            y1 = (float(row[1]) - pad_h) / scale
            x2 = (float(row[2]) - pad_w) / scale
            y2 = (float(row[3]) - pad_h) / scale
            box = _clip_box(x1, y1, x2, y2, orig_w, orig_h)
            detections.append(
                Detection(
                    class_id=cls_id,
                    class_name=self._class_names.get(cls_id, f"class_{cls_id}"),
                    confidence=float(np.clip(conf, 0.0, 1.0)),
                    bbox_xyxy=box,
                )
            )
        detections.sort(key=lambda d: d.confidence, reverse=True)
        return detections

    def _postprocess_detr(
        self,
        outputs: list[NDArray[Any]],
        conf_threshold: float,
        orig_w: int,
        orig_h: int,
    ) -> list[Detection]:
        labels = np.asarray(outputs[0]).reshape(-1)
        boxes = np.asarray(outputs[1], dtype=np.float32).reshape(-1, 4)
        scores = np.asarray(outputs[2], dtype=np.float32).reshape(-1)

        detections: list[Detection] = []
        for cls_raw, box_raw, score_raw in zip(labels, boxes, scores, strict=False):
            conf = float(score_raw)
            if conf < conf_threshold:
                continue
            raw_cls_id = int(cls_raw)
            cls_id = self._class_remap.get(raw_cls_id, raw_cls_id)
            box = _clip_box(
                float(box_raw[0]),
                float(box_raw[1]),
                float(box_raw[2]),
                float(box_raw[3]),
                orig_w,
                orig_h,
            )
            detections.append(
                Detection(
                    class_id=cls_id,
                    class_name=self._class_names.get(cls_id, f"class_{cls_id}"),
                    confidence=float(np.clip(conf, 0.0, 1.0)),
                    bbox_xyxy=box,
                )
            )
        detections.sort(key=lambda d: d.confidence, reverse=True)
        return detections

    def close(self) -> None:
        self._session = None
