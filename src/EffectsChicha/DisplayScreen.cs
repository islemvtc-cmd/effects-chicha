using System.Runtime.InteropServices;

namespace EffectsChicha;

internal sealed record DisplayScreen(string Id, Rectangle Bounds, bool Primary, string Name = "", int Connector = -1)
{
    internal bool IsHdmi => Connector == 5;
    internal bool IsExternal => Connector >= 0 && Connector is not (6 or 11 or 13);
    internal bool HasConnector => Connector != -1;

    internal static DisplayScreen[] Read(out bool mirrored)
    {
        var screens = new List<DisplayScreen>();
        MonitorCallback callback = (monitor, _, _, _) =>
        {
            var info = new MonitorInfo { Size = Marshal.SizeOf<MonitorInfo>() };
            if (GetMonitorInfo(monitor, ref info) && !string.IsNullOrEmpty(info.DeviceName))
                screens.Add(new DisplayScreen(info.DeviceName,
                    Rectangle.FromLTRB(info.Bounds.Left, info.Bounds.Top, info.Bounds.Right, info.Bounds.Bottom),
                    (info.Flags & 1) != 0));
            return true;
        };
        EnumDisplayMonitors(IntPtr.Zero, IntPtr.Zero, callback, IntPtr.Zero);
        if (screens.Count == 0)
            screens.AddRange(Screen.AllScreens.Select(s => new DisplayScreen(s.DeviceName, s.Bounds, s.Primary)));

        var outputs = ReadOutputs();
        mirrored = outputs.Values.Any(targets => targets.Count > 1);
        return screens.Where(screen => !outputs.TryGetValue(screen.Id, out var targets) || targets.Count == 1)
            .Select(screen => outputs.TryGetValue(screen.Id, out var targets)
                ? screen with { Name = targets[0].Name, Connector = targets[0].Connector }
                : screen)
            .OrderByDescending(s => s.Primary).ThenBy(s => s.Id, StringComparer.Ordinal).ToArray();
    }

    internal static DisplayScreen[] ProjectionTargets(DisplayScreen[] screens, string operatorScreen) => screens
        .Where(screen => screen.IsExternal || !screen.HasConnector && screen.Id != operatorScreen)
        .OrderByDescending(screen => screen.IsHdmi)
        .ThenBy(screen => screen.Id == operatorScreen)
        .ToArray();

    private static Dictionary<string, List<(string Name, int Connector)>> ReadOutputs()
    {
        const uint activePaths = 2;
        const int insufficientBuffer = 122;
        var outputs = new Dictionary<string, List<(string, int)>>(StringComparer.OrdinalIgnoreCase);
        for (int attempt = 0; attempt < 3; attempt++)
        {
            if (GetDisplayConfigBufferSizes(activePaths, out uint pathCount, out uint modeCount) != 0) break;
            var paths = new PathInfo[pathCount];
            var modes = new ModeInfo[modeCount];
            var error = QueryDisplayConfig(activePaths, ref pathCount, paths, ref modeCount, modes, IntPtr.Zero);
            if (error == insufficientBuffer) continue; // The cable changed during enumeration.
            if (error != 0) break;
            for (int i = 0; i < pathCount; i++)
            {
                var path = paths[i];
                var source = new SourceName { Header = Header(1, Marshal.SizeOf<SourceName>(), path.Source.Adapter, path.Source.Id) };
                if (GetSourceName(ref source) != 0 || string.IsNullOrEmpty(source.Name)) continue;
                var target = new TargetName { Header = Header(2, Marshal.SizeOf<TargetName>(), path.Target.Adapter, path.Target.Id) };
                var name = GetTargetName(ref target) == 0 ? target.FriendlyName : "";
                if (!outputs.TryGetValue(source.Name, out var entries)) outputs[source.Name] = entries = [];
                entries.Add((name ?? "", path.Target.Connector));
            }
            break;
        }
        return outputs;
    }

    internal static int ExtendDesktop()
    {
        const uint extend = 0x4, apply = 0x80;
        return SetDisplayConfig(0, IntPtr.Zero, 0, IntPtr.Zero, extend | apply);
    }

    private static DeviceHeader Header(uint type, int size, Luid adapter, uint id) =>
        new() { Type = type, Size = (uint)size, Adapter = adapter, Id = id };

    [DllImport("user32.dll")]
    private static extern int GetDisplayConfigBufferSizes(uint flags, out uint pathCount, out uint modeCount);

    [DllImport("user32.dll")]
    private static extern int QueryDisplayConfig(uint flags, ref uint pathCount, [Out] PathInfo[] paths,
        ref uint modeCount, [Out] ModeInfo[] modes, IntPtr topology);

    [DllImport("user32.dll", EntryPoint = "DisplayConfigGetDeviceInfo")]
    private static extern int GetSourceName(ref SourceName source);

    [DllImport("user32.dll", EntryPoint = "DisplayConfigGetDeviceInfo")]
    private static extern int GetTargetName(ref TargetName target);

    [DllImport("user32.dll")]
    private static extern int SetDisplayConfig(uint pathCount, IntPtr paths, uint modeCount, IntPtr modes, uint flags);

    [StructLayout(LayoutKind.Sequential)]
    private struct Luid { public uint Low; public int High; }
    [StructLayout(LayoutKind.Sequential)]
    private struct SourcePath { public Luid Adapter; public uint Id, Mode, Status; }
    [StructLayout(LayoutKind.Sequential)]
    private struct TargetPath
    {
        public Luid Adapter;
        public uint Id, Mode;
        public int Connector, Rotation, Scaling;
        public uint RefreshNumerator, RefreshDenominator;
        public int ScanLine, Available;
        public uint Status;
    }
    [StructLayout(LayoutKind.Sequential)]
    private struct PathInfo { public SourcePath Source; public TargetPath Target; public uint Flags; }
    [StructLayout(LayoutKind.Explicit, Size = 64)]
    private struct ModeInfo { [FieldOffset(16)] public ulong ModeUnionAlignment; }
    [StructLayout(LayoutKind.Sequential)]
    private struct DeviceHeader { public uint Type, Size; public Luid Adapter; public uint Id; }
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct SourceName
    {
        public DeviceHeader Header;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)] public string Name;
    }
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct TargetName
    {
        public DeviceHeader Header;
        public uint Flags;
        public int Connector;
        public ushort ManufacturerId, ProductCode;
        public uint ConnectorInstance;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 64)] public string FriendlyName;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)] public string DevicePath;
    }

    private delegate bool MonitorCallback(IntPtr monitor, IntPtr deviceContext, IntPtr bounds, IntPtr data);

    [DllImport("user32.dll")]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool EnumDisplayMonitors(IntPtr deviceContext, IntPtr clip, MonitorCallback callback, IntPtr data);

    [DllImport("user32.dll", EntryPoint = "GetMonitorInfoW", CharSet = CharSet.Unicode)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool GetMonitorInfo(IntPtr monitor, ref MonitorInfo info);

    [StructLayout(LayoutKind.Sequential)]
    private struct Rect
    {
        public int Left, Top, Right, Bottom;
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct MonitorInfo
    {
        public int Size;
        public Rect Bounds, WorkArea;
        public uint Flags;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)]
        public string DeviceName;
    }
}
