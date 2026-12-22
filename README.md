# 月行水上 · Color Your Night

**中文** · [English](README.en.md) · [安装指南](#安装) · [常见问题](#常见问题) · [从源码构建](docs/BUILD.md)

一款随本地时间变换色彩的翻页时钟和系统屏保。午夜，日期翻到新的一天，靛蓝钟面也随之进入深青绿色的「影时间」。清晨六点，日常配色回归。

[![Windows 11 下载页](docs/images/windows.svg)](https://github.com/lil-spidey/color-your-night/releases) [![macOS 下载页](docs/images/macos.svg)](https://github.com/lil-spidey/color-your-night/releases)

两个按钮均进入 **Releases**。展开测试版的 **Assets**，Windows 11 x64 选 `ColorYourNight-Win11-x64-Preview03.zip`，macOS 14 及以上选 `ColorYourNight-macOS-Universal.dmg`。如果只有 **Source code**，该版本还没有上传安装包。

| 日常 · 06:00–24:00 | 影时间 · 00:00–06:00 |
| :---: | :---: |
| ![日常靛蓝钟面，象牙白翻牌与暖黄月相](docs/images/indigo.png) | ![午夜深青绿色钟面](docs/images/dark-hour.png) |

钟面根据本地日期离线计算当天月相。一天分为七段，从早晨到午休、放学后和夜晚，时段交替与午夜换日各有专属转场。想提前看看？在桌面版按 **T** 即可。

## 安装

![Windows 右击 SCR 安装屏保、双击 EXE 打开时钟。Mac 双击 SAVER 安装屏保、拖动 APP 到应用程序。](docs/images/install.svg)

### Windows 11 · Intel / AMD x64

1. 将 ZIP **全部解压到固定文件夹**。同一版的 `.exe` 和 `.scr` 必须保留在一起。
2. 右击 `ColorYourNight.scr` →「显示更多选项」→「安装」。在屏幕保护程序设置中点击「预览」，设好等待时间后点击「应用」。
3. 只想用桌面时钟？双击 `ColorYourNight.exe` 即可。

Preview 03 已在 Windows 11 实机验证安装和全屏预览。程序未签名，依赖 WebView2。设置窗口中的小图是静态示意图，点击「预览」才能看到实时时钟。[故障编号与卸载说明](windows/README.md)

### macOS 14+ · Apple 芯片与 Intel

打开 DMG，按需安装其中一项或两项。

- **屏保**：双击「月行水上.saver」，按提示安装。在系统设置中搜索「屏幕保护程序」，选中「月行水上」并设置闲置启动时间。
- **桌面时钟**：把「月行水上.app」拖到 Applications。复制完成后推出映像，从「应用程序」打开。映像内附《安装与卸载》PDF。

> DMG 内两个程序均包含 arm64 与 x86_64，使用临时签名，未经 Apple 公证。开发版屏保在 Apple 芯片 Mac 上运行过，分发包在其他 Mac 上仍待验证。若被拦截，请核实来源并参考 [Apple 安全说明](https://support.apple.com/zh-cn/102445)。请勿关闭系统安全保护。

## 桌面快捷键

| F | Esc | D | 空格 | T |
| --- | --- | --- | --- | --- |
| 切换全屏 | 退出全屏 | 调暗或恢复 | 演示翻页 | 演示转场 |

## 常见问题

**为什么按 Win + L 看不到时钟？**  
月行水上在电脑闲置后启动，系统登录界面保持原样。需要恢复时登录，请在系统中开启相应的密码要求。

**如何确认屏保会自动启动？**  
先把等待时间设为 1 分钟，确保关闭显示器和睡眠的时间更晚，停止键鼠操作并等待。预览只能检查画面。

**Windows 只显示数字和 W02 编号怎么办？**  
关闭旧版和屏保设置，确认使用的是同一份 Preview 03 解压出的两个文件，再重新安装。仍有异常时，请在 [Issues](https://github.com/lil-spidey/color-your-night/issues) 附上完整编号、系统版本、显示器数量和缩放比例。

**如何卸载？**  
先换回其他屏保。Windows 可删除解压目录。Mac 退出桌面时钟后移除应用，并在访达按 Shift + Command + G 前往 `~/Library/Screen Savers/`，移除当前用户安装的「月行水上.saver」。

## 灵感与许可

翻页灵感来自 [Fliqlo](https://fliqlo.com/screensaver/)，日期带与时段切换的视觉灵感来自 ATLUS 的《女神异闻录 3 Reload》。月相由 Don Cross 的 [Astronomy Engine](https://github.com/cosinekitty/astronomy) 计算。

原创代码采用 [MIT 许可](LICENSE)，版权署名为 lil-spidey。第三方代码、商标和素材的权利归各自权利人所有，详见[第三方声明](THIRD_PARTY_NOTICES.md)。
