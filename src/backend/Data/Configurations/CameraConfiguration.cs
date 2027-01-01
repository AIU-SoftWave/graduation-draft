using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SafetyPlatform.Api.Data.Entities;

namespace SafetyPlatform.Api.Data.Configurations;

public sealed class CameraConfiguration : IEntityTypeConfiguration<Camera>
{
    public void Configure(EntityTypeBuilder<Camera> builder)
    {
        builder.ToTable("cameras", table =>
        {
            table.HasCheckConstraint(
                "ck_cameras_source_type",
                "source_type IN ('mp4_file', 'rtsp')");
            table.HasCheckConstraint(
                "ck_cameras_status",
                "status IN ('connecting', 'online', 'offline', 'failed')");
            table.HasCheckConstraint(
                "ck_cameras_fps_target",
                "fps_target >= 1 AND fps_target <= 30");
        });

        builder.HasKey(x => x.CameraId)
            .HasName("pk_cameras");

        builder.Property(x => x.CameraId)
            .HasColumnName("camera_id")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.Name)
            .HasColumnName("name")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.SourceType)
            .HasColumnName("source_type")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.SourceUri)
            .HasColumnName("source_uri")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.FpsTarget)
            .HasColumnName("fps_target")
            .HasColumnType("double precision")
            .HasDefaultValue(SchemaDefaults.DefaultFpsTarget)
            .IsRequired();

        builder.Property(x => x.Status)
            .HasColumnName("status")
            .HasColumnType("text")
            .HasDefaultValue(CameraStatuses.Offline)
            .IsRequired();

        builder.Property(x => x.CreatedAt)
            .HasColumnName("created_at")
            .HasColumnType("timestamptz")
            .HasDefaultValueSql("now()")
            .IsRequired();

        builder.Property(x => x.UpdatedAt)
            .HasColumnName("updated_at")
            .HasColumnType("timestamptz")
            .HasDefaultValueSql("now()")
            .IsRequired();
    }
}
