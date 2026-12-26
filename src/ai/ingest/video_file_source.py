"""Direct .mp4 FrameSource implementation with offline and real-time looping modes."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from enum import Enum
from pathlib import Path
import threading
import time

import cv2
import numpy as np
from numpy.typing import NDArray

from ai.ingest.frame_source import FramePacket, FrameSource
from ai.ingest.health import HealthTracker, SourceHealth, SourceState

DEFAULT_OFFLINE_BASE_UTC = datetime(2026, 1, 1, 0, 0, 0, tzinfo=timezone.utc)
DEFAULT_FALLBACK_FPS = 30.0


class IngestMode(str, Enum):
    """Supported playback modes for VideoFileSource."""

    OFFLINE = "offline"
    REALTIME_LOOP = "realtime_loop"


def encode_reference_jpeg(
    frame: NDArray[np.uint8],
    *,
    max_width: int = 1280,
    max_height: int = 720,
    quality: int = 85,
) -> bytes:
    """Resize a BGR frame proportionally to <= max_width x max_height and encode as JPEG.

    Never upscales frames already within bounds. Enforces MVP-C13 static-frame ROI editing
    (single JPEG image, no live video stream).
    """
    if frame is None or frame.size == 0 or frame.ndim not in (2, 3):
        raise ValueError("frame must be a non-empty 2D or 3D image array")
    if max_width <= 0 or max_height <= 0:
        raise ValueError("max_width and max_height must be > 0")
    if not (1 <= quality <= 100):
        raise ValueError(f"quality must be in [1, 100], got {quality}")

    height, width = frame.shape[:2]
    scale = min(max_width / width, max_height / height, 1.0)
    if scale < 1.0:
        new_w = max(1, min(max_width, int(round(width * scale))))
        new_h = max(1, min(max_height, int(round(height * scale))))
        resized = cv2.resize(frame, (new_w, new_h), interpolation=cv2.INTER_AREA)
    else:
        resized = frame

    ok, encoded = cv2.imencode(
        ".jpg",
        resized,
        [int(cv2.IMWRITE_JPEG_QUALITY), int(quality)],
    )
    if not ok:
        raise RuntimeError("Failed to encode reference frame as JPEG")
    return encoded.tobytes()


class VideoFileSource(FrameSource):
    """Single-camera .mp4 FrameSource supporting offline evaluation and real-time looping.

    Modes:
        - ``IngestMode.OFFLINE``: Synchronous, deterministic sequential decode for T1/T8
          benchmarks. Yields exact reproducible ``frame_idx`` (``0..N-1``) and
          ``timestamp_utc = base_timestamp_utc + frame_idx / fps``. Returns ``None`` at EOF.
        - ``IngestMode.REALTIME_LOOP``: Background reader thread paced to ``target_fps``
          (or native video FPS) with a single-slot latest-frame dropper. Overwrites unread
          stale frames so latency and memory stay bounded under slow consumers, and cleanly
          rewinds at EOF across consecutive loop wraps without stalling.
    """

    def __init__(
        self,
        video_path: str | Path,
        source_id: str,
        *,
        mode: IngestMode | str = IngestMode.OFFLINE,
        target_fps: float | None = None,
        base_timestamp_utc: datetime | None = None,
        max_loops: int | None = None,
    ) -> None:
        if not source_id:
            raise ValueError("source_id must be a non-empty string")
        self._video_path = Path(video_path)
        self._source_id = source_id
        self._mode = IngestMode(mode)

        if target_fps is not None and target_fps <= 0:
            raise ValueError(f"target_fps must be > 0, got {target_fps}")
        self._requested_fps = target_fps

        if base_timestamp_utc is None:
            self._base_timestamp_utc = DEFAULT_OFFLINE_BASE_UTC
        else:
            if base_timestamp_utc.tzinfo is None:
                raise ValueError("base_timestamp_utc must be timezone-aware (UTC)")
            self._base_timestamp_utc = base_timestamp_utc.astimezone(timezone.utc)

        if max_loops is not None and max_loops < 1:
            raise ValueError(f"max_loops must be >= 1 when set, got {max_loops}")
        self._max_loops = max_loops

        self._health = HealthTracker(source_id=source_id, initial_state=SourceState.OFFLINE)

        self._cap: cv2.VideoCapture | None = None
        self._native_fps: float = DEFAULT_FALLBACK_FPS
        self._is_open = False

        # Offline state
        self._offline_idx = 0
        self._prefetched_first_frame: NDArray[np.uint8] | None = None

        # Realtime-loop synchronization (single-slot latest-frame dropper)
        self._cond = threading.Condition()
        self._stop_event = threading.Event()
        self._thread: threading.Thread | None = None
        self._latest_packet: FramePacket | None = None
        self._latest_seq = 0
        self._consumed_seq = 0
        self._reader_finished = False

        # Constant O(1) reference to the most recent frame for capture_reference_jpeg()
        self._ref_lock = threading.Lock()
        self._last_frame: NDArray[np.uint8] | None = None

    @property
    def source_id(self) -> str:
        return self._source_id

    @property
    def mode(self) -> IngestMode:
        return self._mode

    @property
    def video_path(self) -> Path:
        return self._video_path

    @property
    def native_fps(self) -> float:
        """Detected source video FPS (available after ``open()``)."""
        return self._native_fps

    @property
    def target_fps(self) -> float:
        """Effective pacing FPS in real-time mode (or native FPS in offline mode)."""
        return self._requested_fps if self._requested_fps is not None else self._native_fps

    def _open_capture(self) -> cv2.VideoCapture:
        if not self._video_path.is_file():
            raise FileNotFoundError(f"Video file not found: {self._video_path}")
        cap = cv2.VideoCapture(str(self._video_path))
        if not cap.isOpened():
            cap.release()
            raise RuntimeError(f"Unable to open video file: {self._video_path}")
        return cap

    def open(self) -> None:
        """Open the video file and start the background reader in REALTIME_LOOP mode."""
        if self._is_open:
            return

        self._health.reset_counters()
        self._health.set_state(SourceState.CONNECTING)

        try:
            cap = self._open_capture()
            raw_fps = float(cap.get(cv2.CAP_PROP_FPS) or 0.0)
            self._native_fps = raw_fps if raw_fps > 0.0 and np.isfinite(raw_fps) else DEFAULT_FALLBACK_FPS

            ok, first_frame = cap.read()
            if not ok or first_frame is None or first_frame.size == 0:
                cap.release()
                raise RuntimeError(f"Video file contains no readable frames: {self._video_path}")
        except Exception as exc:
            self._health.set_state(SourceState.FAILED, error=str(exc))
            raise

        self._cap = cap
        self._is_open = True
        self._offline_idx = 0
        self._prefetched_first_frame = first_frame

        with self._ref_lock:
            self._last_frame = first_frame

        self._health.set_state(SourceState.ONLINE)

        if self._mode is IngestMode.REALTIME_LOOP:
            with self._cond:
                self._latest_packet = None
                self._latest_seq = 0
                self._consumed_seq = 0
                self._reader_finished = False
            self._stop_event.clear()
            self._thread = threading.Thread(
                target=self._realtime_reader_loop,
                name=f"video-ingest-{self._source_id}",
                daemon=True,
            )
            self._thread.start()

    def close(self) -> None:
        """Stop the background reader thread (if any) and release video resources."""
        self._stop_event.set()
        with self._cond:
            self._reader_finished = True
            self._latest_packet = None
            self._cond.notify_all()

        thread = self._thread
        self._thread = None
        if thread is not None and thread.is_alive() and thread is not threading.current_thread():
            thread.join(timeout=2.0)

        cap = self._cap
        self._cap = None
        if cap is not None:
            cap.release()

        self._prefetched_first_frame = None
        with self._ref_lock:
            self._last_frame = None

        self._is_open = False
        if self._health.state is not SourceState.FAILED:
            self._health.set_state(SourceState.OFFLINE)

    def read(self, timeout_s: float | None = None) -> FramePacket | None:
        """Read the next frame packet according to the configured IngestMode."""
        if not self._is_open:
            return None

        if self._mode is IngestMode.OFFLINE:
            return self._read_offline()
        return self._read_realtime(timeout_s=timeout_s)

    def _read_offline(self) -> FramePacket | None:
        if self._prefetched_first_frame is not None:
            frame = self._prefetched_first_frame
            self._prefetched_first_frame = None
        else:
            if self._cap is None:
                return None
            ok, frame = self._cap.read()
            if not ok or frame is None:
                return None

        idx = self._offline_idx
        self._offline_idx += 1
        timestamp_utc = self._base_timestamp_utc + timedelta(seconds=idx / self._native_fps)

        with self._ref_lock:
            self._last_frame = frame

        self._health.record_frame(timestamp_utc, effective_fps=self._native_fps)
        return FramePacket(
            frame=frame,
            timestamp_utc=timestamp_utc,
            frame_idx=idx,
            source_id=self._source_id,
            capture_perf_s=time.perf_counter(),
        )

    def _read_realtime(self, timeout_s: float | None = None) -> FramePacket | None:
        deadline = None if timeout_s is None else (time.perf_counter() + max(0.0, timeout_s))
        with self._cond:
            while self._latest_seq == self._consumed_seq:
                if self._stop_event.is_set() or self._reader_finished:
                    return None
                if deadline is not None:
                    remaining = deadline - time.perf_counter()
                    if remaining <= 0:
                        return None
                    self._cond.wait(timeout=remaining)
                else:
                    self._cond.wait(timeout=0.5)

            packet = self._latest_packet
            self._consumed_seq = self._latest_seq
            self._latest_packet = None
            return packet

    def _rewind_capture(self) -> tuple[bool, NDArray[np.uint8] | None]:
        """Rewind to frame 0 on EOF; transparently reopen capture if seek fails."""
        if self._cap is not None:
            self._cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
            ok, frame = self._cap.read()
            if ok and frame is not None and frame.size > 0:
                return True, frame

        # Fallback: release and reopen capture cleanly so codecs with broken seek never stall.
        if self._cap is not None:
            self._cap.release()
            self._cap = None

        cap = self._open_capture()
        ok, frame = cap.read()
        if not ok or frame is None or frame.size == 0:
            cap.release()
            return False, None
        self._cap = cap
        return True, frame

    def _realtime_reader_loop(self) -> None:
        frame_interval = 1.0 / self.target_fps
        next_deadline = time.perf_counter()
        stream_idx = 0
        start_perf = next_deadline

        try:
            while not self._stop_event.is_set():
                now = time.perf_counter()
                sleep_s = next_deadline - now
                if sleep_s > 0:
                    if self._stop_event.wait(timeout=sleep_s):
                        break

                if self._prefetched_first_frame is not None:
                    frame = self._prefetched_first_frame
                    self._prefetched_first_frame = None
                else:
                    if self._cap is None:
                        break
                    ok, frame = self._cap.read()
                    if not ok or frame is None:
                        completed_loops = self._health.record_loop()
                        if self._max_loops is not None and completed_loops >= self._max_loops:
                            break
                        ok, frame = self._rewind_capture()
                        if not ok or frame is None:
                            self._health.set_state(
                                SourceState.FAILED,
                                error=f"Failed to rewind video at EOF: {self._video_path}",
                            )
                            break

                capture_perf = time.perf_counter()
                timestamp_utc = datetime.now(timezone.utc)
                elapsed = max(capture_perf - start_perf, 1e-6)
                effective_fps = (stream_idx + 1) / elapsed

                packet = FramePacket(
                    frame=frame,
                    timestamp_utc=timestamp_utc,
                    frame_idx=stream_idx,
                    source_id=self._source_id,
                    capture_perf_s=capture_perf,
                )
                stream_idx += 1

                with self._ref_lock:
                    self._last_frame = frame

                self._health.record_frame(timestamp_utc, effective_fps=effective_fps)

                with self._cond:
                    if self._latest_packet is not None and self._latest_seq > self._consumed_seq:
                        self._health.record_drop(1)
                    self._latest_packet = packet
                    self._latest_seq += 1
                    self._cond.notify_all()

                # Schedule next frame without burst-catching up after OS scheduling jitter.
                next_deadline = max(next_deadline + frame_interval, time.perf_counter())
        except Exception as exc:
            self._health.set_state(SourceState.FAILED, error=str(exc))
        finally:
            with self._cond:
                self._reader_finished = True
                self._cond.notify_all()

    def capture_reference_jpeg(
        self,
        max_width: int = 1280,
        max_height: int = 720,
        quality: int = 85,
    ) -> bytes:
        """Return one static <=1280x720 JPEG frame for IT ROI polygon editing (MVP-C13).

        Uses the most recent frame if the source is currently open, or grabs frame 0 via a
        short-lived one-shot read if closed—never exposing a live video stream.
        """
        frame: NDArray[np.uint8] | None = None
        with self._ref_lock:
            if self._last_frame is not None:
                frame = self._last_frame.copy()

        if frame is None:
            cap = self._open_capture()
            try:
                ok, grabbed = cap.read()
                if not ok or grabbed is None or grabbed.size == 0:
                    raise RuntimeError(
                        f"Unable to read reference frame from video: {self._video_path}"
                    )
                frame = grabbed
            finally:
                cap.release()

        return encode_reference_jpeg(
            frame,
            max_width=max_width,
            max_height=max_height,
            quality=quality,
        )

    def health(self) -> SourceHealth:
        """Return an immutable snapshot of current source health and counters."""
        return self._health.snapshot()
