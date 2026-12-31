"""Unit and integration tests for single-camera video ingestion (issue #100)."""

from __future__ import annotations

import gc
import threading
import time
import tracemalloc
from datetime import UTC, datetime, timedelta
from pathlib import Path
from unittest.mock import MagicMock

import cv2
import numpy as np
import pytest
from ai_detector.ingest import (
    FramePacket,
    IFrameStream,
    IngestMode,
    SourceHealth,
    SourceState,
    VideoFileSource,
    encode_reference_jpeg,
)
from ai_detector.ingest import frame_stream as frame_stream_module
from ai_detector.ingest import video_file_source as video_file_source_module


def _create_synthetic_mp4(
    path: Path,
    *,
    width: int = 640,
    height: int = 360,
    fps: float = 30.0,
    num_frames: int = 15,
) -> Path:
    """Generate a lightweight deterministic .mp4 clip in a temporary directory."""
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(path), fourcc, fps, (width, height))
    assert writer.isOpened(), f"Failed to initialize VideoWriter for {path}"
    try:
        for i in range(num_frames):
            frame = np.zeros((height, width, 3), dtype=np.uint8)
            frame[:, :, 0] = (i * 17) % 256
            frame[:, :, 1] = 40
            frame[:, :, 2] = 20
            cx = int(((i + 1) / (num_frames + 1)) * width)
            cy = height // 2
            cv2.circle(frame, (cx, cy), max(10, height // 12), (0, 200, 255), -1)
            cv2.putText(
                frame,
                f"F:{i:03d}",
                (20, max(40, height // 6)),
                cv2.FONT_HERSHEY_SIMPLEX,
                1.0,
                (255, 255, 255),
                2,
                cv2.LINE_AA,
            )
            writer.write(frame)
    finally:
        writer.release()
    return path


def test_frame_packet_contract_and_validation() -> None:
    frame = np.zeros((120, 160, 3), dtype=np.uint8)
    ts = datetime(2026, 12, 26, 12, 0, 0, tzinfo=UTC)
    pkt = FramePacket(frame, ts, 0, "cam-01")
    assert pkt.frame.shape == (120, 160, 3)
    assert pkt.timestamp_utc == ts
    assert pkt.frame_idx == 0
    assert pkt.source_id == "cam-01"

    with pytest.raises(ValueError, match="timezone-aware"):
        FramePacket(frame, datetime(2026, 12, 26, 12, 0, 0), 0, "cam-01")

    with pytest.raises(ValueError, match="frame_idx"):
        FramePacket(frame, ts, -1, "cam-01")

    with pytest.raises(ValueError, match="source_id"):
        FramePacket(frame, ts, 0, "")


def test_health_states_and_serialization() -> None:
    assert {s.value for s in SourceState} == {"connecting", "online", "offline", "failed"}
    ts = datetime(2026, 12, 26, 12, 0, 0, tzinfo=UTC)
    snap = SourceHealth(
        source_id="cam-01",
        state=SourceState.ONLINE,
        last_frame_utc=ts,
        frames_read=42,
        frames_dropped=3,
        loop_count=2,
        effective_fps=29.97,
        last_error=None,
    )
    payload = snap.to_dict()
    assert payload["source_id"] == "cam-01"
    assert payload["state"] == "online"
    assert payload["last_frame_utc"] == ts.isoformat()
    assert payload["frames_read"] == 42
    assert payload["frames_dropped"] == 3
    assert payload["loop_count"] == 2


def test_rtsp_design_note_documented() -> None:
    doc = frame_stream_module.__doc__ or ""
    assert "RtspFrameSource" in doc
    assert "IFrameStream" in doc


@pytest.mark.parametrize(
    "bad_fps",
    [float("nan"), float("inf"), float("-inf"), 0.0, -10.0],
)
def test_target_fps_rejects_non_finite_and_non_positive(tmp_path: Path, bad_fps: float) -> None:
    with pytest.raises(ValueError, match="target_fps"):
        VideoFileSource(
            tmp_path / "unused.mp4",
            source_id="cam-fps",
            mode=IngestMode.REALTIME_LOOP,
            target_fps=bad_fps,
        )


def test_offline_mode_deterministic_indices_and_timestamps(tmp_path: Path) -> None:
    video_path = _create_synthetic_mp4(tmp_path / "offline.mp4", fps=25.0, num_frames=12)
    base_ts = datetime(2026, 6, 15, 8, 30, 0, tzinfo=UTC)

    def _run_once() -> list[tuple[int, datetime, str, tuple[int, ...]]]:
        src = VideoFileSource(
            video_path,
            source_id="cam-offline-1",
            mode=IngestMode.OFFLINE,
            base_timestamp_utc=base_ts,
        )
        assert isinstance(src, IFrameStream)
        assert src.health().state is SourceState.OFFLINE
        with src:
            assert src.health().state is SourceState.ONLINE
            records = []
            for pkt in src.frames():
                assert not pkt.frame.flags.writeable
                records.append((pkt.frame_idx, pkt.timestamp_utc, pkt.source_id, pkt.frame.shape))
            assert src.read() is None
            assert src.health().frames_read == 12
            assert src.health().frames_dropped == 0
        assert src.health().state is SourceState.OFFLINE
        return records

    run_a = _run_once()
    run_b = _run_once()

    assert run_a == run_b
    assert len(run_a) == 12
    assert [r[0] for r in run_a] == list(range(12))
    assert all(r[2] == "cam-offline-1" for r in run_a)
    assert all(r[3] == (360, 640, 3) for r in run_a)

    expected_delta = timedelta(seconds=1.0 / 25.0)
    for idx, (_, ts, _, _) in enumerate(run_a):
        assert ts == base_ts + idx * expected_delta


def test_frames_are_read_only_in_both_modes(tmp_path: Path) -> None:
    video_path = _create_synthetic_mp4(tmp_path / "readonly.mp4", fps=30.0, num_frames=8)

    with VideoFileSource(video_path, source_id="cam-ro-off", mode=IngestMode.OFFLINE) as src:
        pkt = src.read()
        assert pkt is not None
        assert not pkt.frame.flags.writeable
        with pytest.raises(ValueError, match="read-only"):
            pkt.frame[0, 0, 0] = 255
        # Reference JPEG capture still succeeds on the read-only frame.
        jpg = src.capture_reference_jpeg()
        assert jpg.startswith(b"\xff\xd8")

    with VideoFileSource(
        video_path,
        source_id="cam-ro-rt",
        mode=IngestMode.REALTIME_LOOP,
        target_fps=60.0,
        max_loops=2,
    ) as src:
        pkt = src.read(timeout_s=1.0)
        assert pkt is not None
        assert not pkt.frame.flags.writeable
        with pytest.raises(ValueError, match="read-only"):
            pkt.frame[0, 0, 0] = 255
        jpg = src.capture_reference_jpeg()
        assert jpg.startswith(b"\xff\xd8")


@pytest.mark.parametrize(
    ("max_loops", "expected_rewinds"),
    [(1, 0), (3, 2), (6, 5)],
)
def test_exact_loop_count_matches_actual_eof_rewinds(
    tmp_path: Path,
    max_loops: int,
    expected_rewinds: int,
) -> None:
    video_path = _create_synthetic_mp4(tmp_path / f"loops_{max_loops}.mp4", fps=30.0, num_frames=6)
    with VideoFileSource(
        video_path,
        source_id=f"cam-loops-{max_loops}",
        mode=IngestMode.REALTIME_LOOP,
        target_fps=120.0,
        max_loops=max_loops,
    ) as src:
        while src.read(timeout_s=1.0) is not None:
            pass
        assert src.health().loop_count == expected_rewinds


def test_realtime_loop_five_plus_wraps_no_stalls_and_no_memory_leak(tmp_path: Path) -> None:
    video_path = _create_synthetic_mp4(
        tmp_path / "loop_test.mp4",
        width=640,
        height=360,
        fps=30.0,
        num_frames=10,
    )

    gc.collect()
    tracemalloc.start()
    try:
        src = VideoFileSource(
            video_path,
            source_id="cam-loop-1",
            mode=IngestMode.REALTIME_LOOP,
            target_fps=60.0,
            max_loops=6,
        )
        inter_read_gaps_ms: list[float] = []
        frame_ages_ms: list[float] = []
        seen_indices: list[int] = []
        prev_read_perf: float | None = None
        baseline_heap_bytes: int | None = None

        with src:
            while True:
                pkt = src.read(timeout_s=1.0)
                if pkt is None:
                    break
                now = time.perf_counter()
                frame_ages_ms.append((now - pkt.capture_perf_s) * 1000.0)
                if prev_read_perf is not None:
                    inter_read_gaps_ms.append((now - prev_read_perf) * 1000.0)
                prev_read_perf = now
                seen_indices.append(pkt.frame_idx)

                if len(seen_indices) == 10 and baseline_heap_bytes is None:
                    gc.collect()
                    baseline_heap_bytes, _ = tracemalloc.get_traced_memory()

            final_health = src.health()

        gc.collect()
        end_heap_bytes, _ = tracemalloc.get_traced_memory()
    finally:
        tracemalloc.stop()

    assert final_health.loop_count == 5
    assert final_health.state is SourceState.ONLINE
    assert len(seen_indices) >= 30
    assert seen_indices == sorted(seen_indices)
    assert len(set(seen_indices)) == len(seen_indices)

    # Zero EOF-wrap stalls: max inter-read gap remains tightly bounded.
    assert max(inter_read_gaps_ms) < 350.0
    # Single-slot frame latency stays bounded well below real-time budget.
    assert max(frame_ages_ms) < 200.0

    # Memory stability: heap growth after warmup across >=5 wraps stays negligible (< 5 MB).
    assert baseline_heap_bytes is not None
    heap_growth_mb = (end_heap_bytes - baseline_heap_bytes) / (1024 * 1024)
    assert heap_growth_mb < 5.0


def test_realtime_loop_single_slot_dropper_bounds_latency_under_slow_consumer(
    tmp_path: Path,
) -> None:
    video_path = _create_synthetic_mp4(
        tmp_path / "slow_consumer.mp4",
        width=640,
        height=360,
        fps=30.0,
        num_frames=12,
    )

    frame_ages_ms: list[float] = []
    indices: list[int] = []

    with VideoFileSource(
        video_path,
        source_id="cam-slow-1",
        mode=IngestMode.REALTIME_LOOP,
        target_fps=60.0,
        max_loops=5,
    ) as src:
        for _ in range(15):
            pkt = src.read(timeout_s=1.0)
            if pkt is None:
                break
            age_ms = (time.perf_counter() - pkt.capture_perf_s) * 1000.0
            frame_ages_ms.append(age_ms)
            indices.append(pkt.frame_idx)
            # Simulate ~20 FPS AI inference slower than 60 FPS ingestion.
            time.sleep(0.05)

        health = src.health()

    assert len(indices) >= 10
    assert health.frames_dropped > 0
    # Frame indices must skip ahead because unread frames were dropped rather than queued.
    assert any((b - a) > 1 for a, b in zip(indices, indices[1:], strict=False))
    # Latest-frame age remains bounded instead of growing linearly over time.
    assert max(frame_ages_ms) < 150.0


def test_concurrent_offline_read_and_close_is_thread_safe(tmp_path: Path) -> None:
    video_path = _create_synthetic_mp4(tmp_path / "concurrent_off.mp4", fps=30.0, num_frames=40)

    for _ in range(5):
        src = VideoFileSource(video_path, source_id="cam-conc-off", mode=IngestMode.OFFLINE)
        src.open()
        errors: list[BaseException] = []

        def _reader(
            source: VideoFileSource = src,
            errs: list[BaseException] = errors,
        ) -> None:
            try:
                while source.read() is not None:
                    pass
            except BaseException as exc:  # pragma: no cover - must never happen
                errs.append(exc)

        def _closer(
            source: VideoFileSource = src,
            errs: list[BaseException] = errors,
        ) -> None:
            try:
                time.sleep(0.002)
                source.close()
            except BaseException as exc:  # pragma: no cover - must never happen
                errs.append(exc)

        t_read = threading.Thread(target=_reader)
        t_close = threading.Thread(target=_closer)
        t_read.start()
        t_close.start()
        t_read.join(timeout=3.0)
        t_close.join(timeout=3.0)

        assert not t_read.is_alive()
        assert not t_close.is_alive()
        assert errors == []
        assert src.health().state is SourceState.OFFLINE
        assert src.read() is None


def test_realtime_close_prevents_post_close_state_or_buffer_mutation(tmp_path: Path) -> None:
    video_path = _create_synthetic_mp4(tmp_path / "shutdown.mp4", fps=30.0, num_frames=20)
    src = VideoFileSource(
        video_path,
        source_id="cam-shutdown",
        mode=IngestMode.REALTIME_LOOP,
        target_fps=120.0,
    )

    for _ in range(5):
        src.open()
        pkt = src.read(timeout_s=1.0)
        assert pkt is not None
        src.close()

        # Worker thread must have exited and never mutate buffers or flip state back to ONLINE.
        time.sleep(0.03)
        assert src.health().state is SourceState.OFFLINE
        assert src._latest_packet is None
        assert src._last_frame is None
        assert src._thread is None
        assert src.read(timeout_s=0.05) is None


def test_reopen_after_close_uses_fresh_stop_event_and_guards_live_prior_thread(
    tmp_path: Path,
) -> None:
    video_path = _create_synthetic_mp4(tmp_path / "reopen.mp4", fps=30.0, num_frames=10)
    src = VideoFileSource(
        video_path,
        source_id="cam-reopen",
        mode=IngestMode.REALTIME_LOOP,
        target_fps=60.0,
    )

    src.open()
    first_stop_event = src._stop_event
    first_pkt = src.read(timeout_s=1.0)
    assert first_pkt is not None
    src.close()
    assert first_stop_event is not None and first_stop_event.is_set()

    # Re-opening must create a fresh stop_event and cleanly emit frames starting from index 0.
    src.open()
    second_stop_event = src._stop_event
    assert second_stop_event is not None
    assert second_stop_event is not first_stop_event
    assert not second_stop_event.is_set()
    second_pkt = src.read(timeout_s=1.0)
    assert second_pkt is not None
    assert second_pkt.frame_idx == 0
    src.close()

    # If a prior thread refuses to exit within join timeout, open() must raise rather than
    # starting a second concurrent reader.
    blocker = threading.Event()
    stuck_thread = threading.Thread(target=blocker.wait, daemon=True)
    stuck_thread.start()
    try:
        src._thread = stuck_thread
        src._stop_event = threading.Event()
        # Patch join to avoid waiting 2 full seconds in the unit test.
        stuck_thread.join = lambda timeout=None: None  # type: ignore[method-assign]
        with pytest.raises(RuntimeError, match="still running"):
            src.open()
    finally:
        blocker.set()
        threading.Thread.join(stuck_thread, timeout=1.0)
        src._thread = None
        src._stop_event = None


def test_open_exception_rollback_releases_capture_and_marks_failed(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    video_path = _create_synthetic_mp4(tmp_path / "rollback.mp4", fps=30.0, num_frames=5)

    # Case 1: cap.get() raises during open() -> cap.release() must be called and state FAILED.
    fake_cap_get_err = MagicMock()
    fake_cap_get_err.isOpened.return_value = True
    fake_cap_get_err.get.side_effect = RuntimeError("broken decoder property")

    src1 = VideoFileSource(video_path, source_id="cam-err-get", mode=IngestMode.OFFLINE)
    monkeypatch.setattr(src1, "_open_capture", lambda: fake_cap_get_err)
    with pytest.raises(RuntimeError, match="broken decoder property"):
        src1.open()
    fake_cap_get_err.release.assert_called_once()
    assert src1.health().state is SourceState.FAILED
    assert src1._cap is None
    assert not src1._is_open

    # Case 2: Thread.start() raises in REALTIME_LOOP -> rollback cap, flags, buffers, state FAILED.
    fake_cap_thread_err = MagicMock()
    fake_cap_thread_err.isOpened.return_value = True
    fake_cap_thread_err.get.return_value = 30.0
    fake_cap_thread_err.read.return_value = (True, np.zeros((64, 64, 3), dtype=np.uint8))

    src2 = VideoFileSource(video_path, source_id="cam-err-thread", mode=IngestMode.REALTIME_LOOP)
    monkeypatch.setattr(src2, "_open_capture", lambda: fake_cap_thread_err)

    def _failing_start(self_thread: threading.Thread) -> None:
        raise RuntimeError("cannot spawn worker thread")

    monkeypatch.setattr(video_file_source_module.threading.Thread, "start", _failing_start)
    with pytest.raises(RuntimeError, match="cannot spawn worker thread"):
        src2.open()
    fake_cap_thread_err.release.assert_called_once()
    assert src2.health().state is SourceState.FAILED
    assert src2._cap is None
    assert src2._thread is None
    assert src2._stop_event is None
    assert src2._last_frame is None
    assert src2._prefetched_first_frame is None
    assert not src2._is_open


def test_capture_reference_jpeg_enforces_720p_cap_and_mvp_c13(tmp_path: Path) -> None:
    hd_path = _create_synthetic_mp4(
        tmp_path / "full_hd.mp4",
        width=1920,
        height=1080,
        fps=30.0,
        num_frames=5,
    )
    small_path = _create_synthetic_mp4(
        tmp_path / "small.mp4",
        width=640,
        height=360,
        fps=30.0,
        num_frames=5,
    )

    # 1. Closed source one-shot capture (no live stream opened) downscales 1920x1080 -> 1280x720.
    hd_src = VideoFileSource(hd_path, source_id="cam-hd", mode=IngestMode.OFFLINE)
    assert hd_src.health().state is SourceState.OFFLINE
    jpeg_bytes = hd_src.capture_reference_jpeg()
    assert hd_src.health().state is SourceState.OFFLINE
    assert jpeg_bytes.startswith(b"\xff\xd8")
    decoded = cv2.imdecode(np.frombuffer(jpeg_bytes, dtype=np.uint8), cv2.IMREAD_COLOR)
    assert decoded is not None
    h, w = decoded.shape[:2]
    assert w <= 1280 and h <= 720
    assert (w, h) == (1280, 720)

    # 2. Custom aspect-preserving cap (800x600 on 16:9 -> 800x450).
    custom_bytes = hd_src.capture_reference_jpeg(max_width=800, max_height=600, quality=80)
    custom_img = cv2.imdecode(np.frombuffer(custom_bytes, dtype=np.uint8), cv2.IMREAD_COLOR)
    assert custom_img is not None
    assert custom_img.shape[:2] == (450, 800)

    # 3. Smaller source while actively running in realtime_loop is NOT upscaled.
    with VideoFileSource(
        small_path,
        source_id="cam-small",
        mode=IngestMode.REALTIME_LOOP,
        target_fps=30.0,
    ) as small_src:
        pkt = small_src.read(timeout_s=1.0)
        assert pkt is not None
        ref_bytes = small_src.capture_reference_jpeg()
        ref_img = cv2.imdecode(np.frombuffer(ref_bytes, dtype=np.uint8), cv2.IMREAD_COLOR)
        assert ref_img is not None
        assert ref_img.shape[:2] == (360, 640)


def test_encode_reference_jpeg_validation() -> None:
    import inspect

    assert inspect.signature(encode_reference_jpeg).parameters["quality"].default == 80
    assert (
        inspect.signature(VideoFileSource.capture_reference_jpeg).parameters["quality"].default
        == 80
    )
    assert (
        inspect.signature(IFrameStream.capture_reference_jpeg).parameters["quality"].default == 80
    )

    empty = np.array([], dtype=np.uint8)
    with pytest.raises(ValueError, match="non-empty"):
        encode_reference_jpeg(empty)

    valid = np.zeros((100, 100, 3), dtype=np.uint8)
    with pytest.raises(ValueError, match="quality"):
        encode_reference_jpeg(valid, quality=101)
    with pytest.raises(ValueError, match="max_width"):
        encode_reference_jpeg(valid, max_width=0)


def test_health_transitions_on_missing_and_corrupt_files(tmp_path: Path) -> None:
    missing_src = VideoFileSource(tmp_path / "does_not_exist.mp4", source_id="cam-missing")
    with pytest.raises(FileNotFoundError):
        missing_src.open()
    health = missing_src.health()
    assert health.state is SourceState.FAILED
    assert health.last_error is not None

    corrupt_path = tmp_path / "corrupt.mp4"
    corrupt_path.write_bytes(b"not a valid mp4 container")
    corrupt_src = VideoFileSource(corrupt_path, source_id="cam-corrupt")
    with pytest.raises(RuntimeError):
        corrupt_src.open()
    corrupt_health = corrupt_src.health()
    assert corrupt_health.state is SourceState.FAILED
    assert corrupt_health.last_error is not None
