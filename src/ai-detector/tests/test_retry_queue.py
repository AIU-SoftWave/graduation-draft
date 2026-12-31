"""Unit tests for the SQLite retry queue (Issue #131).

Covers enqueue, dequeue_all, ack, nack, count, and persistence across
re-opens (simulating container restart).
"""

from __future__ import annotations

import json

import pytest
from ai_detector.sync.retry_queue import RetryQueue


@pytest.fixture()
def queue_path(tmp_path) -> str:
    return str(tmp_path / "retry_queue.sqlite")


def test_enqueue_and_dequeue_all(queue_path: str) -> None:
    q = RetryQueue(queue_path)
    try:
        assert q.count() == 0
        row_id = q.enqueue(
            event_id="evt-001",
            event_dict={"event_type": "fire", "camera_id": "cam-1"},
            snapshot_bytes=b"\xff\xd8\xff\xe0",
            trace_t0=1000,
            trace_t1=1100,
            trace_t2=1200,
        )
        assert q.count() == 1
        rows = q.dequeue_all()
        assert len(rows) == 1
        assert rows[0]["id"] == row_id
        assert rows[0]["event_id"] == "evt-001"
        assert json.loads(rows[0]["event_json"]) == {
            "event_type": "fire",
            "camera_id": "cam-1",
        }
        assert rows[0]["snapshot_blob"] == b"\xff\xd8\xff\xe0"
        assert rows[0]["trace_t0"] == 1000
        assert rows[0]["trace_t1"] == 1100
        assert rows[0]["trace_t2"] == 1200
        assert rows[0]["attempts"] == 0
        assert rows[0]["last_error"] is None
    finally:
        q.close()


def test_ack_removes_row(queue_path: str) -> None:
    q = RetryQueue(queue_path)
    try:
        row_id = q.enqueue(
            event_id="evt-002",
            event_dict={"event_type": "fire"},
            snapshot_bytes=b"\xff\xd8\xff",
        )
        q.ack(row_id)
        assert q.count() == 0
        assert q.dequeue_all() == []
    finally:
        q.close()


def test_nack_increments_attempts_and_keeps_row(queue_path: str) -> None:
    q = RetryQueue(queue_path)
    try:
        row_id = q.enqueue(
            event_id="evt-003",
            event_dict={"event_type": "fire"},
            snapshot_bytes=b"\xff\xd8\xff",
        )
        q.nack(row_id, "connection refused")
        assert q.count() == 1
        rows = q.dequeue_all()
        assert rows[0]["attempts"] == 1
        assert rows[0]["last_error"] == "connection refused"
    finally:
        q.close()


def test_persists_across_reopen(queue_path: str) -> None:
    # Simulate container restart by closing and reopening the queue
    q1 = RetryQueue(queue_path)
    row_id = q1.enqueue(
        event_id="evt-persist",
        event_dict={"event_type": "fire"},
        snapshot_bytes=b"\xff\xd8\xff",
    )
    q1.close()

    q2 = RetryQueue(queue_path)
    try:
        assert q2.count() == 1
        rows = q2.dequeue_all()
        assert rows[0]["id"] == row_id
        assert rows[0]["event_id"] == "evt-persist"
    finally:
        q2.close()


def test_ordering_by_created_at(queue_path: str) -> None:
    q = RetryQueue(queue_path)
    try:
        for i in range(5):
            q.enqueue(
                event_id=f"evt-{i:03d}",
                event_dict={"seq": i},
                snapshot_bytes=b"\xff\xd8\xff",
            )
        rows = q.dequeue_all()
        assert [r["event_id"] for r in rows] == [f"evt-{i:03d}" for i in range(5)]
    finally:
        q.close()
