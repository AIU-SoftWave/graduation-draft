"""Image detection metrics (P/R/F1, mAP@50, mAP@50:95, small-object recall) and video metrics."""

from __future__ import annotations

from typing import Any

import numpy as np
from numpy.typing import NDArray

from ai_detector.eval.schema import CANONICAL_CLASSES, ImageEvalSample, VideoClipResult

COCO_IOU_THRESHOLDS: tuple[float, ...] = tuple(round(0.50 + 0.05 * i, 2) for i in range(10))


def compute_iou_matrix(
    boxes_a: NDArray[np.float32],
    boxes_b: NDArray[np.float32],
) -> NDArray[np.float32]:
    """Compute pairwise IoU matrix of shape (len(boxes_a), len(boxes_b))."""
    if len(boxes_a) == 0 or len(boxes_b) == 0:
        return np.zeros((len(boxes_a), len(boxes_b)), dtype=np.float32)

    x1 = np.maximum(boxes_a[:, None, 0], boxes_b[None, :, 0])
    y1 = np.maximum(boxes_a[:, None, 1], boxes_b[None, :, 1])
    x2 = np.minimum(boxes_a[:, None, 2], boxes_b[None, :, 2])
    y2 = np.minimum(boxes_a[:, None, 3], boxes_b[None, :, 3])

    inter = np.maximum(0.0, x2 - x1) * np.maximum(0.0, y2 - y1)
    area_a = np.maximum(0.0, boxes_a[:, 2] - boxes_a[:, 0]) * np.maximum(
        0.0, boxes_a[:, 3] - boxes_a[:, 1]
    )
    area_b = np.maximum(0.0, boxes_b[:, 2] - boxes_b[:, 0]) * np.maximum(
        0.0, boxes_b[:, 3] - boxes_b[:, 1]
    )
    union = area_a[:, None] + area_b[None, :] - inter
    return np.where(union > 0.0, inter / union, 0.0).astype(np.float32)


def _compute_ap(recalls: NDArray[np.float64], precisions: NDArray[np.float64]) -> float:
    """Compute interpolated Average Precision (all-point interpolation, standard VOC/COCO)."""
    mrec = np.concatenate(([0.0], recalls, [1.0]))
    mpre = np.concatenate(([1.0], precisions, [0.0]))
    for i in range(len(mpre) - 2, -1, -1):
        mpre[i] = max(mpre[i], mpre[i + 1])
    idx = np.nonzero(mrec[1:] != mrec[:-1])[0]
    return float(np.sum((mrec[idx + 1] - mrec[idx]) * mpre[idx + 1]))


def _evaluate_class_at_iou(
    samples: list[ImageEvalSample],
    class_id: int,
    iou_threshold: float,
    conf_threshold: float,
    small_area_frac: float,
) -> dict[str, float | int]:
    gt_by_img: dict[str, list[tuple[tuple[float, float, float, float], bool]]] = {}
    total_gt = 0
    total_small_gt = 0
    preds_flat: list[tuple[float, str, tuple[float, float, float, float]]] = []

    for sample in samples:
        img_area = float(max(1, sample.width * sample.height))
        gts = []
        for gt in sample.ground_truths:
            if gt.class_id == class_id:
                is_small = (gt.area / img_area) < small_area_frac
                gts.append((gt.bbox_xyxy, is_small))
                total_gt += 1
                if is_small:
                    total_small_gt += 1
        gt_by_img[sample.image_id] = gts

        for pred in sample.predictions:
            if pred.class_id == class_id:
                preds_flat.append((pred.confidence, sample.image_id, pred.bbox_xyxy))

    preds_flat.sort(key=lambda item: item[0], reverse=True)
    matched: dict[str, list[bool]] = {
        img_id: [False] * len(gts) for img_id, gts in gt_by_img.items()
    }

    tps = np.zeros(len(preds_flat), dtype=np.float64)
    fps = np.zeros(len(preds_flat), dtype=np.float64)

    tp_conf = 0
    fp_conf = 0
    small_tp_conf = 0

    for idx, (conf, img_id, pbox) in enumerate(preds_flat):
        gts = gt_by_img[img_id]
        if not gts:
            fps[idx] = 1.0
            if conf >= conf_threshold:
                fp_conf += 1
            continue

        gt_arr = np.array([g[0] for g in gts], dtype=np.float32)
        p_arr = np.array([pbox], dtype=np.float32)
        ious = compute_iou_matrix(p_arr, gt_arr)[0]
        # Mask already-matched GTs so overlapping unmatched GTs can still be matched.
        for j, is_used in enumerate(matched[img_id]):
            if is_used:
                ious[j] = -1.0
        best_j = int(np.argmax(ious))
        best_iou = float(ious[best_j])

        if best_iou >= iou_threshold and not matched[img_id][best_j]:
            matched[img_id][best_j] = True
            tps[idx] = 1.0
            if conf >= conf_threshold:
                tp_conf += 1
                if gts[best_j][1]:
                    small_tp_conf += 1
        else:
            fps[idx] = 1.0
            if conf >= conf_threshold:
                fp_conf += 1

    ap = 0.0
    if total_gt > 0 and len(preds_flat) > 0:
        cum_tp = np.cumsum(tps)
        cum_fp = np.cumsum(fps)
        recalls = cum_tp / float(total_gt)
        precisions = cum_tp / np.maximum(cum_tp + cum_fp, 1e-12)
        ap = _compute_ap(recalls, precisions)

    fn_conf = total_gt - tp_conf
    precision = tp_conf / (tp_conf + fp_conf) if (tp_conf + fp_conf) > 0 else 0.0
    recall = tp_conf / total_gt if total_gt > 0 else 0.0
    f1 = (2.0 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0
    small_recall = small_tp_conf / total_small_gt if total_small_gt > 0 else 0.0

    return {
        "ap": round(ap, 4),
        "tp": tp_conf,
        "fp": fp_conf,
        "fn": fn_conf,
        "gt": total_gt,
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1": round(f1, 4),
        "small_gt": total_small_gt,
        "small_tp": small_tp_conf,
        "small_recall": round(small_recall, 4),
    }


def compute_image_metrics(
    samples: list[ImageEvalSample],
    *,
    conf_threshold: float = 0.25,
    small_area_frac: float = 0.01,
) -> dict[str, Any]:
    """Compute overall & per-class P/R/F1, mAP@50, mAP@50:95, and small-object (<1%) recall."""
    per_class: dict[str, Any] = {}
    ap50_list: list[float] = []
    ap50_95_list: list[float] = []

    total_tp = 0
    total_fp = 0
    total_fn = 0
    total_small_gt = 0
    total_small_tp = 0

    for cls_id, cls_name in CANONICAL_CLASSES.items():
        res_50 = _evaluate_class_at_iou(samples, cls_id, 0.50, conf_threshold, small_area_frac)
        aps_all = [
            float(
                _evaluate_class_at_iou(samples, cls_id, thr, conf_threshold, small_area_frac)["ap"]
            )
            for thr in COCO_IOU_THRESHOLDS
        ]
        ap_50_95 = round(float(np.mean(aps_all)), 4)

        per_class[cls_name] = {
            **res_50,
            "ap50": res_50["ap"],
            "ap50_95": ap_50_95,
        }
        if int(res_50["gt"]) > 0:
            ap50_list.append(float(res_50["ap"]))
            ap50_95_list.append(ap_50_95)

        total_tp += int(res_50["tp"])
        total_fp += int(res_50["fp"])
        total_fn += int(res_50["fn"])
        total_small_gt += int(res_50["small_gt"])
        total_small_tp += int(res_50["small_tp"])

    precision = total_tp / (total_tp + total_fp) if (total_tp + total_fp) > 0 else 0.0
    recall = total_tp / (total_tp + total_fn) if (total_tp + total_fn) > 0 else 0.0
    f1 = (2.0 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0
    small_recall = total_small_tp / total_small_gt if total_small_gt > 0 else 0.0

    return {
        "num_images": len(samples),
        "conf_threshold": conf_threshold,
        "overall": {
            "tp": total_tp,
            "fp": total_fp,
            "fn": total_fn,
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1": round(f1, 4),
            "map50": round(float(np.mean(ap50_list)) if ap50_list else 0.0, 4),
            "map50_95": round(float(np.mean(ap50_95_list)) if ap50_95_list else 0.0, 4),
            "small_gt": total_small_gt,
            "small_tp": total_small_tp,
            "small_object_recall": round(small_recall, 4),
        },
        "per_class": per_class,
    }


def compute_video_metrics(results: list[VideoClipResult]) -> dict[str, Any]:
    """Compute clip-level recall, TTFA (p50/p95), and negative-clip FA/cam/hr."""
    pos_clips = [r for r in results if r.has_fire]
    neg_clips = [r for r in results if not r.has_fire]

    ttfas: list[float] = []
    detected_pos = 0
    for clip in pos_clips:
        if clip.first_alert_s is None:
            continue
        onset = clip.fire_onset_s if clip.fire_onset_s is not None else 0.0
        # Do not score pre-onset false alarms as 0.0s true detections when onset is annotated.
        if clip.fire_onset_s is not None and clip.first_alert_s < clip.fire_onset_s:
            continue
        detected_pos += 1
        ttfas.append(max(0.0, clip.first_alert_s - onset))

    neg_duration_s = sum(max(0.0, c.duration_s) for c in neg_clips)
    neg_hours = neg_duration_s / 3600.0
    neg_false_alerts = sum(c.alert_count for c in neg_clips)
    neg_clips_with_fp = sum(1 for c in neg_clips if c.alert_count > 0)
    fa_per_cam_hr = (neg_false_alerts / neg_hours) if neg_hours > 0.0 else 0.0

    return {
        "total_clips": len(results),
        "positive_clips": len(pos_clips),
        "positive_detected": detected_pos,
        "clip_recall": round(detected_pos / len(pos_clips), 4) if pos_clips else 0.0,
        "ttfa_p50_s": round(float(np.percentile(ttfas, 50)), 3) if ttfas else None,
        "ttfa_p95_s": round(float(np.percentile(ttfas, 95)), 3) if ttfas else None,
        "negative_clips": len(neg_clips),
        "negative_duration_min": round(neg_duration_s / 60.0, 2),
        "negative_false_alerts": neg_false_alerts,
        "negative_clips_with_fp": neg_clips_with_fp,
        "fa_per_cam_hr": round(fa_per_cam_hr, 2),
    }
