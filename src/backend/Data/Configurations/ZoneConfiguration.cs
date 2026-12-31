using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SafetyPlatform.Api.Data.Entities;

namespace SafetyPlatform.Api.Data.Configurations;

public sealed class ZoneConfiguration : IEntityTypeConfiguration<Zone>
{
    public void Configure(EntityTypeBuilder<Zone> builder)
    {
        builder.ToTable("zones");

        builder.HasKey(x => x.ZoneId)
            .HasName("pk_zones");

        builder.Property(x => x.ZoneId)
            .HasColumnName("zone_id")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.CameraId)
            .HasColumnName("camera_id")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.Name)
            .HasColumnName("name")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.RoiPolygon)
            .HasColumnName("roi_polygon")
            .HasColumnType("jsonb")
            .HasDefaultValueSql("'[[0,0],[1,0],[1,1],[0,1]]'::jsonb")
            .IsRequired();

        builder.Property(x => x.IsRestricted)
            .HasColumnName("is_restricted")
            .HasColumnType("boolean")
            .HasDefaultValue(false)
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

        builder.HasOne(x => x.Camera)
            .WithMany(c => c.Zones)
            .HasForeignKey(x => x.CameraId)
            .HasConstraintName("fk_zones_cameras_camera_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(x => x.CameraId)
            .HasDatabaseName("ix_zones_camera_id");
    }
}
