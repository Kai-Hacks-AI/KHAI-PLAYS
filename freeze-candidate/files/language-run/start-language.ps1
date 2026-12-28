# start-language.ps1: starts one step of the Language run (#438). Written by Tech Table (1087),
# room name set by Preview Panel.
# Save OUTSIDE the room at %PUBLIC%\khai-plays\start\start-language.ps1.
# Run in a normal PowerShell 7 window (pwsh), NOT Git Bash.
# Starts no session without the Owner's explicit yes.
param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('check', 'codex-login', 'first', 'speaking', 'alone', 'widths', 'readings', 'part3')]
  [string]$Step
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# Refuse Git Bash / MSYS environments (Unix tar shadows Windows tar, POSIX path rewriting).
if ($env:MSYSTEM) { throw 'STOP: run in a normal PowerShell 7 window (pwsh), not Git Bash / MSYS.' }
if ($PSVersionTable.PSVersion.Major -lt 7) { throw "STOP: PowerShell 7+ required, got $($PSVersionTable.PSVersion)" }
if (-not $env:PUBLIC) { throw 'STOP: the variable PUBLIC is not set' }

# The rooms lie in the public folder: outside the user profile, and no name of a person or a test is in the path,
# because every session is told its folder and the records keep it.
$BASE          = Join-Path $env:PUBLIC 'khai-plays'
$ROOM          = Join-Path $BASE 'room-1'
$SOURCE        = Join-Path $ROOM 'source'
$TEMP_ISO      = Join-Path $ROOM 'temp'
$CODEX_DIR     = Join-Path $ROOM 'codex-login'
$LANG_MJS      = Join-Path $SOURCE 'language-run\language.mjs'
$LANG_MJS_SHA  = 'ca020b2acca72f2dab4954d83d850c9055ba2e5bbb398b5205088f0584f0c674'
$PKTS_SUMS     = Join-Path $SOURCE 'scene-packets-language\packets\SHA256SUMS'
$PKTS_SUMS_SHA = '5243cb9454c0a594cccfe93118f698456e1b64a54f6b54f1568f5798b38c198b'
$OTHERS_SUMS   = Join-Path $SOURCE 'scene-packets-language\SHA256SUMS-other-inputs'
$OTHERS_SHA    = '53400dbc7e09bbd52ad8b498e4d0a9148f2dc94f52f6dff7527f27b09fc67721'
$CLAUDE_BIN    = Join-Path $ROOM 'programs\node_modules\@anthropic-ai\claude-code\bin\claude.exe'
$CODEX_JS      = Join-Path $ROOM 'programs\node_modules\@openai\codex\bin\codex.js'

# Hard lock: Part 3 (9 everyday + 5 Tongues-bearing packets: p-08, p-11, p-13, p-22, p-42) waits for #438.
if ($Step -eq 'part3') {
  throw 'STOP: Part 3 is held on #438 (Tongues) and requires check-freeze.mjs 2 plus separate Owner authorization.'
}

# Room must exist outside USERPROFILE.
$userRoot = [IO.Path]::GetFullPath($env:USERPROFILE).TrimEnd('\') + '\'
$roomFull = [IO.Path]::GetFullPath($ROOM).TrimEnd('\') + '\'
if ($roomFull.StartsWith($userRoot, [StringComparison]::OrdinalIgnoreCase)) {
  throw "STOP: $ROOM must lie outside USERPROFILE ($env:USERPROFILE)"
}
if (-not (Test-Path $SOURCE)) { throw "STOP: missing frozen source clone at $SOURCE" }

# Pin temp directories inside room (never use %TEMP%).
New-Item -ItemType Directory -Force -Path $TEMP_ISO | Out-Null
$env:TEMP = $TEMP_ISO
$env:TMP = $TEMP_ISO
$env:TMPDIR = $TEMP_ISO

# Scrub any metered API keys before anything runs.
foreach ($k in 'ANTHROPIC_API_KEY', 'OPENAI_API_KEY', 'CLAUDE_API_KEY', 'ANTHROPIC_AUTH_TOKEN') {
  Remove-Item "Env:$k" -ErrorAction SilentlyContinue
}

# Node 22/24 check and pinned binary checks (npm-12 placeholder binary guard).
$nodeVer = (node -v).Trim()
if ($nodeVer -notmatch '^v(22|24)\.') { throw "STOP: expected Node 22/24, got $nodeVer" }
if (-not (Test-Path $CLAUDE_BIN)) { throw "STOP: pinned Claude binary missing at $CLAUDE_BIN" }
$binSize = (Get-Item $CLAUDE_BIN).Length
if ($binSize -lt 100000) { throw "STOP: placeholder Claude binary ($binSize B) — reinstall pinned package." }
if (-not (Test-Path $CODEX_JS)) { throw "STOP: pinned Codex entry missing at $CODEX_JS" }

# Verify frozen harness and SHA256SUMS manifests before dispatching.
foreach ($pair in @(
  @($LANG_MJS,    $LANG_MJS_SHA,  'language-run/language.mjs'),
  @($PKTS_SUMS,   $PKTS_SUMS_SHA, 'packets/SHA256SUMS'),
  @($OTHERS_SUMS, $OTHERS_SHA,    'SHA256SUMS-other-inputs')
)) {
  if (-not (Test-Path $pair[0])) { throw "STOP: missing $($pair[2]) at $($pair[0])" }
  $got = (Get-FileHash -Algorithm SHA256 $pair[0]).Hash.ToLower()
  if ($got -ne $pair[1]) { throw "STOP: $($pair[2]) SHA-256 mismatch: got $got want $($pair[1])" }
}

if ($Step -eq 'codex-login') {
  New-Item -ItemType Directory -Force -Path $CODEX_DIR | Out-Null
  $env:CODEX_HOME = $CODEX_DIR
  Write-Host "Starting isolated Codex ChatGPT login (delete $CODEX_DIR when the test ends)..."
  & node $CODEX_JS login
  if ($LASTEXITCODE -ne 0) { throw "STOPPED at: codex-login (exit code $LASTEXITCODE)" }
  Write-Host 'exit code 0'
  return
}

# Claude steps prompt CLAUDE_CODE_OAUTH_TOKEN hidden; clear it in finally.
$needsClaude = $Step -in @('first', 'alone', 'widths')
$bstr = [IntPtr]::Zero
try {
  if ($needsClaude) {
    $sec = Read-Host -Prompt 'Paste CLAUDE_CODE_OAUTH_TOKEN (from claude setup-token; Usage credits OFF)' -AsSecureString
    $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
    $env:CLAUDE_CODE_OAUTH_TOKEN = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
    if ("$env:CLAUDE_CODE_OAUTH_TOKEN".Length -lt 40) { throw 'STOP: the login is empty or arrived incomplete' }
  }
  $env:CODEX_HOME = $CODEX_DIR
  & node $LANG_MJS $Step
  $rc = $LASTEXITCODE
  if ($rc -ne 0) {
    Write-Host "STOPPED at: $Step (exit code $rc)"
    exit $rc
  }
  Write-Host "exit code 0 ($Step)"
}
finally {
  if ($bstr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
  Remove-Item Env:CLAUDE_CODE_OAUTH_TOKEN -ErrorAction SilentlyContinue
  Remove-Item Env:CODEX_HOME -ErrorAction SilentlyContinue
}

if ($Step -eq 'speaking') {
  Write-Host 'HUMAN GATE: compare blind/answer.md against key.json (Distinct / Neighbours blur -> go on; No effect -> STOP for Owner).'
}
if ($Step -eq 'alone') {
  Write-Host 'HUMAN GATE: read whether the Pattern asked for missing material (if yes -> STOP for Owner).'
}
if ($Step -eq 'readings') {
  Write-Host "Parts 1 & 2 complete (70 planned sessions). Delete $CODEX_DIR once verified."
}
