"""Contract tests for IObjectDetector interface, OnnxDetector, and model manifest."""

from __future__ import annotations

from datetime import UTC, datetime
from pathlib import Path

import numpy as np
import onnx
import pytest
import yaml
from ai_detector.detector.base import CANONICAL_CLASS_NAMES, Detection
from ai_detector.detector.onnx_detector import OnnxDetector
from ai_detector.ingest.frame_stream import FramePacket
from onnx import TensorProto, helper, numpy_helper

from experiments.detectors.detr_detector import validate_checkpoint_provenance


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


def test_detection_validation_and_immutable_metadata() -> None:
    from ai_detector.detector.base import ModelMetadata

    det = Detection(
        class_id=0, class_name="fire", confidence=0.85, bbox_xyxy=(10.0, 20.0, 50.0, 80.0)
    )
    assert det.class_name == "fire"

    with pytest.raises(ValueError, match="class_id"):
        Detection(class_id=-1, class_name="fire", confidence=0.5, bbox_xyxy=(0.0, 0.0, 10.0, 10.0))

    with pytest.raises(ValueError, match="class_name"):
        Detection(class_id=0, class_name="", confidence=0.5, bbox_xyxy=(0.0, 0.0, 10.0, 10.0))

    with pytest.raises(ValueError, match="confidence"):
        Detection(class_id=0, class_name="fire", confidence=1.2, bbox_xyxy=(0.0, 0.0, 10.0, 10.0))

    with pytest.raises(ValueError, match="confidence"):
        Detection(
            class_id=0,
            class_name="fire",
            confidence=float("nan"),
            bbox_xyxy=(0.0, 0.0, 10.0, 10.0),
        )

    with pytest.raises(ValueError, match="finite"):
        Detection(
            class_id=0,
            class_name="fire",
            confidence=0.5,
            bbox_xyxy=(float("nan"), 0.0, 10.0, 10.0),
        )

    with pytest.raises(ValueError, match="bbox_xyxy"):
        Detection(class_id=0, class_name="fire", confidence=0.5, bbox_xyxy=(50.0, 20.0, 10.0, 80.0))

    src_map = {0: "fire", 1: "smoke"}
    meta = ModelMetadata(
        name="m", backend="onnxruntime", device="cpu", input_size=(64, 64), class_names=src_map
    )
    src_map[0] = "mutated"
    assert meta.class_names[0] == "fire"
    with pytest.raises(TypeError):
        meta.class_names[0] = "bad"  # type: ignore[index]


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

    with OnnxDetector(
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
    with OnnxDetector(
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
    with OnnxDetector(model_path, input_size=(64, 64), prefer_cuda=False) as detector:
        dets = detector.predict(frame, conf_threshold=0.25)

    assert len(dets) == 1
    assert dets[0].class_name == "fire"
    assert dets[0].bbox_xyxy == pytest.approx((10.0, 12.0, 40.0, 50.0), abs=1e-3)

    # Verify class_remap applies to e2e_xyxy outputs too.
    with OnnxDetector(
        model_path,
        input_size=(64, 64),
        prefer_cuda=False,
        class_names={0: "smoke", 1: "fire"},
        class_remap={0: 1, 1: 0},
    ) as remapped_e2e:
        r_dets = remapped_e2e.predict(frame, conf_threshold=0.25)
    assert len(r_dets) == 1
    assert r_dets[0].class_id == 1
    assert r_dets[0].class_name == "smoke"


def test_onnx_yolo_raw_many_to_one_remap_nms(tmp_path: Path) -> None:
    # Two identical boxes with distinct raw classes (0 and 1) both mapped to class 0 must NMS to 1.
    raw = np.array(
        [
            [
                [32.0, 32.0],
                [32.0, 32.0],
                [24.0, 24.0],
                [24.0, 24.0],
                [0.92, 0.05],
                [0.05, 0.85],
            ]
        ],
        dtype=np.float32,
    )
    model_path = _write_constant_onnx(
        tmp_path / "yolo_many_to_one.onnx",
        input_elem_type=TensorProto.FLOAT,
        output_arrays={"output0": raw},
    )
    frame = np.zeros((64, 64, 3), dtype=np.uint8)
    with OnnxDetector(
        model_path,
        input_size=(64, 64),
        prefer_cuda=False,
        class_names={0: "fire", 1: "fire"},
        class_remap={0: 0, 1: 0},
    ) as detector:
        dets = detector.predict(frame, conf_threshold=0.5)
    assert len(dets) == 1
    assert dets[0].class_id == 0
    assert dets[0].confidence == pytest.approx(0.92, abs=1e-4)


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
    with OnnxDetector(model_path, input_size=(64, 64), prefer_cuda=False) as detector:
        dets = detector.predict(frame, conf_threshold=0.5)

    assert len(dets) == 1
    assert dets[0].class_name == "fire"
    assert dets[0].bbox_xyxy == pytest.approx((5.0, 10.0, 60.0, 70.0), abs=1e-3)

    # Verify class_remap applies to detr outputs too.
    with OnnxDetector(
        model_path,
        input_size=(64, 64),
        prefer_cuda=False,
        class_names={0: "smoke", 1: "fire"},
        class_remap={0: 1, 1: 0},
    ) as remapped_detr:
        r_dets = remapped_detr.predict(frame, conf_threshold=0.5)
    assert len(r_dets) == 1
    assert r_dets[0].class_id == 1
    assert r_dets[0].class_name == "smoke"


def test_detr_provenance_rejects_obj365_and_obj2coco() -> None:
    from experiments.detectors.detr_detector import DetrDetector

    validate_checkpoint_provenance("dfine_s_coco.pth")
    with pytest.raises(ValueError, match="obj365"):
        validate_checkpoint_provenance("dfine_s_obj365.pth")
    with pytest.raises(ValueError, match="obj2coco"):
        validate_checkpoint_provenance("https://example.com/dfine_s_obj2coco.pth")
    with pytest.raises(ValueError, match="checkpoint_ref is required"):
        DetrDetector(object(), checkpoint_ref="", class_names={0: "fire"})


def test_onnx_embedded_names_metadata_and_benchmark_helper(tmp_path: Path) -> None:
    from ai_detector.scripts.benchmark_inference import append_benchmark_csv, benchmark_detector

    raw = np.array(
        [[[32.0], [32.0], [20.0], [20.0], [0.91], [0.05]]],
        dtype=np.float32,
    )
    model_path = _write_constant_onnx(
        tmp_path / "embedded_names.onnx",
        input_elem_type=TensorProto.FLOAT,
        output_arrays={"output0": raw},
    )
    # Attach reversed Ultralytics-style names metadata {0: 'smoke', 1: 'fire'}
    model = onnx.load(str(model_path))
    entry = model.metadata_props.add()
    entry.key = "names"
    entry.value = "{0: 'smoke', 1: 'fire'}"
    onnx.save(model, str(model_path))

    frame = np.zeros((64, 64, 3), dtype=np.uint8)
    with OnnxDetector(
        model_path, input_size=(64, 64), prefer_cuda=False, class_remap={0: 1, 1: 0}
    ) as remapped:
        r_dets = remapped.predict(frame, conf_threshold=0.5)
        assert len(r_dets) == 1
        assert r_dets[0].class_id == 1
        assert r_dets[0].class_name == "smoke"

    with OnnxDetector(model_path, input_size=(64, 64), prefer_cuda=False) as detector:
        assert detector.metadata.class_names[0] == "smoke"
        assert detector.metadata.class_names[1] == "fire"
        assert "CPUExecutionProvider" in detector.providers
        dets = detector.predict(frame, conf_threshold=0.5)
        assert len(dets) == 1
        assert dets[0].class_name == "smoke"

        row = benchmark_detector(
            detector,
            model_name="synthetic-smoke",
            backend_label="onnx_cpu",
            warmup_runs=1,
            timed_runs=3,
            frame_shape=(64, 64),
        )
        assert row.mean_fps > 0.0
        assert row.peak_vram_mb == 0.0
        csv_path = tmp_path / "bench.csv"
        append_benchmark_csv(csv_path, row)
        assert "synthetic-smoke" in csv_path.read_text(encoding="utf-8")


def test_onnx_missing_model_and_bad_frame_shape(tmp_path: Path) -> None:
    with pytest.raises(FileNotFoundError):
        OnnxDetector(tmp_path / "missing.onnx", prefer_cuda=False)

    raw = np.zeros((1, 6, 1), dtype=np.float32)
    model_path = _write_constant_onnx(
        tmp_path / "empty.onnx",
        input_elem_type=TensorProto.FLOAT,
        output_arrays={"output0": raw},
    )
    with OnnxDetector(model_path, input_size=(64, 64), prefer_cuda=False) as detector:
        with pytest.raises(ValueError, match="Expected BGR frame"):
            detector.predict(np.zeros((64, 64), dtype=np.uint8))  # type: ignore[arg-type]
        with pytest.raises(ValueError, match="runs must be >= 1"):
            detector.warmup(runs=0)


def test_mocked_ultralytics_and_detr_wrappers_and_benchmark_cli(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    import sys
    import types

    from ai_detector.scripts.benchmark_inference import _build_detector, detect_gpu_label

    from experiments.detectors.detr_detector import DetrDetector
    from experiments.detectors.ultralytics_detector import UltralyticsDetector

    class _FakeTensor:
        def __init__(self, arr: np.ndarray) -> None:
            self._arr = arr

        def detach(self) -> _FakeTensor:
            return self

        def cpu(self) -> _FakeTensor:
            return self

        def numpy(self) -> np.ndarray:
            return self._arr

        def unsqueeze(self, _dim: int) -> _FakeTensor:
            return self

        def to(self, *_args: object, **_kwargs: object) -> _FakeTensor:
            return self

        def __truediv__(self, _other: float) -> _FakeTensor:
            return self

    class _FakeCtx:
        def __enter__(self) -> None:
            return None

        def __exit__(self, *_args: object) -> None:
            return None

    fake_torch = types.ModuleType("torch")
    fake_torch.cuda = types.SimpleNamespace(is_available=lambda: False)  # type: ignore[attr-defined]
    fake_torch.device = lambda d: d  # type: ignore[attr-defined]
    fake_torch.float16 = "fp16"  # type: ignore[attr-defined]
    fake_torch.float32 = "fp32"  # type: ignore[attr-defined]
    fake_torch.int64 = "int64"  # type: ignore[attr-defined]
    fake_torch.from_numpy = lambda arr: _FakeTensor(arr)  # type: ignore[attr-defined]
    fake_torch.tensor = lambda arr, **_kw: _FakeTensor(np.asarray(arr))  # type: ignore[attr-defined]
    fake_torch.inference_mode = lambda: _FakeCtx()  # type: ignore[attr-defined]

    class _FakeBoxes:
        xyxy = _FakeTensor(np.array([[10.0, 12.0, 40.0, 48.0]], dtype=np.float32))
        conf = _FakeTensor(np.array([0.88], dtype=np.float32))
        cls = _FakeTensor(np.array([0.0], dtype=np.float32))

        def __len__(self) -> int:
            return 1

    class _FakeYOLO:
        def __init__(self, path: str) -> None:
            self.path = path
            self.names = {0: "fire", 1: "smoke"}

        def predict(self, **_kwargs: object) -> list[object]:
            return [types.SimpleNamespace(boxes=_FakeBoxes())]

        def export(self, **_kwargs: object) -> str:
            return str(tmp_path / "exported.onnx")

    fake_ultralytics = types.ModuleType("ultralytics")
    fake_ultralytics.YOLO = _FakeYOLO  # type: ignore[attr-defined]

    monkeypatch.setitem(sys.modules, "torch", fake_torch)
    monkeypatch.setitem(sys.modules, "ultralytics", fake_ultralytics)

    frame = np.zeros((64, 64, 3), dtype=np.uint8)
    u_det = UltralyticsDetector(tmp_path / "fake.pt", device="cpu", half=False)
    assert u_det.metadata.backend == "ultralytics"
    u_dets = u_det.predict(frame, conf_threshold=0.5)
    assert len(u_dets) == 1 and u_dets[0].class_name == "fire"
    assert u_det.export_onnx().name == "exported.onnx"

    class _FakeDetrModel:
        config = types.SimpleNamespace(id2label={0: "fire", 1: "smoke"})

        def to(self, _d: object) -> _FakeDetrModel:
            return self

        def eval(self) -> _FakeDetrModel:
            return self

        def __call__(self, _x: object, _s: object) -> tuple[_FakeTensor, _FakeTensor, _FakeTensor]:
            return (
                _FakeTensor(np.array([[0, 1]], dtype=np.int64)),
                _FakeTensor(np.array([[[5.0, 5.0, 30.0, 30.0], [1.0, 1.0, 4.0, 4.0]]])),
                _FakeTensor(np.array([[0.91, 0.10]], dtype=np.float32)),
            )

    d_det = DetrDetector(_FakeDetrModel(), checkpoint_ref="dfine_s_coco.pth", device="cpu")
    assert d_det.metadata.backend == "detr"
    d_dets = d_det.predict(frame, conf_threshold=0.5)
    assert len(d_dets) == 1 and d_dets[0].class_name == "fire"
    with pytest.raises(ValueError, match="Expected BGR frame"):
        d_det.predict(np.zeros((64, 64), dtype=np.uint8))  # type: ignore[arg-type]

    # Verify Hugging Face DFineForObjectDetection + AutoImageProcessor path via from_pretrained().
    class _FakeHFDetrModel:
        config = types.SimpleNamespace(id2label={0: "fire", 1: "smoke"})

        @classmethod
        def from_pretrained(cls, _ref: str) -> _FakeHFDetrModel:
            return cls()

        def to(self, _d: object) -> _FakeHFDetrModel:
            return self

        def eval(self) -> _FakeHFDetrModel:
            return self

        def __call__(self, *, pixel_values: object) -> dict[str, object]:
            assert pixel_values is not None
            return {"logits": "ok"}

    class _FakeHFProcessor:
        @classmethod
        def from_pretrained(cls, _ref: str) -> _FakeHFProcessor:
            return cls()

        def __call__(
            self,
            *,
            images: object,
            return_tensors: str,
            size: dict[str, int] | None = None,
        ) -> dict[str, _FakeTensor]:
            assert return_tensors == "pt"
            assert size == {"height": 640, "width": 640}
            return {"pixel_values": _FakeTensor(np.zeros((1, 3, 64, 64), dtype=np.float32))}

        def post_process_object_detection(
            self,
            outputs: object,
            *,
            target_sizes: _FakeTensor,
            threshold: float,
        ) -> list[dict[str, _FakeTensor]]:
            assert isinstance(outputs, dict)
            assert target_sizes.numpy().tolist() == [[64, 64]]
            assert threshold == pytest.approx(0.5)
            return [
                {
                    "labels": _FakeTensor(np.array([0], dtype=np.int64)),
                    "boxes": _FakeTensor(np.array([[4.0, 6.0, 32.0, 40.0]], dtype=np.float32)),
                    "scores": _FakeTensor(np.array([0.87], dtype=np.float32)),
                }
            ]

    fake_transformers = types.ModuleType("transformers")
    fake_transformers.AutoImageProcessor = _FakeHFProcessor  # type: ignore[attr-defined]
    fake_transformers.DFineForObjectDetection = _FakeHFDetrModel  # type: ignore[attr-defined]
    monkeypatch.setitem(sys.modules, "transformers", fake_transformers)

    hf_det = DetrDetector.from_pretrained("ustc-community/dfine-small-coco", device="cpu")
    hf_dets = hf_det.predict(frame, conf_threshold=0.5)
    assert len(hf_dets) == 1
    assert hf_dets[0].class_id == 0
    assert hf_dets[0].class_name == "fire"
    assert hf_dets[0].bbox_xyxy == pytest.approx((4.0, 6.0, 32.0, 40.0), abs=1e-4)

    assert isinstance(detect_gpu_label(), str)
    assert _build_detector(tmp_path / "fake.pt", "pytorch_cpu", 64).metadata.device == "cpu"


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


def test_benchmark_build_detector_dispatches_all_backends(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    """Verify benchmark_inference._build_detector wires ONNX and research backends cleanly."""
    from ai_detector.scripts import benchmark_inference

    from experiments.detectors import ultralytics_detector

    calls: list[tuple[str, Path, dict[str, object]]] = []

    class _FakeOnnx:
        def __init__(self, path: Path, **kwargs: object) -> None:
            calls.append(("onnx", path, kwargs))

    class _FakeUltralytics:
        def __init__(self, path: Path, **kwargs: object) -> None:
            calls.append(("ultralytics", path, kwargs))

    monkeypatch.setattr(benchmark_inference, "OnnxDetector", _FakeOnnx)
    monkeypatch.setattr(ultralytics_detector, "UltralyticsDetector", _FakeUltralytics)

    model_path = tmp_path / "fire.onnx"
    benchmark_inference._build_detector(model_path, "onnx_cuda", 640)
    benchmark_inference._build_detector(model_path, "onnx_cpu", 640)
    benchmark_inference._build_detector(model_path, "pytorch_fp16", 640)
    benchmark_inference._build_detector(model_path, "pytorch_cpu", 640)

    assert calls == [
        ("onnx", model_path, {"input_size": (640, 640), "prefer_cuda": True}),
        ("onnx", model_path, {"input_size": (640, 640), "prefer_cuda": False}),
        ("ultralytics", model_path, {"device": "cuda:0", "half": True, "input_size": (640, 640)}),
        ("ultralytics", model_path, {"device": "cpu", "half": False, "input_size": (640, 640)}),
    ]
