namespace SafetyPlatform.Api.Data.Entities;

public sealed class Zone
{
    public required string ZoneId { get; set; }
    public required string CameraId { get; set; }
    public required string Name { get; set; }
    public string RoiPolygon { get; set; } = SchemaDefaults.DefaultFullFrameRoiPolygon;
    public bool IsRestricted { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }

    public Camera Camera { get; set; } = null!;
    public ICollection<Rule> Rules { get; set; } = [];
    public ICollection<SafetyEvent> Events { get; set; } = [];
}
