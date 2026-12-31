"""Persistent SQLite retry queue for offline event buffering (Issue #131).

Stores pending safety events and their associated JPEG snapshots in a local SQLite
database so that no events are lost when the backend API is unreachable. On reconnect,
the sync worker replays all queued events in insertion order.

Schema:
    pending_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id TEXT NOT NULL,          -- canonical event UUID (for dedup logging)
        event_json TEXT NOT NULL,        -- serialized StandardEventIngest JSON
        snapshot_blob BLOB NOT NULL,     -- JPEG bytes (<=1280x720, Q80)
        trace_t0 INTEGER,                -- X-Trace-T0 header (ms)
        trace_t1 INTEGER,                -- X-Trace-T1 header (ms)
        trace_t2 INTEGER,                -- X-Trace-T2 header (ms)
        created_at REAL NOT NULL,        -- time.time() enqueue timestamp
        attempts INTEGER NOT NULL DEFAULT 0,
        last_error TEXT                  -- last failure message, NULL if never failed
    )
"""

from __future__ import annotations

import json
import sqlite3
import threading
import time
from pathlib import Path
from typing import Any


class RetryQueue:
    """Thread-safe SQLite-backed retry queue for pending events.

    Each row represents one event that could not be delivered to the backend.
    The snapshot JPEG is stored inline as a BLOB so the queue is self-contained
    and survives container restarts (the ``ai-buffer`` Docker volume persists it).
    """

    def __init__(self, db_path: str | Path) -> None:
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._conn = sqlite3.connect(str(self.db_path), check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        self._lock = threading.Lock()
        self._init_schema()

    def _init_schema(self) -> None:
        with self._lock:
            self._conn.execute(
                """
                CREATE TABLE IF NOT EXISTS pending_events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    event_id TEXT NOT NULL,
                    event_json TEXT NOT NULL,
                    snapshot_blob BLOB NOT NULL,
                    trace_t0 INTEGER,
                    trace_t1 INTEGER,
                    trace_t2 INTEGER,
                    created_at REAL NOT NULL,
                    attempts INTEGER NOT NULL DEFAULT 0,
                    last_error TEXT
                )
                """
            )
            self._conn.execute(
                "CREATE INDEX IF NOT EXISTS idx_pending_created_at "
                "ON pending_events(created_at ASC)"
            )
            self._conn.commit()

    def enqueue(
        self,
        event_id: str,
        event_dict: dict[str, Any],
        snapshot_bytes: bytes,
        trace_t0: int | None = None,
        trace_t1: int | None = None,
        trace_t2: int | None = None,
    ) -> int:
        """Insert a pending event into the queue.

        Returns the new row id.
        """
        payload = {
            "event_id": event_id,
            "event_json": json.dumps(event_dict, separators=(",", ":")),
            "snapshot_blob": sqlite3.Binary(snapshot_bytes),
            "trace_t0": trace_t0,
            "trace_t1": trace_t1,
            "trace_t2": trace_t2,
            "created_at": time.time(),
        }
        with self._lock:
            cur = self._conn.execute(
                """
                INSERT INTO pending_events
                    (event_id, event_json, snapshot_blob, trace_t0, trace_t1, trace_t2,
                     created_at, attempts, last_error)
                VALUES (:event_id, :event_json, :snapshot_blob, :trace_t0, :trace_t1,
                        :trace_t2, :created_at, 0, NULL)
                """,
                payload,
            )
            self._conn.commit()
            return cur.lastrowid

    def dequeue_all(self) -> list[dict[str, Any]]:
        """Return all pending events ordered by insertion time (oldest first).

        Each item includes: id, event_id, event_json, snapshot_blob, trace_t0/1/2,
        created_at, attempts, last_error. The caller is responsible for calling
        ``ack()`` on successful delivery or ``nack()`` on failure.
        """
        with self._lock:
            cur = self._conn.execute(
                """
                SELECT id, event_id, event_json, snapshot_blob, trace_t0, trace_t1,
                       trace_t2, created_at, attempts, last_error
                FROM pending_events
                ORDER BY created_at ASC, id ASC
                """
            )
            return [dict(row) for row in cur.fetchall()]

    def ack(self, row_id: int) -> None:
        """Delete a queue entry after successful delivery (HTTP 201 or idempotent 200)."""
        with self._lock:
            self._conn.execute(
                "DELETE FROM pending_events WHERE id = ?", (row_id,)
            )
            self._conn.commit()

    def nack(self, row_id: int, error: str) -> None:
        """Record a failed delivery attempt without deleting the row.

        The event stays in the queue for the next replay cycle. The error message is
        stored for debugging; the entry is never auto-deleted here — only ``ack()``
        removes rows.
        """
        with self._lock:
            self._conn.execute(
                """
                UPDATE pending_events
                SET attempts = attempts + 1, last_error = ?
                WHERE id = ?
                """,
                (error, row_id),
            )
            self._conn.commit()

    def count(self) -> int:
        """Return the number of pending events in the queue."""
        with self._lock:
            cur = self._conn.execute("SELECT COUNT(*) FROM pending_events")
            return cur.fetchone()[0]

    def close(self) -> None:
        """Close the SQLite connection."""
        with self._lock:
            self._conn.close()