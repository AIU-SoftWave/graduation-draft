namespace SafetyPlatform.Api.Data.Entities;

public sealed class EventTelemetry
{
    public Guid EventId { get; set; }
    public long? T0Ms { get; set; }
    public long? T1Ms { get; set; }
    public long? T2Ms { get; set; }
    public long T3Ms { get; set; }

    public SafetyEvent Event { get; set; } = null!;
}
