using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SafetyPlatform.Api.Data.Entities;

namespace SafetyPlatform.Api.Data.Configurations;

public sealed class SafetyEventConfiguration : IEntityTypeConfiguration<SafetyEvent>
{
    public void Configure(EntityTypeBuilder<SafetyEvent> builder)
    {
        builder.ToTable("events", table =>
        {
            table.HasCheckConstraint(
                "ck_events_event_type",
                "event_type IN ('fire', 'access', 'housekeeping')");
        });

        builder.HasKey(x => x.EventId)
            .HasName("pk_events");

        builder.Property(x => x.EventId)
            .HasColumnName("event_id")
            .HasColumnType("uuid")
            .ValueGeneratedNever()
            .IsRequired();

        builder.Property(x => x.EventType)
            .HasColumnName("event_type")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.Timestamp)
            .HasColumnName("timestamp")
            .HasColumnType("timestamptz")
            .IsRequired();

        builder.Property(x => x.CameraId)
            .HasColumnName("camera_id")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.ZoneId)
            .HasColumnName("zone_id")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.Source)
            .HasColumnName("source")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.SnapshotRef)
            .HasColumnName("snapshot_ref")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.ReceivedAt)
            .HasColumnName("received_at")
            .HasColumnType("timestamptz")
            .HasDefaultValueSql("now()")
            .IsRequired();

        builder.HasOne(x => x.Camera)
            .WithMany(c => c.Events)
            .HasForeignKey(x => x.CameraId)
            .HasConstraintName("fk_events_cameras_camera_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Zone)
            .WithMany(z => z.Events)
            .HasForeignKey(x => x.ZoneId)
            .HasConstraintName("fk_events_zones_zone_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => x.Timestamp)
            .IsDescending()
            .HasDatabaseName("ix_events_timestamp_desc");

        builder.HasIndex(x => new { x.ZoneId, x.EventType, x.Timestamp })
            .IsDescending(false, false, true)
            .HasDatabaseName("ix_events_zone_id_event_type_timestamp");

        builder.HasIndex(x => x.CameraId)
            .HasDatabaseName("ix_events_camera_id");
    }
}
