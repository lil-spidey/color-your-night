using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal static class Program
{
    static byte[] Hash(string path)
    {
        using var stream = File.OpenRead(path);
        return System.Security.Cryptography.SHA256.HashData(stream);
    }

    [STAThread]
    static void Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        var scr = Path.GetExtension(Environment.ProcessPath)?.Equals(".scr", StringComparison.OrdinalIgnoreCase) == true;
        var parts = string.Join(" ", args).ToLowerInvariant().Split([':', ' '], StringSplitOptions.RemoveEmptyEntries);
        var mode = parts.FirstOrDefault()?.Replace('-', '/') ?? (scr ? "/c" : "/app");
        if (mode == "/c")
        {
            MessageBox.Show("月行水上随系统时间自动变化，无需额外配置。请在 Windows 屏幕保护程序设置中调整等待时间和恢复登录选项。", "月行水上");
            return;
        }
        // Keep the Windows saver process alive until the renderer exits.
        // Run WebView2 under the same executable identity as desktop mode.
        if (scr && mode == "/s")
        {
            var exe = Path.Combine(AppContext.BaseDirectory, "ColorYourNight.exe");
            if (!File.Exists(exe) || !System.Security.Cryptography.CryptographicOperations.FixedTimeEquals(
                Hash(exe), Hash(Environment.ProcessPath!)))
            {
                if (mode == "/s") MessageBox.Show("请将同一版本的 ColorYourNight.exe 和 .scr 解压到同一目录。", "月行水上");
                return;
            }
            var info = new System.Diagnostics.ProcessStartInfo(exe) {
                UseShellExecute = false, WorkingDirectory = AppContext.BaseDirectory
            };
            info.ArgumentList.Add(mode);
            using var child = System.Diagnostics.Process.Start(info);
            child?.WaitForExit();
            return;
        }
        if (mode == "/p")
        {
            if (parts.Length > 1 && long.TryParse(parts[1], out long id) && Native.IsWindow((nint)id))
                Application.Run(new Clock(null, (nint)id));
            return;
        }
        if (mode == "/app") { Application.Run(new Clock(null, 0)); return; }
        if (mode != "/s") return;

        using var mutex = new Mutex(true, @"Local\ColorYourNightSaver", out bool owner);
        if (!owner) return;
        var clocks = Screen.AllScreens.Select(s => new Clock(s, 0)).ToArray();
        uint initial = Native.LastInput();
        using var watch = new System.Windows.Forms.Timer { Interval = 100 };
        watch.Tick += (_, _) => {
            if (Native.LastInput() != initial) Application.Exit();
        };
        foreach (var clock in clocks) {
            clock.FormClosed += (_, _) => Application.ExitThread();
            clock.Show();
        }
        watch.Start();
        Application.Run();
    }
}

internal sealed class Clock : Form
{
    static WebView2 NewView() => new() { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(16,21,47) };
    WebView2 view = null!;
    readonly Label cover = new() { Dock = DockStyle.Fill, TextAlign = ContentAlignment.MiddleCenter, ForeColor = Color.Ivory };
    readonly System.Windows.Forms.Timer timer = new() { Interval = 500 };
    readonly nint parent;
    readonly bool desktop;
    readonly long start = Environment.TickCount64;
    Rectangle previous;
    FormWindowState state;
    bool failed, full;
    string stage = "W01";
    string error = "";

    public Clock(Screen? screen, nint preview)
    {
        parent = preview;
        desktop = screen == null && parent == 0;
        Text = "月行水上 · color your night";
        BackColor = Color.FromArgb(16, 21, 47);
        if (parent == 0) {
            view = NewView();
            Controls.Add(view);
            Controls.Add(cover);
            cover.BringToFront();
        } else {
            // Control Panel keeps /p alive while /s starts. Never open a browser here.
            using var stream = typeof(Clock).Assembly.GetManifestResourceStream("preview.png")!;
            using var image = Image.FromStream(stream);
            BackgroundImage = new Bitmap(image);
            BackgroundImageLayout = ImageLayout.Zoom;
            FormClosed += (_, _) => BackgroundImage?.Dispose();
        }
        if (desktop) {
            StartPosition = FormStartPosition.CenterScreen;
            ClientSize = new Size(960, 540);
            MinimumSize = new Size(480, 300);
        } else {
            StartPosition = FormStartPosition.Manual;
            FormBorderStyle = FormBorderStyle.None;
            ShowInTaskbar = false;
            if (screen != null) { Bounds = screen.Bounds; TopMost = true; }
        }
        timer.Tick += (_, _) => {
            if (parent != 0) {
                if (!Native.GetClientRect(parent, out var rect)) { Close(); return; }
                ClientSize = new Size(rect.right, rect.bottom);
                return;
            }
            if (cover.Visible && Environment.TickCount64 - start > 12000) Fallback(stage + "-TIME");
            if (failed) cover.Text = DateTime.Now.ToString("HH:mm") + "\n月行水上 · " + error;
        };
        if (parent == 0) Shown += LoadClock;
        else Shown += (_, _) => timer.Start();
        FormClosed += (_, _) => timer.Dispose();
    }

    protected override CreateParams CreateParams {
        get {
            var p = base.CreateParams;
            if (parent != 0) {
                p.Parent = parent;
                p.Style = (p.Style & ~unchecked((int)0x80000000)) | 0x40000000;
                p.X = p.Y = 0;
                Native.GetClientRect(parent, out var r);
                p.Width = r.right;
                p.Height = r.bottom;
            }
            return p;
        }
    }

    void Fallback(string reason)
    {
        if (IsDisposed || failed) return;
        failed = true;
        error = reason;
        cover.Font = new Font("Segoe UI", Math.Max(12, ClientSize.Width / 32), GraphicsUnit.Pixel);
        cover.Show();
        cover.BringToFront();
    }

    async void LoadClock(object? sender, EventArgs e)
    {
        timer.Start();
        try {
            var root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "ColorYourNight", desktop ? "Desktop" : "ScreenSaver");
            for (int attempt = 0; attempt < 2; attempt++) {
                try {
                    stage = attempt == 0 ? "W01" : "W01R";
                    var folder = Path.Combine(root, attempt == 0 ? "Default" : "Recovery");
                    var env = await CoreWebView2Environment.CreateAsync(userDataFolder: folder);
                    if (IsDisposed) return;
                    stage = attempt == 0 ? "W02" : "W02R";
                    await view.EnsureCoreWebView2Async(env);
                    break;
                } catch (Exception ex) when (attempt == 0 && ex.HResult == unchecked((int)0x8007139F)) {
                    if (IsDisposed) return;
                    // A failed controller cannot be reused with a different environment.
                    Controls.Remove(view);
                    view.Dispose();
                    view = NewView();
                    Controls.Add(view);
                    cover.BringToFront();
                    await Task.Delay(250);
                    if (IsDisposed) return;
                }
            }
            if (IsDisposed) return;
            stage = "W03";
            var web = view.CoreWebView2;
            web.Settings.AreDefaultContextMenusEnabled = false;
            web.Settings.AreDevToolsEnabled = false;
            web.Settings.AreBrowserAcceleratorKeysEnabled = false;
            web.Settings.IsZoomControlEnabled = false;
            web.Settings.IsStatusBarEnabled = false;
            view.AllowExternalDrop = false;
            const string origin = "https://clock.invalid/";
            web.NavigationStarting += (_, a) => a.Cancel = a.Uri != origin + "index.html";
            web.NewWindowRequested += (_, a) => a.Handled = true;
            web.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            web.WebResourceRequested += (_, a) => {
                var url = a.Request.Uri;
                var name = url.StartsWith(origin, StringComparison.Ordinal) ? url[origin.Length..] : "";
                var stream = name.Length > 0 ? typeof(Clock).Assembly.GetManifestResourceStream(name) : null;
                var mime = Path.GetExtension(name) switch {
                    ".js" => "text/javascript", ".css" => "text/css", _ => "text/html"
                };
                if (!desktop && name == "clock.css" && stream != null) {
                    using var reader = new StreamReader(stream);
                    var css = reader.ReadToEnd() + "\n.controls{display:none!important} *{cursor:none!important}";
                    stream = new MemoryStream(System.Text.Encoding.UTF8.GetBytes(css));
                }
                a.Response = stream == null ? web.Environment.CreateWebResourceResponse(null, 404, "Missing", "") :
                    web.Environment.CreateWebResourceResponse(stream, 200, "OK", $"Content-Type: {mime}; charset=utf-8\r\nCache-Control: no-store");
            };
            web.ProcessFailed += (_, a) => {
                if (a.ProcessFailedKind is CoreWebView2ProcessFailedKind.BrowserProcessExited
                    or CoreWebView2ProcessFailedKind.RenderProcessExited) Fallback("W06");
            };
            web.ContainsFullScreenElementChanged += (_, _) => {
                if (!desktop || full == web.ContainsFullScreenElement) return;
                full = web.ContainsFullScreenElement;
                if (full) {
                    state = WindowState;
                    previous = state == FormWindowState.Normal ? Bounds : RestoreBounds;
                    var bounds = Screen.FromControl(this).Bounds;
                    WindowState = FormWindowState.Normal;
                    FormBorderStyle = FormBorderStyle.None;
                    Bounds = bounds;
                } else {
                    FormBorderStyle = FormBorderStyle.Sizable;
                    Bounds = previous;
                    WindowState = state;
                }
            };
            web.NavigationCompleted += async (_, a) => {
                if (!a.IsSuccess) { Fallback("W04-" + (int)a.WebErrorStatus); return; }
                try {
                    stage = "W05";
                    // The clock already ran sync() in its deferred script. Read the DOM
                    // directly, even when the preview is occluded and frames are suspended.
                    string result = await web.ExecuteScriptAsync("""
                        (() => {
                          const digits = document.querySelectorAll('.pair .settled.top');
                          return digits.length === 4 && !!document.querySelector('#accessible-time')?.textContent
                            && !!document.querySelector('#date')?.textContent && !!document.styleSheets.length;
                        })()
                        """);
                    if (IsDisposed) return;
                    if (result != "true") { Fallback("W05-DOM"); return; }
                    failed = false;
                    cover.Hide();
                    if (desktop) view.Focus();
                } catch (Exception ex) { Fallback($"W05-{ex.HResult:X8}"); }
            };
            stage = "W04";
            web.Navigate(origin + "index.html");
        } catch (Exception ex) { Fallback($"{stage}-{ex.HResult:X8}"); }
    }
}

internal static class Native
{
    [StructLayout(LayoutKind.Sequential)]
    internal struct Rect { public int left, top, right, bottom; }
    [StructLayout(LayoutKind.Sequential)]
    struct Input { public uint size, time; }
    [DllImport("user32.dll")] internal static extern bool GetClientRect(nint hwnd, out Rect r);
    [DllImport("user32.dll")] internal static extern bool IsWindow(nint hwnd);
    [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref Input info);
    internal static uint LastInput() {
        var input = new Input { size = (uint)Marshal.SizeOf<Input>() };
        return GetLastInputInfo(ref input) ? input.time : 0;
    }
}
