#!/bin/bash
set -euo pipefail

source_dir="$(cd "$(dirname "$0")" && pwd)"
repo_dir="$(cd "$source_dir/../.." && pwd)"
clock_dir="$repo_dir/src"
app_dir="${1:-$repo_dir/dist/月行水上.app}"

mkdir -p "$app_dir/Contents/MacOS" "$app_dir/Contents/Resources"
cp "$source_dir/Info.plist" "$app_dir/Contents/Info.plist"
cp "$clock_dir/index.html" "$clock_dir/clock.css" "$clock_dir/clock.js" "$clock_dir/moon.js" \
    "$clock_dir/astronomy.browser.min.js" "$app_dir/Contents/Resources/"

target="$(uname -m)-apple-macosx14.0"
xcrun swiftc -target "$target" -O \
    -framework AppKit -framework WebKit \
    "$source_dir/main.swift" -o "$app_dir/Contents/MacOS/ColorYourNight"
/usr/bin/codesign --force --sign - "$app_dir"
