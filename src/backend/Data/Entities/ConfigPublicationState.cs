namespace SafetyPlatform.Api.Data.Entities;

public sealed class ConfigPublicationState
{
    public int Id { get; set; } = 1;
    public int ConfigVersion { get; set; } = 1;
    public DateTimeOffset UpdatedAt { get; set; }
    public int? LastSyncedVersion { get; set; }
    public DateTimeOffset? LastSyncedAt { get; set; }
    public string? LastSyncError { get; set; }
}
