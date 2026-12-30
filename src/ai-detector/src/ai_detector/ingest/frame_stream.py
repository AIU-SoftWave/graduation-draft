"""Canonical IFrameStream abstraction and FramePacket contract for AI ingestion.

GP2 RtspFrameSource Design Note
-------------------------------
GP1 uses direct ``.mp4`` playback via :class:`ai_detector.ingest.video_file_source.VideoFileSource`
(both deterministic offline mode for T1/T8 benchmarks and real-time FPS-paced looping mode
for live-like single-device demonstrations). Live RTSP / MediaMTX ingestion is deferred to
GP2, where ``RtspFrameSource(IFrameStream)`` will drop in behind this exact interface with
**zero changes** to downstream YOLO detection, ByteTrack tracking, temporal debounce rules,
snapshot persistence, or event synchronization:

1. **Contract parity:** ``RtspFrameSource.read(timeout_s)`` returns the same
   :class:`FramePacket` (``frame``, ``timestamp_utc``, ``frame_idx``, ``source_id``) backed
   by the same single-slot latest-frame dropper so slow inference never accumulates stale
   RTSP backlog or unbounded RAM.
2. **Transport & decoding:** Configure FFmpeg/OpenCV with TCP RTSP transport
   (``OPENCV_FFMPEG_CAPTURE_OPTIONS="rtsp_transport;tcp"``) or PyAV to avoid UDP packet
   smearing on industrial LANs, reading sub-streams (720p/1080p @ 10-15 FPS, H.264).
3. **Reconnect & health state machine (FR-01.3):**
   - Start in ``connecting`` while opening the RTSP URI.
   - Transition to ``online`` on the first valid decoded frame.
   - On stream timeout or decode error, transition to ``offline`` and retry with capped
     exponential backoff (e.g., 1 s -> 2 s -> 4 s -> ... -> 30 s).
   - Transition to ``failed`` on unrecoverable configuration errors (invalid URI/auth) or
     after exceeding the configured reconnect threshold, surfacing ``last_error`` via
     ``health()`` to IT.
4. **MVP-C13 compliance:** ``capture_reference_jpeg()`` returns strictly one static
   ``<=1280x720`` JPEG (default quality 80, per ``openapi-mvp.yaml``) from the latest
   decoded frame (or a one-shot RTSP grab) for the IT ROI polygon editor—never exposing
   live or replay video streams to the UI.
"""

from __future__ import annotations

import time
from abc import ABC, abstractmethod
from collections.abc import Iterator
from dataclasses import dataclass, field
from datetime import datetime
from types import TracebackType

import numpy as np
from numpy.typing import NDArray

from ai_detector.ingest.health import SourceHealth


@dataclass(slots=True)
class FramePacket:
    """Single decoded video frame with UTC timestamp and source provenance.

    Attributes:
        frame: Decoded BGR uint8 image array of shape ``(H, W, 3)``.
        timestamp_utc: Timezone-aware UTC capture timestamp (deterministic in offline mode,
            wall-clock UTC in real-time mode).
        frame_idx: Zero-based monotonic frame index for this source stream.
        source_id: Stable camera/source identifier (maps to ``camera_id`` in events).
        capture_perf_s: Monotonic ``time.perf_counter()`` timestamp recorded when the frame
            was decoded; excluded from equality/repr so 4-arg construction and comparisons
            remain clean while supporting sub-millisecond latency profiling.
    """

    frame: NDArray[np.uint8]
    timestamp_utc: datetime
    frame_idx: int
    source_id: str
    capture_perf_s: float = field(default_factory=time.perf_counter, compare=False, repr=False)

    def __post_init__(self) -> None:
        if self.timestamp_utc.tzinfo is None:
            raise ValueError("timestamp_utc must be timezone-aware (UTC)")
        if self.frame_idx < 0:
            raise ValueError(f"frame_idx must be >= 0, got {self.frame_idx}")
        if not self.source_id:
            raise ValueError("source_id must be a non-empty string")


class IFrameStream(ABC):
    """Abstract base class for video/camera frame ingestion sources (FR-01)."""

    @property
    @abstractmethod
    def source_id(self) -> str:
        """Stable identifier of the camera or video source."""

    @abstractmethod
    def open(self) -> None:
        """Open the underlying media source and prepare for reading frames."""

    @abstractmethod
    def close(self) -> None:
        """Stop any background readers and release underlying media resources."""

    @abstractmethod
    def read(self, timeout_s: float | None = None) -> FramePacket | None:
        """Return the next available FramePacket, or None on EOF / stop / timeout."""

    @abstractmethod
    def capture_reference_jpeg(
        self,
        max_width: int = 1280,
        max_height: int = 720,
        quality: int = 80,
    ) -> bytes:
        """Capture one static JPEG reference frame (<=1280x720, quality 80) for ROI editing (MVP-C13)."""

    @abstractmethod
    def health(self) -> SourceHealth:
        """Return the current immutable health snapshot for this source."""

    def frames(self, timeout_s: float | None = None) -> Iterator[FramePacket]:
        """Yield FramePackets until ``read()`` returns ``None``."""
        while True:
            packet = self.read(timeout_s=timeout_s)
            if packet is None:
                break
            yield packet

    def __enter__(self) -> IFrameStream:
        self.open()
        return self

    def __exit__(
        self,
        exc_type: type[BaseException] | None,
        exc_val: BaseException | None,
        exc_tb: TracebackType | None,
    ) -> None:
        self.close()
