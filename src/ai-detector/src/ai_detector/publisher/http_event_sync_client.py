"""HTTP sync client for posting buffered events to the backend API (Issue #131).

Sends pending safety events to POST /api/events as multipart/form-data with
the 7-field event JSON and the single annotated JPEG snapshot. Propagates the
X-Trace-T0..T2 latency-tracing headers.
"""

from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
<<<<<<< HEAD
import uuid
=======
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
from dataclasses import dataclass


@dataclass(frozen=True)
class SyncResult:
    """Outcome of a single event sync attempt."""

    delivered: bool  # True if backend accepted (201 or idempotent 200)
    dropped: bool  # True if rejected with 400 (do not retry)
    status_code: int | None  # HTTP status, or None on connection error
    error: str | None  # Human-readable error message, if any


class HttpEventSyncClient:
    """Posts buffered events to the backend POST /api/events endpoint."""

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
        alert_envelope_dict: dict,
        snapshot_bytes: bytes,
        trace_t0_ms: int | None = None,
        trace_t1_ms: int | None = None,
    ) -> SyncResult:
        """Attempt to deliver one event to the backend.

        Returns a SyncResult describing the outcome.
        """
<<<<<<< HEAD
        boundary = f"----AIEventBoundary{uuid.uuid4().hex}"
=======
        boundary = "----AIEventBoundary"
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
        parts: list[bytes] = []

        # Event JSON part
        event_json = json.dumps(alert_envelope_dict, separators=(",", ":"))
        parts.append(f"--{boundary}\r\n".encode())
        parts.append(
            b'Content-Disposition: form-data; name="event"\r\n'
            b"Content-Type: application/json\r\n\r\n"
        )
        parts.append(event_json.encode())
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

<<<<<<< HEAD
        # trace_t2 is the HTTP POST send timestamp - stamp it right before sending
=======
        # trace_t2_ms is the HTTP POST send time — refresh on every attempt
        # so delayed retries do not report an outdated send timestamp.
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
        trace_t2_ms = int(time.time() * 1000)

        headers: dict[str, str] = {"Content-Type": content_type}
        if trace_t0_ms is not None:
            headers["X-Trace-T0"] = str(trace_t0_ms)
        if trace_t1_ms is not None:
            headers["X-Trace-T1"] = str(trace_t1_ms)
        headers["X-Trace-T2"] = str(trace_t2_ms)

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
        alert_envelope_dict: dict,
        snapshot_bytes: bytes,
        trace_t0_ms: int | None = None,
        trace_t1_ms: int | None = None,
    ) -> SyncResult:
<<<<<<< HEAD
        """Send an event with exponential backoff on retryable failures.

        Returns the final SyncResult after all retries are exhausted or the
        event is delivered/dropped.
        """
=======
        """Send an event with exponential backoff on retryable failures."""
>>>>>>> 43e4cdda30653d2c6d74799a11b2b88425d5310a
        last_result: SyncResult | None = None
        for attempt in range(self.max_retries):
            result = self.send_event(
                alert_envelope_dict=alert_envelope_dict,
                snapshot_bytes=snapshot_bytes,
                trace_t0_ms=trace_t0_ms,
                trace_t1_ms=trace_t1_ms,
            )
            last_result = result
            if result.delivered or result.dropped:
                return result
            if attempt < self.max_retries - 1:
                delay = self.backoff_base_s * (2**attempt)
                time.sleep(delay)
        return last_result or SyncResult(
            delivered=False,
            dropped=False,
            status_code=None,
            error="no attempts made",
        )
