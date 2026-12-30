"""Health state tracking for camera and video ingestion sources (FR-01.3)."""

from __future__ import annotations

import threading
from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum
from typing import Any


class SourceState(StrEnum):
    """Canonical camera/source connectivity states per requirements.md (FR-01.3)."""

    CONNECTING = "connecting"
    ONLINE = "online"
    OFFLINE = "offline"
    FAILED = "failed"


@dataclass(frozen=True, slots=True)
class SourceHealth:
    """Immutable point-in-time health snapshot for an IFrameStream."""

    source_id: str
    state: SourceState
    last_frame_utc: datetime | None = None
    frames_read: int = 0
    frames_dropped: int = 0
    loop_count: int = 0
    effective_fps: float = 0.0
    last_error: str | None = None

    def to_dict(self) -> dict[str, Any]:
        """Serialize health snapshot for API responses and logging."""
        return {
            "source_id": self.source_id,
            "state": self.state.value,
            "last_frame_utc": (
                self.last_frame_utc.isoformat() if self.last_frame_utc is not None else None
            ),
            "frames_read": self.frames_read,
            "frames_dropped": self.frames_dropped,
            "loop_count": self.loop_count,
            "effective_fps": round(self.effective_fps, 3),
            "last_error": self.last_error,
        }


class HealthTracker:
    """Thread-safe mutable state tracker producing immutable SourceHealth snapshots."""

    def __init__(
        self,
        source_id: str,
        initial_state: SourceState = SourceState.OFFLINE,
    ) -> None:
        self._lock = threading.Lock()
        self._source_id = source_id
        self._state = initial_state
        self._last_frame_utc: datetime | None = None
        self._frames_read = 0
        self._frames_dropped = 0
        self._loop_count = 0
        self._effective_fps = 0.0
        self._last_error: str | None = None

    @property
    def state(self) -> SourceState:
        """Current source connectivity state."""
        with self._lock:
            return self._state

    def set_state(self, state: SourceState, error: str | None = None) -> None:
        """Transition source state, recording or clearing last_error."""
        with self._lock:
            self._state = state
            if error is not None:
                self._last_error = error
            elif state in (SourceState.CONNECTING, SourceState.ONLINE):
                self._last_error = None

    def record_frame(
        self,
        timestamp_utc: datetime,
        *,
        effective_fps: float | None = None,
    ) -> None:
        """Record a decoded frame and ensure state is ONLINE."""
        with self._lock:
            self._frames_read += 1
            self._last_frame_utc = timestamp_utc
            if effective_fps is not None:
                self._effective_fps = effective_fps
            self._state = SourceState.ONLINE
            self._last_error = None

    def record_drop(self, count: int = 1) -> None:
        """Increment dropped-frame counter when the single-slot buffer overwrites a stale frame."""
        if count <= 0:
            return
        with self._lock:
            self._frames_dropped += count

    def record_loop(self) -> int:
        """Increment completed EOF loop-wrap counter and return the updated total."""
        with self._lock:
            self._loop_count += 1
            return self._loop_count

    def reset_counters(self) -> None:
        """Reset frame/drop/loop counters when reopening a source."""
        with self._lock:
            self._last_frame_utc = None
            self._frames_read = 0
            self._frames_dropped = 0
            self._loop_count = 0
            self._effective_fps = 0.0
            self._last_error = None

    def snapshot(self) -> SourceHealth:
        """Return an immutable snapshot of the current health metrics."""
        with self._lock:
            return SourceHealth(
                source_id=self._source_id,
                state=self._state,
                last_frame_utc=self._last_frame_utc,
                frames_read=self._frames_read,
                frames_dropped=self._frames_dropped,
                loop_count=self._loop_count,
                effective_fps=self._effective_fps,
                last_error=self._last_error,
            )
