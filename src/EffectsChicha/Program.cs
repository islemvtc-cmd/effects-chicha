using System.Text.Json;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using NAudio.CoreAudioApi;

namespace EffectsChicha;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        Application.SetHighDpiMode(HighDpiMode.PerMonitorV2);
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new ControlWindow());
    }
}

internal sealed class ControlWindow : Form
{
    private const string AppTitle = "Effects chicha";
    private const string HostName = "effects-chicha.local";
    private const string Home = "https://" + HostName + "/index.html";
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private readonly WebView2 browser = new() { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(16, 17, 26) };
    private readonly System.Windows.Forms.Timer frameClock = new() { Interval = 24 };
    private readonly System.Windows.Forms.Timer captureClock = new() { Interval = 15 };
    private readonly System.Windows.Forms.Timer displayClock = new() { Interval = 900 };
    private WindowsAudioInput? capture;
    private bool capturingPlayback;
    private CoreWebView2Environment? environment;
    private Form? projection;
    private string? screenId;
    private DisplayScreen[] displays = [];
    private bool ready, closing, projectionReady, mirrored;

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int enabled, int size);

    private void ApplyTheme(bool light)
    {
        var dark = light ? 0 : 1;
        if (DwmSetWindowAttribute(Handle, 20, ref dark, sizeof(int)) != 0)
            DwmSetWindowAttribute(Handle, 19, ref dark, sizeof(int));
    }

    public ControlWindow()
    {
        Text = AppTitle;
        Width = 1350; Height = 920;
        MinimumSize = new Size(850, 620);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(16, 17, 26);
        Controls.Add(browser);
        Shown += async (_, _) => await Initialize();
        frameClock.Tick += (_, _) =>
        {
            if (ready && !closing && capture is { } current)
                Post(new { type = "frame", audio = current.Signal.Read() });
        };
        captureClock.Tick += (_, _) => ReadAudio();
        displayClock.Tick += (_, _) => RefreshDisplays();
    }

    private async Task Initialize()
    {
        try
        {
            var profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), AppTitle, "WebView2");
            environment = await CoreWebView2Environment.CreateAsync(userDataFolder: profile);
            if (closing) return;
            await browser.EnsureCoreWebView2Async(environment);
            if (closing) return;
            var web = browser.CoreWebView2;
            Configure(web);
            web.SetVirtualHostNameToFolderMapping(HostName, Path.Combine(AppContext.BaseDirectory, "app"), CoreWebView2HostResourceAccessKind.DenyCors);
            web.WebMessageReceived += ReadMessage;
            web.NewWindowRequested += OpenProjection;
            web.Navigate(Home);
        }
        catch (WebView2RuntimeNotFoundException)
        {
            MessageBox.Show(this, "Installe le runtime Microsoft Edge WebView2 Evergreen, puis relance Effects chicha. Le lien officiel figure dans le guide fourni.", Text, MessageBoxButtons.OK, MessageBoxIcon.Information);
            Close();
        }
        catch (Exception e)
        {
            if (closing) return;
            MessageBox.Show(this, "Le démarrage a échoué. " + e.Message, Text, MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }
    }

    private static void Configure(CoreWebView2 web)
    {
        web.Settings.AreDevToolsEnabled = false;
        web.Settings.AreDefaultContextMenusEnabled = false;
        web.Settings.IsStatusBarEnabled = false;
        web.NavigationStarting += (_, e) =>
        {
            if (e.Uri != "about:blank" && e.Uri != Home) e.Cancel = true;
        };
    }

    private void ReadMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (e.Source != Home || closing) return;
        try
        {
            using var doc = JsonDocument.Parse(e.WebMessageAsJson);
            var msg = doc.RootElement;
            switch (msg.GetProperty("type").GetString())
            {
                case "ready":
                    ready = true;
                    displayClock.Start();
                    RefreshDisplays(true);
                    SendDevices();
                    break;
                case "devices": SendDevices(); break;
                case "screens": RefreshDisplays(true); break;
                case "extend":
                    int error = DisplayScreen.ExtendDesktop();
                    RefreshDisplays(true);
                    Post(new { type = "notice", message = error == 0 ? "Mode Étendre activé."
                        : $"Windows n’a pas activé le mode Étendre (code {error}). Vérifiez le HDMI, puis essayez Win + P → Étendre." });
                    break;
                case "theme": ApplyTheme(ReadString(msg, "id") == "light"); break;
                case "screen":
                    var selected = ReadString(msg, "id");
                    if (selected == "" || displays.Any(screen => screen.Id == selected))
                    {
                        screenId = selected == "" ? null : selected;
                        RefreshDisplays(true);
                    }
                    break;
                case "capture": StartCapture(ReadString(msg, "id")); break;
                case "stop":
                    StopCapture();
                    Post(new { type = "capture-state", active = false, message = "Entrée audio arrêtée." });
                    break;
            }
        }
        catch (Exception e1)
        {
            Post(new { type = "notice", message = "Action indisponible : " + e1.Message });
        }
    }

    private static string ReadString(JsonElement element, string name) =>
        element.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() ?? "" : "";

    private void Post<T>(T message)
    {
        if (!closing) browser.CoreWebView2?.PostWebMessageAsJson(JsonSerializer.Serialize(message, JsonOptions));
    }

    private void SendDevices()
    {
        using var devices = new MMDeviceEnumerator();
        var sources = new List<object>();
        foreach (var flow in new[] { DataFlow.Capture, DataFlow.Render })
        {
            var collection = devices.EnumerateAudioEndPoints(flow, DeviceState.Active);
            foreach (var item in collection)
            {
                using var device = item;
                sources.Add(new
                {
                    id = (flow == DataFlow.Render ? "out:" : "in:") + device.ID,
                    label = device.FriendlyName,
                    output = flow == DataFlow.Render
                });
            }
        }
        Post(new { type = "devices", sources });
    }

    private void StartCapture(string id)
    {
        StopCapture();
        capturingPlayback = id.StartsWith("out:", StringComparison.Ordinal);
        try
        {
            capture = WindowsAudioInput.Open(id, CaptureStopped);
            captureClock.Start();
            Post(new { type = "capture-state", active = true, message = capture.Label });
            frameClock.Start();
        }
        catch (Exception ex)
        {
            Post(new { type = "capture-state", active = false,
                message = WindowsAudioInput.Describe(ex, capturingPlayback) });
        }
    }

    private void ReadAudio()
    {
        var current = capture;
        if (current is null) return;
        try { current.Poll(); }
        catch (Exception ex) { CaptureStopped(current, ex); }
    }

    private void CaptureStopped(WindowsAudioInput stopped, Exception? error)
    {
        if (closing || !IsHandleCreated) return;
        if (InvokeRequired)
        {
            try { BeginInvoke(() => CaptureStopped(stopped, error)); }
            catch (InvalidOperationException) { }
            return;
        }
        if (!ReferenceEquals(capture, stopped)) return;
        StopCapture();
        Post(new { type = "capture-state", active = false,
            message = error is null ? "Capture audio arrêtée." : WindowsAudioInput.Describe(error, capturingPlayback) });
    }

    private void StopCapture()
    {
        captureClock.Stop();
        frameClock.Stop();
        var old = capture;
        capture = null;
        try { old?.Dispose(); }
        catch (Exception ex) when (ex is COMException or NAudio.MmException)
        {
            System.Diagnostics.Trace.WriteLine(ex);
        }
    }

    private DisplayScreen? ChooseScreen()
    {
        if (screenId is not null) return displays.FirstOrDefault(s => s.Id == screenId);
        return displays.FirstOrDefault();
    }

    private void RefreshDisplays(bool send = false)
    {
        if (closing || !ready) return;
        var current = DisplayScreen.ProjectionTargets(DisplayScreen.Read(out bool nowMirrored), Screen.FromHandle(Handle).DeviceName);
        bool changed = !current.SequenceEqual(displays) || nowMirrored != mirrored;
        mirrored = nowMirrored;
        displays = current;
        var selected = ChooseScreen();
        if (projectionReady && projection is { IsDisposed: false } window)
        {
            if (selected is null)
            {
                if (window.Visible) window.Hide();
            }
            else
            {
                ProjectOn(window, selected);
                if (!window.Visible) window.Show();
            }
        }
        if (!changed && !send) return;
        string hint = selected is not null ? $"Projection vers {DisplayName(selected)}."
            : mirrored ? "Windows duplique les écrans. Cliquez sur Étendre l’affichage pour projeter séparément."
            : screenId is not null ? "Écran choisi indisponible. Rebranchez-le ou sélectionnez Écran externe automatique."
            : "Aucun écran externe distinct détecté. Branchez le HDMI, puis choisissez Étendre l’affichage.";
        Post(new
        {
            type = "screens", preferred = selected?.Id, chosen = screenId, missing = selected is null ? screenId : null, hint,
            screens = displays.Select((screen, i) => new
            {
                id = screen.Id,
                label = $"{DisplayName(screen, i + 1)} · {screen.Bounds.Width} × {screen.Bounds.Height}"
            })
        });
    }

    private static string DisplayName(DisplayScreen screen, int number = 0)
    {
        string name = !string.IsNullOrWhiteSpace(screen.Name) ? screen.Name
            : number == 0 ? "l’écran externe" : $"Écran externe {number}";
        return screen.IsHdmi ? name + " (HDMI)" : name;
    }

    private static void ProjectOn(Form window, DisplayScreen screen)
    {
        if (!window.TopMost) window.TopMost = true;
        if (window.Bounds != screen.Bounds) window.Bounds = screen.Bounds;
    }

    protected override void WndProc(ref Message message)
    {
        const int DisplayChange = 0x007E;
        base.WndProc(ref message);
        if (message.Msg == DisplayChange && ready && !closing)
            BeginInvoke(() => RefreshDisplays(true));
    }

    private async void OpenProjection(object? sender, CoreWebView2NewWindowRequestedEventArgs e)
    {
        if (!e.IsUserInitiated || (e.Uri != "about:blank" && e.Uri != "") || closing) { e.Handled = true; return; }
        using var scope = e.GetDeferral();
        e.Handled = true;
        RefreshDisplays(true);
        var target = ChooseScreen();
        if (target is null)
        {
            Post(new { type = "notice", message = "L’écran choisi n’est pas disponible." });
            return;
        }
        if (projection is { IsDisposed: false })
        {
            RefreshDisplays(true);
            return;
        }
        var window = new Form
        {
            Text = AppTitle + " · Projection",
            BackColor = Color.Black,
            FormBorderStyle = FormBorderStyle.None,
            StartPosition = FormStartPosition.Manual,
            ShowInTaskbar = false,
            Bounds = target.Bounds
        };
        var view = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.Black };
        projection = window;
        window.Controls.Add(view);
        window.DpiChanged += (_, _) =>
        {
            if (!closing) BeginInvoke(() => RefreshDisplays());
        };
        window.FormClosed += (_, _) =>
        {
            if (!ReferenceEquals(projection, window)) return;
            projection = null;
            projectionReady = false;
        };
        try
        {
            ProjectOn(window, target);
            window.Show();
            await view.EnsureCoreWebView2Async(environment);
            if (window.IsDisposed || closing) return;
            Configure(view.CoreWebView2);
            view.CoreWebView2.WindowCloseRequested += (_, _) => window.Close();
            e.NewWindow = view.CoreWebView2;
            projectionReady = true;
            RefreshDisplays(true);
        }
        catch (Exception ex)
        {
            if (!window.IsDisposed) window.Close();
            Post(new { type = "notice", message = "La projection n’a pas pu être ouverte : " + ex.Message });
        }
    }

    protected override void OnFormClosed(FormClosedEventArgs e)
    {
        closing = true;
        displayClock.Stop(); displayClock.Dispose();
        projection?.Close();
        StopCapture();
        frameClock.Dispose();
        captureClock.Dispose();
        base.OnFormClosed(e);
    }
}
