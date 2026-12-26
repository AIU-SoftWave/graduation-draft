"""Single-camera video ingestion abstractions and implementations."""

from ai.ingest.frame_source import FramePacket, FrameSource
from ai.ingest.health import HealthTracker, SourceHealth, SourceState
from ai.ingest.video_file_source import IngestMode, VideoFileSource, encode_reference_jpeg

__all__ = [
    "FramePacket",
    "FrameSource",
    "HealthTracker",
    "IngestMode",
    "SourceHealth",
    "SourceState",
    "VideoFileSource",
    "encode_reference_jpeg",
]
