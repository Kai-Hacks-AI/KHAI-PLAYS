# start-evaluation-2.ps1: starts one step of Tongues evaluation-2 (#438). After Tech Table's start-language.ps1 (1087).
# Save OUTSIDE the room at C:\khai-start\start-evaluation-2.ps1.
# Run in a normal PowerShell 7 window (pwsh), NOT Git Bash.
# Starts no session without the Owner's explicit yes.
param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('check', 'codex-login', 'reader', 'scenes', 'readings', 'again')]
  [string]$Step,
  [string]$Id = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($env:MSYSTEM) { throw 'STOP: run in a normal PowerShell 7 window (pwsh), not Git Bash / MSYS.' }
if ($PSVersionTable.PSVersion.Major -lt 7) { throw "STOP: PowerShell 7+ required, got $($PSVersionTable.PSVersion)" }

$ROOM      = 'C:\khai-tongues-2'
$TEMP_ISO  = Join-Path $ROOM 'temp'
$CODEX_DIR = Join-Path $ROOM 'codex-login'
$CODEX_JS  = Join-Path $ROOM 'programs\node_modules\@openai\codex\bin\codex.js'
$PROGRAM   = Join-Path $ROOM 'source\tongues-evaluation-2\evaluation-2.mjs'
$PROGRAM_SHA = '0b825bb6d8535f4bb3d0f82e88b72d50f69c9daf78c5ff18cf4e035effac454d'

if ($ROOM.StartsWith($env:USERPROFILE, [StringComparison]::OrdinalIgnoreCase)) { throw "STOP: $ROOM must lie outside USERPROFILE" }
foreach ($f in $PROGRAM, $CODEX_JS) { if (-not (Test-Path $f)) { throw "STOP: missing $f" } }
$got = (Get-FileHash -Algorithm SHA256 $PROGRAM).Hash.ToLower()
if ($got -ne $PROGRAM_SHA) { throw "STOP: evaluation-2.mjs SHA-256 mismatch: got $got want $PROGRAM_SHA" }

New-Item -ItemType Directory -Force -Path $TEMP_ISO | Out-Null
foreach ($k in 'TEMP', 'TMP', 'TMPDIR') { Set-Item "Env:$k" $TEMP_ISO }
foreach ($k in 'ANTHROPIC_API_KEY', 'OPENAI_API_KEY', 'CLAUDE_API_KEY', 'ANTHROPIC_AUTH_TOKEN') {
  Remove-Item "Env:$k" -ErrorAction SilentlyContinue
}

$rc = 1
try {
  if ($Step -eq 'codex-login') {
    New-Item -ItemType Directory -Force -Path $CODEX_DIR | Out-Null
    $env:CODEX_HOME = $CODEX_DIR
    & node $CODEX_JS login
  }
  else {
    if ($Step -eq 'scenes') {
      $sec = Read-Host -Prompt 'Paste CLAUDE_CODE_OAUTH_TOKEN (from claude setup-token; Usage credits OFF)' -AsSecureString
      $env:CLAUDE_CODE_OAUTH_TOKEN = ConvertFrom-SecureString -SecureString $sec -AsPlainText
      if (-not $env:CLAUDE_CODE_OAUTH_TOKEN) { throw 'STOP: empty CLAUDE_CODE_OAUTH_TOKEN' }
    }
    if ($Step -eq 'again') { & node $PROGRAM again $Id } else { & node $PROGRAM $Step }
  }
  $rc = $LASTEXITCODE
}
finally {
  foreach ($k in 'CLAUDE_CODE_OAUTH_TOKEN', 'CODEX_HOME') { Remove-Item "Env:$k" -ErrorAction SilentlyContinue }
}
if ($rc -ne 0) { Write-Host "STOPPED at: $Step (exit code $rc)" } else { Write-Host "exit code 0 ($Step)" }
exit $rc
