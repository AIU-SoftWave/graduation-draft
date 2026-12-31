"""AlertEnvelope data transfer object for Issue #131.

Canonical event payload carried by IAlertEmit.emit(). Contains all 7
MVP event fields plus optional latency-tracing timestamps and the
single JPEG snapshot as raw bytes.
"""

from __future__ import annotations

from datetime import datetime


class AlertEnvelope:
    """Canonical safety event envelope.

    Attributes:
        event_id: Globally unique event identifier (UUID string).
        event_type: Service/violation class: 'fire' | 'housekeeping' | 'access'.
        timestamp_utc: ISO-8601 UTC detection time.
        camera_id: Identifier of the existing CCTV/IP camera.
        zone_id: Identifier of the configured monitored zone.
        source: Originating rule set / edge or fog node identifier.
        snapshot_jpeg: Single evidence snapshot JPEG bytes (<=1280x720, Q80).
        trace_t0_ms: Frame capture/decode timestamp in AI service (ms).
        trace_t1_ms: Post-debounce rule confirmation & JPEG encode timestamp (ms).
    """

    def __init__(
        self,
        event_id: str,
        event_type: str,
        timestamp_utc: datetime,
        camera_id: str,
        zone_id: str,
        source: str,
        snapshot_jpeg: bytes,
        trace_t0_ms: int | None = None,
        trace_t1_ms: int | None = None,
    ) -> None:
        self.event_id = event_id
        self.event_type = event_type
        self.timestamp_utc = timestamp_utc
        self.camera_id = camera_id
        self.zone_id = zone_id
        self.source = source
        self.snapshot_jpeg = snapshot_jpeg
        self.trace_t0_ms = trace_t0_ms
        self.trace_t1_ms = trace_t1_ms

    def to_dict(self) -> dict:
        """Serialize to the StandardEventIngest JSON payload format."""
        return {
            "event_id": self.event_id,
            "event_type": self.event_type,
            "timestamp": self.timestamp_utc.isoformat(),
            "camera_id": self.camera_id,
            "zone_id": self.zone_id,
            "source": self.source,
            "snapshot_ref": None,  # Canonicalized by Backend to /api/snapshots/{event_id}.jpg
        }

    def __repr__(self) -> str:
        return (
            f"AlertEnvelope(event_id={self.event_id!r}, "
            f"event_type={self.event_type!r}, "
            f"camera_id={self.camera_id!r}, "
            f"zone_id={self.zone_id!r})"
        )
