# start-slice.ps1: starts one step of the first slice of Language and Tongues (1235, #553). After start-evaluation-2.ps1.
# Save OUTSIDE the room at %PUBLIC%\khai-plays\start\start-slice.ps1.
# Run in a normal PowerShell 7 window (pwsh), NOT Git Bash.
# language and tongues each need -Yes with the link to the Owner's comment that allows exactly this step.
param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('setup', 'check', 'language', 'tongues')]
  [string]$Step,
  [string]$Yes = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($env:MSYSTEM) { throw 'STOP: run in a normal PowerShell 7 window (pwsh), not Git Bash / MSYS.' }
if ($PSVersionTable.PSVersion.Major -lt 7) { throw "STOP: PowerShell 7+ required, got $($PSVersionTable.PSVersion)" }

$plays = $Step -in 'language', 'tongues'
if ($plays -and -not $Yes) { throw "STOP: -Step $Step needs -Yes <link to the Owner's comment that allows it>" }
if (-not $plays -and $Yes) { throw "STOP: -Yes is only valid with language or tongues (got -Step $Step)" }

# The room lies in the public folder: outside the user profile, and no name of a person or a test is in the path,
# because every session is told its folder and the records keep it.
$ROOM        = Join-Path (Join-Path $env:PUBLIC 'khai-plays') 'room-11'
$TEMP_ISO    = Join-Path $ROOM 'temp'
$SOURCE_DIR  = Join-Path $ROOM 'source'
$PROG_DIR    = Join-Path $ROOM 'programs'
$CLAUDE_BIN  = Join-Path $ROOM 'programs\node_modules\@anthropic-ai\claude-code\bin\claude.exe'
$PROGRAM     = Join-Path $ROOM 'source\promptbook-delivery\run-slice.mjs'
$PROGRAM_SHA = '70ff63a5ec688ed39c83d7019298adaa3241c47106a59c9d399f52f6987e3129'

$userRoot = [IO.Path]::GetFullPath($env:USERPROFILE).TrimEnd('\') + '\'
$roomFull = [IO.Path]::GetFullPath($ROOM).TrimEnd('\') + '\'
if ($roomFull.StartsWith($userRoot, [StringComparison]::OrdinalIgnoreCase)) { throw "STOP: $ROOM must lie outside USERPROFILE" }

$nodeVer = (& node -v 2>$null)
if ($LASTEXITCODE -ne 0 -or $nodeVer -notmatch '^v(22|24)\.') { throw "STOP: Node v22 or v24 required, got '$nodeVer'" }

if ($Step -eq 'setup') {
  foreach ($d in $ROOM, $TEMP_ISO, $SOURCE_DIR, $PROG_DIR) { New-Item -ItemType Directory -Force -Path $d | Out-Null }
  if (Test-Path -LiteralPath $PROGRAM) {
    $got = (Get-FileHash -Algorithm SHA256 -LiteralPath $PROGRAM).Hash.ToLower()
    if ($got -ne $PROGRAM_SHA) { throw "STOP: run-slice.mjs SHA-256 mismatch: got $got want $PROGRAM_SHA" }
    Write-Host "Found pinned run-slice.mjs ($got)."
  }
  else { Write-Host "Missing $PROGRAM. Clone the frozen commit into $SOURCE_DIR with git -c core.autocrlf=false." }
  Write-Host "SETUP DONE for $ROOM. Next: put Claude Code 2.1.358 into $PROG_DIR, then run: -Step check"
  exit 0
}

foreach ($f in $PROGRAM, $CLAUDE_BIN) { if (-not (Test-Path -LiteralPath $f)) { throw "STOP: missing $f" } }
$claudeBytes = (Get-Item -LiteralPath $CLAUDE_BIN).Length
if ($claudeBytes -le 102400) { throw "STOP: $CLAUDE_BIN is only $claudeBytes bytes (looks like an npm placeholder, not the real native binary)" }
$got = (Get-FileHash -Algorithm SHA256 -LiteralPath $PROGRAM).Hash.ToLower()
if ($got -ne $PROGRAM_SHA) { throw "STOP: run-slice.mjs SHA-256 mismatch: got $got want $PROGRAM_SHA" }

New-Item -ItemType Directory -Force -Path $TEMP_ISO | Out-Null
foreach ($k in 'TEMP', 'TMP', 'TMPDIR') { Set-Item "Env:$k" $TEMP_ISO }
foreach ($k in 'ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL', 'OPENAI_API_KEY', 'CLAUDE_API_KEY', 'CODEX_API_KEY') { Remove-Item "Env:$k" -ErrorAction SilentlyContinue }

$rc = 1
try {
  if ($plays) {
    $sec = Read-Host -Prompt 'Paste CLAUDE_CODE_OAUTH_TOKEN (from claude setup-token; Usage credits OFF)' -AsSecureString
    $env:CLAUDE_CODE_OAUTH_TOKEN = ConvertFrom-SecureString -SecureString $sec -AsPlainText
    if (-not $env:CLAUDE_CODE_OAUTH_TOKEN) { throw 'STOP: empty CLAUDE_CODE_OAUTH_TOKEN' }
    & node $PROGRAM $Step $Yes
  }
  else { & node $PROGRAM $Step }
  $rc = $LASTEXITCODE
}
finally { Remove-Item 'Env:CLAUDE_CODE_OAUTH_TOKEN' -ErrorAction SilentlyContinue }

if ($rc -ne 0) { Write-Host "STOPPED at: $Step (exit code $rc). Keep everything as it is and report it. Nothing is repeated." }
else { Write-Host "exit code 0 ($Step)" }
exit $rc
