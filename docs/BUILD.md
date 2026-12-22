# 从源码构建 · Build from source

[返回首页](../README.md) · [Windows 构建指南](../windows/README.md)

## macOS Universal DMG

如果脚本没有执行权限，先运行 `chmod +x macos/{app,screensaver,dmg}/build.sh`。开发者如需重新打包，请在已安装 Xcode 的 Mac 上使用 Python 3 虚拟环境安装 Pillow 和 dmgbuild 2.0.0，然后从仓库根目录执行 `./macos/dmg/build.sh`。成品写入 `dist/`。该流程不使用个人开发证书。

## macOS 从源码运行

在 Mac 上安装 Xcode，首次打开它完成工具初始化。屏保打包还需要 Python 3。构建脚本的部署目标是 macOS 14.0，实机系统屏保已在 Apple 芯片的 macOS Tahoe 26.6.2 上试用。

从仓库根目录运行。若网页上传后缺少执行权限，先运行 `chmod +x macos/{app,screensaver,dmg}/build.sh`。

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
| `src/` | 各平台共用的钟面、计时、月相计算和转场 |
| `macos/app/` | Swift + AppKit 桌面应用，使用 WKWebView 显示钟面 |
| `macos/screensaver/` | ScreenSaverView 模块及本机签名构建脚本 |
| `windows/` | .NET 10 + WebView2 桌面应用与系统屏保 |
| `docs/images/` | 日常和影时间的实机预览 |

