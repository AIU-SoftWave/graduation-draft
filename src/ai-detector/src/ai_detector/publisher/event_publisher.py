"""EventPublisher service for Issue #131.

Implements IAlertEmit. Orchestrates the SQLite retry buffer and HTTP sync
client to deliver safety events to the backend with offline-safe buffering.
<<<<<<< HEAD

Write-ahead durability: events are persisted to SQLite BEFORE dispatch.
If the backend is unreachable, the event survives in SQLite and is
replayed on the background thread or after a restart.
=======
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
"""

from __future__ import annotations

import json
import threading
from collections.abc import Callable

from .alert_envelope import AlertEnvelope
from .http_event_sync_client import HttpEventSyncClient
from .i_alert_emit import IAlertEmit
from .sqlite_alert_buffer import SqliteAlertBuffer


class EventPublisher(IAlertEmit):
    """Event publisher with offline-safe retry buffering.

<<<<<<< HEAD
    Accepts AlertEnvelope objects from the pipeline, persists them to the
    SQLite buffer first, then attempts immediate delivery to the backend.
    On failure, the event stays queued for background replay.
=======
    Accepts AlertEnvelope objects from the pipeline, attempts immediate
    delivery to the backend, and falls back to persistent SQLite storage
    on failure. A background replay thread retries pending events until
    connectivity is restored.
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
    """

    def __init__(
        self,
        db_path: str = "/data/buffer/retry_queue.sqlite",
        snapshot_dir: str = "/data/buffer/pending_snapshots",
        backend_url: str = "http://backend:8080",
        replay_interval_s: float = 5.0,
        max_retries: int = 3,
    ) -> None:
        self.buffer = SqliteAlertBuffer(db_path, snapshot_dir)
        self.client = HttpEventSyncClient(
            backend_url,
            max_retries=max_retries,
        )
        self.replay_interval_s = replay_interval_s
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None
        self._lock = threading.Lock()
        self._on_event_delivered: Callable[[str], None] | None = None

    # ------------------------------------------------------------------
    # IAlertEmit implementation
    # ------------------------------------------------------------------

    def emit(
        self,
        alert: AlertEnvelope,
    ) -> None:
        """Accept a new detection event from the pipeline.

<<<<<<< HEAD
        Persists to SQLite first (write-ahead durability), then attempts
        immediate delivery to the backend. On any retryable failure, the
        event stays queued for background replay. A 400 (invalid payload)
        is dropped without queuing.
        """
        # Persist first (write-ahead durability), then dispatch.
        self.buffer.enqueue(alert)

=======
        Attempts immediate delivery to the backend. On any retryable
        failure, persists the event + JPEG snapshot to SQLite for later
        replay. A 400 (invalid payload) is dropped without queuing.
        """
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
        event_dict = alert.to_dict()
        snapshot_bytes = alert.snapshot_jpeg

        result = self.client.send_with_retries(
            alert_envelope_dict=event_dict,
            snapshot_bytes=snapshot_bytes,
            trace_t0_ms=alert.trace_t0_ms,
            trace_t1_ms=alert.trace_t1_ms,
        )

        if result.delivered or result.dropped:
<<<<<<< HEAD
            self.buffer.mark_delivered(alert.event_id)
=======
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
            if result.delivered and self._on_event_delivered is not None:
                self._on_event_delivered(alert.event_id)
            return

<<<<<<< HEAD
        # Retryable failure — event stays in SQLite buffer for replay.
        # Don't increment attempts here; leave next_retry_ms as set by enqueue
        # (now) so replay_pending() picks it up immediately on the next cycle.
        # Backoff is applied in replay_pending() via increment_attempts().
        pass
=======
        # Retryable failure — persist to SQLite + disk for replay
        self.buffer.enqueue(alert)
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a

    def pending_count(self) -> int:
        """Return the number of events currently waiting in the retry queue."""
        return self.buffer.pending_count()

    def start(self) -> None:
        """Start the background replay thread.

        Replays all pending events from SQLite on startup, then continues
        retrying at the configured interval.
        """
        self._stop.clear()
        # Initial replay on startup (covers events from before a restart)
        self.replay_pending()
        self._thread = threading.Thread(target=self._replay_loop, daemon=True, name="buffer-replay")
        self._thread.start()

    def close(self) -> None:
        """Stop the replay thread and close the SQLite connection."""
        self._stop.set()
        if self._thread is not None and self._thread.is_alive():
            self._thread.join(timeout=5.0)
        self.buffer.close()

    # ------------------------------------------------------------------
    # Internal
    # ------------------------------------------------------------------

    def set_on_delivered(self, callback: Callable[[str], None]) -> None:
        """Register an optional callback invoked with event_id on delivery."""
        self._on_event_delivered = callback

    def _replay_loop(self) -> None:
        while not self._stop.is_set():
            self._stop.wait(self.replay_interval_s)
            if self._stop.is_set():
                break
            self.replay_pending()

    def replay_pending(self) -> dict[str, int]:
        """Replay all events currently in the SQLite queue.

        Returns a summary dict: {"delivered": N, "dropped": N, "remaining": N}.
<<<<<<< HEAD
        Events delivered (201/200/409) are acknowledged (deleted). Events dropped
        (400) are also acknowledged. Events still failing remain queued with
        incremented attempt count and backoff.
=======
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
        """
        pending = self.buffer.peek_pending()
        summary = {"delivered": 0, "dropped": 0, "remaining": 0}

        for row in pending:
            event_id = row["event_id"]
            event_dict = json.loads(row["event_json"])
            snapshot_path = row["snapshot_path"]

            # Read JPEG from disk
            try:
                with open(snapshot_path, "rb") as f:
                    snapshot_bytes = f.read()
            except OSError:
                # JPEG file missing — quarantine
                self.buffer.mark_failed_permanent(event_id, "snapshot file missing")
                summary["dropped"] += 1
                continue

            result = self.client.send_event(
                alert_envelope_dict=event_dict,
                snapshot_bytes=snapshot_bytes,
                trace_t0_ms=row["trace_t0_ms"],
                trace_t1_ms=row["trace_t1_ms"],
            )

            if result.delivered:
                self.buffer.mark_delivered(event_id)
                summary["delivered"] += 1
                if self._on_event_delivered is not None:
                    self._on_event_delivered(event_id)
            elif result.dropped:
                # 400 — invalid payload, do not retry
                self.buffer.mark_failed_permanent(event_id, result.error or "HTTP 400")
                summary["dropped"] += 1
            else:
                # Still retryable — increment attempts, keep row in queue
<<<<<<< HEAD
                self.buffer.increment_attempts(event_id, result.error or "retryable failure")
                summary["remaining"] += 1

        return summary
=======
                self._increment_attempts(event_id, result.error or "retryable failure")
                summary["remaining"] += 1

        return summary

    def _increment_attempts(self, event_id: str, error: str) -> None:
        """Increment attempts counter for a retryable failure without deleting."""
        with self.buffer._lock:
            self.buffer._conn.execute(
                """
                UPDATE pending_events
                SET attempts = attempts + 1, last_error = ?
                WHERE event_id = ?
                """,
                (error, event_id),
            )
            self.buffer._conn.commit()
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
