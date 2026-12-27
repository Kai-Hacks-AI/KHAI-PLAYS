# start-lenses.ps1: starts one step of the lens tests (#473). After Tech Table's start-language.ps1 (1087).
# Save OUTSIDE the room at C:\khai-start\start-lenses.ps1.
# Run in a normal PowerShell 7 window (pwsh), NOT Git Bash.
# Starts no session without the Owner's explicit yes.
param(
  [Parameter(Mandatory = $true)][ValidateSet('grimm', 'andersen')][string]$Lens,
  [Parameter(Mandatory = $true)]
  [ValidateSet('check', 'codex-login', 'reader-1', 'reader-2', 'alone', 'scenes', 'facts', 'moves')]
  [string]$Step
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($env:MSYSTEM) { throw 'STOP: run in a normal PowerShell 7 window (pwsh), not Git Bash / MSYS.' }
if ($PSVersionTable.PSVersion.Major -lt 7) { throw "STOP: PowerShell 7+ required, got $($PSVersionTable.PSVersion)" }

$ROOM      = 'C:\khai-lenses'
$TEMP_ISO  = Join-Path $ROOM 'temp'
$CODEX_DIR = Join-Path $ROOM 'codex-login'
$CODEX_JS  = Join-Path $ROOM 'programs\node_modules\@openai\codex\bin\codex.js'
$LENSES    = Join-Path $ROOM 'source\lens-run\lenses.mjs'
$LENSES_SHA = 'da22f6597b9fb5bc44bcd641f04cdad1a8247de4d07a60af91737f42c9e62206'

if ($ROOM.StartsWith($env:USERPROFILE, [StringComparison]::OrdinalIgnoreCase)) { throw "STOP: $ROOM must lie outside USERPROFILE" }
foreach ($f in $LENSES, $CODEX_JS) { if (-not (Test-Path $f)) { throw "STOP: missing $f" } }
$got = (Get-FileHash -Algorithm SHA256 $LENSES).Hash.ToLower()
if ($got -ne $LENSES_SHA) { throw "STOP: lenses.mjs SHA-256 mismatch: got $got want $LENSES_SHA" }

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
    if ($Step -in 'alone', 'scenes') {
      $sec = Read-Host -Prompt 'Paste CLAUDE_CODE_OAUTH_TOKEN (from claude setup-token; Usage credits OFF)' -AsSecureString
      $env:CLAUDE_CODE_OAUTH_TOKEN = ConvertFrom-SecureString -SecureString $sec -AsPlainText
      if (-not $env:CLAUDE_CODE_OAUTH_TOKEN) { throw 'STOP: empty CLAUDE_CODE_OAUTH_TOKEN' }
    }
    & node $LENSES $Lens $Step
  }
  $rc = $LASTEXITCODE
}
finally {
  foreach ($k in 'CLAUDE_CODE_OAUTH_TOKEN', 'CODEX_HOME') { Remove-Item "Env:$k" -ErrorAction SilentlyContinue }
}
if ($rc -ne 0) { Write-Host "STOPPED at: $Lens $Step (exit code $rc)" } else { Write-Host "exit code 0 ($Lens $Step)" }
exit $rc
