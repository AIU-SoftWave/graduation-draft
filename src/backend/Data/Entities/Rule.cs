namespace SafetyPlatform.Api.Data.Entities;

public sealed class Rule
{
    public required string RuleId { get; set; }
    public required string ZoneId { get; set; }
    public required string ServiceType { get; set; }
    public required string Parameters { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }

    public Zone Zone { get; set; } = null!;
}
