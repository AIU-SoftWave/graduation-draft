"""Single-camera video ingestion abstractions and implementations."""

from ai_detector.ingest.frame_source import FramePacket, IFrameStream
from ai_detector.ingest.health import HealthTracker, SourceHealth, SourceState
from ai_detector.ingest.video_file_source import (
    IngestMode,
    VideoFileSource,
    encode_reference_jpeg,
)

__all__ = [
    "FramePacket",
    "IFrameStream",
    "HealthTracker",
    "IngestMode",
    "SourceHealth",
    "SourceState",
    "VideoFileSource",
    "encode_reference_jpeg",
]
