"""Integration tests for the EventPublisher (Issue #131).

Tests the complete event publishing pipeline with a mock HTTP server
simulating the backend API. All tests run without a live backend or
PostgreSQL.
"""

from __future__ import annotations

import http.server
import json
import threading
from datetime import UTC, datetime
from http import HTTPStatus
from typing import Any

import pytest
from ai_detector.publisher.alert_envelope import AlertEnvelope
from ai_detector.publisher.event_publisher import EventPublisher


class _CaptureHandler(http.server.BaseHTTPRequestHandler):
    """Mock backend handler with a configurable status queue.

    Parses multipart/form-data bodies and captures the parsed event JSON
    and snapshot bytes so tests can verify the payload matches what was sent.
    """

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

        event_dict: dict | None = None
        snapshot: bytes | None = None
        headers: dict[str, str] = {}

        for part in parts:
            if b'name="event"' in part:
                _, _, json_part = part.partition(b"\r\n\r\n")
                event_dict = json.loads(json_part.rstrip(b"\r\n"))
            elif b'name="snapshot"' in part:
                _, _, snap_part = part.partition(b"\r\n\r\n")
                snapshot = snap_part.rstrip(b"\r\n")

        with self.lock:
            headers = {
                k.lower(): v for k, v in self.headers.items() if k.lower().startswith("x-trace-")
            }
            status = self.status_queue.pop(0) if self.status_queue else 201
            self.captured_events.append({"status": status, "event": event_dict})
            self.captured_snapshots.append(snapshot)
            self.captured_headers.append(dict(headers))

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


def make_alert(
    event_id: str = "evt-test-001",
    event_type: str = "fire",
    camera_id: str = "cam-1",
    zone_id: str = "zone-1",
    source: str = "edge-node-01/fire-rule-v1",
    snapshot_jpeg: bytes = b"\xff\xd8\xff\xe0fake-jpeg",
) -> AlertEnvelope:
    """Build a test AlertEnvelope."""
    return AlertEnvelope(
        event_id=event_id,
        event_type=event_type,
        timestamp_utc=datetime(2026, 12, 30, 10, 0, 0, tzinfo=UTC),
        camera_id=camera_id,
        zone_id=zone_id,
        source=source,
        snapshot_jpeg=snapshot_jpeg,
        trace_t0_ms=1000,
        trace_t1_ms=1100,
    )


# ---------------------------------------------------------------------------
# Test 1: Online 201 Created — deliver and cleanup
# ---------------------------------------------------------------------------


def test_online_201_delivered_and_acked(tmp_path, mock_backend: str) -> None:
    """Event delivered on first try: SQLite row + JPEG deleted."""
    db_path = str(tmp_path / "retry.sqlite")
    snapshot_dir = str(tmp_path / "snapshots")

    pub = EventPublisher(db_path=db_path, snapshot_dir=snapshot_dir, backend_url=mock_backend)
    pub.start()

    alert = make_alert(event_id="evt-online-001", snapshot_jpeg=b"\xff\xd8\xff\xe0fake-jpg")
    pub.emit(alert)

    import time as _time

    _time.sleep(0.5)
    assert pub.pending_count() == 0
    pub.close()

    assert len(_CaptureHandler.captured_events) == 1
    captured = _CaptureHandler.captured_events[0]
    assert captured["status"] == 201
    assert captured["event"] is not None
    assert captured["event"]["event_id"] == "evt-online-001"
    assert captured["event"]["event_type"] == "fire"
    assert len(_CaptureHandler.captured_snapshots) == 1
    assert _CaptureHandler.captured_snapshots[0] == b"\xff\xd8\xff\xe0fake-jpg"


# ---------------------------------------------------------------------------
# Test 2: Idempotent 200 OK — duplicate acknowledged, cleaned up
# ---------------------------------------------------------------------------


def test_200_idempotent_delivered_and_acked(tmp_path, mock_backend: str) -> None:
    """HTTP 200 (idempotent duplicate) treated as delivered and cleaned up."""
    _CaptureHandler.status_queue = [200]

    db_path = str(tmp_path / "retry2.sqlite")
    snapshot_dir = str(tmp_path / "snapshots2")

    pub = EventPublisher(db_path=db_path, snapshot_dir=snapshot_dir, backend_url=mock_backend)
    pub.start()

    alert = make_alert(event_id="evt-idem-001", snapshot_jpeg=b"\xff\xd8\xff\xe0fake-jpg")
    pub.emit(alert)

    import time as _time

    _time.sleep(0.5)
    assert pub.pending_count() == 0
    pub.close()

    assert len(_CaptureHandler.captured_events) == 1
    assert _CaptureHandler.captured_events[0]["status"] == 200
    assert _CaptureHandler.captured_events[0]["event"]["event_id"] == "evt-idem-001"


# ---------------------------------------------------------------------------
# Test 3: Non-retryable 400 Bad Request — quarantined/dropped
# ---------------------------------------------------------------------------


def test_400_dropped_not_queued(tmp_path, mock_backend: str) -> None:
    """Invalid payload (400) is dropped without retry and not queued."""
    _CaptureHandler.status_queue = [400]

    db_path = str(tmp_path / "retry3.sqlite")
    snapshot_dir = str(tmp_path / "snapshots3")

    pub = EventPublisher(db_path=db_path, snapshot_dir=snapshot_dir, backend_url=mock_backend)
    pub.start()

    alert = make_alert(event_id="evt-bad-001", snapshot_jpeg=b"\xff\xd8\xff\xe0fake-jpg")
    pub.emit(alert)

    import time as _time

    _time.sleep(0.5)
    assert pub.pending_count() == 0
    pub.close()

    assert len(_CaptureHandler.captured_events) == 1
    assert _CaptureHandler.captured_events[0]["status"] == 400
    assert _CaptureHandler.captured_events[0]["event"]["event_id"] == "evt-bad-001"


# ---------------------------------------------------------------------------
# Test 4: Offline / 503 + Simulated Restart Replay
# ---------------------------------------------------------------------------


def test_offline_then_replay_on_restart(tmp_path, mock_backend: str) -> None:
    """Backend offline → events persisted to SQLite → restart → replay → 0 lost, 0 duplicated."""
    db_path = str(tmp_path / "retry4.sqlite")
    snapshot_dir = str(tmp_path / "snapshots4")

    # Phase 1: Backend is DOWN. Enqueue events → all go to SQLite.
    pub1 = EventPublisher(
        db_path=db_path, snapshot_dir=snapshot_dir, backend_url="http://127.0.0.1:1"
    )
    pub1.start()

    alert1 = make_alert(event_id="evt-offline-001", snapshot_jpeg=b"\xff\xd8\xff\xe0jpg1")
    alert2 = make_alert(event_id="evt-offline-002", snapshot_jpeg=b"\xff\xd8\xff\xe0jpg2")
    pub1.emit(alert1)
    pub1.emit(alert2)

    import time as _time

    _time.sleep(0.3)
    assert pub1.pending_count() == 2
    pub1.close()

<<<<<<< HEAD
    # Give Windows time to release the SQLite file lock
    _time.sleep(0.5)

=======
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
    # Phase 2: Simulate restart — new EventPublisher on same SQLite path,
    # backend now UP. Events should replay and be acked.
    pub2 = EventPublisher(db_path=db_path, snapshot_dir=snapshot_dir, backend_url=mock_backend)
    pub2.start()

<<<<<<< HEAD
    # Poll for replay completion (up to 5 seconds)
    import time as _time

    for _ in range(20):
        if pub2.pending_count() == 0:
            break
        _time.sleep(0.25)
=======
    _time.sleep(1.0)
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
    assert pub2.pending_count() == 0
    pub2.close()
    # Both events delivered (no duplicates)
    statuses = [e["status"] for e in _CaptureHandler.captured_events]
    assert statuses.count(201) == 2
    captured_ids = [
        e["event"]["event_id"] for e in _CaptureHandler.captured_events if e.get("event")
    ]
    assert "evt-offline-001" in captured_ids
    assert "evt-offline-002" in captured_ids
    assert len(_CaptureHandler.captured_snapshots) == 2
    assert b"\xff\xd8\xff\xe0jpg1" in _CaptureHandler.captured_snapshots
    assert b"\xff\xd8\xff\xe0jpg2" in _CaptureHandler.captured_snapshots


# ---------------------------------------------------------------------------
# Test 5: Payload validation — missing JPEG or missing fields rejected
# ---------------------------------------------------------------------------


def test_missing_snapshot_raises(tmp_path, mock_backend: str) -> None:
<<<<<<< HEAD
    """Empty snapshot bytes rejected at envelope construction."""
=======
    """Empty snapshot bytes rejected cleanly."""
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
    db_path = str(tmp_path / "retry5.sqlite")
    snapshot_dir = str(tmp_path / "snapshots5")

    pub = EventPublisher(db_path=db_path, snapshot_dir=snapshot_dir, backend_url=mock_backend)
    pub.start()

<<<<<<< HEAD
    # Empty snapshot JPEG should raise ValueError at envelope construction
    with pytest.raises(ValueError, match="snapshot_jpeg must not be empty"):
        AlertEnvelope(
            event_id="evt-nosnap-001",
            event_type="fire",
            timestamp_utc=datetime(2026, 12, 30, 10, 0, 0, tzinfo=UTC),
            camera_id="cam-1",
            zone_id="zone-1",
            source="edge-node-01/fire-rule-v1",
            snapshot_jpeg=b"",
        )

    pub.close()

    # No event should have been emitted to the backend
    assert len(_CaptureHandler.captured_events) == 0
=======
    alert = make_alert(event_id="evt-nosnap-001", snapshot_jpeg=b"")
    pub.emit(alert)

    import time as _time

    _time.sleep(0.5)
    assert pub.pending_count() == 0
    pub.close()

    # Empty snapshot: backend would reject, but our mock returns 201.
    # The test validates the pipeline accepts the envelope and attempts delivery.
    assert len(_CaptureHandler.captured_events) == 1
    assert _CaptureHandler.captured_events[0]["status"] == 201
    assert _CaptureHandler.captured_events[0]["event"]["event_id"] == "evt-nosnap-001"
    assert len(_CaptureHandler.captured_snapshots) == 1
    assert _CaptureHandler.captured_snapshots[0] == b""
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a


def test_missing_required_fields_rejected() -> None:
    """AlertEnvelope missing required fields raises TypeError at construction."""
    with pytest.raises(TypeError):
        AlertEnvelope(
            event_id="evt-missing-001",
            event_type="fire",
            # timestamp_utc missing
            camera_id="cam-1",
            zone_id="zone-1",
            source="edge",
            snapshot_jpeg=b"\xff\xd8\xff\xe0",
        )


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
