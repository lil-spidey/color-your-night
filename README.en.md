# Color Your Night · 月行水上

[中文](README.md) · **English** · [Install](#install) · [FAQ](#faq) · [Build](#build)

A flip clock and screen saver for Windows and macOS. At midnight the date rolls over and the indigo clock turns deep green for the Dark Hour. At 6 a.m. the daytime palette returns.

[![Windows 11 releases](docs/images/windows.svg)](https://github.com/lil-spidey/color-your-night/releases) [![macOS releases](docs/images/macos.svg)](https://github.com/lil-spidey/color-your-night/releases)

Both buttons open **Releases**. Expand **Assets** on the beta release and choose the file for your platform. If only **Source code** appears, the installers have not been attached yet.

| Indigo · 06:00–24:00 | Dark Hour · 00:00–06:00 |
| :---: | :---: |
| ![Indigo clock with ivory flip cards and a golden moon](docs/images/indigo.png) | ![Deep green clock after midnight](docs/images/dark-hour.png) |

The clock calculates the daily moon phase offline and follows seven local time periods. The clock face uses Chinese labels. Press **T** in the desktop app to preview the date and time transitions.

## Install

![Windows and macOS installation paths for the screen saver and desktop clock](docs/images/install.svg)

### Windows 11 · Intel or AMD x64

1. Extract all of `ColorYourNight-Win11-x64-Preview03.zip` to a permanent folder. Keep the matching EXE and SCR together.
2. Right-click `ColorYourNight.scr`, select **Show more options → Install**, then **Preview**. Set the idle time and click **Apply**.
3. For the desktop clock, launch `ColorYourNight.exe`.

Installation and full-screen preview were tested on Windows 11 with Preview 03. The build is unsigned and requires [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/). The settings thumbnail is static. Click **Preview** for live time.

### macOS 14+ · Apple silicon and Intel

Open `ColorYourNight-macOS-Universal.dmg`. Install either component or both.

- **Screen saver** — double-click 月行水上.saver, follow the prompts and select 月行水上 in Screen Saver settings.
- **Desktop clock** — drag 月行水上.app to Applications. Eject the disk image and launch the app from Applications.

> Both binaries include arm64 and x86_64. They are ad hoc signed and have not been notarized by Apple. The development saver ran on Apple silicon. Installation from the DMG on other Macs still needs testing. If blocked, verify the source and follow [Apple’s guidance](https://support.apple.com/en-us/102445). Keep system protections enabled.

## Desktop shortcuts

| F | Esc | D | Space | T |
| --- | --- | --- | --- | --- |
| Toggle full screen | Exit full screen | Toggle dimming | Preview a flip | Preview transitions |

## FAQ

**Does it replace the login screen?**  
The saver starts after inactivity. Win + L still opens Windows lock. Configure password requirements in system settings.

**How do I test idle activation?**  
Set the saver delay to one minute, set display sleep and system sleep to a longer delay, then leave the keyboard and mouse untouched.

**What if I see W02 instead of the clock?**  
Close old builds and the settings window, then reinstall the matching Preview 03 files. If it persists, [report the full error code](https://github.com/lil-spidey/color-your-night/issues) with your OS version, monitor count and scaling.

**How do I uninstall it?**  
Switch to another screen saver first. On Windows delete the extracted folder. On macOS quit and remove the app, then remove the current user's 月行水上.saver from `~/Library/Screen Savers/`.

## Build

Run these commands from the repository root.

- **Windows** — install the .NET 10 SDK and run `./windows/build.ps1` in PowerShell.
- **macOS** — install Xcode and Python 3. In a virtual environment run `python3 -m pip install Pillow dmgbuild==2.0.0`, then `chmod +x macos/{app,screensaver,dmg}/build.sh` and `./macos/dmg/build.sh`. Outputs go to `dist/`. [Detailed build notes in Chinese](docs/BUILD.md).

## Credits and license

Inspired by [Fliqlo](https://fliqlo.com/screensaver/) and the calendar and time transitions in ATLUS’s *Persona 3 Reload*. Moon phases use Don Cross’s [Astronomy Engine](https://github.com/cosinekitty/astronomy).

Original code is licensed under [MIT](LICENSE) by lil-spidey. Third-party code, artwork and trademarks remain subject to their respective rights. See [third-party notices](THIRD_PARTY_NOTICES.md).
