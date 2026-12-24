$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw "Git is required. Install Git for Windows and rerun this script."
}

if (-not (Test-Path ".gitmodules")) {
    throw ".gitmodules is missing. This checkout has no recorded upstream modules."
}

Write-Host "Synchronizing recorded upstream URLs..."
git submodule sync --recursive
if ($LASTEXITCODE -ne 0) { throw "git submodule sync failed with exit code $LASTEXITCODE" }

Write-Host "Initializing pinned upstream sources..."
git submodule update --init --recursive
if ($LASTEXITCODE -ne 0) { throw "git submodule update failed with exit code $LASTEXITCODE" }

Write-Host ""
Write-Host "Submodule status:"
$status = git submodule status --recursive
$status | ForEach-Object { Write-Host $_ }

$drift = $status | Where-Object { $_ -match '^[+-U]' }
if ($drift) {
    throw "One or more submodules are uninitialized, at a different commit, or conflicted."
}

Write-Host ""
Write-Host "Bootstrap complete. Each project remains in its own build context."
