# NetraCare launcher - starts the API + website as ONE process on http://127.0.0.1:8000
# Usage (from the project root):
#   .\start.ps1           # start (or report that it is already running)
#   .\start.ps1 -Restart  # stop whatever holds :8000, then start fresh
param([switch]$Restart)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# --- already running? -------------------------------------------------------
$existing = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue
if ($existing) {
    $pid8000 = @($existing)[0].OwningProcess
    if (-not $Restart) {
        Write-Host "NetraCare is already running: http://127.0.0.1:8000  (pid $pid8000)"
        Write-Host "Stop it first if you need a clean restart:  .\start.ps1 -Restart"
        exit 0
    }
    Write-Host "Stopping pid $pid8000 (holds port 8000)..."
    Stop-Process -Id $pid8000 -Force
    Start-Sleep -Milliseconds 600
}

# --- sanity checks ----------------------------------------------------------
$py = Join-Path $root 'venv\Scripts\python.exe'
if (-not (Test-Path $py)) { $py = 'python' }

$dist = Join-Path $root 'frontend\dist\index.html'
if (-not (Test-Path $dist)) {
    Write-Warning "frontend\dist is missing - building the UI first..."
    Push-Location (Join-Path $root 'frontend')
    try { npm run build } finally { Pop-Location }
}

# --- start (one portal: API + website) --------------------------------------
# flash-lite keeps the free-tier LLM quota working (see AGENTS.md trap 1)
$env:LLM_MODEL = 'gemini-3.5-flash-lite'
Write-Host "Starting NetraCare on http://127.0.0.1:8000  (Ctrl+C to stop)"
Push-Location (Join-Path $root 'backend')
try {
    & $py -m uvicorn app.main:app --host 127.0.0.1 --port 8000
}
finally {
    Pop-Location
}
