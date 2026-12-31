using Microsoft.EntityFrameworkCore;
using SafetyPlatform.Api.Data.Entities;

namespace SafetyPlatform.Api.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Camera> Cameras => Set<Camera>();
    public DbSet<Zone> Zones => Set<Zone>();
    public DbSet<Rule> Rules => Set<Rule>();
    public DbSet<SafetyEvent> Events => Set<SafetyEvent>();
    public DbSet<EventTelemetry> EventTelemetry => Set<EventTelemetry>();
    public DbSet<ConfigPublicationState> ConfigPublicationStates => Set<ConfigPublicationState>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}
