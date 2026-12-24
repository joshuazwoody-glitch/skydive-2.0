# Start the desktop agent from its pinned source checkout.
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$App = Join-Path $Root "app\open-skydive"
if (-not (Test-Path (Join-Path $App "node_modules"))) {
  Write-Error "Dependencies are not installed. Run .\scripts\setup.ps1 first."
  exit 1
}
Push-Location $App
try {
  & npm start
  exit $LASTEXITCODE
} finally {
  Pop-Location
}
