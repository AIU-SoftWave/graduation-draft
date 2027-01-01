"""Unit tests for the HTTP event sync client (Issue #131).

Uses a mock HTTP server (stdlib) to simulate backend responses:
  - 201 Created      -> delivered
  - 200 OK           -> idempotent duplicate, delivered
  - 400 Bad Request  -> dropped (no retry)
  - 503 Service Unavailable -> retryable
  - Connection refused -> retryable
"""

from __future__ import annotations

import http.server
import json
import threading
from http import HTTPStatus
from typing import Any

import pytest
from ai_detector.sync.sync_client import EventSyncClient


class _CaptureHandler(http.server.BaseHTTPRequestHandler):
    """Mock backend handler that captures requests and returns configurable status."""

    status_queue: list[int] = [201]
    captured_events: list[dict[str, Any]] = []
    captured_snapshots: list[bytes] = []
    captured_headers: list[dict[str, str]] = []
    lock: threading.Lock = threading.Lock()

    def do_POST(self) -> None:
        if self.path != "/api/events":
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        content_length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_length)

        content_type = self.headers.get("Content-Type", "")
        if not content_type.startswith("multipart/form-data"):
            self.send_error(HTTPStatus.BAD_REQUEST, "Expected multipart/form-data")
            return

        boundary = content_type.split("boundary=")[-1].encode()
        parts = body.split(b"--" + boundary)

        event_dict = None
        snapshot = None
        for part in parts:
            if b'name="event"' in part:
                _, _, json_part = part.partition(b"\r\n\r\n")
                event_dict = json.loads(json_part.rstrip(b"\r\n"))
            elif b'name="snapshot"' in part:
                _, _, snap_part = part.partition(b"\r\n\r\n")
                snapshot = snap_part.rstrip(b"\r\n")

        with self.lock:
            self.captured_events.append(event_dict)
            self.captured_snapshots.append(snapshot)
            self.captured_headers.append(dict(self.headers))
            status = self.status_queue.pop(0) if self.status_queue else 201

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(b'{"status":"ok"}')


@pytest.fixture()
def mock_backend(monkeypatch: pytest.MonkeyPatch):
    """Start a mock HTTP server on a random port and yield its base URL."""
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _CaptureHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    # Reset class state
    _CaptureHandler.status_queue = [201]
    _CaptureHandler.captured_events.clear()
    _CaptureHandler.captured_snapshots.clear()
    _CaptureHandler.captured_headers.clear()

    try:
        yield f"http://127.0.0.1:{port}"
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)


def test_delivery_returns_201_is_delivered(mock_backend: str) -> None:
    client = EventSyncClient(mock_backend, timeout_s=5.0)
    result = client.send_event(
        event_id="evt-001",
        event_dict={"event_type": "fire", "camera_id": "cam-1"},
        snapshot_bytes=b"\xff\xd8\xff\xe0",
        trace_t0=1000,
        trace_t1=1100,
        trace_t2=1200,
    )
    assert result.delivered is True
    assert result.dropped is False
    assert result.status_code == 201
    assert len(_CaptureHandler.captured_events) == 1
    assert _CaptureHandler.captured_events[0]["event_type"] == "fire"
    assert _CaptureHandler.captured_snapshots[0] == b"\xff\xd8\xff\xe0"
    assert _CaptureHandler.captured_headers[0]["X-Trace-T0"] == "1000"


def test_200_idempotent_is_delivered(mock_backend: str) -> None:
    _CaptureHandler.status_queue = [200]
    client = EventSyncClient(mock_backend, timeout_s=5.0)
    result = client.send_event(
        event_id="evt-002",
        event_dict={"event_type": "fire"},
        snapshot_bytes=b"\xff\xd8\xff",
    )
    assert result.delivered is True
    assert result.status_code == 200


def test_400_is_dropped_not_retried(mock_backend: str) -> None:
    _CaptureHandler.status_queue = [400]
    client = EventSyncClient(mock_backend, timeout_s=5.0, max_retries=3)
    result = client.send_with_retries(
        event_id="evt-003",
        event_dict={"event_type": "fire"},
        snapshot_bytes=b"\xff\xd8\xff",
    )
    assert result.delivered is False
    assert result.dropped is True
    assert result.status_code == 400


def test_connection_error_is_retryable(mock_backend: str) -> None:
    # Point at a dead port — connection refused
    client = EventSyncClient("http://127.0.0.1:1", timeout_s=2.0, max_retries=2, backoff_base_s=0.1)
    result = client.send_with_retries(
        event_id="evt-004",
        event_dict={"event_type": "fire"},
        snapshot_bytes=b"\xff\xd8\xff",
    )
    assert result.delivered is False
    assert result.dropped is False
    assert result.status_code is None
    assert result.error is not None


def test_5xx_is_retryable(mock_backend: str) -> None:
    _CaptureHandler.status_queue = [503, 503, 201]
    client = EventSyncClient(mock_backend, timeout_s=5.0, max_retries=3, backoff_base_s=0.01)
    result = client.send_with_retries(
        event_id="evt-005",
        event_dict={"event_type": "fire"},
        snapshot_bytes=b"\xff\xd8\xff",
    )
    assert result.delivered is True
    assert result.status_code == 201
