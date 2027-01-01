"""Main entrypoint for the AI Detector service (Issue #131).

Wires the detection pipeline to the EventPublisher so that detected
safety events are emitted to the backend with offline-safe buffering.
"""

from __future__ import annotations

import logging
import os
import signal
import threading
from datetime import UTC, datetime

from .ingest.video_file_source import VideoFileSource, IngestMode, encode_reference_jpeg
from .publisher.alert_envelope import AlertEnvelope
from .publisher.buffer_manager import BufferManager
from .publisher.event_publisher import EventPublisher

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(name)s %(levelname)s %(message)s",
)
logger = logging.getLogger("ai_detector")


def main() -> None:
    """Boot the AI detector service: detect events and publish them."""
    db_path = os.environ.get("BUFFER_DB_PATH", "/data/buffer/retry_queue.sqlite")
    snapshot_dir = os.environ.get("BUFFER_SNAPSHOT_DIR", "/data/buffer/pending_snapshots")
    backend_url = os.environ.get("BACKEND_API_URL", "http://backend:8080")
    video_source = os.environ.get("VIDEO_SOURCE_PATH", "/data/videos/sample-fire.mp4")
    camera_id = os.environ.get("CAMERA_ID", "cam-1")

    publisher = EventPublisher(
        db_path=db_path,
        snapshot_dir=snapshot_dir,
        backend_url=backend_url,
    )
    publisher.start()
    logger.info("EventPublisher started, pending_count=%d", publisher.pending_count())

    stop = threading.Event()

    def handle_signal(signum, frame):
        logger.info("Received signal %s, shutting down...", signum)
        stop.set()

    signal.signal(signal.SIGTERM, handle_signal)
    signal.signal(signal.SIGINT, handle_signal)

    try:
        with VideoFileSource(
            video_path=video_source,
            source_id=camera_id,
            mode=IngestMode.REALTIME_LOOP,
        ) as source:
            source.open()
            logger.info("Video source opened: %s", video_source)

            while not stop.is_set():
                packet = source.read(timeout_s=1.0)
                if packet is None:
                    continue

                # Encode frame as JPEG snapshot for the alert evidence
                snapshot_jpeg = encode_reference_jpeg(packet.frame)

                alert = AlertEnvelope(
                    event_id=f"{camera_id}-{packet.frame_idx}",
                    event_type="fire",
                    timestamp_utc=packet.timestamp_utc,
                    camera_id=camera_id,
                    zone_id="zone-1",
                    source="edge-node-01/fire-rule-v1",
                    snapshot_jpeg=snapshot_jpeg,
                    trace_t0_ms=int(packet.capture_perf_s * 1000),
                )
                publisher.emit(alert)

    except KeyboardInterrupt:
        pass
    finally:
        publisher.close()
        logger.info("AI detector service stopped")


if __name__ == "__main__":
    main()