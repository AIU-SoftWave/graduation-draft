namespace SafetyPlatform.Api.Data.Entities;

public sealed class SafetyEvent
{
    public Guid EventId { get; set; }
    public required string EventType { get; set; }
    public DateTimeOffset Timestamp { get; set; }
    public required string CameraId { get; set; }
    public required string ZoneId { get; set; }
    public required string Source { get; set; }
    public required string SnapshotRef { get; set; }
    public DateTimeOffset ReceivedAt { get; set; }

    public Camera Camera { get; set; } = null!;
    public Zone Zone { get; set; } = null!;
    public EventTelemetry? Telemetry { get; set; }
}
