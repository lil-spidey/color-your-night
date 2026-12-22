#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
dir="$PWD/build/dmg"
mkdir -p "$dir" dist
export CLANG_MODULE_CACHE_PATH="$dir/modules"
export PYTHONPATH="$dir/tools${PYTHONPATH:+:$PYTHONPATH}"
python3 -c "import PIL, dmgbuild" || { echo 'Install Pillow and dmgbuild in a virtual environment first.'; exit 1; }
app="$dir/月行水上.app"
saver="$dir/月行水上.saver"
macos/app/build.sh "$app"
SAVER_SIGN_IDENTITY=none macos/screensaver/build.sh "$saver"
other=x86_64
if [[ "$(uname -m)" == x86_64 ]]; then other=arm64; fi
xcrun swiftc -target "$other-apple-macosx14.0" -O -framework AppKit -framework WebKit macos/app/main.swift -o "$dir/app.other"
xcrun clang -arch "$other" -fobjc-arc -O2 -bundle -mmacosx-version-min=14.0 -framework AppKit -framework ScreenSaver -framework WebKit macos/screensaver/MoonSaverView.m -o "$dir/saver.other"
python3 macos/dmg/design.py "$dir"
for type in app saver; do
    bundle="$dir/月行水上.$type"
    info="$bundle/Contents/Info.plist"
    bin="$bundle/Contents/MacOS/$(plutil -extract CFBundleExecutable raw "$info")"
    lipo -create "$bin" "$dir/$type.other" -output "$dir/$type.fat"
    mv "$dir/$type.fat" "$bin"
    lipo "$bin" -verify_arch arm64 x86_64
    iconutil -c icns "$dir/$type.iconset" -o "$bundle/Contents/Resources/Moon.icns"
    plutil -replace CFBundleIconFile -string Moon.icns "$info"
    codesign --force --sign - --timestamp=none "$bundle"
    codesign --verify --strict "$bundle"
done
python3 macos/dmg/package.py "$dir" "$PWD/dist/ColorYourNight-macOS-Universal.dmg"
