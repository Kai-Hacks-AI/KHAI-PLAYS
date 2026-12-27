# start-lenses.ps1: starts one step of the lens tests (#473). After Tech Table's start-language.ps1 (1087).
# Save OUTSIDE the room at %PUBLIC%\khai-plays\start\start-lenses.ps1.
# Run in a normal PowerShell 7 window (pwsh), NOT Git Bash.
# Starts no session without the Owner's explicit yes.
param(
  [Parameter(Mandatory = $true)][ValidateSet('grimm', 'andersen')][string]$Lens,
  [Parameter(Mandatory = $true)]
  [ValidateSet('setup', 'check', 'codex-login', 'reader-1', 'reader-2', 'alone', 'scenes', 'facts', 'moves')]
  [string]$Step,
  [string]$TextsDir = '',
  [string]$LensCommit = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($env:MSYSTEM) { throw 'STOP: run in a normal PowerShell 7 window (pwsh), not Git Bash / MSYS.' }
if ($PSVersionTable.PSVersion.Major -lt 7) { throw "STOP: PowerShell 7+ required, got $($PSVersionTable.PSVersion)" }

# The rooms lie in the public folder: outside the user profile, and no name of a person or a test is in the path,
# because every session is told its folder and the records keep it.
$BASE       = Join-Path $env:PUBLIC 'khai-plays'
$ROOM       = Join-Path $BASE 'room-2'
# The folder of a test doesn't name its lens, for the same reason.
$OWN        = Join-Path $ROOM ($Lens -eq 'grimm' ? '1' : '2')
$TEMP_ISO   = Join-Path $ROOM 'temp'
$SOURCE_DIR = Join-Path $ROOM 'source'
$PROG_DIR   = Join-Path $ROOM 'programs'
$CODEX_DIR  = Join-Path $ROOM 'codex-login'
$CODEX_JS   = Join-Path $ROOM 'programs\node_modules\@openai\codex\bin\codex.js'
$CLAUDE_BIN = Join-Path $ROOM 'programs\node_modules\@anthropic-ai\claude-code\bin\claude.exe'
$LENSES     = Join-Path $ROOM 'source\lens-run\lenses.mjs'
$LENSES_SHA = '6c03886398424ccaac841ea1628a340f580cef9d23595dba167bcfd5b04e0987'

$userRoot = [IO.Path]::GetFullPath($env:USERPROFILE).TrimEnd('\') + '\'
$roomFull = [IO.Path]::GetFullPath($ROOM).TrimEnd('\') + '\'
if ($roomFull.StartsWith($userRoot, [StringComparison]::OrdinalIgnoreCase)) { throw "STOP: $ROOM must lie outside USERPROFILE" }

$nodeVer = (& node -v 2>$null)
if ($LASTEXITCODE -ne 0 -or $nodeVer -notmatch '^v(22|24)\.') {
  throw "STOP: Node v22 or v24 required, got '$nodeVer'"
}

if ($Step -eq 'setup') {
  if (-not $TextsDir -or -not (Test-Path -LiteralPath $TextsDir -PathType Container)) {
    throw "STOP: setup requires -TextsDir pointing to a folder containing texts-$Lens-1 and texts-$Lens-2 (four .txt files each)"
  }
  if (-not $LensCommit -or $LensCommit -notmatch '^[0-9a-fA-F]{7,40}$') {
    throw 'STOP: setup requires -LensCommit (merge commit SHA of the cast lens)'
  }
  foreach ($d in $ROOM, $TEMP_ISO, $SOURCE_DIR, $PROG_DIR, (Join-Path $ROOM 'lenses')) {
    New-Item -ItemType Directory -Force -Path $d | Out-Null
  }
  if (-not (Test-Path -LiteralPath $LENSES)) {
    throw "STOP: missing $LENSES. Clone source/ at the commit named in the start request (with git -c core.autocrlf=false) first."
  }
  $got = (Get-FileHash -Algorithm SHA256 $LENSES).Hash.ToLower()
  if ($got -ne $LENSES_SHA) { throw "STOP: lenses.mjs SHA-256 mismatch: got $got want $LENSES_SHA" }
  foreach ($n in 1, 2) {
    $src = Join-Path $TextsDir "texts-$Lens-$n"
    if (-not (Test-Path -LiteralPath $src -PathType Container)) { throw "STOP: missing $src" }
    $txts = @(Get-ChildItem -LiteralPath $src -File -Filter '*.txt')
    if ($txts.Count -ne 4) { throw "STOP: $src has $($txts.Count) .txt files; expected 4" }
    $dst = Join-Path $ROOM "texts-$Lens-$n"
    if ((Test-Path -LiteralPath $dst) -and @(Get-ChildItem -LiteralPath $dst -Force).Count -gt 0) {
      throw "STOP: $dst already exists and is not empty"
    }
    New-Item -ItemType Directory -Force -Path $dst | Out-Null
    foreach ($t in $txts) { Copy-Item -LiteralPath $t.FullName -Destination (Join-Path $dst $t.Name) }
  }
  $lensDst = Join-Path $ROOM "lenses\$Lens"
  if ((Test-Path -LiteralPath $lensDst) -and @(Get-ChildItem -LiteralPath $lensDst -Force).Count -gt 0) {
    throw "STOP: $lensDst already exists and is not empty"
  }
  New-Item -ItemType Directory -Force -Path $lensDst | Out-Null
  $tar = Join-Path $TEMP_ISO "$Lens.tar"
  try {
    & git -c core.autocrlf=false -C $SOURCE_DIR archive --format=tar -o $tar "${LensCommit}:patterns/$Lens" play.md process position pitch
    if ($LASTEXITCODE -ne 0) { throw "STOP: git archive failed for ${LensCommit}:patterns/$Lens" }
    & tar -xf $tar -C $lensDst
    if ($LASTEXITCODE -ne 0) { throw "STOP: tar extract failed for $lensDst" }
  }
  finally {
    if (Test-Path -LiteralPath $tar) { Remove-Item -LiteralPath $tar -Force }
  }
  if (Test-Path -LiteralPath (Join-Path $lensDst 'sourcebook.md')) {
    throw "STOP: sourcebook.md must not be present in $lensDst"
  }
  Write-Host "SETUP DONE for $Lens (texts copied to texts-$Lens-1 and texts-$Lens-2 only, never results/)."
  if ($Lens -eq 'andersen') {
    Write-Host 'Note: Andersen scenes also play lenses\grimm\; ensure Grimm was set up first.'
  }
  Write-Host "Next: ensure programs\ has Claude Code 2.1.358 and Codex 0.179.0, then run: $Lens check"
  exit 0
}

foreach ($f in $LENSES, $CODEX_JS, $CLAUDE_BIN) { if (-not (Test-Path -LiteralPath $f)) { throw "STOP: missing $f" } }
$claudeBytes = (Get-Item -LiteralPath $CLAUDE_BIN).Length
if ($claudeBytes -le 102400) {
  throw "STOP: $CLAUDE_BIN is only $claudeBytes bytes (looks like an npm placeholder, not the real native binary)"
}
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
if ($rc -ne 0) {
  Write-Host "STOPPED at: $Lens $Step (exit code $rc)"
}
else {
  Write-Host "exit code 0 ($Lens $Step)"
  switch ($Step) {
    'reader-1' { Write-Host "STOP 1 OF 4 (reader-1): Compare $OWN\results\reading\check-1\answer.md with $OWN\private\check-1\key.json. Any unclear line may be reworded once only after telling Preview Panel first. Never copy private\ or texts-* into results\." }
    'reader-2' { Write-Host "STOP 2 OF 4 (reader-2): Compare $OWN\results\reading\check-2\answer.md with $OWN\private\check-2\key.json. Nothing changes after check 2; a failed check is not repeated." }
    'alone'    { Write-Host "STOP 3 OF 4 (alone): Read $OWN\results\reading\reading-0. Missing material or something borrowed: stop and ask the Owner before running scenes." }
    'facts'    { Write-Host "STOP 4 OF 4 (facts): Read $OWN\results\reading\. Something borrowed from an excluded tale: stop and ask the Owner before running moves." }
    'moves'    { Write-Host "ALL STEPS COMPLETE ($Lens). Delete $CODEX_DIR when the test is over. Only $OWN\results\ enters the record." }
  }
}
exit $rc
