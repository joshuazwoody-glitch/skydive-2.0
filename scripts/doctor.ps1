# Check the local toolchain needed to build and run Skydive 2.0.
$ErrorActionPreference = "Continue"
$Root = Split-Path -Parent $PSScriptRoot
$App = Join-Path $Root "apps\desktop"
$Failed = $false

function Check-Command([string]$Name, [string]$VersionArgs = "--version") {
  $command = Get-Command $Name -ErrorAction SilentlyContinue
  if (-not $command) {
    Write-Host "[MISSING] $Name" -ForegroundColor Red
    $script:Failed = $true
    return
  }
  $version = (& $Name $VersionArgs 2>&1 | Select-Object -First 1)
  Write-Host "[OK] $Name — $version" -ForegroundColor Green
}

Write-Host "Skydive 2.0 — local readiness" -ForegroundColor Cyan
Check-Command "node"
Check-Command "npm"
Check-Command "cargo"
Check-Command "rustc"
Check-Command "rustup"
Check-Command "cmake"
Check-Command "clang"

if ($env:LIBCLANG_PATH -and (Test-Path (Join-Path $env:LIBCLANG_PATH "libclang.dll"))) {
  Write-Host "[OK] libclang.dll — $env:LIBCLANG_PATH" -ForegroundColor Green
} else {
  $candidate = Join-Path $env:ProgramFiles "LLVM\bin"
  if (Test-Path (Join-Path $candidate "libclang.dll")) {
    Write-Host "[OK] libclang.dll — $candidate" -ForegroundColor Green
  } else {
    Write-Host "[MISSING] libclang.dll — set LIBCLANG_PATH to your LLVM/Clang bin folder" -ForegroundColor Red
    $Failed = $true
  }
}

if (Test-Path (Join-Path $App "node_modules")) {
  Write-Host "[OK] Frontend dependencies are installed" -ForegroundColor Green
} else {
  Write-Host "[MISSING] Frontend dependencies — run .\scripts\setup.ps1" -ForegroundColor Yellow
}
if (Test-Path (Join-Path $App "src-tauri\tauri.conf.json")) {
  Write-Host "[OK] Standalone Tauri application manifest found" -ForegroundColor Green
}
Write-Host "[INFO] Screen capture/UIA temporarily hide the Skydive window to observe the app behind it."
Write-Host "[INFO] Live preview briefly hides the window for each screenshot; expect a slight blink."
Write-Host "[INFO] Local vision uses loopback endpoints only."
if ($Failed) { exit 1 }
