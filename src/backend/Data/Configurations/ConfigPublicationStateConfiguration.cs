using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SafetyPlatform.Api.Data.Entities;

namespace SafetyPlatform.Api.Data.Configurations;

public sealed class ConfigPublicationStateConfiguration : IEntityTypeConfiguration<ConfigPublicationState>
{
    public void Configure(EntityTypeBuilder<ConfigPublicationState> builder)
    {
        builder.ToTable("config_publication_state", table =>
        {
            table.HasCheckConstraint(
                "ck_config_publication_state_singleton",
                "id = 1");
            table.HasCheckConstraint(
                "ck_config_publication_state_version_positive",
                "config_version >= 1");
        });

        builder.HasKey(x => x.Id)
            .HasName("pk_config_publication_state");

        builder.Property(x => x.Id)
            .HasColumnName("id")
            .HasColumnType("integer")
            .ValueGeneratedNever()
            .IsRequired();

        builder.Property(x => x.ConfigVersion)
            .HasColumnName("config_version")
            .HasColumnType("integer")
            .HasDefaultValue(1)
            .IsRequired();

        builder.Property(x => x.UpdatedAt)
            .HasColumnName("updated_at")
            .HasColumnType("timestamptz")
            .HasDefaultValueSql("now()")
            .IsRequired();

        builder.Property(x => x.LastSyncedVersion)
            .HasColumnName("last_synced_version")
            .HasColumnType("integer");

        builder.Property(x => x.LastSyncedAt)
            .HasColumnName("last_synced_at")
            .HasColumnType("timestamptz");

        builder.Property(x => x.LastSyncError)
            .HasColumnName("last_sync_error")
            .HasColumnType("text");

        builder.HasData(new ConfigPublicationState
        {
            Id = 1,
            ConfigVersion = 1,
            UpdatedAt = SchemaDefaults.ConfigPublicationSeedTimestamp,
        });
    }
}
