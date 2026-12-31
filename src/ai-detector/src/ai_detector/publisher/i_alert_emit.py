"""IAlertEmit interface for Issue #131.

Defines the canonical event emission contract consumed by Pipeline Runner (#132)
and implemented by EventPublisher.
"""

from __future__ import annotations

from abc import ABC, abstractmethod

from .alert_envelope import AlertEnvelope


class IAlertEmit(ABC):
    """Interface for emitting safety events with offline-safe buffering.

    Consumed by: Pipeline Runner (#132)
    Implemented by: EventPublisher
    """

    @abstractmethod
    def emit(self, alert: AlertEnvelope) -> None:
        """Accept a new detection event from the pipeline.

        Attempts immediate delivery to the backend. On failure, persists
        the event + JPEG snapshot to the offline retry buffer for later
        replay.
        """

    @abstractmethod
    def pending_count(self) -> int:
        """Return the number of events currently waiting in the retry queue."""

    @abstractmethod
    def start(self) -> None:
        """Start the background replay thread.

        Replays all pending events from SQLite on startup, then continues
        retrying at the configured interval.
        """

    @abstractmethod
    def close(self) -> None:
        """Stop the replay thread and close the SQLite connection."""
