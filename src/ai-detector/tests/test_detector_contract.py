"""Contract tests for FireDetector interface, OnnxFireDetector, and model manifest."""

from __future__ import annotations

from datetime import UTC, datetime
from pathlib import Path

import numpy as np
import onnx
import pytest
import yaml
from ai_detector.detector.base import CANONICAL_CLASS_NAMES, Detection
from ai_detector.detector.detr_detector import validate_checkpoint_provenance
from ai_detector.detector.onnx_detector import OnnxFireDetector
from ai_detector.ingest.frame_source import FramePacket
from onnx import TensorProto, helper, numpy_helper


def _write_constant_onnx(
    path: Path,
    *,
    input_elem_type: int,
    output_arrays: dict[str, np.ndarray],
    extra_inputs: list[onnx.ValueInfoProto] | None = None,
) -> Path:
    """Create a tiny valid ONNX graph that accepts an image tensor and emits fixed outputs."""
    inputs = [
        helper.make_tensor_value_info("images", input_elem_type, [1, 3, 64, 64]),
        *(extra_inputs or []),
    ]
    nodes = []
    outputs = []
    for name, arr in output_arrays.items():
        tensor = numpy_helper.from_array(arr, name=f"{name}_val")
        nodes.append(helper.make_node("Constant", inputs=[], outputs=[name], value=tensor))
        outputs.append(
            helper.make_tensor_value_info(
                name,
                helper.np_dtype_to_tensor_dtype(arr.dtype),
                list(arr.shape),
            )
        )

    graph = helper.make_graph(nodes, "synthetic_detector", inputs, outputs)
    model = helper.make_model(graph, opset_imports=[helper.make_opsetid("", 17)])
    model.ir_version = 9
    onnx.checker.check_model(model)
    onnx.save(model, str(path))
    return path


def test_detection_validation() -> None:
    det = Detection(
        class_id=0, class_name="fire", confidence=0.85, bbox_xyxy=(10.0, 20.0, 50.0, 80.0)
    )
    assert det.class_name == "fire"

    with pytest.raises(ValueError, match="confidence"):
        Detection(class_id=0, class_name="fire", confidence=1.2, bbox_xyxy=(0.0, 0.0, 10.0, 10.0))

    with pytest.raises(ValueError, match="bbox_xyxy"):
        Detection(class_id=0, class_name="fire", confidence=0.5, bbox_xyxy=(50.0, 20.0, 10.0, 80.0))


def test_onnx_yolo_raw_and_frame_packet(tmp_path: Path) -> None:
    # Shape (1, 6, 2): [cx, cy, w, h, fire_score, smoke_score] in 64x64 letterbox coords.
    raw = np.array(
        [
            [
                [32.0, 16.0],  # cx
                [32.0, 16.0],  # cy
                [20.0, 10.0],  # w
                [20.0, 10.0],  # h
                [0.92, 0.05],  # fire
                [0.03, 0.78],  # smoke
            ]
        ],
        dtype=np.float32,
    )
    model_path = _write_constant_onnx(
        tmp_path / "yolo_raw.onnx",
        input_elem_type=TensorProto.FLOAT,
        output_arrays={"output0": raw},
    )

    frame = np.zeros((128, 128, 3), dtype=np.uint8)
    packet = FramePacket(
        frame=frame,
        timestamp_utc=datetime.now(UTC),
        frame_idx=0,
        source_id="cam-01",
    )

    with OnnxFireDetector(
        model_path,
        input_size=(64, 64),
        prefer_cuda=False,
        class_names=CANONICAL_CLASS_NAMES,
    ) as detector:
        assert detector.metadata.backend == "onnxruntime"
        assert detector.metadata.device == "cpu"
        detector.warmup(runs=1)
        dets = detector.predict_packet(packet, conf_threshold=0.5)

    assert len(dets) == 2
    assert dets[0].class_id == 0
    assert dets[0].class_name == "fire"
    assert dets[0].confidence == pytest.approx(0.92, abs=1e-4)
    # 64x64 -> 128x128 (scale=0.5, pad=0): [22, 22, 42, 42] -> [44, 44, 84, 84]
    assert dets[0].bbox_xyxy == pytest.approx((44.0, 44.0, 84.0, 84.0), abs=0.5)
    assert dets[1].class_id == 1
    assert dets[1].class_name == "smoke"


def test_onnx_yolo_raw_per_class_nms_keeps_overlapping_fire_and_smoke(tmp_path: Path) -> None:
    # Identical box coordinates for fire (0) and smoke (1) must NOT suppress each other.
    raw = np.array(
        [
            [
                [32.0, 32.0],  # cx
                [32.0, 32.0],  # cy
                [24.0, 24.0],  # w
                [24.0, 24.0],  # h
                [0.90, 0.05],  # fire
                [0.05, 0.85],  # smoke
            ]
        ],
        dtype=np.float32,
    )
    model_path = _write_constant_onnx(
        tmp_path / "yolo_overlap.onnx",
        input_elem_type=TensorProto.FLOAT,
        output_arrays={"output0": raw},
    )

    frame = np.zeros((64, 64, 3), dtype=np.uint8)
    with OnnxFireDetector(
        model_path,
        input_size=(64, 64),
        prefer_cuda=False,
        class_names=CANONICAL_CLASS_NAMES,
    ) as detector:
        dets = detector.predict(frame, conf_threshold=0.5)

    assert {d.class_name for d in dets} == {"fire", "smoke"}


def test_onnx_e2e_xyxy_fp16_input(tmp_path: Path) -> None:
    # End-to-end NMS output shape (1, 2, 6): [x1, y1, x2, y2, score, class_id].
    e2e = np.array(
        [[[10.0, 12.0, 40.0, 50.0, 0.88, 0.0], [0.0, 0.0, 5.0, 5.0, 0.10, 1.0]]],
        dtype=np.float32,
    )
    model_path = _write_constant_onnx(
        tmp_path / "yolo26_e2e_fp16.onnx",
        input_elem_type=TensorProto.FLOAT16,
        output_arrays={"output0": e2e},
    )

    frame = np.zeros((64, 64, 3), dtype=np.uint8)
    with OnnxFireDetector(model_path, input_size=(64, 64), prefer_cuda=False) as detector:
        dets = detector.predict(frame, conf_threshold=0.25)

    assert len(dets) == 1
    assert dets[0].class_name == "fire"
    assert dets[0].bbox_xyxy == pytest.approx((10.0, 12.0, 40.0, 50.0), abs=1e-3)


def test_onnx_detr_outputs(tmp_path: Path) -> None:
    orig_sizes_input = helper.make_tensor_value_info("orig_target_sizes", TensorProto.INT64, [1, 2])
    model_path = _write_constant_onnx(
        tmp_path / "dfine_s.onnx",
        input_elem_type=TensorProto.FLOAT,
        extra_inputs=[orig_sizes_input],
        output_arrays={
            "labels": np.array([[0, 1]], dtype=np.int64),
            "boxes": np.array([[[5.0, 10.0, 60.0, 70.0], [1.0, 1.0, 4.0, 4.0]]], dtype=np.float32),
            "scores": np.array([[0.91, 0.12]], dtype=np.float32),
        },
    )

    frame = np.zeros((100, 100, 3), dtype=np.uint8)
    with OnnxFireDetector(model_path, input_size=(64, 64), prefer_cuda=False) as detector:
        dets = detector.predict(frame, conf_threshold=0.5)

    assert len(dets) == 1
    assert dets[0].class_name == "fire"
    assert dets[0].bbox_xyxy == pytest.approx((5.0, 10.0, 60.0, 70.0), abs=1e-3)


def test_detr_provenance_rejects_obj365_and_obj2coco() -> None:
    validate_checkpoint_provenance("dfine_s_coco.pth")
    with pytest.raises(ValueError, match="obj365"):
        validate_checkpoint_provenance("dfine_s_obj365.pth")
    with pytest.raises(ValueError, match="obj2coco"):
        validate_checkpoint_provenance("https://example.com/dfine_s_obj2coco.pth")


def test_models_manifest_schema() -> None:
    repo_root = Path(__file__).resolve().parents[3]
    manifest_path = repo_root / "experiments" / "fire-detection" / "manifests" / "models.yaml"
    data = yaml.safe_load(manifest_path.read_text(encoding="utf-8"))

    assert data["policy"]["canonical_classes"] == {0: "fire", 1: "smoke"}
    assert "obj365" in data["policy"]["forbidden_provenance_tokens"]
    assert "obj2coco" in data["policy"]["forbidden_provenance_tokens"]

    ids = {entry["id"] for entry in data["models"]}
    assert {
        "fire-smoke-yolov8n-baseline",
        "yolo11s-coco",
        "yolo26s-coco",
        "deim-d-fine-s-coco",
    }.issubset(ids)

    for entry in data["models"]:
        for key in ("source_url", "provenance", "license", "sha256_weights", "sha256_onnx"):
            assert key in entry
        if entry["family"] == "deim-d-fine-s":
            validate_checkpoint_provenance(entry["source_url"])
            validate_checkpoint_provenance(entry["checkpoint_file"])
