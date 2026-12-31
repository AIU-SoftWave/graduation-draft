"""FireRule implementation: ROI polygon filter, smoke_policy, N-of-M debounce, and cooldown."""

from __future__ import annotations

from collections import deque
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from enum import StrEnum
from uuid import uuid4

from ai_detector.detector.base import Detection
from ai_detector.ingest.frame_stream import FramePacket
from ai_detector.rules.base import (
    AlertEvent,
    IRuleEvaluator,
    RuleConfig,
    ZoneConfig,
    ZoneCooldownTracker,
    validate_strict_float,
    validate_strict_int,
    validate_strict_str,
)
from ai_detector.rules.geometry import (
    bbox_intersects_polygon,
    boxes_are_nearby,
    normalized_polygon_to_pixels,
)
from ai_detector.rules.snapshot import (
    DEFAULT_JPEG_QUALITY,
    DEFAULT_MAX_HEIGHT,
    DEFAULT_MAX_WIDTH,
    encode_annotated_snapshot,
)

FIRE_SERVICE_TYPE = "fire"
FIRE_RULE_SOURCE_TAG = "fire-rule-v1"
MIN_CONFIDENCE = 0.05
MAX_CONFIDENCE = 0.99


class SmokePolicy(StrEnum):
    """Canonical ``smoke_policy`` modes from ``docs/02-architecture/openapi.yaml``."""

    IGNORE = "ignore"
    CORROBORATE_ONLY = "corroborate_only"
    SEPARATE_THRESHOLD = "separate_threshold"


@dataclass(frozen=True, slots=True)
class DebounceConfig:
    """Sliding-window N-of-M temporal debounce configuration (``1 <= n <= m``)."""

    n: int = 3
    m: int = 5

    def __post_init__(self) -> None:
        n_val = validate_strict_int(self.n, "debounce.n", minimum=1)
        m_val = validate_strict_int(self.m, "debounce.m", minimum=1)
        if n_val > m_val:
            raise ValueError(f"debounce.n ({n_val}) must be <= debounce.m ({m_val})")

    @classmethod
    def from_dict(cls, data: Mapping[str, object]) -> DebounceConfig:
        """Build ``DebounceConfig`` from an ``openapi.yaml`` ``debounce`` object."""
        if "n" not in data or "m" not in data:
            raise ValueError("debounce must specify both 'n' and 'm'")
        return cls(
            n=validate_strict_int(data["n"], "debounce.n", minimum=1),
            m=validate_strict_int(data["m"], "debounce.m", minimum=1),
        )


@dataclass(frozen=True, slots=True)
class FireRuleParams:
    """Validated ``FireRuleParameters`` matching ``docs/02-architecture/openapi.yaml``."""

    confidence: float = 0.45
    smoke_policy: SmokePolicy = SmokePolicy.CORROBORATE_ONLY
    smoke_confidence: float = 0.35
    debounce: DebounceConfig = DebounceConfig()
    cooldown_sec: int = 30

    def __post_init__(self) -> None:
        conf = validate_strict_float(
            self.confidence,
            "confidence",
            minimum=MIN_CONFIDENCE,
            maximum=MAX_CONFIDENCE,
        )
        smoke_conf = validate_strict_float(
            self.smoke_confidence,
            "smoke_confidence",
            minimum=MIN_CONFIDENCE,
            maximum=MAX_CONFIDENCE,
        )
        policy = (
            self.smoke_policy
            if isinstance(self.smoke_policy, SmokePolicy)
            else SmokePolicy(str(self.smoke_policy))
        )
        if not isinstance(self.debounce, DebounceConfig):
            raise ValueError(f"debounce must be a DebounceConfig, got {self.debounce!r}")
        cooldown = validate_strict_int(self.cooldown_sec, "cooldown_sec", minimum=0)

        object.__setattr__(self, "confidence", conf)
        object.__setattr__(self, "smoke_confidence", smoke_conf)
        object.__setattr__(self, "smoke_policy", policy)
        object.__setattr__(self, "cooldown_sec", cooldown)

    @classmethod
    def from_dict(cls, data: Mapping[str, object]) -> FireRuleParams:
        """Build ``FireRuleParams`` from an ``openapi.yaml`` ``FireRuleParameters`` mapping."""
        allowed_keys = {
            "confidence",
            "smoke_policy",
            "smoke_confidence",
            "debounce",
            "cooldown_sec",
        }
        unknown = set(data.keys()) - allowed_keys
        if unknown:
            raise ValueError(f"Unknown FireRuleParameters keys: {sorted(unknown)}")

        for required in ("confidence", "smoke_policy", "debounce", "cooldown_sec"):
            if required not in data:
                raise ValueError(f"Missing required FireRuleParameters field: {required!r}")

        raw_debounce = data["debounce"]
        if not isinstance(raw_debounce, Mapping):
            raise ValueError(f"debounce must be a mapping, got {raw_debounce!r}")

        raw_policy = data["smoke_policy"]
        if not isinstance(raw_policy, str):
            raise ValueError(f"smoke_policy must be a string, got {raw_policy!r}")

        return cls(
            confidence=validate_strict_float(
                data["confidence"],
                "confidence",
                minimum=MIN_CONFIDENCE,
                maximum=MAX_CONFIDENCE,
            ),
            smoke_policy=SmokePolicy(raw_policy),
            smoke_confidence=validate_strict_float(
                data.get("smoke_confidence", 0.35),
                "smoke_confidence",
                minimum=MIN_CONFIDENCE,
                maximum=MAX_CONFIDENCE,
            ),
            debounce=DebounceConfig.from_dict(raw_debounce),
            cooldown_sec=validate_strict_int(data["cooldown_sec"], "cooldown_sec", minimum=0),
        )


class FireRule(IRuleEvaluator):
    """Fire detection rule evaluator with ROI filtering, smoke policy, N-of-M debounce, and cooldown."""

    def __init__(
        self,
        rule_id: str,
        zone_id: str,
        params: FireRuleParams | None = None,
        *,
        source_prefix: str | None = None,
        corroborate_expand_ratio: float = 0.25,
        snapshot_max_width: int = DEFAULT_MAX_WIDTH,
        snapshot_max_height: int = DEFAULT_MAX_HEIGHT,
        snapshot_quality: int = DEFAULT_JPEG_QUALITY,
        event_id_factory: Callable[[], str] | None = None,
        cooldown_tracker: ZoneCooldownTracker | None = None,
    ) -> None:
        validate_strict_str(rule_id, "rule_id")
        validate_strict_str(zone_id, "zone_id")

        self._rule_id = rule_id
        self._zone_id = zone_id
        self._params = params if params is not None else FireRuleParams()
        self._corroborate_expand_ratio = validate_strict_float(
            corroborate_expand_ratio,
            "corroborate_expand_ratio",
            minimum=0.0,
        )
        self._snapshot_max_width = validate_strict_int(
            snapshot_max_width, "snapshot_max_width", minimum=1
        )
        if self._snapshot_max_width > DEFAULT_MAX_WIDTH:
            raise ValueError(
                f"snapshot_max_width must be <= {DEFAULT_MAX_WIDTH}, got {self._snapshot_max_width}"
            )
        self._snapshot_max_height = validate_strict_int(
            snapshot_max_height, "snapshot_max_height", minimum=1
        )
        if self._snapshot_max_height > DEFAULT_MAX_HEIGHT:
            raise ValueError(
                f"snapshot_max_height must be <= {DEFAULT_MAX_HEIGHT}, "
                f"got {self._snapshot_max_height}"
            )
        self._snapshot_quality = validate_strict_int(
            snapshot_quality, "snapshot_quality", minimum=1
        )
        if self._snapshot_quality != DEFAULT_JPEG_QUALITY:
            raise ValueError(
                f"snapshot_quality must be {DEFAULT_JPEG_QUALITY}, got {self._snapshot_quality}"
            )

        prefix = source_prefix.strip().strip("/") if source_prefix else ""
        self._source = f"{prefix}/{FIRE_RULE_SOURCE_TAG}" if prefix else FIRE_RULE_SOURCE_TAG
        self._event_id_factory = event_id_factory or (lambda: str(uuid4()))

        self._window: deque[bool] = deque(maxlen=self._params.debounce.m)
        self._cooldown_tracker = (
            cooldown_tracker if cooldown_tracker is not None else ZoneCooldownTracker()
        )

    @classmethod
    def from_config(
        cls,
        config: RuleConfig,
        *,
        source_prefix: str | None = None,
        corroborate_expand_ratio: float = 0.25,
        snapshot_max_width: int = DEFAULT_MAX_WIDTH,
        snapshot_max_height: int = DEFAULT_MAX_HEIGHT,
        snapshot_quality: int = DEFAULT_JPEG_QUALITY,
        event_id_factory: Callable[[], str] | None = None,
        cooldown_tracker: ZoneCooldownTracker | None = None,
    ) -> FireRule:
        """Instantiate ``FireRule`` from a generalized ``RuleConfig`` envelope."""
        if config.service_type != FIRE_SERVICE_TYPE:
            raise ValueError(
                f"FireRule requires service_type={FIRE_SERVICE_TYPE!r}, got {config.service_type!r}"
            )
        return cls(
            rule_id=config.rule_id,
            zone_id=config.zone_id,
            params=FireRuleParams.from_dict(config.parameters),
            source_prefix=source_prefix,
            corroborate_expand_ratio=corroborate_expand_ratio,
            snapshot_max_width=snapshot_max_width,
            snapshot_max_height=snapshot_max_height,
            snapshot_quality=snapshot_quality,
            event_id_factory=event_id_factory,
            cooldown_tracker=cooldown_tracker,
        )

    @property
    def rule_id(self) -> str:
        return self._rule_id

    @property
    def service_type(self) -> str:
        return FIRE_SERVICE_TYPE

    @property
    def zone_id(self) -> str:
        return self._zone_id

    @property
    def params(self) -> FireRuleParams:
        return self._params

    @property
    def source(self) -> str:
        return self._source

    def reset(self) -> None:
        """Clear the N-of-M sliding window and tracked cooldown timestamp for this zone."""
        self._window.clear()
        self._cooldown_tracker.clear(zone_id=self._zone_id, service_type=FIRE_SERVICE_TYPE)

    def _select_triggering_detections(
        self,
        detections: Sequence[Detection],
        roi_polygon: Sequence[Sequence[float]],
        frame_width: int,
        frame_height: int,
    ) -> list[Detection]:
        """Filter detections by ROI polygon intersection and apply configured ``smoke_policy``."""
        polygon_px = normalized_polygon_to_pixels(roi_polygon, frame_width, frame_height)

        fire_in_roi: list[Detection] = []
        smoke_in_roi: list[Detection] = []
        for det in detections:
            cls_name = det.class_name.strip().lower()
            if cls_name not in ("fire", "smoke"):
                continue
            if not bbox_intersects_polygon(det.bbox_xyxy, polygon_px):
                continue
            if cls_name == "fire":
                fire_in_roi.append(det)
            else:
                smoke_in_roi.append(det)

        policy = self._params.smoke_policy
        strong_fires = [d for d in fire_in_roi if d.confidence >= self._params.confidence]

        if policy is SmokePolicy.IGNORE:
            return strong_fires

        valid_smokes = [d for d in smoke_in_roi if d.confidence >= self._params.smoke_confidence]

        if policy is SmokePolicy.SEPARATE_THRESHOLD:
            return [*strong_fires, *valid_smokes]

        # SmokePolicy.CORROBORATE_ONLY:
        # - fire >= confidence triggers directly
        # - smoke >= smoke_confidence corroborates nearby borderline fire >= smoke_confidence
        # - smoke alone NEVER triggers
        borderline_fires = [
            d
            for d in fire_in_roi
            if self._params.smoke_confidence <= d.confidence < self._params.confidence
        ]
        corroborated_fires: list[Detection] = []
        corroborating_smokes: list[Detection] = []
        seen_smoke_indices: set[int] = set()

        for fire_det in borderline_fires:
            matched_smoke = False
            for idx, smoke_det in enumerate(valid_smokes):
                if boxes_are_nearby(
                    fire_det.bbox_xyxy,
                    smoke_det.bbox_xyxy,
                    expand_ratio=self._corroborate_expand_ratio,
                ):
                    matched_smoke = True
                    if idx not in seen_smoke_indices:
                        seen_smoke_indices.add(idx)
                        corroborating_smokes.append(smoke_det)
            if matched_smoke:
                corroborated_fires.append(fire_det)

        # Also include nearby smoke alongside strong fires as visual context when present.
        if strong_fires:
            for idx, smoke_det in enumerate(valid_smokes):
                if idx in seen_smoke_indices:
                    continue
                if any(
                    boxes_are_nearby(
                        fire_det.bbox_xyxy,
                        smoke_det.bbox_xyxy,
                        expand_ratio=self._corroborate_expand_ratio,
                    )
                    for fire_det in strong_fires
                ):
                    seen_smoke_indices.add(idx)
                    corroborating_smokes.append(smoke_det)

        if not strong_fires and not corroborated_fires:
            return []
        return [*strong_fires, *corroborated_fires, *corroborating_smokes]

    def evaluate(
        self,
        packet: FramePacket,
        detections: Sequence[Detection],
        zone: ZoneConfig,
    ) -> AlertEvent | None:
        """Evaluate one frame against ``zone`` and emit a confirmed fire ``AlertEvent`` if triggered.

        Returns ``None`` if:
        - ``packet.source_id != zone.camera_id`` (frame belongs to a different camera),
        - no detections satisfy ROI + ``smoke_policy`` criteria on this frame,
        - the N-of-M sliding-window debounce threshold has not been met, or
        - the zone is currently inside ``cooldown_sec`` suppression.
        """
        if zone.zone_id != self._zone_id:
            raise ValueError(
                f"Zone mismatch for rule {self._rule_id!r}: expected {self._zone_id!r}, "
                f"got {zone.zone_id!r}"
            )
        if packet.source_id != zone.camera_id:
            return None

        frame_height, frame_width = packet.frame.shape[:2]
        triggering = self._select_triggering_detections(
            detections,
            zone.roi_polygon,
            frame_width,
            frame_height,
        )
        is_positive = len(triggering) > 0
        self._window.append(is_positive)

        # Require the current frame to be positive so the alert snapshot always depicts active evidence.
        if not is_positive:
            return None
        if sum(self._window) < self._params.debounce.n:
            return None
        if self._cooldown_tracker.is_in_cooldown(
            packet.source_id,
            zone.zone_id,
            FIRE_SERVICE_TYPE,
            packet.timestamp_utc,
            self._params.cooldown_sec,
        ):
            return None

        snapshot_jpeg = encode_annotated_snapshot(
            packet.frame,
            triggering,
            roi_polygon=zone.roi_polygon,
            max_width=self._snapshot_max_width,
            max_height=self._snapshot_max_height,
            quality=self._snapshot_quality,
        )

        event_id = self._event_id_factory()
        self._cooldown_tracker.record_alert(
            packet.source_id,
            zone.zone_id,
            FIRE_SERVICE_TYPE,
            packet.timestamp_utc,
        )
        # Clear window on emit so post-cooldown alerts require fresh N-of-M evidence.
        self._window.clear()

        return AlertEvent(
            event_id=event_id,
            event_type=FIRE_SERVICE_TYPE,
            timestamp_utc=packet.timestamp_utc,
            camera_id=packet.source_id,
            zone_id=zone.zone_id,
            source=self._source,
            snapshot_ref=f"/api/snapshots/{event_id}.jpg",
            snapshot_jpeg=snapshot_jpeg,
            rule_id=self._rule_id,
            triggering_detections=tuple(triggering),
        )
