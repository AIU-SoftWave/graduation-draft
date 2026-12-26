"""Direct .mp4 FrameSource implementation with offline and real-time looping modes."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from enum import Enum
import math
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
          rewinds at EOF across consecutive loop wraps without stalling. ``max_loops`` caps
          the total number of playback passes (e.g., ``max_loops=6`` plays 6 passes with 5
          EOF rewinds, so ``health().loop_count == 5``).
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

        if target_fps is not None and (not math.isfinite(target_fps) or target_fps <= 0):
            raise ValueError(f"target_fps must be a finite number > 0, got {target_fps}")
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

        # Lock ordering invariant: _lifecycle_lock -> _cond -> _health._lock.
        # The realtime worker thread never acquires _lifecycle_lock, so open()/close() can
        # join it safely without deadlocking.
        self._lifecycle_lock = threading.Lock()
        self._cond = threading.Condition()

        self._native_fps: float = DEFAULT_FALLBACK_FPS
        self._is_open = False

        # Offline-mode capture & state (exclusively guarded by _lifecycle_lock)
        self._cap: cv2.VideoCapture | None = None
        self._offline_idx = 0
        self._prefetched_first_frame: NDArray[np.uint8] | None = None

        # Realtime-loop state (per-run stop_event; worker thread exclusively owns its cap)
        self._stop_event: threading.Event | None = None
        self._thread: threading.Thread | None = None
        self._latest_packet: FramePacket | None = None
        self._latest_seq = 0
        self._consumed_seq = 0
        self._reader_finished = False

        # Constant O(1) read-only reference to the most recent frame for capture_reference_jpeg()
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
        with self._lifecycle_lock:
            if self._is_open:
                return

            # Ensure any prior reader thread from a previous open/close cycle has exited
            # before opening a new capture or spawning another worker.
            if self._thread is not None:
                if self._stop_event is not None:
                    self._stop_event.set()
                if self._thread.is_alive():
                    self._thread.join(timeout=2.0)
                if self._thread.is_alive():
                    raise RuntimeError(
                        f"Previous reader thread for {self._source_id!r} is still running"
                    )
                self._thread = None
                self._stop_event = None

            self._health.reset_counters()
            self._health.set_state(SourceState.CONNECTING)

            cap: cv2.VideoCapture | None = None
            try:
                cap = self._open_capture()
                raw_fps = float(cap.get(cv2.CAP_PROP_FPS) or 0.0)
                native_fps = (
                    raw_fps
                    if raw_fps > 0.0 and math.isfinite(raw_fps)
                    else DEFAULT_FALLBACK_FPS
                )
                ok, first_frame = cap.read()
                if not ok or first_frame is None or first_frame.size == 0:
                    raise RuntimeError(
                        f"Video file contains no readable frames: {self._video_path}"
                    )
                first_frame.flags.writeable = False
            except Exception as exc:
                if cap is not None:
                    cap.release()
                self._health.set_state(SourceState.FAILED, error=str(exc))
                raise

            self._native_fps = native_fps

            if self._mode is IngestMode.OFFLINE:
                self._cap = cap
                self._offline_idx = 0
                self._prefetched_first_frame = first_frame
                with self._cond:
                    self._is_open = True
                    self._last_frame = first_frame
                self._health.set_state(SourceState.ONLINE)
                return

            # REALTIME_LOOP: create a fresh per-run stop_event and transfer exclusive ownership
            # of `cap` to the worker thread once started.
            stop_event = threading.Event()
            with self._cond:
                self._is_open = True
                self._latest_packet = None
                self._latest_seq = 0
                self._consumed_seq = 0
                self._reader_finished = False
                self._last_frame = first_frame

            thread = threading.Thread(
                target=self._realtime_reader_loop,
                args=(cap, first_frame, stop_event),
                name=f"video-ingest-{self._source_id}",
                daemon=True,
            )
            self._stop_event = stop_event
            self._thread = thread
            self._health.set_state(SourceState.ONLINE)

            try:
                thread.start()
            except Exception as exc:
                stop_event.set()
                cap.release()
                self._thread = None
                self._stop_event = None
                self._cap = None
                self._prefetched_first_frame = None
                with self._cond:
                    self._is_open = False
                    self._latest_packet = None
                    self._last_frame = None
                    self._reader_finished = True
                    self._cond.notify_all()
                self._health.set_state(SourceState.FAILED, error=str(exc))
                raise

    def close(self) -> None:
        """Stop the background reader thread (if any) and release video resources."""
        with self._lifecycle_lock:
            stop_event = self._stop_event
            if stop_event is not None:
                stop_event.set()

            with self._cond:
                self._is_open = False
                self._reader_finished = True
                self._latest_packet = None
                self._last_frame = None
                if self._health.state is not SourceState.FAILED:
                    self._health.set_state(SourceState.OFFLINE)
                self._cond.notify_all()

            thread = self._thread
            if thread is not None:
                if thread.is_alive() and thread is not threading.current_thread():
                    thread.join(timeout=2.0)
                if not thread.is_alive():
                    self._thread = None
                    self._stop_event = None

            # In OFFLINE mode, self._cap is owned here under _lifecycle_lock.
            # In REALTIME_LOOP mode, self._cap is None; the worker thread releases its own cap.
            cap = self._cap
            self._cap = None
            self._prefetched_first_frame = None
            if cap is not None:
                cap.release()

    def read(self, timeout_s: float | None = None) -> FramePacket | None:
        """Read the next frame packet according to the configured IngestMode."""
        if self._mode is IngestMode.OFFLINE:
            return self._read_offline()
        return self._read_realtime(timeout_s=timeout_s)

    def _read_offline(self) -> FramePacket | None:
        with self._lifecycle_lock:
            if not self._is_open:
                return None

            if self._prefetched_first_frame is not None:
                frame = self._prefetched_first_frame
                self._prefetched_first_frame = None
            else:
                if self._cap is None:
                    return None
                ok, frame = self._cap.read()
                if not ok or frame is None:
                    return None
                frame.flags.writeable = False

            idx = self._offline_idx
            self._offline_idx += 1
            timestamp_utc = self._base_timestamp_utc + timedelta(
                seconds=idx / self._native_fps
            )

            with self._cond:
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
                if not self._is_open or self._reader_finished:
                    return None
                if deadline is not None:
                    remaining = deadline - time.perf_counter()
                    if remaining <= 0:
                        return None
                    self._cond.wait(timeout=remaining)
                else:
                    self._cond.wait(timeout=0.5)

            if not self._is_open:
                return None

            packet = self._latest_packet
            self._consumed_seq = self._latest_seq
            self._latest_packet = None
            return packet

    def _rewind_capture_local(
        self,
        cap: cv2.VideoCapture,
    ) -> tuple[cv2.VideoCapture | None, bool, NDArray[np.uint8] | None]:
        """Rewind worker-owned capture to frame 0 on EOF; reopen cleanly if seek fails."""
        cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
        ok, frame = cap.read()
        if ok and frame is not None and frame.size > 0:
            frame.flags.writeable = False
            return cap, True, frame

        # Fallback: release and reopen capture so codecs with broken seek never stall.
        cap.release()
        reopened = self._open_capture()
        ok, frame = reopened.read()
        if not ok or frame is None or frame.size == 0:
            reopened.release()
            return None, False, None
        frame.flags.writeable = False
        return reopened, True, frame

    def _realtime_reader_loop(
        self,
        cap: cv2.VideoCapture,
        initial_frame: NDArray[np.uint8],
        stop_event: threading.Event,
    ) -> None:
        frame_interval = 1.0 / self.target_fps
        next_deadline = time.perf_counter()
        stream_idx = 0
        passes_completed = 0
        start_perf = next_deadline
        active_cap: cv2.VideoCapture | None = cap
        pending_first: NDArray[np.uint8] | None = initial_frame

        try:
            while not stop_event.is_set():
                now = time.perf_counter()
                sleep_s = next_deadline - now
                if sleep_s > 0 and stop_event.wait(timeout=sleep_s):
                    break

                if pending_first is not None:
                    frame = pending_first
                    pending_first = None
                else:
                    if active_cap is None:
                        break
                    ok, frame = active_cap.read()
                    if not ok or frame is None:
                        passes_completed += 1
                        if self._max_loops is not None and passes_completed >= self._max_loops:
                            break
                        if stop_event.is_set():
                            break
                        active_cap, ok, frame = self._rewind_capture_local(active_cap)
                        if not ok or frame is None:
                            with self._cond:
                                if not stop_event.is_set():
                                    self._health.set_state(
                                        SourceState.FAILED,
                                        error=f"Failed to rewind video at EOF: {self._video_path}",
                                    )
                            break
                        with self._cond:
                            if stop_event.is_set() or not self._is_open:
                                break
                            self._health.record_loop()
                    else:
                        frame.flags.writeable = False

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

                with self._cond:
                    if stop_event.is_set() or not self._is_open:
                        break
                    self._last_frame = frame
                    self._health.record_frame(timestamp_utc, effective_fps=effective_fps)
                    if self._latest_packet is not None and self._latest_seq > self._consumed_seq:
                        self._health.record_drop(1)
                    self._latest_packet = packet
                    self._latest_seq += 1
                    self._cond.notify_all()

                # Schedule next frame without burst-catching up after OS scheduling jitter.
                next_deadline = max(next_deadline + frame_interval, time.perf_counter())
        except Exception as exc:
            with self._cond:
                if not stop_event.is_set():
                    self._health.set_state(SourceState.FAILED, error=str(exc))
        finally:
            if active_cap is not None:
                active_cap.release()
            with self._cond:
                if self._stop_event is stop_event:
                    self._reader_finished = True
                    self._cond.notify_all()

    def capture_reference_jpeg(
        self,
        max_width: int = 1280,
        max_height: int = 720,
        quality: int = 85,
    ) -> bytes:
        """Return one static <=1280x720 JPEG frame for IT ROI polygon editing (MVP-C13).

        Uses the most recent read-only frame if the source is currently open, or grabs
        frame 0 via a short-lived one-shot read if closed—never exposing a live video stream.
        """
        with self._cond:
            frame = self._last_frame

        if frame is None:
            cap = self._open_capture()
            try:
                ok, grabbed = cap.read()
                if not ok or grabbed is None or grabbed.size == 0:
                    raise RuntimeError(
                        f"Unable to read reference frame from video: {self._video_path}"
                    )
                grabbed.flags.writeable = False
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
