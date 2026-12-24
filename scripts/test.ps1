# Run frontend checks and Rust unit tests for the standalone application.
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$App = Join-Path $Root "apps\desktop"
if (-not (Test-Path (Join-Path $App "node_modules"))) {
  Write-Error "Dependencies are not installed. Run .\scripts\setup.ps1 first."
  exit 1
}
Push-Location $App
try {
  & npm test
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  & npm run build
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  & cargo test --manifest-path "src-tauri\Cargo.toml"
  exit $LASTEXITCODE
} finally {
  Pop-Location
}
