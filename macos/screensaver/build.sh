#!/bin/bash
set -euo pipefail

source_dir="$(cd "$(dirname "$0")" && pwd)"
repo_dir="$(cd "$source_dir/../.." && pwd)"
clock_dir="$repo_dir/src"
output="${1:-$repo_dir/dist/月行水上.saver}"
identity="${SAVER_SIGN_IDENTITY:-Apple Development}"

mkdir -p "$output/Contents/MacOS" "$output/Contents/Resources"
cp "$source_dir/Info.plist" "$output/Contents/"
python3 - "$clock_dir" "$output/Contents/Resources/clock.html" <<'PY'
from pathlib import Path
import sys

source, output = map(Path, sys.argv[1:])
html = (source / "index.html").read_text().replace('<html lang="zh-CN">', '<html lang="zh-CN" data-saver="true">')
css = (source / "clock.css").read_text() + "\n:root[data-saver] .controls { visibility: hidden; }"
html = html.replace('<link rel="stylesheet" href="clock.css">', "<style>" + css + "</style>")
scripts = []
for name in ("astronomy.browser.min.js", "moon.js", "clock.js"):
    tag = f'<script src="{name}" defer></script>'
    assert tag in html
    html = html.replace(tag, "")
    code = (source / name).read_text().replace("</script", "<\\/script")
    scripts.append("<script>\n" + code + "\n</script>")
output.write_text(html.replace("</body>", "\n".join(scripts) + "\n</body>"))
PY

xcrun clang -fobjc-arc -O2 -bundle -mmacosx-version-min=14.0 \
    -framework AppKit -framework ScreenSaver -framework WebKit \
    "$source_dir/MoonSaverView.m" -o "$output/Contents/MacOS/MoonSaver"

if [[ "$identity" != "none" ]]; then
    /usr/bin/codesign --force --sign "$identity" --timestamp=none "$output"
    /usr/bin/codesign --verify --strict "$output"
fi
