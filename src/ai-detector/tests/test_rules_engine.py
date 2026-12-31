"""Unit tests for the Rules Engine (`IRuleEvaluator`, `FireRule`, ROI, debounce, cooldown, 1-JPEG)."""

from __future__ import annotations

import json
import re
from collections.abc import Sequence
from datetime import UTC, datetime, timedelta, timezone
from pathlib import Path
from uuid import UUID

import cv2
import numpy as np
import pytest
from ai_detector.detector.base import Detection
from ai_detector.ingest.frame_stream import FramePacket
from ai_detector.rules import (
    DEFAULT_FULL_FRAME_ROI,
    AlertEvent,
    DebounceConfig,
    FireRule,
    FireRuleParams,
    IRuleEvaluator,
    RuleConfig,
    RuleRegistry,
    SmokePolicy,
    ZoneConfig,
    ZoneCooldownTracker,
    bbox_intersects_polygon,
    boxes_are_nearby,
    default_rule_registry,
    encode_annotated_snapshot,
    format_utc_timestamp,
    normalized_polygon_to_pixels,
)

REPO_ROOT = Path(__file__).resolve().parents[3]
SAMPLE_CONFIG_PATH = (
    REPO_ROOT / "experiments" / "fire-detection" / "samples" / "sample-fire-config.json"
)
SAMPLE_EVENT_PATH = (
    REPO_ROOT / "experiments" / "fire-detection" / "samples" / "sample-fire-event.json"
)

UTC_ISO_Z_RE = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$")
EXPECTED_EVENT_KEYS = frozenset(
    {
        "event_id",
        "event_type",
        "timestamp",
        "camera_id",
        "zone_id",
        "source",
        "snapshot_ref",
    }
)


def _make_frame(width: int = 1000, height: int = 1000, *, readonly: bool = True) -> np.ndarray:
    frame = np.zeros((height, width, 3), dtype=np.uint8)
    frame[:, :, 0] = 30
    frame[:, :, 1] = 40
    frame[:, :, 2] = 50
    if readonly:
        frame.flags.writeable = False
    return frame


def _make_packet(
    idx: int = 0,
    *,
    camera_id: str = "cam-warehouse-01",
    seconds_offset: float = 0.0,
    width: int = 1000,
    height: int = 1000,
    readonly: bool = True,
) -> FramePacket:
    base_ts = datetime(2026, 12, 26, 14, 22, 0, tzinfo=UTC)
    return FramePacket(
        frame=_make_frame(width=width, height=height, readonly=readonly),
        timestamp_utc=base_ts + timedelta(seconds=seconds_offset),
        frame_idx=idx,
        source_id=camera_id,
    )


def _make_zone(
    *,
    zone_id: str = "zone-storage-a",
    camera_id: str = "cam-warehouse-01",
    roi_polygon: Sequence[Sequence[float]] = (
        (0.2, 0.2),
        (0.8, 0.2),
        (0.8, 0.8),
        (0.2, 0.8),
    ),
) -> ZoneConfig:
    return ZoneConfig(
        zone_id=zone_id,
        camera_id=camera_id,
        name="Flammable Storage Rack A",
        roi_polygon=tuple((float(x), float(y)) for x, y in roi_polygon),
    )


def _fire_det(
    bbox: tuple[float, float, float, float] = (400.0, 400.0, 500.0, 500.0),
    conf: float = 0.80,
    class_name: str = "fire",
) -> Detection:
    return Detection(class_id=0, class_name=class_name, confidence=conf, bbox_xyxy=bbox)


def _smoke_det(
    bbox: tuple[float, float, float, float] = (410.0, 350.0, 510.0, 430.0),
    conf: float = 0.60,
    class_name: str = "smoke",
) -> Detection:
    return Detection(class_id=1, class_name=class_name, confidence=conf, bbox_xyxy=bbox)


# ---------------------------------------------------------------------------
# 1. Config & DTO strict validation
# ---------------------------------------------------------------------------


def test_sample_fire_config_roundtrip_and_defaults() -> None:
    raw = json.loads(SAMPLE_CONFIG_PATH.read_text(encoding="utf-8"))
    zone = ZoneConfig.from_dict(raw["zones"][0])
    rule_cfg = RuleConfig.from_dict(raw["rules"][0])
    registry = default_rule_registry()
    evaluator = registry.build(rule_cfg, source_prefix="edge-node-01")

    assert isinstance(evaluator, FireRule)
    assert zone.zone_id == "zone-storage-a"
    assert zone.camera_id == "cam-warehouse-01"
    assert len(zone.roi_polygon) == 4
    assert evaluator.rule_id == "rule-fire-storage-a"
    assert evaluator.service_type == "fire"
    assert evaluator.zone_id == "zone-storage-a"
    assert evaluator.source == "edge-node-01/fire-rule-v1"
    assert evaluator.params.confidence == pytest.approx(0.45)
    assert evaluator.params.smoke_policy is SmokePolicy.CORROBORATE_ONLY
    assert evaluator.params.smoke_confidence == pytest.approx(0.35)
    assert evaluator.params.debounce == DebounceConfig(n=3, m=5)
    assert evaluator.params.cooldown_sec == 30


def test_zone_config_defaults_to_full_frame_roi() -> None:
    zone = ZoneConfig.from_dict({"zone_id": "z-1", "camera_id": "cam-1", "name": "Full Frame Zone"})
    assert zone.roi_polygon == DEFAULT_FULL_FRAME_ROI
    assert zone.is_restricted is False


def test_zone_config_rejects_explicit_null_roi_and_non_string_ids() -> None:
    with pytest.raises(ValueError, match="roi_polygon cannot be null"):
        ZoneConfig.from_dict(
            {
                "zone_id": "z-1",
                "camera_id": "cam-1",
                "name": "Explicit Null ROI",
                "roi_polygon": None,
            }
        )

    for bad_field in ("zone_id", "camera_id", "name"):
        payload: dict[str, object] = {"zone_id": "z-1", "camera_id": "cam-1", "name": "Zone"}
        payload[bad_field] = None
        with pytest.raises(ValueError, match=bad_field):
            ZoneConfig.from_dict(payload)


def test_rule_config_rejects_null_ids_and_deep_freezes_parameters() -> None:
    for bad_field in ("rule_id", "service_type", "zone_id"):
        payload: dict[str, object] = {
            "rule_id": "rule-1",
            "service_type": "fire",
            "zone_id": "zone-1",
            "parameters": {"debounce": {"n": 2, "m": 3}},
        }
        payload[bad_field] = None
        with pytest.raises(ValueError, match=bad_field):
            RuleConfig.from_dict(payload)

    source_params: dict[str, object] = {
        "debounce": {"n": 2, "m": 3},
        "tags": ["a", "b"],
        "modes": {"fast"},
    }
    cfg = RuleConfig.from_dict(
        {
            "rule_id": "rule-1",
            "service_type": "fire",
            "zone_id": "zone-1",
            "parameters": source_params,
        }
    )

    # Mutating the caller's nested containers must not affect RuleConfig
    source_params["debounce"]["n"] = 99  # type: ignore[index]
    source_params["tags"].append("c")  # type: ignore[attr-defined]
    assert cfg.parameters["debounce"]["n"] == 2  # type: ignore[index]
    assert cfg.parameters["tags"] == ("a", "b")
    assert cfg.parameters["modes"] == frozenset({"fast"})

    # Direct mutation of nested mapping raises TypeError
    with pytest.raises(TypeError):
        cfg.parameters["debounce"]["n"] = 10  # type: ignore[index]


@pytest.mark.parametrize(
    ("field_name", "bad_value"),
    [
        ("confidence", float("nan")),
        ("confidence", float("inf")),
        ("confidence", float("-inf")),
        ("confidence", True),
        ("confidence", False),
        ("confidence", 0.04),
        ("confidence", 1.0),
        ("smoke_confidence", float("nan")),
        ("smoke_confidence", True),
        ("smoke_confidence", 0.01),
        ("smoke_confidence", 0.999),
        ("cooldown_sec", -1),
        ("cooldown_sec", True),
        ("cooldown_sec", False),
        ("cooldown_sec", 1.5),
    ],
)
def test_fire_rule_params_strict_validation(field_name: str, bad_value: object) -> None:
    kwargs: dict[str, object] = {
        "confidence": 0.45,
        "smoke_policy": SmokePolicy.CORROBORATE_ONLY,
        "smoke_confidence": 0.35,
        "debounce": DebounceConfig(n=3, m=5),
        "cooldown_sec": 30,
    }
    kwargs[field_name] = bad_value
    with pytest.raises(ValueError):
        FireRuleParams(**kwargs)  # type: ignore[arg-type]


@pytest.mark.parametrize(
    ("n", "m"),
    [
        (4, 3),
        (0, 5),
        (1, 0),
        (-1, 5),
        (True, 5),
        (1, True),
        (False, 5),
        (2.0, 5),
        (2, 5.0),
    ],
)
def test_debounce_config_strict_validation(n: object, m: object) -> None:
    with pytest.raises(ValueError):
        DebounceConfig(n=n, m=m)  # type: ignore[arg-type]


@pytest.mark.parametrize(
    "bad_roi",
    [
        [(0.0, 0.0), (1.0, 1.0)],  # < 3 vertices
        [(0.0, 0.0), (1.0, 0.0), (0.5,)],  # wrong point arity
        [(float("nan"), 0.0), (1.0, 0.0), (0.5, 1.0)],
        [(float("inf"), 0.0), (1.0, 0.0), (0.5, 1.0)],
        [(True, 0.0), (1.0, 0.0), (0.5, 1.0)],
        [(0.0, False), (1.0, 0.0), (0.5, 1.0)],
        [(-0.01, 0.0), (1.0, 0.0), (0.5, 1.0)],
        [(0.0, 0.0), (1.01, 0.0), (0.5, 1.0)],
    ],
)
def test_zone_roi_polygon_strict_validation(bad_roi: object) -> None:
    with pytest.raises(ValueError):
        ZoneConfig.from_dict(
            {
                "zone_id": "z-1",
                "camera_id": "cam-1",
                "name": "Bad ROI",
                "roi_polygon": bad_roi,
            }
        )


def test_fire_rule_params_from_dict_rejects_unknown_and_missing_fields() -> None:
    with pytest.raises(ValueError, match="Unknown FireRuleParameters"):
        FireRuleParams.from_dict(
            {
                "confidence": 0.45,
                "smoke_policy": "ignore",
                "debounce": {"n": 2, "m": 3},
                "cooldown_sec": 10,
                "unexpected": 123,
            }
        )

    with pytest.raises(ValueError, match="Missing required"):
        FireRuleParams.from_dict(
            {
                "confidence": 0.45,
                "smoke_policy": "ignore",
                "debounce": {"n": 2, "m": 3},
            }
        )

    with pytest.raises(ValueError, match="debounce"):
        FireRuleParams.from_dict(
            {
                "confidence": 0.45,
                "smoke_policy": "ignore",
                "debounce": "bad",
                "cooldown_sec": 10,
            }
        )

    with pytest.raises(ValueError, match="smoke_policy"):
        FireRuleParams.from_dict(
            {
                "confidence": 0.45,
                "smoke_policy": 123,
                "debounce": {"n": 1, "m": 2},
                "cooldown_sec": 10,
            }
        )


def test_rule_config_and_zone_validation_errors() -> None:
    with pytest.raises(ValueError, match="zone_id"):
        ZoneConfig(zone_id=" ", camera_id="c", name="n")
    with pytest.raises(ValueError, match="camera_id"):
        ZoneConfig(zone_id="z", camera_id="", name="n")
    with pytest.raises(ValueError, match="name"):
        ZoneConfig(zone_id="z", camera_id="c", name="")
    with pytest.raises(ValueError, match="is_restricted"):
        ZoneConfig(zone_id="z", camera_id="c", name="n", is_restricted="yes")  # type: ignore[arg-type]
    with pytest.raises(ValueError, match="roi_polygon"):
        ZoneConfig.from_dict({"zone_id": "z", "camera_id": "c", "name": "n", "roi_polygon": "bad"})
    with pytest.raises(ValueError, match="parameters"):
        RuleConfig.from_dict({"rule_id": "r", "service_type": "fire", "zone_id": "z"})
    with pytest.raises(ValueError, match="service_type"):
        FireRule.from_config(
            RuleConfig(rule_id="r", service_type="access", zone_id="z", parameters={})
        )


# ---------------------------------------------------------------------------
# 2. ROI Polygon Geometry
# ---------------------------------------------------------------------------


def test_bbox_polygon_intersection_cases() -> None:
    # Square ROI [200..800, 200..800] on 1000x1000 frame
    square_px = normalized_polygon_to_pixels(
        [(0.2, 0.2), (0.8, 0.2), (0.8, 0.8), (0.2, 0.8)], 1000, 1000
    )

    # Fully inside
    assert bbox_intersects_polygon((300.0, 300.0, 400.0, 400.0), square_px)
    # Fully outside
    assert not bbox_intersects_polygon((10.0, 10.0, 150.0, 150.0), square_px)
    # Partial corner overlap
    assert bbox_intersects_polygon((150.0, 150.0, 250.0, 250.0), square_px)
    # Polygon fully inside a large bbox (no bbox corners inside polygon)
    assert bbox_intersects_polygon((100.0, 100.0, 900.0, 900.0), square_px)
    # Straddling cross: thin horizontal bbox crosses vertical ROI strip with no corners inside
    # and no polygon vertices inside the bbox.
    strip_px = normalized_polygon_to_pixels(
        [(0.45, 0.1), (0.55, 0.1), (0.55, 0.9), (0.45, 0.9)], 1000, 1000
    )
    assert bbox_intersects_polygon((100.0, 450.0, 900.0, 550.0), strip_px)

    # Concave U-shaped polygon: bbox inside the open top notch must NOT intersect.
    u_poly = normalized_polygon_to_pixels(
        [
            (0.1, 0.1),
            (0.3, 0.1),
            (0.3, 0.7),
            (0.7, 0.7),
            (0.7, 0.1),
            (0.9, 0.1),
            (0.9, 0.9),
            (0.1, 0.9),
        ],
        1000,
        1000,
    )
    assert not bbox_intersects_polygon((400.0, 200.0, 600.0, 500.0), u_poly)
    assert bbox_intersects_polygon((400.0, 750.0, 600.0, 850.0), u_poly)


def test_boxes_are_nearby_and_geometry_validation() -> None:
    fire_box = (400.0, 400.0, 500.0, 500.0)
    overlapping_smoke = (420.0, 380.0, 520.0, 450.0)
    adjacent_smoke = (400.0, 360.0, 500.0, 390.0)  # 10 px gap, within 25% expand
    distant_smoke = (50.0, 50.0, 120.0, 120.0)

    assert boxes_are_nearby(fire_box, overlapping_smoke)
    assert boxes_are_nearby(fire_box, adjacent_smoke)
    assert not boxes_are_nearby(fire_box, distant_smoke)

    with pytest.raises(ValueError, match="expand_ratio"):
        boxes_are_nearby(fire_box, overlapping_smoke, expand_ratio=-0.1)
    with pytest.raises(ValueError, match="expand_ratio"):
        boxes_are_nearby(fire_box, overlapping_smoke, expand_ratio=True)  # type: ignore[arg-type]
    with pytest.raises(ValueError, match="Frame dimensions"):
        normalized_polygon_to_pixels(DEFAULT_FULL_FRAME_ROI, 0, 100)
    with pytest.raises(ValueError, match="polygon_px"):
        bbox_intersects_polygon(fire_box, np.zeros((2, 2), dtype=np.float32))


# ---------------------------------------------------------------------------
# 3. Smoke Policy Modes & Case-Insensitive Matching
# ---------------------------------------------------------------------------


def test_smoke_policy_ignore_only_evaluates_fire() -> None:
    zone = _make_zone()
    rule = FireRule(
        "rule-fire-1",
        zone.zone_id,
        FireRuleParams(
            confidence=0.45,
            smoke_policy=SmokePolicy.IGNORE,
            smoke_confidence=0.35,
            debounce=DebounceConfig(n=1, m=1),
            cooldown_sec=0,
        ),
    )

    # High-confidence smoke alone -> ignored
    assert rule.evaluate(_make_packet(0), [_smoke_det(conf=0.95)], zone) is None
    # Borderline fire + overlapping smoke -> ignored under IGNORE policy
    assert (
        rule.evaluate(
            _make_packet(1),
            [_fire_det(conf=0.40), _smoke_det(conf=0.90)],
            zone,
        )
        is None
    )
    # Fire >= confidence -> triggers (also verify case-insensitive label matching)
    alert = rule.evaluate(_make_packet(2), [_fire_det(conf=0.50, class_name=" Fire ")], zone)
    assert alert is not None
    assert len(alert.triggering_detections) == 1
    assert alert.triggering_detections[0].class_name == " Fire "


def test_smoke_policy_corroborate_only_semantics() -> None:
    zone = _make_zone()
    rule = FireRule(
        "rule-fire-2",
        zone.zone_id,
        FireRuleParams(
            confidence=0.45,
            smoke_policy=SmokePolicy.CORROBORATE_ONLY,
            smoke_confidence=0.35,
            debounce=DebounceConfig(n=1, m=1),
            cooldown_sec=0,
        ),
    )

    # 1. Smoke alone NEVER triggers
    assert rule.evaluate(_make_packet(0), [_smoke_det(conf=0.98)], zone) is None

    # 2. Borderline fire (0.40) without smoke does NOT trigger
    assert rule.evaluate(_make_packet(1), [_fire_det(conf=0.40)], zone) is None

    # 3. Borderline fire + distant smoke does NOT trigger
    distant_smoke = _smoke_det(bbox=(210.0, 210.0, 260.0, 260.0), conf=0.80)
    assert rule.evaluate(_make_packet(2), [_fire_det(conf=0.40), distant_smoke], zone) is None

    # 4. Borderline fire + nearby smoke below smoke_confidence does NOT trigger
    weak_smoke = _smoke_det(conf=0.30)
    assert rule.evaluate(_make_packet(3), [_fire_det(conf=0.40), weak_smoke], zone) is None

    # 5. Fire below smoke_confidence + nearby strong smoke does NOT trigger
    assert (
        rule.evaluate(_make_packet(4), [_fire_det(conf=0.30), _smoke_det(conf=0.80)], zone) is None
    )

    # 6. Borderline fire (>= smoke_confidence) + nearby smoke (>= smoke_confidence) TRIGGERS
    alert_corr = rule.evaluate(
        _make_packet(5, seconds_offset=1.0),
        [_fire_det(conf=0.38, class_name="FIRE"), _smoke_det(conf=0.50, class_name=" Smoke ")],
        zone,
    )
    assert alert_corr is not None
    assert len(alert_corr.triggering_detections) == 2

    # 7. Strong fire (>= confidence) alone TRIGGERS directly
    alert_direct = rule.evaluate(
        _make_packet(6, seconds_offset=2.0),
        [_fire_det(conf=0.60)],
        zone,
    )
    assert alert_direct is not None
    assert len(alert_direct.triggering_detections) == 1

    # 8. Strong fire + nearby smoke includes nearby smoke as visual context
    alert_with_ctx = rule.evaluate(
        _make_packet(7, seconds_offset=3.0),
        [_fire_det(conf=0.70), _smoke_det(conf=0.60)],
        zone,
    )
    assert alert_with_ctx is not None
    assert len(alert_with_ctx.triggering_detections) == 2


def test_smoke_policy_separate_threshold_triggers_on_smoke_alone() -> None:
    zone = _make_zone()
    rule = FireRule(
        "rule-fire-3",
        zone.zone_id,
        FireRuleParams(
            confidence=0.50,
            smoke_policy=SmokePolicy.SEPARATE_THRESHOLD,
            smoke_confidence=0.35,
            debounce=DebounceConfig(n=1, m=1),
            cooldown_sec=0,
        ),
    )

    # Smoke below smoke_confidence -> no alert
    assert rule.evaluate(_make_packet(0), [_smoke_det(conf=0.34)], zone) is None
    # Unrelated class -> ignored
    person = Detection(
        class_id=2, class_name="person", confidence=0.99, bbox_xyxy=(400.0, 400.0, 500.0, 500.0)
    )
    assert rule.evaluate(_make_packet(1), [person], zone) is None

    # Smoke >= smoke_confidence alone -> triggers event_type="fire"
    alert = rule.evaluate(_make_packet(2), [_smoke_det(conf=0.40)], zone)
    assert alert is not None
    assert alert.event_type == "fire"
    assert len(alert.triggering_detections) == 1


# ---------------------------------------------------------------------------
# 4. ROI Filtering, N-of-M Debounce, and Cooldown Suppression
# ---------------------------------------------------------------------------


def test_roi_filtering_ignores_outside_detections() -> None:
    zone = _make_zone(roi_polygon=((0.5, 0.5), (0.9, 0.5), (0.9, 0.9), (0.5, 0.9)))
    rule = FireRule(
        "rule-roi",
        zone.zone_id,
        FireRuleParams(debounce=DebounceConfig(n=1, m=1), cooldown_sec=0),
    )

    outside_fire = _fire_det(bbox=(50.0, 50.0, 200.0, 200.0), conf=0.95)
    inside_fire = _fire_det(bbox=(600.0, 600.0, 700.0, 700.0), conf=0.95)

    assert rule.evaluate(_make_packet(0), [outside_fire], zone) is None
    alert = rule.evaluate(_make_packet(1), [outside_fire, inside_fire], zone)
    assert alert is not None
    assert alert.triggering_detections == (inside_fire,)


def test_debounce_interleaved_and_window_eviction() -> None:
    zone = _make_zone()
    rule = FireRule(
        "rule-debounce",
        zone.zone_id,
        FireRuleParams(
            confidence=0.45,
            smoke_policy=SmokePolicy.IGNORE,
            debounce=DebounceConfig(n=3, m=5),
            cooldown_sec=30,
        ),
    )

    # Sequence: T, F, T, F, T -> hits 3-of-5 on frame 4!
    assert rule.evaluate(_make_packet(0, seconds_offset=0.0), [_fire_det()], zone) is None
    assert rule.evaluate(_make_packet(1, seconds_offset=0.2), [], zone) is None
    assert rule.evaluate(_make_packet(2, seconds_offset=0.4), [_fire_det()], zone) is None
    assert rule.evaluate(_make_packet(3, seconds_offset=0.6), [], zone) is None
    alert = rule.evaluate(_make_packet(4, seconds_offset=0.8), [_fire_det()], zone)
    assert alert is not None

    # After reset, test eviction: T, T, F, F, F, T -> oldest T's evicted, sum=1 -> None
    rule.reset()
    assert rule.evaluate(_make_packet(5, seconds_offset=10.0), [_fire_det()], zone) is None
    assert rule.evaluate(_make_packet(6, seconds_offset=10.2), [_fire_det()], zone) is None
    assert rule.evaluate(_make_packet(7, seconds_offset=10.4), [], zone) is None
    assert rule.evaluate(_make_packet(8, seconds_offset=10.6), [], zone) is None
    assert rule.evaluate(_make_packet(9, seconds_offset=10.8), [], zone) is None
    assert rule.evaluate(_make_packet(10, seconds_offset=11.0), [_fire_det()], zone) is None


def test_cooldown_suppression_and_retrigger_after_expiry() -> None:
    zone = _make_zone()
    rule = FireRule(
        "rule-cooldown",
        zone.zone_id,
        FireRuleParams(
            confidence=0.45,
            smoke_policy=SmokePolicy.IGNORE,
            debounce=DebounceConfig(n=2, m=3),
            cooldown_sec=30,
        ),
    )

    # Emit first alert at t = 1.0s
    assert rule.evaluate(_make_packet(0, seconds_offset=0.0), [_fire_det()], zone) is None
    first = rule.evaluate(_make_packet(1, seconds_offset=1.0), [_fire_det()], zone)
    assert first is not None

    # Suppressed during cooldown (t = 10s, 30.5s, and 30.999s — elapsed < 30.0s)
    assert rule.evaluate(_make_packet(2, seconds_offset=10.0), [_fire_det()], zone) is None
    assert rule.evaluate(_make_packet(3, seconds_offset=30.5), [_fire_det()], zone) is None
    assert rule.evaluate(_make_packet(4, seconds_offset=30.999), [_fire_det()], zone) is None

    # Exact cooldown boundary: positive frame at t = 31.0s (elapsed == 30.0s) MUST emit
    second = rule.evaluate(_make_packet(5, seconds_offset=31.0), [_fire_det()], zone)
    assert second is not None
    assert second.event_id != first.event_id

    # Negative frame after cooldown expiry must still NOT emit
    assert rule.evaluate(_make_packet(6, seconds_offset=60.0), [_fire_det()], zone) is None
    assert rule.evaluate(_make_packet(7, seconds_offset=60.5), [_fire_det()], zone) is None
    assert rule.evaluate(_make_packet(8, seconds_offset=61.0), [], zone) is None


def test_shared_zone_cooldown_prevents_duplicate_alerts_across_rules() -> None:
    zone = _make_zone()
    registry = default_rule_registry()
    params = {
        "confidence": 0.45,
        "smoke_policy": "ignore",
        "debounce": {"n": 1, "m": 1},
        "cooldown_sec": 30,
    }
    cfg1 = RuleConfig.from_dict(
        {
            "rule_id": "rule-fire-a",
            "service_type": "fire",
            "zone_id": zone.zone_id,
            "parameters": params,
        }
    )
    cfg2 = RuleConfig.from_dict(
        {
            "rule_id": "rule-fire-b",
            "service_type": "fire",
            "zone_id": zone.zone_id,
            "parameters": params,
        }
    )

    tracker = ZoneCooldownTracker()
    rule_a, rule_b = registry.build_all([cfg1, cfg2], cooldown_tracker=tracker)

    # First rule emits at t = 0.0s; second rule for the same zone must be suppressed at t = 0.0s & t = 15.0s
    alert_a = rule_a.evaluate(_make_packet(0, seconds_offset=0.0), [_fire_det()], zone)
    assert alert_a is not None
    assert rule_b.evaluate(_make_packet(0, seconds_offset=0.0), [_fire_det()], zone) is None
    assert rule_b.evaluate(_make_packet(1, seconds_offset=15.0), [_fire_det()], zone) is None

    # After cooldown expires (t = 30.0s), second rule can emit
    alert_b = rule_b.evaluate(_make_packet(2, seconds_offset=30.0), [_fire_det()], zone)
    assert alert_b is not None

    # Global tracker clear allows immediate re-emission
    tracker.clear()
    assert rule_a.evaluate(_make_packet(3, seconds_offset=31.0), [_fire_det()], zone) is not None

    # cooldown_sec=0 never suppresses even if timestamps step slightly backward
    now = datetime(2026, 12, 26, 14, 22, 10, tzinfo=UTC)
    tracker.record_alert("cam-warehouse-01", zone.zone_id, "fire", now)
    assert not tracker.is_in_cooldown(
        "cam-warehouse-01",
        zone.zone_id,
        "fire",
        now - timedelta(seconds=1),
        cooldown_sec=0,
    )


def test_fire_rule_enforces_snapshot_size_contract() -> None:
    with pytest.raises(ValueError, match="snapshot_max_width"):
        FireRule("r1", "z1", snapshot_max_width=1920)
    with pytest.raises(ValueError, match="snapshot_max_height"):
        FireRule("r1", "z1", snapshot_max_height=1080)


def test_zone_mismatch_raises_and_camera_mismatch_ignored() -> None:
    zone = _make_zone(zone_id="zone-a", camera_id="cam-01")
    other_zone = _make_zone(zone_id="zone-b", camera_id="cam-01")
    rule = FireRule("rule-1", "zone-a", FireRuleParams(debounce=DebounceConfig(n=1, m=1)))

    with pytest.raises(ValueError, match="Zone mismatch"):
        rule.evaluate(_make_packet(0, camera_id="cam-01"), [_fire_det()], other_zone)

    # Frame from another camera returns None without touching debounce window
    assert rule.evaluate(_make_packet(0, camera_id="cam-02"), [_fire_det()], zone) is None


# ---------------------------------------------------------------------------
# 5. 1-JPEG Annotated Snapshot Encoder & Strict 7-Field Event Dict
# ---------------------------------------------------------------------------


def test_snapshot_encoder_constraints_and_readonly_safety() -> None:
    # 4K read-only input frame -> downscaled proportionally to <= 1280x720
    frame_4k = _make_frame(width=3840, height=2160, readonly=True)
    before_bytes = frame_4k.tobytes()

    jpeg_q80 = encode_annotated_snapshot(
        frame_4k,
        [_fire_det(bbox=(1000.0, 600.0, 1600.0, 1100.0), conf=0.88)],
        roi_polygon=((0.1, 0.1), (0.9, 0.1), (0.9, 0.9), (0.1, 0.9)),
    )
    assert frame_4k.flags.writeable is False
    assert frame_4k.tobytes() == before_bytes
    assert jpeg_q80.startswith(b"\xff\xd8\xff")

    decoded = cv2.imdecode(np.frombuffer(jpeg_q80, dtype=np.uint8), cv2.IMREAD_COLOR)
    assert decoded is not None
    h, w = decoded.shape[:2]
    assert w <= 1280
    assert h <= 720
    assert (w, h) == (1280, 720)

    # Verify annotations actually drew pixels onto the frame
    unannotated = encode_annotated_snapshot(frame_4k, [], roi_polygon=None)
    decoded_plain = cv2.imdecode(np.frombuffer(unannotated, dtype=np.uint8), cv2.IMREAD_COLOR)
    assert decoded_plain is not None
    assert not np.array_equal(decoded, decoded_plain)

    # Higher quality produces larger JPEG on textured image
    rng = np.random.default_rng(42)
    textured = rng.integers(0, 256, size=(720, 1280, 3), dtype=np.uint8)
    textured.flags.writeable = False
    q80_bytes = encode_annotated_snapshot(textured, [_fire_det()], quality=80)
    q95_bytes = encode_annotated_snapshot(textured, [_fire_det()], quality=95)
    assert len(q80_bytes) < len(q95_bytes)

    # Small frame (640x360) is NEVER upscaled
    small = _make_frame(width=640, height=360, readonly=True)
    small_jpeg = encode_annotated_snapshot(small, [_fire_det(bbox=(10.0, 10.0, 100.0, 100.0))])
    decoded_small = cv2.imdecode(np.frombuffer(small_jpeg, dtype=np.uint8), cv2.IMREAD_COLOR)
    assert decoded_small is not None
    assert decoded_small.shape[:2] == (360, 640)

    # Grayscale 2D frame handled safely
    gray = np.full((240, 320), 120, dtype=np.uint8)
    gray.flags.writeable = False
    gray_jpeg = encode_annotated_snapshot(gray, [_smoke_det(bbox=(20.0, 20.0, 80.0, 80.0))])
    assert gray_jpeg.startswith(b"\xff\xd8\xff")


def test_snapshot_encoder_invalid_arguments() -> None:
    frame = _make_frame(100, 100)
    with pytest.raises(ValueError, match="non-empty"):
        encode_annotated_snapshot(np.array([], dtype=np.uint8), [])
    with pytest.raises(ValueError, match="max_width"):
        encode_annotated_snapshot(frame, [], max_width=0)
    with pytest.raises(ValueError, match="quality"):
        encode_annotated_snapshot(frame, [], quality=101)
    with pytest.raises(ValueError, match="quality"):
        encode_annotated_snapshot(frame, [], quality=True)  # type: ignore[arg-type]


def test_confirmed_alert_emits_strict_7_field_event_dict_matching_openapi() -> None:
    sample_event = json.loads(SAMPLE_EVENT_PATH.read_text(encoding="utf-8"))
    assert frozenset(sample_event.keys()) == EXPECTED_EVENT_KEYS

    zone = _make_zone()
    fixed_uuid = "9f3a2c4e-7b1d-4e8a-9c52-1a2b3c4d5e6f"
    rule = FireRule(
        "rule-fire-storage-a",
        zone.zone_id,
        FireRuleParams(debounce=DebounceConfig(n=1, m=1), cooldown_sec=0),
        source_prefix="edge-node-01",
        event_id_factory=lambda: fixed_uuid,
    )

    # Non-UTC timezone-aware input must normalize to ISO-8601 UTC ending in 'Z'
    tz_plus2 = timezone(timedelta(hours=2))
    packet = FramePacket(
        frame=_make_frame(width=1920, height=1080, readonly=True),
        timestamp_utc=datetime(2026, 12, 26, 16, 22, 8, 412000, tzinfo=tz_plus2),
        frame_idx=7,
        source_id="cam-warehouse-01",
    )
    alert = rule.evaluate(packet, [_fire_det(bbox=(500.0, 400.0, 800.0, 700.0))], zone)
    assert alert is not None

    event_dict = alert.to_event_dict()
    assert frozenset(event_dict.keys()) == EXPECTED_EVENT_KEYS
    assert len(event_dict) == 7
    assert UUID(event_dict["event_id"]) == UUID(fixed_uuid)
    assert event_dict["event_type"] == "fire"
    assert event_dict["timestamp"] == "2026-12-26T14:22:08.412Z"
    assert UTC_ISO_Z_RE.match(event_dict["timestamp"])
    assert event_dict["camera_id"] == "cam-warehouse-01"
    assert event_dict["zone_id"] == "zone-storage-a"
    assert event_dict["source"] == "edge-node-01/fire-rule-v1"
    assert event_dict["snapshot_ref"] == f"/api/snapshots/{fixed_uuid}.jpg"

    # Snapshot bytes attached on AlertEvent meet <=1280x720 JPEG contract
    assert alert.snapshot_jpeg.startswith(b"\xff\xd8\xff")
    decoded = cv2.imdecode(np.frombuffer(alert.snapshot_jpeg, dtype=np.uint8), cv2.IMREAD_COLOR)
    assert decoded is not None
    assert decoded.shape[1] <= 1280 and decoded.shape[0] <= 720


def test_format_utc_timestamp_rejects_naive_datetime() -> None:
    with pytest.raises(ValueError, match="timezone-aware"):
        format_utc_timestamp(datetime(2026, 12, 26, 14, 0, 0))


def test_alert_event_validation_guards() -> None:
    ts = datetime(2026, 12, 26, 14, 0, 0, tzinfo=UTC)
    good_uuid = "9f3a2c4e-7b1d-4e8a-9c52-1a2b3c4d5e6f"
    with pytest.raises(ValueError, match="UUID"):
        AlertEvent(
            event_id="not-a-uuid",
            event_type="fire",
            timestamp_utc=ts,
            camera_id="c",
            zone_id="z",
            source="s",
            snapshot_ref="/api/snapshots/x.jpg",
            snapshot_jpeg=b"\xff\xd8\xff",
            rule_id="r",
        )
    with pytest.raises(ValueError, match="event_type"):
        AlertEvent(
            event_id=good_uuid,
            event_type="unknown",
            timestamp_utc=ts,
            camera_id="c",
            zone_id="z",
            source="s",
            snapshot_ref="/api/snapshots/x.jpg",
            snapshot_jpeg=b"\xff\xd8\xff",
            rule_id="r",
        )
    with pytest.raises(ValueError, match="snapshot_jpeg"):
        AlertEvent(
            event_id=good_uuid,
            event_type="fire",
            timestamp_utc=ts,
            camera_id="c",
            zone_id="z",
            source="s",
            snapshot_ref="/api/snapshots/x.jpg",
            snapshot_jpeg=b"",
            rule_id="r",
        )
    for field_name in ("camera_id", "zone_id", "source", "snapshot_ref", "rule_id"):
        kwargs: dict[str, object] = {
            "event_id": good_uuid,
            "event_type": "fire",
            "timestamp_utc": ts,
            "camera_id": "c",
            "zone_id": "z",
            "source": "s",
            "snapshot_ref": "/api/snapshots/x.jpg",
            "snapshot_jpeg": b"\xff\xd8\xff",
            "rule_id": "r",
        }
        kwargs[field_name] = "   "
        with pytest.raises(ValueError, match=field_name):
            AlertEvent(**kwargs)  # type: ignore[arg-type]


# ---------------------------------------------------------------------------
# 6. Generalized Plug-In Extensibility (RuleRegistry)
# ---------------------------------------------------------------------------


def test_rule_registry_supports_pluggable_evaluators_without_core_edits() -> None:
    class DummyAccessRule(IRuleEvaluator):
        def __init__(self, config: RuleConfig) -> None:
            self._rule_id = config.rule_id
            self._zone_id = config.zone_id

        @property
        def rule_id(self) -> str:
            return self._rule_id

        @property
        def service_type(self) -> str:
            return "access"

        @property
        def zone_id(self) -> str:
            return self._zone_id

        def evaluate(
            self,
            packet: FramePacket,
            detections: Sequence[Detection],
            zone: ZoneConfig,
        ) -> AlertEvent | None:
            return None

        def reset(self) -> None:
            return None

    registry = default_rule_registry()
    assert registry.registered_types == ("fire",)

    registry.register("access", DummyAccessRule)
    assert registry.registered_types == ("access", "fire")

    access_cfg = RuleConfig(
        rule_id="rule-access-1",
        service_type="access",
        zone_id="zone-restricted",
        parameters={"min_confidence": 0.5},
    )
    evaluator = registry.build(access_cfg)
    assert isinstance(evaluator, IRuleEvaluator)
    assert evaluator.service_type == "access"
    assert evaluator.evaluate(_make_packet(0), [], _make_zone(zone_id="zone-restricted")) is None

    # build_all works with custom factories that do not accept cooldown_tracker
    built = registry.build_all([access_cfg])
    assert len(built) == 1
    assert isinstance(built[0], DummyAccessRule)

    # build_all must not pass cooldown_tracker as a keyword to positional-only factories
    def pos_only_factory(config: RuleConfig, cooldown_tracker: object = None, /) -> IRuleEvaluator:
        return DummyAccessRule(config)

    pos_registry = RuleRegistry()
    pos_registry.register("access", pos_only_factory)
    built_pos = pos_registry.build_all([access_cfg])
    assert len(built_pos) == 1
    assert isinstance(built_pos[0], DummyAccessRule)

    # Duplicate registration rejected unless override=True
    with pytest.raises(ValueError, match="already registered"):
        registry.register("access", DummyAccessRule)
    registry.register("access", DummyAccessRule, override=True)

    # Unknown service_type raises KeyError
    unknown_cfg = RuleConfig(
        rule_id="rule-hk-1",
        service_type="housekeeping",
        zone_id="zone-aisle",
        parameters={},
    )
    with pytest.raises(KeyError, match="housekeeping"):
        registry.build(unknown_cfg)

    empty_registry = RuleRegistry()
    with pytest.raises(ValueError, match="non-empty"):
        empty_registry.register("  ", DummyAccessRule)
