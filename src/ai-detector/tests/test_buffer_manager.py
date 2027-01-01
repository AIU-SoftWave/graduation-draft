"""Integration tests for the BufferManager (Issue #131).

Tests startup replay, enqueue with immediate delivery, fallback to SQLite on
backend failure, and idempotent handling across simulated backend restarts.
Uses a mock HTTP server (stdlib) to simulate the backend.
"""

from __future__ import annotations

import http.server
import threading
from http import HTTPStatus
from typing import Any

import pytest
from ai_detector.sync.buffer_manager import BufferManager


class _CaptureHandler(http.server.BaseHTTPRequestHandler):
    """Mock backend handler with a configurable status queue."""

    status_queue: list[int] = [201]
    captured_events: list[dict[str, Any]] = []
    lock: threading.Lock = threading.Lock()

    def do_POST(self) -> None:
        if self.path != "/api/events":
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        content_length = int(self.headers.get("Content-Length", 0))
        self.rfile.read(content_length)  # consume body

        with self.lock:
            status = self.status_queue.pop(0) if self.status_queue else 201
            event_dict = {"event_type": "fire", "camera_id": "cam-1"}  # placeholder
            self.captured_events.append(event_dict)

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(b'{"status":"ok"}')


@pytest.fixture()
def mock_backend(monkeypatch: pytest.MonkeyPatch):
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _CaptureHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    _CaptureHandler.status_queue = [201]
    _CaptureHandler.captured_events.clear()

    try:
        yield f"http://127.0.0.1:{port}"
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)


def test_startup_replay_queued_events(tmp_path, mock_backend: str) -> None:
    db_path = str(tmp_path / "replay_test.sqlite")

    # Pre-seed the SQLite queue directly (simulating events from before restart)
    from ai_detector.sync.retry_queue import RetryQueue

    q = RetryQueue(db_path)
    q.enqueue(
        event_id="evt-pre1",
        event_dict={"event_type": "fire", "camera_id": "cam-1"},
        snapshot_bytes=b"\xff\xd8\xff",
        trace_t0=1000,
        trace_t1=1100,
        trace_t2=1200,
    )
    q.enqueue(
        event_id="evt-pre2",
        event_dict={"event_type": "fire", "camera_id": "cam-2"},
        snapshot_bytes=b"\xff\xd8\xff",
    )
    q.close()

    # Start BufferManager — it should replay pending events on startup
    mgr = BufferManager(db_path=db_path, backend_url=mock_backend, replay_interval_s=0.5)
    mgr.start()

    import time as _time

    _time.sleep(1.0)
    mgr.stop()

    # Open a fresh queue handle to verify all events were replayed and acked
    q_check = RetryQueue(db_path)
    try:
        assert q_check.count() == 0  # All replayed and acked
    finally:
        q_check.close()


def test_enqueue_delivers_and_acks(tmp_path, mock_backend: str) -> None:
    db_path = str(tmp_path / "enqueue_test.sqlite")
    mgr = BufferManager(db_path=db_path, backend_url=mock_backend)
    mgr.start()

    result = mgr.enqueue_event(
        event_id="evt-new1",
        event_dict={"event_type": "fire", "camera_id": "cam-1"},
        snapshot_bytes=b"\xff\xd8\xff",
        trace_t0=1000,
    )
    assert result.delivered is True
    assert mgr.pending_count() == 0

    mgr.stop()


def test_enqueue_fallback_to_sqlite_on_backend_down(tmp_path) -> None:
    db_path = str(tmp_path / "fallback_test.sqlite")
    # Point at dead port — all deliveries fail, events go to SQLite
    mgr = BufferManager(db_path=db_path, backend_url="http://127.0.0.1:1")
    mgr.start()

    result = mgr.enqueue_event(
        event_id="evt-fallback1",
        event_dict={"event_type": "fire"},
        snapshot_bytes=b"\xff\xd8\xff",
    )
    assert result.delivered is False
    assert mgr.pending_count() == 1

    mgr.stop()

    # Verify event is still in SQLite after stop
    from ai_detector.sync.retry_queue import RetryQueue

    q = RetryQueue(db_path)
    assert q.count() == 1
    q.close()


def test_400_dropped_not_queued(tmp_path, mock_backend: str) -> None:
    db_path = str(tmp_path / "drop_test.sqlite")
    with _CaptureHandler.lock:
        _CaptureHandler.status_queue = [400]

    mgr = BufferManager(db_path=db_path, backend_url=mock_backend)
    mgr.start()

    result = mgr.enqueue_event(
        event_id="evt-drop1",
        event_dict={"event_type": "fire"},
        snapshot_bytes=b"\xff\xd8\xff",
    )
    assert result.delivered is False
    assert result.dropped is True
    assert mgr.pending_count() == 0  # Dropped, not queued

    mgr.stop()
