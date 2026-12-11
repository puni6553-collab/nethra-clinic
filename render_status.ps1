# NetraCare - why did the Render deploy fail?
#
# The Render API (and dashboard) report a deploy as `build_failed` with no
# hint of WHICH step died. This script pulls the deploy, the failure reason
# from the matching event, and the tail of that build's log, so the answer
# is one command instead of digging through the dashboard.
#
# Usage (from the project root):
#   .\render_status.ps1                   # newest deploy of the netracare service
#   .\render_status.ps1 -DeployId dep-... # one specific deploy
#   .\render_status.ps1 -Tail 60          # more log lines
#   .\render_status.ps1 -Full             # the whole build log
#   .\render_status.ps1 -ServiceId srv-...  # another service
#
# Needs RENDER_API_KEY in .env (Account Settings > API Keys in Render).
# The key is read, never printed.

param(
    [string]$ServiceId = "srv-dcdpsfa9lscs73fork8g",
    [string]$DeployId = "",
    [int]$Tail = 25,
    [switch]$Full
)

$ErrorActionPreference = 'Stop'

function Read-EnvValue([string]$Name) {
    $hit = Select-String -Path (Join-Path $PSScriptRoot '.env') -Pattern "^\s*$Name\s*=\s*(.*)$" -ErrorAction SilentlyContinue
    if (-not $hit) { return "" }
    return $hit.Matches[0].Groups[1].Value.Trim().Trim('"').Trim("'")
}

$ApiKey = $env:RENDER_API_KEY
if (-not $ApiKey) { $ApiKey = Read-EnvValue 'RENDER_API_KEY' }
if (-not $ApiKey) {
    Write-Error "RENDER_API_KEY is not set (put it in .env or in the environment)."
    exit 1
}

$Headers = @{ Authorization = "Bearer $ApiKey" }
$Api = 'https://api.render.com/v1'

function Invoke-Render([string]$Path) {
    return Invoke-RestMethod -Uri ($Api + $Path) -Headers $Headers -TimeoutSec 60
}

function Strip-Ansi([string]$Text) {
    $clean = [regex]::Replace($Text, '\x1B\[[0-9;?]*[ -/]*[@-~]', '')
    return [regex]::Replace($clean, '\x1B\([A-Z0-9]', '')
}

# --- the service (gives us the workspace/owner id for the log query) -------
try {
    $service = Invoke-Render "/services/$ServiceId"
} catch {
    Write-Error "Could not read service $ServiceId - $($_.Exception.Message)"
    exit 1
}
$OwnerId = $service.ownerId
if (-not $OwnerId) {
    Write-Error "Service $ServiceId has no ownerId; cannot query logs."
    exit 1
}

# --- pick the deploy -------------------------------------------------------
$deploys = Invoke-Render "/services/$ServiceId/deploys?limit=25"
$entries = @($deploys | ForEach-Object { $_.deploy })
if (-not $entries) {
    Write-Host "No deploys found for $ServiceId."
    exit 0
}
if ($DeployId) {
    $deploy = $entries | Where-Object { $_.id -eq $DeployId } | Select-Object -First 1
    if (-not $deploy) { Write-Error "Deploy $DeployId is not in the last 25 deploys."; exit 1 }
} else {
    $deploy = $entries[0]
}

Write-Host ""
Write-Host "Service : $($service.name)  ($ServiceId)"
Write-Host "Deploy  : $($deploy.id)  [$($deploy.status)]  trigger=$($deploy.trigger)"
if ($deploy.commit -and $deploy.commit.id) {
    Write-Host "Commit  : $($deploy.commit.id.Substring(0, [Math]::Min(7, $deploy.commit.id.Length)))  $($deploy.commit.message)"
}
Write-Host "Started : $($deploy.startedAt)"
if ($deploy.finishedAt) { Write-Host "Finished: $($deploy.finishedAt)" }
Write-Host ""

if ($deploy.status -notin @('build_failed', 'failed', 'update_failed', 'canceled')) {
    Write-Host "Nothing to diagnose - deploy status is '$($deploy.status)'."
    exit 0
}

# --- the failure reason (from the deploy's own event) ----------------------
$Events = New-Object System.Collections.ArrayList
$Cursor = ''
for ($page = 0; $page -lt 5; $page++) {
    $path = "/services/$ServiceId/events?limit=100"
    if ($Cursor) { $path += "&cursor=$Cursor" }
    $chunk = Invoke-Render $path
    foreach ($item in @($chunk)) { [void]$Events.Add($item.event) }
    $next = ($chunk | Select-Object -Last 1).cursor
    if (-not $next -or $next -eq $Cursor) { break }
    $Cursor = $next
}

$ended = $Events | Where-Object {
    $_.type -eq 'deploy_ended' -and $_.details.deployId -eq $deploy.id
} | Select-Object -First 1

if ($ended -and $ended.details.reason) {
    $reason = $ended.details.reason
    $parts = @()
    foreach ($p in $reason.PSObject.Properties) {
        $v = $p.Value
        if ($v -is [psobject] -and $v.PSObject.Properties['id']) {
            $parts += "$($p.Name): $($v.id)"
        } elseif ($v -is [psobject] -and $v.PSObject.Properties['nonZeroExit']) {
            $parts += "$($p.Name): exit code $($v.nonZeroExit)"
        } else {
            $parts += "$($p.Name): $v"
        }
    }
    if ($parts) { Write-Host ("Reason  : " + ($parts -join '; ')) ; Write-Host "" }
}

# --- the build that deploy ran (build events inside the deploy's window) ---
$start = [datetime]::Parse($deploy.startedAt).ToUniversalTime()
$finish = if ($deploy.finishedAt) { [datetime]::Parse($deploy.finishedAt).ToUniversalTime() } else { [datetime]::UtcNow }
$buildId = ($Events | Where-Object {
    $_.type -eq 'build_started' -and
    ([datetime]::Parse($_.timestamp).ToUniversalTime() -ge $start.AddSeconds(-5)) -and
    ([datetime]::Parse($_.timestamp).ToUniversalTime() -le $finish.AddSeconds(5))
} | Select-Object -Last 1).details.buildId

if (-not $buildId) {
    Write-Host "No build id found for this deploy - open the dashboard for the full log."
    exit 0
}
Write-Host "Build   : $buildId"
Write-Host ""

# --- the log tail ----------------------------------------------------------
$limit = if ($Full) { 1000 } else { [Math]::Max($Tail, 1) }
$escapedOwner = [uri]::EscapeDataString($OwnerId)
$logPath = "/logs?ownerId=$escapedOwner&resource=$ServiceId&build=$buildId&type=build&direction=backward&limit=$limit"
$logs = Invoke-Render $logPath
# The API returns the newest $limit lines already in chronological order.
$lines = @($logs.logs | ForEach-Object { Strip-Ansi $_.message })

Write-Host "----- last $($lines.Count) build log lines (oldest first) -----"
foreach ($line in $lines) { Write-Host $line }
Write-Host "-------------------------------------------------------------"
if ($logs.hasMore -and -not $Full) {
    Write-Host "(earlier lines were cut off - use -Full or -Tail 200 for more)"
}
