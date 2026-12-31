"""Generalized IRuleEvaluator plug-in interface, config DTOs, AlertEvent, and RuleRegistry."""

from __future__ import annotations

import inspect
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


def validate_strict_str(value: object, name: str) -> str:
    """Validate that ``value`` is a non-empty, non-whitespace ``str`` (never ``None`` or coerced)."""
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{name} must be a non-empty string, got {value!r}")
    return value


def _freeze_value(value: object) -> object:
    """Recursively copy and freeze nested mappings, sequences, and sets for true immutability."""
    if isinstance(value, Mapping):
        return MappingProxyType({k: _freeze_value(v) for k, v in value.items()})
    if isinstance(value, (list, tuple)):
        return tuple(_freeze_value(item) for item in value)
    if isinstance(value, (set, frozenset)):
        return frozenset(_freeze_value(item) for item in value)
    return value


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
        validate_strict_str(self.zone_id, "zone_id")
        validate_strict_str(self.camera_id, "camera_id")
        validate_strict_str(self.name, "name")
        if not isinstance(self.is_restricted, bool):
            raise ValueError(f"is_restricted must be a bool, got {self.is_restricted!r}")
        object.__setattr__(self, "roi_polygon", validate_roi_polygon(self.roi_polygon))

    @classmethod
    def from_dict(cls, data: Mapping[str, object]) -> ZoneConfig:
        """Build a ``ZoneConfig`` from an ``openapi.yaml`` ``Zone`` dictionary."""
        roi_seq: Sequence[Sequence[float]] | None
        if "roi_polygon" not in data:
            roi_seq = None
        else:
            raw_roi = data["roi_polygon"]
            if raw_roi is None:
                raise ValueError(
                    "roi_polygon cannot be null; omit the field to default to full frame"
                )
            if isinstance(raw_roi, Sequence) and not isinstance(raw_roi, (str, bytes)):
                roi_seq = raw_roi  # type: ignore[assignment]
            else:
                raise ValueError(f"roi_polygon must be a sequence of [x, y] pairs, got {raw_roi!r}")

        is_restricted = data.get("is_restricted", False)
        if not isinstance(is_restricted, bool):
            raise ValueError(f"is_restricted must be a bool, got {is_restricted!r}")

        return cls(
            zone_id=validate_strict_str(data.get("zone_id"), "zone_id"),
            camera_id=validate_strict_str(data.get("camera_id"), "camera_id"),
            name=validate_strict_str(data.get("name"), "name"),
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
        validate_strict_str(self.rule_id, "rule_id")
        raw_service_type = validate_strict_str(self.service_type, "service_type")
        normalized_type = raw_service_type.strip().lower()
        validate_strict_str(self.zone_id, "zone_id")
        if not isinstance(self.parameters, Mapping):
            raise ValueError("parameters must be a mapping")
        object.__setattr__(self, "service_type", normalized_type)
        object.__setattr__(self, "parameters", _freeze_value(self.parameters))

    @classmethod
    def from_dict(cls, data: Mapping[str, object]) -> RuleConfig:
        """Build a ``RuleConfig`` from an ``openapi.yaml`` rule object dictionary."""
        raw_params = data.get("parameters")
        if not isinstance(raw_params, Mapping):
            raise ValueError(f"parameters must be a JSON object/mapping, got {raw_params!r}")
        return cls(
            rule_id=validate_strict_str(data.get("rule_id"), "rule_id"),
            service_type=validate_strict_str(data.get("service_type"), "service_type"),
            zone_id=validate_strict_str(data.get("zone_id"), "zone_id"),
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


class ZoneCooldownTracker:
    """Shared per-(camera_id, zone_id, service_type) alert cooldown state (OPR-02).

    Prevents multiple configured rules targeting the same zone and service type from emitting
    duplicate alerts for the same incident within ``cooldown_sec``.
    """

    def __init__(self) -> None:
        self._last_alert: dict[tuple[str, str, str], datetime] = {}

    def is_in_cooldown(
        self,
        camera_id: str,
        zone_id: str,
        service_type: str,
        timestamp_utc: datetime,
        cooldown_sec: int,
    ) -> bool:
        """Return True if an alert for ``(camera_id, zone_id, service_type)`` is still cooling down."""
        last = self._last_alert.get((camera_id, zone_id, service_type))
        if last is None:
            return False
        return (timestamp_utc - last).total_seconds() < cooldown_sec

    def record_alert(
        self,
        camera_id: str,
        zone_id: str,
        service_type: str,
        timestamp_utc: datetime,
    ) -> None:
        """Record the timestamp of a confirmed alert for ``(camera_id, zone_id, service_type)``."""
        self._last_alert[(camera_id, zone_id, service_type)] = timestamp_utc

    def clear(
        self,
        *,
        zone_id: str | None = None,
        service_type: str | None = None,
    ) -> None:
        """Clear tracked cooldown timestamps globally or filtered by ``zone_id`` / ``service_type``."""
        if zone_id is None and service_type is None:
            self._last_alert.clear()
            return
        to_remove = [
            key
            for key in self._last_alert
            if (zone_id is None or key[1] == zone_id)
            and (service_type is None or key[2] == service_type)
        ]
        for key in to_remove:
            del self._last_alert[key]


def _factory_accepts_kwarg(factory: RuleFactory, kwarg_name: str) -> bool:
    """Return True if ``factory`` accepts ``kwarg_name`` as a keyword argument or via ``**kwargs``."""
    params = inspect.signature(factory).parameters.values()
    return any(
        p.kind is inspect.Parameter.VAR_KEYWORD
        or (
            p.name == kwarg_name
            and p.kind in (inspect.Parameter.POSITIONAL_OR_KEYWORD, inspect.Parameter.KEYWORD_ONLY)
        )
        for p in params
    )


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

    def build_all(
        self,
        configs: Sequence[RuleConfig],
        *,
        cooldown_tracker: ZoneCooldownTracker | None = None,
        **kwargs: object,
    ) -> list[IRuleEvaluator]:
        """Build evaluators for a full rule list sharing one per-zone ``ZoneCooldownTracker``."""
        tracker = cooldown_tracker if cooldown_tracker is not None else ZoneCooldownTracker()
        evaluators: list[IRuleEvaluator] = []
        for cfg in configs:
            factory = self._factories.get(cfg.service_type)
            if factory is None:
                raise KeyError(
                    f"No rule evaluator registered for service_type={cfg.service_type!r} "
                    f"(available: {', '.join(self.registered_types) or 'none'})"
                )
            call_kwargs = dict(kwargs)
            if _factory_accepts_kwarg(factory, "cooldown_tracker"):
                call_kwargs["cooldown_tracker"] = tracker
            evaluators.append(factory(cfg, **call_kwargs))
        return evaluators
