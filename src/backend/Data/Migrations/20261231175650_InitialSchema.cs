using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SafetyPlatform.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "cameras",
                columns: table => new
                {
                    camera_id = table.Column<string>(type: "text", nullable: false),
                    name = table.Column<string>(type: "text", nullable: false),
                    source_type = table.Column<string>(type: "text", nullable: false),
                    source_uri = table.Column<string>(type: "text", nullable: false),
                    fps_target = table.Column<double>(type: "double precision", nullable: false, defaultValue: 5.0),
                    status = table.Column<string>(type: "text", nullable: false, defaultValue: "offline"),
                    created_at = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false, defaultValueSql: "now()"),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false, defaultValueSql: "now()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_cameras", x => x.camera_id);
                    table.CheckConstraint("ck_cameras_fps_target", "fps_target >= 1 AND fps_target <= 30");
                    table.CheckConstraint("ck_cameras_source_type", "source_type IN ('mp4_file', 'rtsp')");
                    table.CheckConstraint("ck_cameras_status", "status IN ('connecting', 'online', 'offline', 'failed')");
                });

            migrationBuilder.CreateTable(
                name: "config_publication_state",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false),
                    config_version = table.Column<int>(type: "integer", nullable: false, defaultValue: 1),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false, defaultValueSql: "now()"),
                    last_synced_version = table.Column<int>(type: "integer", nullable: true),
                    last_synced_at = table.Column<DateTimeOffset>(type: "timestamptz", nullable: true),
                    last_sync_error = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_config_publication_state", x => x.id);
                    table.CheckConstraint("ck_config_publication_state_singleton", "id = 1");
                    table.CheckConstraint("ck_config_publication_state_version_positive", "config_version >= 1");
                });

            migrationBuilder.CreateTable(
                name: "zones",
                columns: table => new
                {
                    zone_id = table.Column<string>(type: "text", nullable: false),
                    camera_id = table.Column<string>(type: "text", nullable: false),
                    name = table.Column<string>(type: "text", nullable: false),
                    roi_polygon = table.Column<string>(type: "jsonb", nullable: false, defaultValueSql: "'[[0,0],[1,0],[1,1],[0,1]]'::jsonb"),
                    is_restricted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false, defaultValueSql: "now()"),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false, defaultValueSql: "now()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_zones", x => x.zone_id);
                    table.ForeignKey(
                        name: "fk_zones_cameras_camera_id",
                        column: x => x.camera_id,
                        principalTable: "cameras",
                        principalColumn: "camera_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "events",
                columns: table => new
                {
                    event_id = table.Column<Guid>(type: "uuid", nullable: false),
                    event_type = table.Column<string>(type: "text", nullable: false),
                    timestamp = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false),
                    camera_id = table.Column<string>(type: "text", nullable: false),
                    zone_id = table.Column<string>(type: "text", nullable: false),
                    source = table.Column<string>(type: "text", nullable: false),
                    snapshot_ref = table.Column<string>(type: "text", nullable: false),
                    received_at = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false, defaultValueSql: "now()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_events", x => x.event_id);
                    table.CheckConstraint("ck_events_event_type", "event_type IN ('fire', 'access', 'housekeeping')");
                    table.ForeignKey(
                        name: "fk_events_cameras_camera_id",
                        column: x => x.camera_id,
                        principalTable: "cameras",
                        principalColumn: "camera_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_events_zones_zone_id",
                        column: x => x.zone_id,
                        principalTable: "zones",
                        principalColumn: "zone_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "rules",
                columns: table => new
                {
                    rule_id = table.Column<string>(type: "text", nullable: false),
                    zone_id = table.Column<string>(type: "text", nullable: false),
                    service_type = table.Column<string>(type: "text", nullable: false),
                    parameters = table.Column<string>(type: "jsonb", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false, defaultValueSql: "now()"),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamptz", nullable: false, defaultValueSql: "now()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_rules", x => x.rule_id);
                    table.CheckConstraint("ck_rules_service_type", "service_type IN ('fire', 'access', 'housekeeping')");
                    table.ForeignKey(
                        name: "fk_rules_zones_zone_id",
                        column: x => x.zone_id,
                        principalTable: "zones",
                        principalColumn: "zone_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "event_telemetry",
                columns: table => new
                {
                    event_id = table.Column<Guid>(type: "uuid", nullable: false),
                    t0_ms = table.Column<long>(type: "bigint", nullable: true),
                    t1_ms = table.Column<long>(type: "bigint", nullable: true),
                    t2_ms = table.Column<long>(type: "bigint", nullable: true),
                    t3_ms = table.Column<long>(type: "bigint", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_event_telemetry", x => x.event_id);
                    table.ForeignKey(
                        name: "fk_event_telemetry_events_event_id",
                        column: x => x.event_id,
                        principalTable: "events",
                        principalColumn: "event_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "config_publication_state",
                columns: new[] { "id", "config_version", "last_sync_error", "last_synced_at", "last_synced_version", "updated_at" },
                values: new object[] { 1, 1, null, null, null, new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)) });

            migrationBuilder.CreateIndex(
                name: "ix_events_camera_id",
                table: "events",
                column: "camera_id");

            migrationBuilder.CreateIndex(
                name: "ix_events_timestamp_desc",
                table: "events",
                column: "timestamp",
                descending: new bool[0]);

            migrationBuilder.CreateIndex(
                name: "ix_events_zone_id_event_type_timestamp",
                table: "events",
                columns: new[] { "zone_id", "event_type", "timestamp" },
                descending: new[] { false, false, true });

            migrationBuilder.CreateIndex(
                name: "ix_rules_zone_id_service_type",
                table: "rules",
                columns: new[] { "zone_id", "service_type" });

            migrationBuilder.CreateIndex(
                name: "ix_zones_camera_id",
                table: "zones",
                column: "camera_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "config_publication_state");

            migrationBuilder.DropTable(
                name: "event_telemetry");

            migrationBuilder.DropTable(
                name: "rules");

            migrationBuilder.DropTable(
                name: "events");

            migrationBuilder.DropTable(
                name: "zones");

            migrationBuilder.DropTable(
                name: "cameras");
        }
    }
}
