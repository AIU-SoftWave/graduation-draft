"""Pluggable Rules Engine package (`IRuleEvaluator`, `FireRule`, and 1-JPEG snapshot encoder)."""

from __future__ import annotations

from ai_detector.rules.base import (
    DEFAULT_FULL_FRAME_ROI,
    VALID_EVENT_TYPES,
    AlertEvent,
    IRuleEvaluator,
    RuleConfig,
    RuleFactory,
    RuleRegistry,
    ZoneConfig,
    ZoneCooldownTracker,
    format_utc_timestamp,
)
from ai_detector.rules.fire_rule import (
    FIRE_RULE_SOURCE_TAG,
    FIRE_SERVICE_TYPE,
    DebounceConfig,
    FireRule,
    FireRuleParams,
    SmokePolicy,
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


def default_rule_registry() -> RuleRegistry:
    """Create a ``RuleRegistry`` pre-populated with all built-in rule evaluators."""
    registry = RuleRegistry()
    registry.register(FIRE_SERVICE_TYPE, FireRule.from_config)
    return registry


__all__ = [
    "DEFAULT_FULL_FRAME_ROI",
    "DEFAULT_JPEG_QUALITY",
    "DEFAULT_MAX_HEIGHT",
    "DEFAULT_MAX_WIDTH",
    "FIRE_RULE_SOURCE_TAG",
    "FIRE_SERVICE_TYPE",
    "VALID_EVENT_TYPES",
    "AlertEvent",
    "DebounceConfig",
    "FireRule",
    "FireRuleParams",
    "IRuleEvaluator",
    "RuleConfig",
    "RuleFactory",
    "RuleRegistry",
    "SmokePolicy",
    "ZoneConfig",
    "ZoneCooldownTracker",
    "bbox_intersects_polygon",
    "boxes_are_nearby",
    "default_rule_registry",
    "encode_annotated_snapshot",
    "format_utc_timestamp",
    "normalized_polygon_to_pixels",
]
