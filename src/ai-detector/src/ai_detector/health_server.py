"""Minimal HTTP health stub for the GP1 ai-detector container (#102).

Replaced by the full Fire detection service entrypoint in #132.
"""

from __future__ import annotations

import json
import os
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class HealthHandler(BaseHTTPRequestHandler):
    """Serve GET /health for Docker Compose readiness probes."""

    def do_GET(self) -> None:
        if self.path != "/health":
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        payload = json.dumps({"status": "ok", "service": "ai-detector"}).encode("utf-8")
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def log_message(self, format: str, *args: object) -> None:
        """Keep container logs quiet during periodic health checks."""
        return


def main() -> None:
    port = int(os.environ.get("AI_PORT", "8000"))
    server = ThreadingHTTPServer(("0.0.0.0", port), HealthHandler)  # noqa: S104 - container listener
    try:
        server.serve_forever()  # NOSONAR - internal Docker-network health probe (not exposed to host)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
