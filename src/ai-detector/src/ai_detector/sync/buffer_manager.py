"""Offline retry buffer manager — orchestrates enqueue, sync, and replay (Issue #131).

Combines the persistent SQLite retry queue with the HTTP sync client. Provides:

- ``enqueue_event()`` — accept a new event from the detector pipeline, attempt
  immediate delivery, and fall back to SQLite persistence on failure.
- ``replay_pending()`` — replay all queued events (called on startup and
  periodically while running).
- ``start_replay_loop()`` / ``stop_replay_loop()`` — background thread that
  continuously retries pending events with backoff.

All persistence lives under ``BUFFER_DB_PATH`` (default ``/data/buffer/retry_queue.sqlite``),
which is mounted as the ``ai-buffer`` Docker volume in ``compose.yaml`` so it survives
container restarts.
"""

from __future__ import annotations

import json
import threading
from collections.abc import Callable
from pathlib import Path
from typing import Any

from .retry_queue import RetryQueue
from .sync_client import EventSyncClient, SyncResult


class BufferManager:
    """Manages the offline retry buffer and event sync lifecycle.

    Usage::

        mgr = BufferManager(db_path="/data/buffer/retry_queue.sqlite",
                            backend_url="http://backend:8080")
        mgr.start()  # begins background replay thread
        # ... detector pipeline calls mgr.enqueue_event(...) ...
        mgr.stop()
    """

    def __init__(
        self,
        db_path: str | Path = "/data/buffer/retry_queue.sqlite",
        backend_url: str = "http://backend:8080",
        replay_interval_s: float = 5.0,
        max_retries: int = 3,
    ) -> None:
        self.queue = RetryQueue(db_path)
        self.client = EventSyncClient(
            backend_url,
            max_retries=max_retries,
        )
        self.replay_interval_s = replay_interval_s
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None
        self._lock = threading.Lock()
        self._on_event_delivered: Callable[[str], None] | None = None

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    def start(self) -> None:
        """Start the background replay thread.

        On startup, immediately replays all pending events from SQLite, then
        continues retrying every ``replay_interval_s`` seconds until ``stop()``
        is called.
        """
        self._stop.clear()
        # Initial replay on startup (covers events from before a restart)
        self.replay_pending()
        self._thread = threading.Thread(target=self._replay_loop, daemon=True, name="buffer-replay")
        self._thread.start()

    def stop(self, timeout_s: float = 5.0) -> None:
        """Signal the replay thread to stop and wait for it to exit."""
        self._stop.set()
        if self._thread is not None and self._thread.is_alive():
            self._thread.join(timeout=timeout_s)
        self.queue.close()

    def _replay_loop(self) -> None:
        while not self._stop.is_set():
            self._stop.wait(self.replay_interval_s)
            if self._stop.is_set():
                break
            self.replay_pending()

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def set_on_delivered(self, callback: Callable[[str], None]) -> None:
        """Register an optional callback invoked with ``event_id`` on successful delivery."""
        self._on_event_delivered = callback

    def enqueue_event(
        self,
        event_id: str,
        event_dict: dict[str, Any],
        snapshot_bytes: bytes,
        trace_t0: int | None = None,
        trace_t1: int | None = None,
        trace_t2: int | None = None,
    ) -> SyncResult:
        """Accept a new event from the detector pipeline.

        Attempts immediate delivery to the backend. On any failure (connection
        error, 5xx, etc.), the event is persisted to SQLite for later replay.
        A ``400`` (invalid payload) is dropped without queuing.

        Returns the final ``SyncResult``.
        """
        result = self.client.send_with_retries(
            event_id=event_id,
            event_dict=event_dict,
            snapshot_bytes=snapshot_bytes,
            trace_t0=trace_t0,
            trace_t1=trace_t1,
            trace_t2=trace_t2,
        )

        if result.delivered or result.dropped:
            if result.delivered and self._on_event_delivered is not None:
                self._on_event_delivered(event_id)
            return result

        # Retryable failure — persist to SQLite for replay
        self.queue.enqueue(
            event_id=event_id,
            event_dict=event_dict,
            snapshot_bytes=snapshot_bytes,
            trace_t0=trace_t0,
            trace_t1=trace_t1,
            trace_t2=trace_t2,
        )
        return result

    def replay_pending(self) -> dict[str, int]:
        """Replay all events currently in the SQLite queue.

        Returns a summary dict: ``{"delivered": N, "dropped": N, "remaining": N}``.
        Events delivered (201/200/409) are acknowledged (deleted). Events dropped
        (400) are also acknowledged. Events still failing remain queued.
        """
        pending = self.queue.dequeue_all()
        summary = {"delivered": 0, "dropped": 0, "remaining": 0}

        for row in pending:
            row_id = row["id"]
            event_id = row["event_id"]
            event_dict = json.loads(row["event_json"])
            snapshot_bytes = row["snapshot_blob"]
            if isinstance(snapshot_bytes, memoryview):
                snapshot_bytes = bytes(snapshot_bytes)

            result = self.client.send_event(
                event_id=event_id,
                event_dict=event_dict,
                snapshot_bytes=snapshot_bytes,
                trace_t0=row["trace_t0"],
                trace_t1=row["trace_t1"],
                trace_t2=row["trace_t2"],
            )

            if result.delivered:
                self.queue.ack(row_id)
                summary["delivered"] += 1
                if self._on_event_delivered is not None:
                    self._on_event_delivered(event_id)
            elif result.dropped:
                # 400 — invalid payload, do not retry
                self.queue.ack(row_id)
                summary["dropped"] += 1
            else:
                # Still retryable — increment attempts, keep in queue
                self.queue.nack(row_id, result.error or "retryable failure")
                summary["remaining"] += 1

        return summary

    def pending_count(self) -> int:
        """Return the number of events currently waiting in the SQLite queue."""
        return self.queue.count()
