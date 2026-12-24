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
if (Test-Path (Join-Path $App "node_modules")) {
  Write-Host "[OK] Frontend dependencies are installed" -ForegroundColor Green
} else {
  Write-Host "[MISSING] Frontend dependencies — run .\scripts\setup.ps1" -ForegroundColor Yellow
}
if (Test-Path (Join-Path $App "src-tauri\tauri.conf.json")) {
  Write-Host "[OK] Standalone Tauri application manifest found" -ForegroundColor Green
}
Write-Host "[INFO] Desktop control is disabled until you explicitly capture the screen and approve an action." -ForegroundColor Cyan
Write-Host "[INFO] A local vision model must expose an OpenAI-compatible /chat/completions endpoint."
if ($Failed) { exit 1 }
