namespace SafetyPlatform.Api.Data.Entities;

public sealed class Camera
{
    public required string CameraId { get; set; }
    public required string Name { get; set; }
    public required string SourceType { get; set; }
    public required string SourceUri { get; set; }
    public double FpsTarget { get; set; } = SchemaDefaults.DefaultFpsTarget;
    public string Status { get; set; } = CameraStatuses.Offline;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }

    public ICollection<Zone> Zones { get; set; } = [];
    public ICollection<SafetyEvent> Events { get; set; } = [];
}
