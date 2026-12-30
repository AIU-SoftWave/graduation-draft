"""Unit tests for canonical fire/smoke metrics, video TTFA/FA, and leakage audit (#98)."""

from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np
import pytest
from ai_detector.eval.leakage_audit import (
    build_leakage_free_splits,
    compute_dhash,
    extract_group_key,
    hamming_distance,
)
from ai_detector.eval.metrics import (
    compute_image_metrics,
    compute_iou_matrix,
    compute_video_metrics,
)
from ai_detector.eval.schema import (
    CANONICAL_CLASSES,
    DFIRE_NATIVE_TO_CANONICAL,
    GroundTruthBox,
    ImageEvalSample,
    PredictionBox,
    VideoClipResult,
    parse_yolo_label_file,
)


def test_dfire_canonical_remap_and_yolo_parser(tmp_path: Path) -> None:
    assert CANONICAL_CLASSES == {0: "fire", 1: "smoke"}
    assert DFIRE_NATIVE_TO_CANONICAL == {0: 1, 1: 0}

    label = tmp_path / "sample.txt"
    # D-Fire native: 0=smoke, 1=fire
    label.write_text("1 0.5 0.5 0.2 0.2\n0 0.25 0.25 0.1 0.1\n", encoding="utf-8")
    boxes = parse_yolo_label_file(label, 100, 100, class_remap=DFIRE_NATIVE_TO_CANONICAL)

    assert len(boxes) == 2
    assert boxes[0].class_id == 0  # fire
    assert boxes[0].bbox_xyxy == pytest.approx((40.0, 40.0, 60.0, 60.0))
    assert boxes[1].class_id == 1  # smoke
    assert boxes[1].bbox_xyxy == pytest.approx((20.0, 20.0, 30.0, 30.0))


def test_iou_and_image_metrics_including_small_object_recall() -> None:
    iou = compute_iou_matrix(
        np.array([[0.0, 0.0, 10.0, 10.0]], dtype=np.float32),
        np.array([[0.0, 0.0, 10.0, 10.0], [20.0, 20.0, 30.0, 30.0]], dtype=np.float32),
    )
    assert iou[0, 0] == pytest.approx(1.0)
    assert iou[0, 1] == pytest.approx(0.0)

    # 1000x1000 image -> <1% area threshold is 10,000 px^2.
    # Box (10,10,50,50) has area 1600 px^2 (<1%, small).
    sample_1 = ImageEvalSample(
        image_id="img1",
        width=1000,
        height=1000,
        ground_truths=[
            GroundTruthBox(class_id=0, bbox_xyxy=(10.0, 10.0, 50.0, 50.0)),  # small fire
            GroundTruthBox(class_id=1, bbox_xyxy=(200.0, 200.0, 500.0, 500.0)),  # large smoke
        ],
        predictions=[
            PredictionBox(class_id=0, confidence=0.9, bbox_xyxy=(10.0, 10.0, 50.0, 50.0)),
            PredictionBox(class_id=1, confidence=0.8, bbox_xyxy=(200.0, 200.0, 500.0, 500.0)),
            PredictionBox(class_id=0, confidence=0.6, bbox_xyxy=(800.0, 800.0, 850.0, 850.0)),  # FP
        ],
    )
    metrics = compute_image_metrics([sample_1], conf_threshold=0.25)

    assert metrics["overall"]["tp"] == 2
    assert metrics["overall"]["fp"] == 1
    assert metrics["overall"]["fn"] == 0
    assert metrics["overall"]["recall"] == pytest.approx(1.0)
    assert metrics["overall"]["precision"] == pytest.approx(2 / 3, abs=1e-3)
    assert metrics["overall"]["small_gt"] == 1
    assert metrics["overall"]["small_object_recall"] == pytest.approx(1.0)
    assert metrics["per_class"]["fire"]["ap50"] == pytest.approx(1.0)
    assert metrics["per_class"]["smoke"]["ap50_95"] == pytest.approx(1.0)


def test_video_metrics_ttfa_and_fa_per_cam_hr() -> None:
    clips = [
        VideoClipResult(
            clip_id="pos1",
            has_fire=True,
            duration_s=60.0,
            fire_onset_s=10.0,
            first_alert_s=12.0,
            alert_count=3,
        ),
        VideoClipResult(
            clip_id="pos2",
            has_fire=True,
            duration_s=60.0,
            fire_onset_s=5.0,
            first_alert_s=None,
            alert_count=0,
        ),
        VideoClipResult(
            clip_id="pos_pre_onset",
            has_fire=True,
            duration_s=60.0,
            fire_onset_s=10.0,
            first_alert_s=2.0,
            alert_count=1,
        ),
        VideoClipResult(
            clip_id="neg1",
            has_fire=False,
            duration_s=1800.0,
            alert_count=2,
            confounder_tags=("welding",),
        ),
        VideoClipResult(
            clip_id="neg2",
            has_fire=False,
            duration_s=1800.0,
            alert_count=0,
            confounder_tags=("hi-vis",),
        ),
    ]
    res = compute_video_metrics(clips)

    assert res["clip_recall"] == pytest.approx(1 / 3, abs=1e-3)
    assert res["ttfa_p50_s"] == pytest.approx(2.0)
    assert res["negative_duration_min"] == pytest.approx(60.0)
    assert res["negative_false_alerts"] == 2
    assert res["fa_per_cam_hr"] == pytest.approx(2.0)


def test_dhash_and_aof_prefix_leakage_audit(tmp_path: Path) -> None:
    assert extract_group_key("AoF00123_frame_045.jpg") == "aof00123"
    assert extract_group_key("WEB04512_001.jpg") == "web04512"

    rng = np.random.default_rng(0)
    img = rng.integers(0, 256, size=(64, 64, 3), dtype=np.uint8)
    p1 = tmp_path / "a.png"
    p2 = tmp_path / "b.png"
    cv2.imwrite(str(p1), img)
    cv2.imwrite(str(p2), img)
    h1 = compute_dhash(p1)
    h2 = compute_dhash(p2)
    assert h1 is not None and h2 is not None
    assert hamming_distance(h1, h2) == 0

    # Original split has cross-split leakage on both dHash and AoF prefix
    records = [
        ("train/AoF0001_01.jpg", "train", "aof0001", 111, True, False, 1),
        ("test/AoF0001_02.jpg", "test", "aof0001", 222, True, False, 1),
        ("train/dup_a.jpg", "train", "dup_a", 999, False, True, 1),
        ("val/dup_b.jpg", "val", "dup_b", 999, False, True, 1),
        ("train/unique_1.jpg", "train", "u1", 333, False, False, 0),
        ("train/unique_2.jpg", "train", "u2", 444, True, True, 2),
    ]
    _, stats = build_leakage_free_splits(records, seed=42)
    assert stats["original_cross_split_group_leaks"] == 1
    assert stats["original_cross_split_dhash_leaks"] == 1
    assert stats["frozen_cross_split_group_leaks"] == 0
    assert stats["frozen_cross_split_dhash_leaks"] == 0


def test_near_duplicate_hamming_merge_and_csv_export(tmp_path: Path) -> None:
    from ai_detector.eval.leakage_audit import write_split_manifest_csv

    # Two hashes differing by only 1 bit (Hamming distance == 1 <= max_hamming=3)
    h_a = 0x0123456789ABCDEF
    h_b = h_a ^ 1
    records = [
        ("train/a.jpg", "train", "a", h_a, True, False, 1),
        ("test/b.jpg", "test", "b", h_b, True, False, 1),
        ("train/c.jpg", "train", "c", 0xFEDCBA9876543210, False, False, 0),
        ("train/AoF00010.jpg", "train", extract_group_key("AoF00010.jpg"), 0x1111, True, False, 1),
    ]
    audit_recs, stats = build_leakage_free_splits(records, max_hamming=3, seed=42)
    assert stats["near_duplicate_pairs_merged"] >= 1
    split_by_path = {r.rel_path: r.frozen_split for r in audit_recs}
    assert split_by_path["train/a.jpg"] == split_by_path["test/b.jpg"]

    csv_path = tmp_path / "split.csv"
    write_split_manifest_csv(csv_path, audit_recs)
    text = csv_path.read_text(encoding="utf-8")
    assert "is_dhash_dup" in text
    assert "train/a.jpg" in text


def test_overlapping_gt_matching_and_nan_label_rejection(tmp_path: Path) -> None:
    # Two overlapping fire GTs; two overlapping fire predictions should match BOTH GTs (TP=2, FP=0).
    sample = ImageEvalSample(
        image_id="overlap",
        width=200,
        height=200,
        ground_truths=[
            GroundTruthBox(class_id=0, bbox_xyxy=(20.0, 20.0, 100.0, 100.0)),
            GroundTruthBox(class_id=0, bbox_xyxy=(30.0, 30.0, 110.0, 110.0)),
        ],
        predictions=[
            PredictionBox(class_id=0, confidence=0.95, bbox_xyxy=(20.0, 20.0, 100.0, 100.0)),
            PredictionBox(class_id=0, confidence=0.80, bbox_xyxy=(22.0, 22.0, 102.0, 102.0)),
        ],
    )
    res = compute_image_metrics([sample], conf_threshold=0.25)
    assert res["overall"]["tp"] == 2
    assert res["overall"]["fp"] == 0

    bad_label = tmp_path / "bad.txt"
    bad_label.write_text("1 nan 0.5 0.2 0.2\n1 0.5 0.5 -0.1 0.2\n", encoding="utf-8")
    assert parse_yolo_label_file(bad_label, 100, 100, class_remap=DFIRE_NATIVE_TO_CANONICAL) == []


def test_cli_eval_helpers_and_strict_bool_validation(tmp_path: Path) -> None:
    import json

    from ai_detector.eval.run_image_eval import evaluate_predictions_json
    from ai_detector.eval.run_video_eval import evaluate_video_results_json

    labels_dir = tmp_path / "labels"
    labels_dir.mkdir()
    (labels_dir / "img1.txt").write_text("1 0.5 0.5 0.2 0.2\n", encoding="utf-8")

    preds_path = tmp_path / "preds.json"
    preds_path.write_text(
        json.dumps(
            {
                "images": [
                    {
                        "image_id": "img1.jpg",
                        "width": 100,
                        "height": 100,
                        "predictions": [
                            {"class_id": 0, "confidence": 0.9, "bbox_xyxy": [40, 40, 60, 60]}
                        ],
                    }
                ]
            }
        ),
        encoding="utf-8",
    )
    img_summary = evaluate_predictions_json(labels_dir, preds_path)
    assert img_summary["overall"]["tp"] == 1

    vid_ok = tmp_path / "vid_ok.json"
    vid_ok.write_text(
        json.dumps(
            {
                "clips": [
                    {
                        "clip_id": "c1",
                        "has_fire": False,
                        "duration_s": 60.0,
                        "alert_count": 0,
                    }
                ]
            }
        ),
        encoding="utf-8",
    )
    vid_summary = evaluate_video_results_json(vid_ok)
    assert vid_summary["fa_per_cam_hr"] == pytest.approx(0.0)

    vid_bad = tmp_path / "vid_bad.json"
    vid_bad.write_text(
        json.dumps({"clips": [{"clip_id": "c2", "has_fire": "false", "duration_s": 60.0}]}),
        encoding="utf-8",
    )
    with pytest.raises(ValueError, match="JSON boolean"):
        evaluate_video_results_json(vid_bad)
