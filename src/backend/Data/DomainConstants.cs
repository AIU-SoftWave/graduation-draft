namespace SafetyPlatform.Api.Data;

public static class CameraSourceTypes
{
    public const string Mp4File = "mp4_file";
    public const string Rtsp = "rtsp";
}

public static class CameraStatuses
{
    public const string Connecting = "connecting";
    public const string Online = "online";
    public const string Offline = "offline";
    public const string Failed = "failed";
}

public static class EventTypes
{
    public const string Fire = "fire";
    public const string Access = "access";
    public const string Housekeeping = "housekeeping";
}

public static class ServiceTypes
{
    public const string Fire = "fire";
    public const string Access = "access";
    public const string Housekeeping = "housekeeping";
}

public static class SchemaDefaults
{
    public const double DefaultFpsTarget = 5.0;
    public const string DefaultFullFrameRoiPolygon = "[[0,0],[1,0],[1,1],[0,1]]";
    public static readonly DateTimeOffset ConfigPublicationSeedTimestamp =
        new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);
}
