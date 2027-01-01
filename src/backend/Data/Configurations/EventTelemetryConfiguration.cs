using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SafetyPlatform.Api.Data.Entities;

namespace SafetyPlatform.Api.Data.Configurations;

public sealed class EventTelemetryConfiguration : IEntityTypeConfiguration<EventTelemetry>
{
    public void Configure(EntityTypeBuilder<EventTelemetry> builder)
    {
        builder.ToTable("event_telemetry");

        builder.HasKey(x => x.EventId)
            .HasName("pk_event_telemetry");

        builder.Property(x => x.EventId)
            .HasColumnName("event_id")
            .HasColumnType("uuid")
            .ValueGeneratedNever()
            .IsRequired();

        builder.Property(x => x.T0Ms)
            .HasColumnName("t0_ms")
            .HasColumnType("bigint");

        builder.Property(x => x.T1Ms)
            .HasColumnName("t1_ms")
            .HasColumnType("bigint");

        builder.Property(x => x.T2Ms)
            .HasColumnName("t2_ms")
            .HasColumnType("bigint");

        builder.Property(x => x.T3Ms)
            .HasColumnName("t3_ms")
            .HasColumnType("bigint")
            .IsRequired();

        builder.HasOne(x => x.Event)
            .WithOne(e => e.Telemetry)
            .HasForeignKey<EventTelemetry>(x => x.EventId)
            .HasConstraintName("fk_event_telemetry_events_event_id")
            .OnDelete(DeleteBehavior.Cascade);
    }
}
