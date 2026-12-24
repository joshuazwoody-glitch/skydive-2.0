# Install the standalone Skydive desktop application's frontend dependencies.
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$App = Join-Path $Root "apps\desktop"

function Fail([string]$Message) {
  Write-Host $Message -ForegroundColor Red
  exit 1
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Fail "Node.js 22.12+ is required. Install Node.js LTS and reopen PowerShell."
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Fail "npm was not found. Repair your Node.js installation and reopen PowerShell."
}
if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
  Fail "Rust is required for the native desktop runtime. Install Rust with rustup, then reopen PowerShell."
}

$NodeVersionText = (& node -p "process.versions.node").Trim()
try { $NodeVersion = [Version]$NodeVersionText } catch { Fail "Could not parse Node.js version: $NodeVersionText" }
if ($NodeVersion -lt [Version]"22.12.0") {
  Fail "Node.js 22.12+ is required. Current version: $NodeVersionText"
}

Write-Host "Skydive 2.0 standalone setup" -ForegroundColor Cyan
Write-Host "Installing locked-by-range frontend dependencies..."
Push-Location $App
try {
  & npm install --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { Fail "npm install failed. Review the output above." }
  Write-Host "Checking the Rust desktop manifest..."
  & cargo metadata --no-deps --format-version 1 --manifest-path "src-tauri\Cargo.toml" | Out-Null
  if ($LASTEXITCODE -ne 0) { Fail "Cargo could not read the native application manifest." }
} finally {
  Pop-Location
}
Write-Host ""
Write-Host "Setup complete. Run .\scripts\doctor.ps1 and then .\scripts\start.ps1"
