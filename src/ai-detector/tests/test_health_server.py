"""Unit tests for the minimal GP1 ai-detector health server stub (#102)."""

from __future__ import annotations

import http.client
import json
import threading
from http import HTTPStatus
from http.server import ThreadingHTTPServer

import pytest
from ai_detector import health_server


@pytest.fixture()
def running_server():
    server = ThreadingHTTPServer(("127.0.0.1", 0), health_server.HealthHandler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield server.server_address
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)


def test_health_endpoint_returns_ok_json(running_server: tuple[str, int]) -> None:
    host, port = running_server
    conn = http.client.HTTPConnection(host, port, timeout=3)
    try:
        conn.request("GET", "/health")
        response = conn.getresponse()
        body = json.loads(response.read().decode("utf-8"))
        assert response.status == HTTPStatus.OK
        assert response.getheader("Content-Type") == "application/json"
        assert body == {"status": "ok", "service": "ai-detector"}
    finally:
        conn.close()


def test_unknown_path_returns_404(running_server: tuple[str, int]) -> None:
    host, port = running_server
    conn = http.client.HTTPConnection(host, port, timeout=3)
    try:
        conn.request("GET", "/does-not-exist")
        response = conn.getresponse()
        response.read()
        assert response.status == HTTPStatus.NOT_FOUND
    finally:
        conn.close()


def test_main_handles_keyboard_interrupt_and_closes(monkeypatch: pytest.MonkeyPatch) -> None:
    closed = False

    class DummyServer:
        def __init__(self, addr: tuple[str, int], handler: type) -> None:
            self.addr = addr
            self.handler = handler

        def serve_forever(self) -> None:
            raise KeyboardInterrupt

        def server_close(self) -> None:
            nonlocal closed
            closed = True

    monkeypatch.setenv("AI_PORT", "8123")
    monkeypatch.setattr(health_server, "ThreadingHTTPServer", DummyServer)

    health_server.main()
    assert closed is True
