# start-evaluation-2.ps1: starts one step of Tongues evaluation-2 (#438). After Tech Table's start-language.ps1 (1087).
# Save OUTSIDE the room at %PUBLIC%\khai-plays\start\start-evaluation-2.ps1.
# Run in a normal PowerShell 7 window (pwsh), NOT Git Bash.
# Starts no session without the Owner's explicit yes.
param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('setup', 'check', 'codex-login', 'reader', 'scenes', 'readings', 'again')]
  [string]$Step,
  [string]$Id = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($env:MSYSTEM) { throw 'STOP: run in a normal PowerShell 7 window (pwsh), not Git Bash / MSYS.' }
if ($PSVersionTable.PSVersion.Major -lt 7) { throw "STOP: PowerShell 7+ required, got $($PSVersionTable.PSVersion)" }
if (-not $env:PUBLIC) { throw 'STOP: the variable PUBLIC is not set' }

if ($Step -eq 'again' -and -not $Id) { throw 'STOP: -Step again requires -Id <run or reading>' }
if ($Step -ne 'again' -and $Id) { throw "STOP: -Id is only valid with -Step again (got -Step $Step -Id $Id)" }

# The rooms lie in the public folder: outside the user profile, and no name of a person or a test is in the path,
# because every session is told its folder and the records keep it.
$BASE       = Join-Path $env:PUBLIC 'khai-plays'
$ROOM       = Join-Path $BASE 'room-3'
$TEMP_ISO   = Join-Path $ROOM 'temp'
$SOURCE_DIR = Join-Path $ROOM 'source'
$PROG_DIR   = Join-Path $ROOM 'programs'
$CODEX_DIR  = Join-Path $ROOM 'codex-login'
$CODEX_JS   = Join-Path $ROOM 'programs\node_modules\@openai\codex\bin\codex.js'
$CLAUDE_BIN = Join-Path $ROOM 'programs\node_modules\@anthropic-ai\claude-code\bin\claude.exe'
$PROGRAM    = Join-Path $ROOM 'source\tongues-evaluation-2\evaluation-2.mjs'
$PROGRAM_SHA = '3aba683792611fbd7f875a8a765a4ff6a791cae69cb6dc0742f8b560aac9ad0b'

$userRoot = [IO.Path]::GetFullPath($env:USERPROFILE).TrimEnd('\') + '\'
$roomFull = [IO.Path]::GetFullPath($ROOM).TrimEnd('\') + '\'
if ($roomFull.StartsWith($userRoot, [StringComparison]::OrdinalIgnoreCase)) { throw "STOP: $ROOM must lie outside USERPROFILE" }

$nodeVer = (& node -v 2>$null)
if ($LASTEXITCODE -ne 0 -or $nodeVer -notmatch '^v(22|24)\.') {
  throw "STOP: Node v22 or v24 required, got '$nodeVer'"
}

if ($Step -eq 'setup') {
  foreach ($d in $ROOM, $TEMP_ISO, $SOURCE_DIR, $PROG_DIR) {
    New-Item -ItemType Directory -Force -Path $d | Out-Null
  }
  if (Test-Path -LiteralPath $PROGRAM) {
    $got = (Get-FileHash -Algorithm SHA256 $PROGRAM).Hash.ToLower()
    if ($got -ne $PROGRAM_SHA) { throw "STOP: evaluation-2.mjs SHA-256 mismatch: got $got want $PROGRAM_SHA" }
    Write-Host "Found pinned evaluation-2.mjs ($got)."
  }
  else {
    Write-Host "Missing $PROGRAM. Clone the frozen commit into $SOURCE_DIR with git -c core.autocrlf=false."
  }
  Write-Host "SETUP DONE for $ROOM (outside USERPROFILE)."
  Write-Host "Next: ensure $PROG_DIR has Claude Code 2.1.358 and Codex 0.179.0, then run: -Step check"
  exit 0
}

foreach ($f in $PROGRAM, $CODEX_JS, $CLAUDE_BIN) { if (-not (Test-Path -LiteralPath $f)) { throw "STOP: missing $f" } }
$claudeBytes = (Get-Item -LiteralPath $CLAUDE_BIN).Length
if ($claudeBytes -le 102400) {
  throw "STOP: $CLAUDE_BIN is only $claudeBytes bytes (looks like an npm placeholder, not the real native binary)"
}
$got = (Get-FileHash -Algorithm SHA256 $PROGRAM).Hash.ToLower()
if ($got -ne $PROGRAM_SHA) { throw "STOP: evaluation-2.mjs SHA-256 mismatch: got $got want $PROGRAM_SHA" }

New-Item -ItemType Directory -Force -Path $TEMP_ISO | Out-Null
foreach ($k in 'TEMP', 'TMP', 'TMPDIR') { Set-Item "Env:$k" $TEMP_ISO }
foreach ($k in 'ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL', 'OPENAI_API_KEY', 'CLAUDE_API_KEY', 'CODEX_API_KEY') {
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
      if ("$env:CLAUDE_CODE_OAUTH_TOKEN".Length -lt 40) { throw 'STOP: the login is empty or arrived incomplete' }
    }
    if ($Step -eq 'again') { & node $PROGRAM again $Id } else { & node $PROGRAM $Step }
  }
  $rc = $LASTEXITCODE
}
finally {
  foreach ($k in 'CLAUDE_CODE_OAUTH_TOKEN', 'CODEX_HOME') { Remove-Item "Env:$k" -ErrorAction SilentlyContinue }
}
if ($rc -ne 0) {
  Write-Host "STOPPED at: $Step (exit code $rc)"
}
else {
  Write-Host "exit code 0 ($Step)"
  switch ($Step) {
    'check'    { Write-Host 'CHECK DONE: 45 stand-in sessions passed; order of 18 runs and Owner-read scene drawn. No model was called. Next: codex-login (once), then reader only after Owner start authorization.' }
    'reader'   { Write-Host "STOP 1 OF 2 (reader): Review the three language pass/fail lines ($ROOM\results\reader-test.json). If 2+ fail, the test ends (report to Owner). If 1 fails, stop and report before going on (the other two scenes must agree). Otherwise: scenes." }
    'scenes'   { Write-Host "SCENES DONE: $ROOM\results\for-the-owner.txt is ready for the Owner. Keep $ROOM\private\owner-key.json closed until the Owner answers or declines. Report any NOT OPENED lines (counts as it stands, do not repeat). Next: readings." }
    'readings' { Write-Host "STOP 2 OF 2 (readings): Inspect $ROOM\results\count.json (check any toCheck lines / CAN'T BE COUNTED answers by a person; do not repeat). Delete $CODEX_DIR when the test is over. Only $ROOM\results\ enters the record." }
    'again'    { Write-Host "AGAIN DONE: $Id moved to $ROOM\results\failed\$Id. Re-run the interrupted step (reader, scenes, or readings)." }
  }
}
exit $rc
