using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SafetyPlatform.Api.Data.Entities;

namespace SafetyPlatform.Api.Data.Configurations;

public sealed class RuleConfiguration : IEntityTypeConfiguration<Rule>
{
    public void Configure(EntityTypeBuilder<Rule> builder)
    {
        builder.ToTable("rules", table =>
        {
            table.HasCheckConstraint(
                "ck_rules_service_type",
                "service_type IN ('fire', 'access', 'housekeeping')");
        });

        builder.HasKey(x => x.RuleId)
            .HasName("pk_rules");

        builder.Property(x => x.RuleId)
            .HasColumnName("rule_id")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.ZoneId)
            .HasColumnName("zone_id")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.ServiceType)
            .HasColumnName("service_type")
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.Parameters)
            .HasColumnName("parameters")
            .HasColumnType("jsonb")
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

        builder.HasOne(x => x.Zone)
            .WithMany(z => z.Rules)
            .HasForeignKey(x => x.ZoneId)
            .HasConstraintName("fk_rules_zones_zone_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(x => new { x.ZoneId, x.ServiceType })
            .HasDatabaseName("ix_rules_zone_id_service_type");
    }
}
