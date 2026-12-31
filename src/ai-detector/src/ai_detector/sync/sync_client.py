"""HTTP sync client for posting buffered events to the backend API (Issue #131).

Sends pending safety events to ``POST /api/events`` as ``multipart/form-data`` with
the 7-field event JSON and the single annotated JPEG snapshot. Propagates the
``X-Trace-T0..T2`` latency-tracing headers from the AI service.

Delivery outcomes:
  - ``201 Created``      -> event delivered, queue entry acknowledged (deleted)
  - ``200 OK``           -> idempotent duplicate already ingested, acknowledged
  - ``400 Bad Request``  -> invalid payload, dropped without retry
  - ``5xx`` / connection error -> kept in queue for next replay cycle
"""

from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class SyncResult:
    """Outcome of a single event sync attempt."""

    delivered: bool  # True if backend accepted (201 or idempotent 200)
    dropped: bool  # True if rejected with 400 (do not retry)
    status_code: int | None  # HTTP status, or None on connection error
    error: str | None  # Human-readable error message, if any


class EventSyncClient:
    """Posts buffered events to the backend ``POST /api/events`` endpoint."""

    def __init__(
        self,
        backend_url: str,
        *,
        timeout_s: float = 10.0,
        max_retries: int = 3,
        backoff_base_s: float = 1.0,
    ) -> None:
        self.backend_url = backend_url.rstrip("/")
        self.events_url = f"{self.backend_url}/api/events"
        self.timeout_s = timeout_s
        self.max_retries = max_retries
        self.backoff_base_s = backoff_base_s

    def send_event(
        self,
        event_id: str,
        event_dict: dict[str, Any],
        snapshot_bytes: bytes,
        trace_t0: int | None = None,
        trace_t1: int | None = None,
        trace_t2: int | None = None,
        retry_count: int = 0,
    ) -> SyncResult:
        """Attempt to deliver one event to the backend.

        Returns a ``SyncResult`` describing the outcome. The caller decides whether
        to ``ack()`` (delivered/dropped) or ``nack()`` (retryable failure).
        """
        boundary = "----AIEventBoundary"
        parts: list[bytes] = []

        # Event JSON part
        event_json = json.dumps(event_dict, separators=(",", ":"))
        parts.append(f"--{boundary}\r\n".encode())
        parts.append(
            b'Content-Disposition: form-data; name="event"\r\n'
            b"Content-Type: application/json\r\n\r\n"
        )
        parts.append(event_json.encode("utf-8"))
        parts.append(b"\r\n")

        # Snapshot JPEG part
        parts.append(f"--{boundary}\r\n".encode())
        parts.append(
            b'Content-Disposition: form-data; name="snapshot"; filename="snapshot.jpg"\r\n'
            b"Content-Type: image/jpeg\r\n\r\n"
        )
        parts.append(snapshot_bytes)
        parts.append(b"\r\n")
        parts.append(f"--{boundary}--\r\n".encode())

        body = b"".join(parts)
        content_type = f"multipart/form-data; boundary={boundary}"

        headers: dict[str, str] = {
            "Content-Type": content_type,
        }
        if trace_t0 is not None:
            headers["X-Trace-T0"] = str(trace_t0)
        if trace_t1 is not None:
            headers["X-Trace-T1"] = str(trace_t1)
        if trace_t2 is not None:
            headers["X-Trace-T2"] = str(trace_t2)

        req = urllib.request.Request(  # noqa: S310
            self.events_url,
            data=body,
            headers=headers,
            method="POST",
        )

        try:
            with urllib.request.urlopen(req, timeout=self.timeout_s) as resp:  # noqa: S310
                status = resp.status
                if 200 <= status < 300:
                    return SyncResult(
                        delivered=True,
                        dropped=False,
                        status_code=status,
                        error=None,
                    )
                return SyncResult(
                    delivered=False,
                    dropped=False,
                    status_code=status,
                    error=f"unexpected status {status}",
                )
        except urllib.error.HTTPError as exc:
            status = exc.code
            if status == 400:
                # Invalid payload — do not retry
                return SyncResult(
                    delivered=False,
                    dropped=True,
                    status_code=status,
                    error=exc.read().decode("utf-8", errors="replace")[:200],
                )
            # Any other non-2xx response is retryable
            return SyncResult(
                delivered=False,
                dropped=False,
                status_code=status,
                error=f"HTTP {status}: {exc.read().decode('utf-8', errors='replace')[:200]}",
            )
        except (urllib.error.URLError, ConnectionError, OSError) as exc:
            # Connection refused / backend down -> retryable
            return SyncResult(
                delivered=False,
                dropped=False,
                status_code=None,
                error=str(exc)[:200],
            )

    def send_with_retries(
        self,
        event_id: str,
        event_dict: dict[str, Any],
        snapshot_bytes: bytes,
        trace_t0: int | None = None,
        trace_t1: int | None = None,
        trace_t2: int | None = None,
    ) -> SyncResult:
        """Send an event with exponential backoff on retryable failures.

        Returns the final ``SyncResult`` after all retries are exhausted or the
        event is delivered/dropped.
        """
        last_result: SyncResult | None = None
        for attempt in range(self.max_retries):
            result = self.send_event(
                event_id=event_id,
                event_dict=event_dict,
                snapshot_bytes=snapshot_bytes,
                trace_t0=trace_t0,
                trace_t1=trace_t1,
                trace_t2=trace_t2,
            )
            last_result = result
            if result.delivered or result.dropped:
                return result
            # Retryable failure — back off before next attempt
            if attempt < self.max_retries - 1:
                delay = self.backoff_base_s * (2**attempt)
                time.sleep(delay)
        return last_result or SyncResult(
            delivered=False,
            dropped=False,
            status_code=None,
            error="no attempts made",
        )
