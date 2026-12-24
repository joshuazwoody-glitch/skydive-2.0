# Initialize the pinned application source and install its locked dependencies.
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$App = Join-Path $Root "app\open-skydive"

function Fail([string]$Message) {
  Write-Error $Message
  exit 1
}

Set-Location $Root
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Fail "Git for Windows is required. Install Git, reopen PowerShell, then run setup again."
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Fail "Node.js 22.12+ is required. Install Node.js, reopen PowerShell, then run setup again."
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Fail "npm was not found. Repair the Node.js installation and reopen PowerShell."
}

$NodeVersionText = (& node -p "process.versions.node").Trim()
try { $NodeVersion = [Version]$NodeVersionText } catch { Fail "Could not parse Node.js version: $NodeVersionText" }
if ($NodeVersion -lt [Version]"22.12.0") {
  Fail "Node.js 22.12+ is required. Current version: $NodeVersionText"
}

Write-Host "Syncing the pinned Open Skydive source..."
& git submodule sync --recursive
if ($LASTEXITCODE -ne 0) { Fail "git submodule sync failed." }
& git submodule update --init --recursive
if ($LASTEXITCODE -ne 0) { Fail "Could not download the pinned app source." }
if (-not (Test-Path (Join-Path $App "package.json"))) {
  Fail "The app submodule is missing its package.json. Re-run setup or inspect Git output."
}

Write-Host "Installing locked npm dependencies in app/open-skydive..."
Push-Location $App
try {
  & npm ci --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { Fail "npm ci failed. See the npm error above." }
} finally {
  Pop-Location
}
Write-Host ""
Write-Host "Setup complete. Start with: .\scripts\doctor.ps1 and .\scripts\start.ps1"
