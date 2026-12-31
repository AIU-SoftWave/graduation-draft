"""SQLite alert buffer (ILocalBuffer adapter) for Issue #131.

Persists event metadata in SQLite and the single JPEG snapshot as a file
on the AI Docker volume. Survives container restarts.
"""

from __future__ import annotations

import contextlib
import json
import sqlite3
import threading
import time
from pathlib import Path

from .alert_envelope import AlertEnvelope


class SqliteAlertBuffer:
    """SQLite-backed alert buffer with JPEG snapshots stored on disk.

    Schema:
        pending_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            event_id TEXT NOT NULL UNIQUE,
            event_json TEXT NOT NULL,
            snapshot_path TEXT NOT NULL,   -- path to JPEG file on disk
            trace_t0_ms INTEGER,
            trace_t1_ms INTEGER,
            created_at REAL NOT NULL,
            attempts INTEGER NOT NULL DEFAULT 0,
            last_error TEXT
        )
    """

    def __init__(self, db_path: str | Path, snapshot_dir: str | Path) -> None:
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self.snapshot_dir = Path(snapshot_dir)
        self.snapshot_dir.mkdir(parents=True, exist_ok=True)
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
                    event_id TEXT NOT NULL UNIQUE,
                    event_json TEXT NOT NULL,
                    snapshot_path TEXT NOT NULL,
                    trace_t0_ms INTEGER,
                    trace_t1_ms INTEGER,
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

    def enqueue(self, alert: AlertEnvelope) -> None:
        """Persist event JSON + JPEG snapshot to SQLite + disk."""
        snapshot_path = self.snapshot_dir / f"{alert.event_id}.jpg"
        with open(snapshot_path, "wb") as f:
            f.write(alert.snapshot_jpeg)

        payload = {
            "event_id": alert.event_id,
            "event_json": json.dumps(alert.to_dict(), separators=(",", ":")),
            "snapshot_path": str(snapshot_path),
            "trace_t0_ms": alert.trace_t0_ms,
            "trace_t1_ms": alert.trace_t1_ms,
            "created_at": time.time(),
        }
        with self._lock:
            self._conn.execute(
                """
                INSERT OR REPLACE INTO pending_events
                    (event_id, event_json, snapshot_path, trace_t0_ms,
                     trace_t1_ms, created_at, attempts, last_error)
                VALUES (:event_id, :event_json, :snapshot_path,
                        :trace_t0_ms, :trace_t1_ms, :created_at, 0, NULL)
                """,
                payload,
            )
            self._conn.commit()

    def peek_pending(self, limit: int = 100) -> list[dict]:
        """Return pending events ordered by creation time (oldest first)."""
        with self._lock:
            cur = self._conn.execute(
                """
                SELECT id, event_id, event_json, snapshot_path, trace_t0_ms,
                       trace_t1_ms, created_at, attempts, last_error
                FROM pending_events
                ORDER BY created_at ASC, id ASC
                LIMIT ?
                """,
                (limit,),
            )
            return [dict(row) for row in cur.fetchall()]

    def mark_delivered(self, event_id: str) -> None:
        """Delete SQLite row + JPEG file after successful delivery."""
        with self._lock:
            row = self._conn.execute(
                "SELECT snapshot_path FROM pending_events WHERE event_id = ?",
                (event_id,),
            ).fetchone()
            if row:
                snapshot_path = Path(row["snapshot_path"])
                with contextlib.suppress(OSError):
                    snapshot_path.unlink(missing_ok=True)
                self._conn.execute(
                    "DELETE FROM pending_events WHERE event_id = ?",
                    (event_id,),
                )
                self._conn.commit()

    def mark_failed_permanent(self, event_id: str, reason: str) -> None:
        """Mark an event as permanently failed (quarantined). Deletes row + JPEG."""
        with self._lock:
            row = self._conn.execute(
                "SELECT snapshot_path FROM pending_events WHERE event_id = ?",
                (event_id,),
            ).fetchone()
            if row:
                snapshot_path = Path(row["snapshot_path"])
                with contextlib.suppress(OSError):
                    snapshot_path.unlink(missing_ok=True)
                self._conn.execute(
                    "DELETE FROM pending_events WHERE event_id = ?",
                    (event_id,),
                )
                self._conn.commit()

    def pending_count(self) -> int:
        """Return the number of events waiting in the queue."""
        with self._lock:
            cur = self._conn.execute("SELECT COUNT(*) FROM pending_events")
            return cur.fetchone()[0]

    def close(self) -> None:
        """Close the SQLite connection."""
        with self._lock:
            self._conn.close()
