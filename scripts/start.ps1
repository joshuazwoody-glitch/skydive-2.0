# Start the independently built Tauri desktop application.
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$App = Join-Path $Root "apps\desktop"
if (-not (Test-Path (Join-Path $App "node_modules"))) {
  Write-Error "Dependencies are not installed. Run .\scripts\setup.ps1 first."
  exit 1
}
if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
  Write-Error "Rust is required. Install the stable Rust toolchain and reopen PowerShell."
  exit 1
}
Push-Location $App
try {
  & npm run tauri -- dev
  exit $LASTEXITCODE
} finally {
  Pop-Location
}
