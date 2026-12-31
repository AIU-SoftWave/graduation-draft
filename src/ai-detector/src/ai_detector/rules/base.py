"""Generalized IRuleEvaluator plug-in interface, config DTOs, AlertEvent, and RuleRegistry."""

from __future__ import annotations

import math
from abc import ABC, abstractmethod
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from datetime import UTC, datetime
from types import MappingProxyType
from uuid import UUID

from ai_detector.detector.base import Detection
from ai_detector.ingest.frame_stream import FramePacket

VALID_EVENT_TYPES: frozenset[str] = frozenset({"fire", "access", "housekeeping"})
DEFAULT_FULL_FRAME_ROI: tuple[tuple[float, float], ...] = (
    (0.0, 0.0),
    (1.0, 0.0),
    (1.0, 1.0),
    (0.0, 1.0),
)


def validate_strict_int(value: object, name: str, *, minimum: int | None = None) -> int:
    """Validate that ``value`` is an exact ``int`` (never ``bool``) meeting bounds."""
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError(f"{name} must be an integer (not bool), got {value!r}")
    if minimum is not None and value < minimum:
        raise ValueError(f"{name} must be >= {minimum}, got {value}")
    return value


def validate_strict_float(
    value: object,
    name: str,
    *,
    minimum: float | None = None,
    maximum: float | None = None,
) -> float:
    """Validate that ``value`` is a finite real number (never ``bool``) within bounds."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{name} must be a finite number (not bool), got {value!r}")
    result = float(value)
    if not math.isfinite(result):
        raise ValueError(f"{name} must be finite, got {value!r}")
    if minimum is not None and result < minimum:
        raise ValueError(f"{name} must be >= {minimum}, got {result}")
    if maximum is not None and result > maximum:
        raise ValueError(f"{name} must be <= {maximum}, got {result}")
    return result


def validate_roi_polygon(
    roi_polygon: Sequence[Sequence[float]] | None,
) -> tuple[tuple[float, float], ...]:
    """Validate and normalize an ROI polygon of >= 3 normalized ``[x, y]`` points in ``[0.0, 1.0]``."""
    if roi_polygon is None:
        return DEFAULT_FULL_FRAME_ROI
    if len(roi_polygon) < 3:
        raise ValueError(f"roi_polygon must contain at least 3 vertices, got {len(roi_polygon)}")

    validated: list[tuple[float, float]] = []
    for idx, point in enumerate(roi_polygon):
        if len(point) != 2:
            raise ValueError(f"roi_polygon[{idx}] must have exactly 2 coordinates, got {point!r}")
        x = validate_strict_float(point[0], f"roi_polygon[{idx}][0]", minimum=0.0, maximum=1.0)
        y = validate_strict_float(point[1], f"roi_polygon[{idx}][1]", minimum=0.0, maximum=1.0)
        validated.append((x, y))
    return tuple(validated)


def format_utc_timestamp(timestamp_utc: datetime) -> str:
    """Format a timezone-aware datetime as canonical ISO-8601 UTC ending in ``'Z'``."""
    if timestamp_utc.tzinfo is None:
        raise ValueError("timestamp_utc must be timezone-aware (UTC)")
    utc_dt = timestamp_utc.astimezone(UTC)
    return utc_dt.isoformat(timespec="milliseconds").replace("+00:00", "Z")


@dataclass(frozen=True, slots=True)
class ZoneConfig:
    """Immutable monitored zone configuration matching ``openapi.yaml`` ``Zone``."""

    zone_id: str
    camera_id: str
    name: str
    roi_polygon: tuple[tuple[float, float], ...] = DEFAULT_FULL_FRAME_ROI
    is_restricted: bool = False

    def __post_init__(self) -> None:
        if not self.zone_id or not self.zone_id.strip():
            raise ValueError("zone_id must be a non-empty string")
        if not self.camera_id or not self.camera_id.strip():
            raise ValueError("camera_id must be a non-empty string")
        if not self.name or not self.name.strip():
            raise ValueError("name must be a non-empty string")
        if not isinstance(self.is_restricted, bool):
            raise ValueError(f"is_restricted must be a bool, got {self.is_restricted!r}")
        object.__setattr__(self, "roi_polygon", validate_roi_polygon(self.roi_polygon))

    @classmethod
    def from_dict(cls, data: Mapping[str, object]) -> ZoneConfig:
        """Build a ``ZoneConfig`` from an ``openapi.yaml`` ``Zone`` dictionary."""
        raw_roi = data.get("roi_polygon")
        roi_seq: Sequence[Sequence[float]] | None
        if raw_roi is None:
            roi_seq = None
        elif isinstance(raw_roi, Sequence) and not isinstance(raw_roi, (str, bytes)):
            roi_seq = raw_roi  # type: ignore[assignment]
        else:
            raise ValueError(f"roi_polygon must be a sequence of [x, y] pairs, got {raw_roi!r}")

        is_restricted = data.get("is_restricted", False)
        if not isinstance(is_restricted, bool):
            raise ValueError(f"is_restricted must be a bool, got {is_restricted!r}")

        return cls(
            zone_id=str(data.get("zone_id", "")),
            camera_id=str(data.get("camera_id", "")),
            name=str(data.get("name", "")),
            roi_polygon=validate_roi_polygon(roi_seq),
            is_restricted=is_restricted,
        )


@dataclass(frozen=True, slots=True)
class RuleConfig:
    """Generalized rule configuration envelope matching ``openapi.yaml`` ``FireRule`` / future rules."""

    rule_id: str
    service_type: str
    zone_id: str
    parameters: Mapping[str, object]

    def __post_init__(self) -> None:
        if not self.rule_id or not self.rule_id.strip():
            raise ValueError("rule_id must be a non-empty string")
        normalized_type = self.service_type.strip().lower()
        if not normalized_type:
            raise ValueError("service_type must be a non-empty string")
        if not self.zone_id or not self.zone_id.strip():
            raise ValueError("zone_id must be a non-empty string")
        if not isinstance(self.parameters, Mapping):
            raise ValueError("parameters must be a mapping")
        object.__setattr__(self, "service_type", normalized_type)
        object.__setattr__(self, "parameters", MappingProxyType(dict(self.parameters)))

    @classmethod
    def from_dict(cls, data: Mapping[str, object]) -> RuleConfig:
        """Build a ``RuleConfig`` from an ``openapi.yaml`` rule object dictionary."""
        raw_params = data.get("parameters")
        if not isinstance(raw_params, Mapping):
            raise ValueError(f"parameters must be a JSON object/mapping, got {raw_params!r}")
        return cls(
            rule_id=str(data.get("rule_id", "")),
            service_type=str(data.get("service_type", "")),
            zone_id=str(data.get("zone_id", "")),
            parameters=raw_params,
        )


@dataclass(frozen=True, slots=True)
class AlertEvent:
    """Confirmed safety alert holding the strict 7-field event payload and 1 annotated JPEG.

    ``to_event_dict()`` emits strictly the 7 canonical ``StandardEvent`` fields defined in
    ``docs/02-architecture/openapi.yaml`` and ``interfaces.md`` §4 — never leaking internal
    metadata, latency markers, or raw image bytes.
    """

    event_id: str
    event_type: str
    timestamp_utc: datetime
    camera_id: str
    zone_id: str
    source: str
    snapshot_ref: str
    snapshot_jpeg: bytes
    rule_id: str
    triggering_detections: tuple[Detection, ...] = ()

    def __post_init__(self) -> None:
        try:
            UUID(self.event_id)
        except (TypeError, ValueError) as exc:
            raise ValueError(
                f"event_id must be a valid UUID string, got {self.event_id!r}"
            ) from exc
        if self.event_type not in VALID_EVENT_TYPES:
            raise ValueError(
                f"event_type must be one of {sorted(VALID_EVENT_TYPES)}, got {self.event_type!r}"
            )
        if self.timestamp_utc.tzinfo is None:
            raise ValueError("timestamp_utc must be timezone-aware (UTC)")
        if not self.camera_id:
            raise ValueError("camera_id must be non-empty")
        if not self.zone_id:
            raise ValueError("zone_id must be non-empty")
        if not self.source:
            raise ValueError("source must be non-empty")
        if not self.snapshot_ref:
            raise ValueError("snapshot_ref must be non-empty")
        if not self.snapshot_jpeg:
            raise ValueError("snapshot_jpeg must be non-empty JPEG bytes")
        if not self.rule_id:
            raise ValueError("rule_id must be non-empty")
        object.__setattr__(self, "timestamp_utc", self.timestamp_utc.astimezone(UTC))
        object.__setattr__(self, "triggering_detections", tuple(self.triggering_detections))

    @property
    def timestamp(self) -> str:
        """Canonical ISO-8601 UTC timestamp string ending in ``'Z'``."""
        return format_utc_timestamp(self.timestamp_utc)

    def to_event_dict(self) -> dict[str, str]:
        """Return strictly the 7-field ``StandardEvent`` dictionary per ``openapi.yaml``."""
        return {
            "event_id": self.event_id,
            "event_type": self.event_type,
            "timestamp": self.timestamp,
            "camera_id": self.camera_id,
            "zone_id": self.zone_id,
            "source": self.source,
            "snapshot_ref": self.snapshot_ref,
        }


class IRuleEvaluator(ABC):
    """Generalized plug-in contract provided by the Rules Engine component.

    Concrete rules (``FireRule``, future ``AccessRule`` / ``HousekeepingRule``) implement this
    interface so ``Pipeline Runner`` evaluates detections against active zone configuration
    with zero direct coupling to ``Config Manager`` or ``Event Publisher``.
    """

    @property
    @abstractmethod
    def rule_id(self) -> str:
        """Unique configured rule identifier."""

    @property
    @abstractmethod
    def service_type(self) -> str:
        """Canonical service type handled by this evaluator (e.g., ``'fire'``)."""

    @property
    @abstractmethod
    def zone_id(self) -> str:
        """Monitored zone identifier bound to this evaluator."""

    @abstractmethod
    def evaluate(
        self,
        packet: FramePacket,
        detections: Sequence[Detection],
        zone: ZoneConfig,
    ) -> AlertEvent | None:
        """Evaluate one frame's detections against ``zone`` and return an ``AlertEvent`` if confirmed."""

    @abstractmethod
    def reset(self) -> None:
        """Clear temporal evaluator state (e.g., debounce windows and cooldown timers)."""


RuleFactory = Callable[..., IRuleEvaluator]


class RuleRegistry:
    """Extensible registry mapping ``service_type`` slugs to ``IRuleEvaluator`` factories."""

    def __init__(self) -> None:
        self._factories: dict[str, RuleFactory] = {}

    @property
    def registered_types(self) -> tuple[str, ...]:
        """Return registered service type slugs in sorted order."""
        return tuple(sorted(self._factories))

    def register(
        self,
        service_type: str,
        factory: RuleFactory,
        *,
        override: bool = False,
    ) -> None:
        """Register an evaluator factory for ``service_type``."""
        key = service_type.strip().lower()
        if not key:
            raise ValueError("service_type must be a non-empty string")
        if key in self._factories and not override:
            raise ValueError(f"Rule service_type {key!r} is already registered")
        self._factories[key] = factory

    def build(self, config: RuleConfig, **kwargs: object) -> IRuleEvaluator:
        """Instantiate an ``IRuleEvaluator`` from a ``RuleConfig`` envelope."""
        factory = self._factories.get(config.service_type)
        if factory is None:
            raise KeyError(
                f"No rule evaluator registered for service_type={config.service_type!r} "
                f"(available: {', '.join(self.registered_types) or 'none'})"
            )
        return factory(config, **kwargs)
