# 月行水上 · color your night

一款 macOS 翻页时钟和系统屏保。日常以靛蓝读时，午夜进入深青绿的「影时间」。右边的月亮会跟着当日月相变化。

| 日常靛蓝 | 影时间 |
| --- | --- |
| ![靛蓝背景、象牙白翻牌和暖黄月牙](docs/images/indigo.png) | ![深青绿的影时间配色](docs/images/dark-hour.png) |

## 功能

- 按本地时间翻页，显示日期、星期和时段。
- 离线计算当日月相。正常运行到午夜或时段边界时播放全屏转场，唤醒后直接校准到当前时间。
- 桌面版支持全屏和低亮度模式。屏保版由 macOS 在闲置时启动，全屏展示钟面。
- 屏保先绘制深色背景，确认完整钟面已渲染后再显示。加载超时后显示原生备用时钟。

## 从源码运行

在 Mac 上安装 Xcode，首次打开它完成工具初始化。屏保打包还需要 Python 3。构建脚本的部署目标是 macOS 14.0，实机系统屏保已在 Apple 芯片的 macOS Tahoe 26.6.2 上试用。

从仓库根目录运行：

```bash
./macos/app/build.sh
open "dist/月行水上.app"
```

| 桌面版按键 | 操作 |
| --- | --- |
| `F` / `Esc` | 切换全屏 / 退出全屏 |
| `D` | 切换低亮度 |
| `Space` | 演示一次翻页 |
| `T` | 演示换日和时段转场 |

## 安装为 macOS 系统屏保

1. 在 Xcode 的 **Settings → Accounts → Manage Certificates** 中准备本机可用的 Apple Development 签名身份。用 `security find-identity -v -p codesigning` 查看可用身份。 [Apple 签名说明](https://developer.apple.com/documentation/xcode/sharing-your-teams-signing-certificates)
2. 在仓库根目录构建屏保。若有多份证书，把示例中的 `IDENTITY_HASH` 换成上一条命令所列的本机证书哈希。

   ```bash
   ./macos/screensaver/build.sh
   # 有多份证书时使用以下命令替代上一行
   SAVER_SIGN_IDENTITY=IDENTITY_HASH ./macos/screensaver/build.sh
   ```

3. 在访达双击 `dist/月行水上.saver`，安装到当前用户。也可以将整个 `.saver` 放进 `~/Library/Screen Savers/`。 [Apple 屏保开发文档](https://developer.apple.com/documentation/screensaver)
4. 在 Tahoe 打开 **系统设置 → 墙纸 → 屏幕保护程序 → 自定义 → 其他**，选中「月行水上」并设置闲置启动时间。 [Apple 的 Tahoe 屏保设置说明](https://support.apple.com/zh-cn/guide/mac-help/mchl4b68853d/26/mac/26)

如只想在本地检查编译，可以设置 `SAVER_SIGN_IDENTITY=none`。系统加载屏保需使用合适的签名。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| `src/` | 两个版本共用的钟面、计时、月相计算和转场 |
| `macos/app/` | Swift + AppKit 桌面应用，使用 WKWebView 显示钟面 |
| `macos/screensaver/` | ScreenSaverView 模块及本机签名构建脚本 |
| `docs/images/` | 日常和影时间的实机预览 |

## 灵感与致谢

机械翻页的交互灵感来自 [Fliqlo](https://fliqlo.com/screensaver/)。日期带和时段切换的视觉灵感来自 ATLUS 的《女神异闻录 3 Reload》。

月相计算使用 Don Cross 的 [Astronomy Engine](https://github.com/cosinekitty/astronomy)。它的 MIT 许可与版权声明见 [第三方许可](THIRD_PARTY_NOTICES.md)。
