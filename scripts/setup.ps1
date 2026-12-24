# Install dependencies for the standalone Skydive desktop application.
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$App = Join-Path $Root "apps\desktop"

function Fail([string]$Message) {
  Write-Host $Message -ForegroundColor Red
  exit 1
}

foreach ($tool in @("node", "npm", "cargo", "rustc", "cmake", "clang")) {
  if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
    Fail "$tool is required. Install the Windows desktop development prerequisites, reopen PowerShell, and run setup again."
  }
}

$NodeVersionText = (& node -p "process.versions.node").Trim()
try { $NodeVersion = [Version]$NodeVersionText } catch { Fail "Could not parse Node.js version: $NodeVersionText" }
if ($NodeVersion -lt [Version]"22.12.0") {
  Fail "Node.js 22.12+ is required. Current version: $NodeVersionText"
}

if (-not $env:LIBCLANG_PATH) {
  $candidate = Join-Path $env:ProgramFiles "LLVM\bin"
  if (Test-Path (Join-Path $candidate "libclang.dll")) {
    $env:LIBCLANG_PATH = $candidate
  }
}
if (-not $env:LIBCLANG_PATH -or -not (Test-Path (Join-Path $env:LIBCLANG_PATH "libclang.dll"))) {
  Fail "libclang.dll was not found. Install LLVM/Clang and set LIBCLANG_PATH to the directory containing libclang.dll."
}

Write-Host "Skydive 2.0 standalone setup" -ForegroundColor Cyan
Write-Host "Node: $NodeVersionText"
Write-Host "libclang: $env:LIBCLANG_PATH"
Write-Host "Installing frontend dependencies..."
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
