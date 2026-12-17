import AppKit
import WebKit

final class ClockApplication: NSObject, NSApplicationDelegate, NSWindowDelegate, WKScriptMessageHandler {
    private var window: NSWindow?
    private var webView: WKWebView?
    private var escapeMonitor: Any?

    func applicationDidFinishLaunching(_ notification: Notification) {
        installMenu()
        guard let page = Bundle.main.url(forResource: "index", withExtension: "html") else {
            NSApplication.shared.terminate(nil)
            return
        }

        let configuration = WKWebViewConfiguration()
        configuration.userContentController.add(self, name: "fullscreen")
        let view = WKWebView(frame: .zero, configuration: configuration)
        view.underPageBackgroundColor = NSColor(srgbRed: 0.03, green: 0.08, blue: 0.25, alpha: 1)
        webView = view

        let available = NSScreen.main?.visibleFrame.size ?? NSSize(width: 1200, height: 800)
        let window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: min(available.width * 0.87, 1320), height: min(available.height * 0.85, 840)),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.title = "月行水上 · color your night"
        window.contentMinSize = NSSize(width: 420, height: 340)
        window.collectionBehavior = .fullScreenPrimary
        window.delegate = self
        window.contentView = view
        window.center()
        window.makeKeyAndOrderFront(nil)
        self.window = window
        NSApplication.shared.activate(ignoringOtherApps: true)

        escapeMonitor = NSEvent.addLocalMonitorForEvents(matching: .keyDown) { [weak window] event in
            guard event.keyCode == 53, let window, window.styleMask.contains(.fullScreen) else {
                return event
            }
            window.toggleFullScreen(nil)
            return nil
        }
        view.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())

        let workspaceNotifications = NSWorkspace.shared.notificationCenter
        for notification in [NSWorkspace.didWakeNotification, NSWorkspace.screensDidWakeNotification,
                             NSWorkspace.sessionDidBecomeActiveNotification] {
            workspaceNotifications.addObserver(self, selector: #selector(resyncClock(_:)), name: notification, object: nil)
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    @objc private func resyncClock(_ notification: Notification) {
        DispatchQueue.main.async { [weak self] in
            self?.webView?.evaluateJavaScript("sync()", completionHandler: nil)
        }
    }

    func applicationWillTerminate(_ notification: Notification) {
        NSWorkspace.shared.notificationCenter.removeObserver(self)
        if let escapeMonitor { NSEvent.removeMonitor(escapeMonitor) }
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "fullscreen")
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        window?.toggleFullScreen(nil)
    }

    func windowDidEnterFullScreen(_ notification: Notification) { updateFullscreenLabel(true) }

    func windowDidExitFullScreen(_ notification: Notification) { updateFullscreenLabel(false) }

    private func updateFullscreenLabel(_ fullscreen: Bool) {
        webView?.evaluateJavaScript("updateFullscreenLabel(\(fullscreen))", completionHandler: nil)
    }

    private func installMenu() {
        let main = NSMenu()
        let application = NSMenuItem()
        main.addItem(application)
        application.submenu = NSMenu()
        application.submenu?.addItem(withTitle: "退出月行水上", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")

        let view = NSMenuItem(title: "显示", action: nil, keyEquivalent: "")
        main.addItem(view)
        view.submenu = NSMenu(title: "显示")
        let fullscreen = NSMenuItem(title: "切换全屏", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        fullscreen.keyEquivalentModifierMask = [.command, .control]
        view.submenu?.addItem(fullscreen)
        NSApplication.shared.mainMenu = main
    }
}

let app = NSApplication.shared
app.setActivationPolicy(.regular)
let delegate = ClockApplication()
app.delegate = delegate
app.run()
