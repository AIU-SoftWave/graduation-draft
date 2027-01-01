"""Event publisher package for Issue #131.

Provides IAlertEmit interface, AlertEnvelope DTO, SqliteAlertBuffer,
HttpEventSyncClient, and EventPublisher service for offline-safe
fire/smoke event delivery to the backend.
"""

from .alert_envelope import AlertEnvelope
from .event_publisher import EventPublisher
from .http_event_sync_client import HttpEventSyncClient, SyncResult
from .i_alert_emit import IAlertEmit
from .sqlite_alert_buffer import SqliteAlertBuffer

__all__ = [
    "AlertEnvelope",
    "EventPublisher",
    "HttpEventSyncClient",
    "IAlertEmit",
    "SqliteAlertBuffer",
    "SyncResult",
]
