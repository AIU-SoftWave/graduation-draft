"""AlertEnvelope data transfer object for Issue #131.

Canonical event payload carried by IAlertEmit.emit(). Contains all 7
MVP event fields plus optional latency-tracing timestamps and the
single JPEG snapshot as raw bytes.
"""

from __future__ import annotations

from datetime import datetime
<<<<<<< HEAD
from typing import Final

# JPEG magic bytes for validation
_JPEG_MAGIC: Final[bytes] = b"\xff\xd8\xff"
_VALID_EVENT_TYPES: Final[frozenset[str]] = frozenset({"fire", "smoke", "access", "housekeeping"})
=======
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a


class AlertEnvelope:
    """Canonical safety event envelope.

    Attributes:
        event_id: Globally unique event identifier (UUID string).
<<<<<<< HEAD
        event_type: Service/violation class: 'fire' | 'smoke' | 'access' | 'housekeeping'.
=======
        event_type: Service/violation class: 'fire' | 'housekeeping' | 'access'.
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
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
<<<<<<< HEAD
        if not event_id:
            raise ValueError("event_id must not be empty")
        if event_type not in _VALID_EVENT_TYPES:
            raise ValueError(f"event_type must be one of {_VALID_EVENT_TYPES}, got {event_type!r}")
        if not camera_id:
            raise ValueError("camera_id must not be empty")
        if not zone_id:
            raise ValueError("zone_id must not be empty")
        if not source:
            raise ValueError("source must not be empty")
        if not snapshot_jpeg:
            raise ValueError("snapshot_jpeg must not be empty")
        if not snapshot_jpeg.startswith(_JPEG_MAGIC):
            raise ValueError(
                f"snapshot_jpeg must start with JPEG magic bytes {_JPEG_MAGIC!r}, "
                f"got {snapshot_jpeg[:4]!r}"
            )

=======
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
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
<<<<<<< HEAD
        """Serialize to the StandardEventIngest JSON payload format.

        snapshot_ref is intentionally omitted: it is optional in the MVP schema
        and canonicalized by the Backend to /api/snapshots/{event_id}.jpg.
        """
=======
        """Serialize to the StandardEventIngest JSON payload format."""
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
        return {
            "event_id": self.event_id,
            "event_type": self.event_type,
            "timestamp": self.timestamp_utc.isoformat(),
            "camera_id": self.camera_id,
            "zone_id": self.zone_id,
            "source": self.source,
<<<<<<< HEAD
=======
            "snapshot_ref": None,  # Canonicalized by Backend to /api/snapshots/{event_id}.jpg
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
        }

    def __repr__(self) -> str:
        return (
            f"AlertEnvelope(event_id={self.event_id!r}, "
            f"event_type={self.event_type!r}, "
            f"camera_id={self.camera_id!r}, "
            f"zone_id={self.zone_id!r})"
        )
