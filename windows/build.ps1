$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$out = Join-Path $root 'dist/windows'
dotnet publish "$PSScriptRoot/ColorYourNight.csproj" -c Release -r win-x64 -o $out
if ($LASTEXITCODE -ne 0) { throw "Windows build failed" }
Copy-Item "$out/ColorYourNight.exe" "$out/ColorYourNight.scr" -Force
Copy-Item "$root/THIRD_PARTY_NOTICES.md","$PSScriptRoot/README.md" $out -Force
Compress-Archive -Path "$out/ColorYourNight.exe","$out/ColorYourNight.scr","$out/THIRD_PARTY_NOTICES.md","$out/README.md" -DestinationPath "$root/dist/ColorYourNight-Win11-x64.zip" -Force
