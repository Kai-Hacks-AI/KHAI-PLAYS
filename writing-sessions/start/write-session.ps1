# write-session.ps1: one writing session, step by step. Called by start-grimm-play.ps1, start-andersen-play.ps1 and start-playhouse.ps1.
# Which files the author gets, and their hashes, stand in the cast authorization. Nothing else goes into the room.
# setup and check call no model and need no login. Both try the program with a stand-in, and setup keeps what the program said there, for the comparison.
param(
  [Parameter(Mandatory = $true)][string]$Name,
  [Parameter(Mandatory = $true)][string]$RoomName,
  [Parameter(Mandatory = $true)][string]$MessageSha,
  [Parameter(Mandatory = $true)][ValidateSet('check', 'setup', 'write', 'return')][string]$Step,
  [string]$Repo = 'C:\src\KHAI-PLAYS',
  [string]$AuthCommit = '',
  [string]$PagesDir = '',
  [string]$ProgramsDir = '',
  [string]$Output = '',
  [string]$Seen = '',
  [string]$Draft = '',
  [string]$Lens = '',
  [string]$Commission = "plays/$Name/commissions/plays-$Name",
  [string]$AuthName = 'auth-001.md',
  [string]$BriefName = 'author-brief.md',
  [int]$MaxMinutes = 180
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($env:MSYSTEM) { throw 'STOP: run in a normal PowerShell 7 window (pwsh), not Git Bash / MSYS.' }
if ($PSVersionTable.PSVersion.Major -lt 7) { throw "STOP: PowerShell 7+ required, got $($PSVersionTable.PSVersion)" }
if (-not $env:PUBLIC) { throw 'STOP: the variable PUBLIC is not set' }

$MODEL = 'claude-opus-5-6'; $EFFORT = 'medium'; $PROGRAM = '2.1.358'; $SKILL = 'khai-playwright'
$TOOLS = 'Read,Write,Edit,Skill'; $TOOLS_SEEN = 'Edit,Read,Skill,Write'; $MAX_TURNS = 4
# The program's own Skills are off, also the two that stay when the others are switched off together. The author has ours alone.
$SETTINGS = '{"disableBundledSkills":true,"skillOverrides":{"doctor":"off","plugin-authoring":"off","eval-builder":"off"}}'
$SKILL_SRC = "playmaking/opera/skills/$SKILL"
$STANDIN_SHA = '13baf6fe152e0f35231864e3f49e223399e0393908c3b286736cb2d4166a25c9'
$SENT_SHA = 'a7a5475e10e0f22cd78b9ab2303d81d0f695ec1a651eca031878ebd4b4230b6d'
$AUTH = "$Commission/authorizations/$AuthName"
$UNIT = ($Commission -split '/')[0, 1] -join '/'
if ($Draft -and $Step -ne 'check') { throw 'STOP: -Draft is only for check. Every other step needs the cast authorization' }
if ($Draft -and $AuthCommit) { throw 'STOP: give -Draft or -AuthCommit, not both' }

function Use-Room($name) { $script:ROOM = Join-Path $env:PUBLIC 'khai-plays' $name; $script:WORK = Join-Path $ROOM 'work' }
Use-Room ($Step -eq 'check' ? "$RoomName-try" : $RoomName)
# Beside the rooms, so that a failed room can be put away whole.
if (-not $ProgramsDir) { $ProgramsDir = Join-Path $env:PUBLIC 'khai-plays' 'programs' }
$CLAUDE = Join-Path $ProgramsDir 'node_modules' '@anthropic-ai' 'claude-code' 'bin' 'claude.exe'

function Get-Sha($file) { (Get-FileHash -Algorithm SHA256 -LiteralPath $file).Hash.ToLower() }
function Save-Hashes($folder, $file) {
  Get-ChildItem -Recurse -File -Force $folder | Sort-Object FullName | ForEach-Object {
    (Get-Sha $_.FullName) + '  ' + $_.FullName.Substring($folder.Length + 1).Replace('\', '/')
  } | Set-Content -Encoding utf8 $file
}
# Nothing may have changed in the author's folder since the script last looked.
function Assert-Unchanged($list) {
  $links = @(@(Get-Item -Force -LiteralPath $WORK) + @(Get-ChildItem -Recurse -Force $WORK) | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint })
  if ($links.Count) { throw "STOP: a link lies in the author's folder: $($links[0].FullName)" }
  $now = Join-Path $ROOM 'now.sha256'
  Save-Hashes $WORK $now
  $changes = @(Compare-Object @(Get-Content -LiteralPath $list) @(Get-Content -LiteralPath $now))
  Remove-Item -LiteralPath $now
  if ($changes.Count) { throw "STOP: the author's folder has changed since $(Split-Path -Leaf $list): $(@($changes | ForEach-Object { ($_.InputObject -split '  ', 2)[1] } | Sort-Object -Unique) -join ', ')" }
}
function Invoke-Git { & git -C $Repo -c core.autocrlf=false @args; if ($LASTEXITCODE) { throw "STOP: git $($args[0]) failed" } }

# The room lies outside the profile and every repository, and no instructions for a program lie above it.
$userRoot = [IO.Path]::GetFullPath($env:USERPROFILE).TrimEnd('\', '/') + [IO.Path]::DirectorySeparatorChar
if (([IO.Path]::GetFullPath($ROOM) + [IO.Path]::DirectorySeparatorChar).StartsWith($userRoot, [StringComparison]::OrdinalIgnoreCase)) { throw "STOP: $ROOM must lie outside USERPROFILE" }
for ($up = $ROOM; $up; $up = Split-Path $up) {
  foreach ($bad in '.git', '.claude', 'CLAUDE.md', 'CLAUDE.local.md') { if (Test-Path -LiteralPath (Join-Path $up $bad)) { throw "STOP: $bad lies in $up" } }
}

# What the authorization allows: its commit, and every file with its hash. Only files of this one session may stand in it.
function Read-Authorization([string]$commit) {
  if ($Draft) { $auth = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $Draft).ProviderPath).Replace("`r`n", "`n") }
  else {
    if ($commit -notmatch '^[0-9a-f]{40}$') { throw 'STOP: -AuthCommit needs the full commit that cast the authorization' }
    & git -C $Repo cat-file -e "${commit}:$AUTH" 2>$null
    if ($LASTEXITCODE) { throw "STOP: $commit holds no authorization of this session, or it isn't fetched yet: $AUTH" }
    $auth = (Invoke-Git show "${commit}:$AUTH") -join "`n"
  }
  if ($auth -notmatch '(?m)^definition_pin:\n  repo: \S+\n  commit: "?([0-9a-f]{40})"?$') { throw 'STOP: the authorization names no commit' }
  $pin = $Matches[1]
  if ($pin -eq $commit) { throw 'STOP: -AuthCommit is the commit of the briefs, not the one that cast the authorization' }
  foreach ($line in "id: $($AuthName -replace '\.md$')", "unit: $UNIT", "commission: $(($Commission -split '/')[-1])") {
    if ($auth -notmatch "(?m)^$([regex]::Escape($line))$") { throw "STOP: this is the authorization of another session, it doesn't say $line" }
  }
  foreach ($line in "model: $MODEL", "effort: $EFFORT", "program: Claude Code $PROGRAM", "minutes: $MaxMinutes") {
    if ($auth -notmatch "(?m)^    $([regex]::Escape($line))$") { throw "STOP: the authorization doesn't say $line" }
  }
  $paths = [regex]::Matches($auth, '(?m)^ *- path: (\S+)$')
  $inputs = @([regex]::Matches($auth, '(?m)^      - path: (\S+)\n        sha256: "?([0-9a-f]{64})"?$'))
  if (-not $inputs.Count -or $inputs.Count -ne $paths.Count) { throw "STOP: $($paths.Count) files in the authorization, $($inputs.Count) with a hash" }
  $want = [ordered]@{}
  foreach ($one in $inputs) {
    $path = $one.Groups[1].Value
    if ($path -notmatch '^[A-Za-z0-9_-][A-Za-z0-9._-]*(/[A-Za-z0-9_-][A-Za-z0-9._-]*)+$') { throw "STOP: $path is no plain path" }
    if ($want.Contains($path)) { throw "STOP: $path is listed twice" }
    $want[$path] = $one.Groups[2].Value
  }
  if (-not $want.Contains("$Commission/$BriefName")) { throw 'STOP: the authorization does not list the brief of this session' }
  $tale = $Lens -eq 'grimm' ? @('tale/tale.txt') : $Lens ? @('tale/page-1.jpg', 'tale/page-2.jpg', 'tale/page-3.jpg') : @()
  if (@($want.Keys | Where-Object { $_ -like 'tale/*' }) -join ' ' -cne ($tale -join ' ')) { throw "STOP: the authorization lists another tale than this session gets" }
  if ($Lens -and -not @($want.Keys | Where-Object { $_ -clike "playhouses/$Lens/company/*" }).Count) { throw "STOP: the authorization offers no text of the $Lens Playhouse" }
  foreach ($path in $want.Keys) {
    if ($path -ceq "$Commission/$BriefName" -or $path -like 'tale/*' -or $path -clike "$SKILL_SRC/*") { continue }
    # A Play may borrow single texts from the Company of its own Playhouse. The overview of that Company is a record and isn't lent.
    if ($Lens -and $path -cmatch '^playhouses/([a-z-]+)/company/(?!README\.md$)([a-z0-9-]+/)*[a-z0-9-]+\.md$' -and $Matches[1] -ceq $Lens) { continue }
    $pattern = $path -cmatch '^patterns/([a-z-]+)/(?!(.*/)?(rehearsals|commissions)/)([a-z0-9-]+/)*[a-z0-9-]+\.md$' ? $Matches[1] : ''
    if (-not $pattern -or $path -like '*/sourcebook.md' -or $pattern -in 'grimm', 'andersen') { throw "STOP: $path must never reach this author" }
  }
  @{ pin = $pin; want = $want }
}

# An authorization that was right once may be outdated. GitHub's state of today decides.
function Assert-Current($allowed, [string]$commit) {
  # The Rehearsal has the name of the commission. A unit can have a second one, as the Personas of a Playhouse do.
  $branch = 'rehearsal/' + (($Commission -split '/')[-1] -replace '^([a-z]+)-', '$1/'); $tip = "refs/remotes/origin/$branch"
  Invoke-Git fetch --quiet origin "+refs/heads/${branch}:$tip"
  if (-not $Draft) {
    & git -C $Repo merge-base --is-ancestor $commit $tip
    if ($LASTEXITCODE) { throw "STOP: $commit is not on $branch. Take the commit there that cast the authorization" }
    if ((Invoke-Git rev-parse "${commit}:$AUTH") -ne (Invoke-Git rev-parse "${tip}:$AUTH")) { throw 'STOP: the authorization has changed since that commit' }
    foreach ($other in @(Invoke-Git ls-tree --name-only $tip "$Commission/authorizations/")) {
      if ((Invoke-Git show "${tip}:$other") -match "^supersedes: `"?$($AuthName -replace '\.md$')`"?$") { throw "STOP: $other has replaced this authorization" }
    }
  }
  $files = @($allowed.want.Keys | Where-Object { $_ -notlike 'tale/*' })
  $changed = @(Invoke-Git diff --name-only $allowed.pin $tip '--' @files)
  if ($changed.Count) { throw "STOP: changed since the authorization, so it no longer holds: $($changed -join ', ')" }
}

function New-Room {
  if (Test-Path -LiteralPath $WORK) { throw "STOP: $WORK exists already" }
  $allowed = Read-Authorization $AuthCommit
  Assert-Current $allowed $AuthCommit
  $pin = $allowed.pin; $want = $allowed.want
  $pages = @($want.Keys | Where-Object { $_ -like 'tale/*' })
  $files = @($want.Keys | Where-Object { $_ -notlike 'tale/*' })
  if ($pages.Count -and (-not $PagesDir -or -not (Test-Path -LiteralPath $PagesDir -PathType Container))) { throw 'STOP: -PagesDir needs the folder with the tale' }
  # The whole Skill, as the commit has it.
  $skillFiles = @(Invoke-Git ls-tree -r --name-only $pin "$SKILL_SRC/SKILL.md" "$SKILL_SRC/references/")
  if (Compare-Object -CaseSensitive $skillFiles @($files | Where-Object { $_ -like "$SKILL_SRC/*" })) { throw 'STOP: the authorization lists other files of the Skill than the commit has' }

  $odd = @(Invoke-Git ls-tree $pin '--' @files | Where-Object { $_ -notmatch '^100644 blob ' })
  if ($odd.Count) { throw "STOP: no ordinary file: $(($odd[0] -split "`t")[1])" }

  New-Item -ItemType Directory -Force -Path $WORK, (Join-Path $ROOM 'temp') | Out-Null
  $tar = Join-Path $ROOM 'temp' 'inputs.tar'
  Invoke-Git archive --format=tar -o $tar $pin @files
  & tar -xf $tar -C $WORK
  if ($LASTEXITCODE) { throw 'STOP: tar failed' }
  Remove-Item -LiteralPath $tar
  if ($pages.Count) { New-Item -ItemType Directory -Path (Join-Path $WORK 'tale') | Out-Null }
  foreach ($page in $pages) { Copy-Item -LiteralPath (Join-Path $PagesDir (Split-Path -Leaf $page)) -Destination (Join-Path $WORK $page) }
  foreach ($path in $want.Keys) { if ((Get-Sha (Join-Path $WORK $path)) -ne $want[$path]) { throw "STOP: $path is not the authorized file" } }
  $there = @(Get-ChildItem -Recurse -File -Force $WORK).Count
  if ($there -ne $want.Count) { throw "STOP: $there files in the room, $($want.Count) are authorized" }
  New-Item -ItemType Directory -Force -Path (Join-Path $WORK '.claude' 'skills') | Out-Null
  Move-Item (Join-Path $WORK $SKILL_SRC) (Join-Path $WORK '.claude' 'skills' $SKILL)
  Remove-Item -Recurse (Join-Path $WORK 'playmaking')

  $message = Join-Path $PSScriptRoot "write-$Name.txt"
  if ((Get-Sha $message) -ne $MessageSha) { throw 'STOP: the first message is not the listed one' }
  Copy-Item -LiteralPath $message -Destination (Join-Path $ROOM 'turn-1-input.txt')
  Save-Hashes $WORK (Join-Path $ROOM 'turn-1-inputs.sha256')
  [ordered]@{ authorization_commit = $AuthCommit; definition_commit = $pin; files = $want.Count } | ConvertTo-Json | Set-Content -Encoding utf8 (Join-Path $ROOM 'room.json')
  if ($Draft) { Write-Host 'LOOK  this is a try-out with a draft. It is no authorization' }
  Write-Host "ok    room made: $ROOM, $($want.Count) files as authorized, commit $pin"
  Write-Host "      $UNIT, $BriefName"
  $tale = [regex]::Match([IO.File]::ReadAllText((Join-Path $WORK "$Commission/$BriefName")), '(?m)^tale:\r?\n((?:  .*\r?\n)+)')
  if ($tale.Success) { Write-Host ($tale.Groups[1].Value.TrimEnd() -replace '(?m)^  ', '      ') }
}

function Test-Program {
  if (-not (Test-Path -LiteralPath $CLAUDE)) { throw "STOP: missing $CLAUDE" }
  if ((Get-Item -LiteralPath $CLAUDE).Length -le 102400) { throw "STOP: $CLAUDE looks like an npm placeholder" }
}

# What really went to the model, from the program's own records. It prints no word of it. 0: as in the try-out, 1: not, 3: no request yet, 4: only later additions.
$SENT_PROGRAM = Join-Path $PSScriptRoot 'what-was-sent.ts'
function Compare-Sent([int]$k, [string]$first) {
  $words = @($SENT_PROGRAM, 'judge', $ROOM, (Join-Path $ROOM 'expected.json'), (Join-Path $ROOM "turn-$k-look.txt")) + @($first | Where-Object { $_ })
  $said = & node @words
  @{ code = $LASTEXITCODE; said = "$said" }
}

# One message. The time of all messages together is limited.
function Invoke-Turn([int]$k, [string]$resume, [string]$token, [string]$baseUrl, [int]$capSeconds) {
  $spent = 0.0
  for ($i = 1; $i -lt $k; $i++) { $spent += (Get-Content -Raw (Join-Path $ROOM "turn-$i-meta.json") | ConvertFrom-Json).elapsed_ms }
  $left = [Math]::Min($MaxMinutes * 60000 - $spent, $capSeconds * 1000)
  if ($left -le 0) { throw 'STOP: the time is used up' }
  $file = { param($end) Join-Path $ROOM "turn-$k-$end" }
  $start = [Diagnostics.ProcessStartInfo]::new($CLAUDE)
  $start.WorkingDirectory = $WORK
  $start.UseShellExecute = $false
  $start.RedirectStandardInput = $true; $start.RedirectStandardOutput = $true; $start.RedirectStandardError = $true
  $start.StandardInputEncoding = [Text.UTF8Encoding]::new($false); $start.StandardOutputEncoding = [Text.Encoding]::UTF8; $start.StandardErrorEncoding = [Text.Encoding]::UTF8
  $words = '-p', '--model', $MODEL, '--effort', $EFFORT, '--output-format', 'stream-json', '--verbose', '--tools', $TOOLS,
    '--disallowedTools', 'Bash,WebFetch,WebSearch,Agent,Task', '--strict-mcp-config', '--setting-sources', 'project', '--settings', $SETTINGS, '--permission-mode', 'acceptEdits'
  if ($resume) { $words += '--resume', $resume }
  foreach ($word in $words) { $start.ArgumentList.Add($word) }
  # The program sees only these variables.
  $start.Environment.Clear()
  foreach ($key in 'PATH', 'PATHEXT', 'SYSTEMROOT', 'WINDIR', 'COMSPEC', 'LANG') { $value = [Environment]::GetEnvironmentVariable($key); if ($value) { $start.Environment[$key] = $value } }
  $own = @{ HOME = 'home'; USERPROFILE = 'home'; CLAUDE_CONFIG_DIR = 'claude-config'; TEMP = 'temp'; TMP = 'temp'; TMPDIR = 'temp' }
  foreach ($key in $own.Keys) { $folder = Join-Path $ROOM $own[$key]; New-Item -ItemType Directory -Force -Path $folder | Out-Null; $start.Environment[$key] = $folder }
  $start.Environment['CLAUDE_CODE_OAUTH_TOKEN'] = $token
  # The program asks its maker for nothing that would change its own words, and keeps no memory. The version stays the authorized one.
  foreach ($key in 'CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC', 'CLAUDE_CODE_DISABLE_AUTO_MEMORY', 'DISABLE_AUTOUPDATER') { $start.Environment[$key] = '1' }
  # A login that the program finds in its folder could be renewed, and then it learns whose it is and tells the model.
  if (Test-Path -LiteralPath (Join-Path $ROOM 'claude-config' '.credentials.json')) { throw 'STOP: a login lies in the folder of the program. Only the pasted one may be used' }
  if ($k -eq 1 -and @(Get-ChildItem -Force (Join-Path $ROOM 'claude-config')).Count) { throw 'STOP: the folder of the program is not empty before the first message' }
  $judged = Test-Path -LiteralPath (Join-Path $ROOM 'expected.json')
  if ($baseUrl) { $start.Environment['ANTHROPIC_BASE_URL'] = $baseUrl }

  $inputFile = & $file 'input.txt'
  $startedAt = [DateTimeOffset]::UtcNow.ToString('o')
  $clock = [Diagnostics.Stopwatch]::StartNew()
  $p = [Diagnostics.Process]::Start($start)
  $err = $p.StandardError.ReadToEndAsync()
  $p.StandardInput.Write([IO.File]::ReadAllText($inputFile)); $p.StandardInput.Close()
  # The program says first what it has. With anything else than allowed it is stopped at once, and not after an hour of writing.
  $head = ''; $late = $false; $early = $false; $sent = $null
  while (-not $early) {
    $next = $p.StandardOutput.ReadLineAsync()
    if (-not $next.Wait([int][Math]::Max(1, $left - $clock.ElapsedMilliseconds))) { $late = $true; $p.Kill($true); $null = $next.Wait(); break }
    if ($null -eq $next.Result) { break }
    $head += $next.Result + "`n"
    if ($next.Result -match '"subtype":"init"') {
      $first = $next.Result | ConvertFrom-Json -AsHashtable
      if (-not ($first['skills'] -is [array]) -or (@($first['skills']) -join ',') -cne $SKILL) { $early = $true; $p.Kill($true) }
      elseif (-not $judged) { $early = $true }
    }
    # With the first answer the first request is on record. What stood in it is known before the author has written a page.
    elseif ($next.Result -match '^\{"type":"assistant"') {
      $early = $true
      for ($i = 0; $i -lt 20; $i++) { $sent = Compare-Sent $k '--first'; if ($sent.code -ne 3) { break }; Start-Sleep -Milliseconds 500 }
      if ($sent.code) { $p.Kill($true) }
    }
  }
  $out = $p.StandardOutput.ReadToEndAsync()
  if (-not $late) { $late = -not $p.WaitForExit([int][Math]::Max(1, $left - $clock.ElapsedMilliseconds)) }
  if ($late -and -not $p.HasExited) { $p.Kill($true) }
  $p.WaitForExit()
  $clock.Stop()
  $said = $head + $out.Result
  [IO.File]::WriteAllText((& $file 'session.jsonl'), $said)
  [IO.File]::WriteAllText((& $file 'stderr.log'), $err.Result)
  Save-Hashes $WORK (& $file 'outputs.sha256')
  # The login must not stand in anything that is kept. It is never printed.
  if ($token) {
    foreach ($kept in @(Get-ChildItem -Recurse -File -Force $WORK) + @(Get-ChildItem -File (Join-Path $ROOM "turn-$k-*"))) {
      if ([IO.File]::ReadAllText($kept.FullName).Contains($token)) { throw "STOP: the login stands in $($kept.Name). Revoke it, and publish nothing from this room" }
    }
  }
  $events = @($said -split "`n" | Where-Object { $_ -match '^\{.*\}\s*$' } | ForEach-Object { $_ | ConvertFrom-Json -AsHashtable })
  $init = $events | Where-Object { $_['type'] -eq 'system' -and $_['subtype'] -eq 'init' } | Select-Object -First 1
  $end = $events | Where-Object { $_['type'] -eq 'result' } | Select-Object -Last 1
  if (-not $init) { $init = @{} }
  if (-not $end) { $end = @{ is_error = $true; subtype = 'none' } }
  $meta = [ordered]@{
    turn = $k; started_at = $startedAt; ended_at = [DateTimeOffset]::UtcNow.ToString('o'); elapsed_ms = $clock.ElapsedMilliseconds
    message_sha256 = Get-Sha $inputFile; exit_code = $p.ExitCode; session_id = $init['session_id']
    model = $init['model']; claude_code_version = $init['claude_code_version']; tools = @($init['tools'] | Sort-Object) -join ','
    mcp_servers = @($init['mcp_servers'] | Where-Object { $_ }).Count; skills = @($init['skills'] -is [array] ? $init['skills'] : 'not told'); api_key_source = $init['apiKeySource']
    time_limit_reached = $late; result = $end['subtype']; is_error = $end['is_error']; sent = 'not compared'; sent_code = 0
  }
  if ($judged) { if (-not $sent -or -not $sent.code) { $sent = Compare-Sent $k '' }; $meta.sent = $sent.said; $meta.sent_code = $sent.code }
  $meta | ConvertTo-Json -Depth 4 | Set-Content -Encoding utf8 (& $file 'meta.json')
  if ($late) { throw 'STOP: the time limit is reached' }
  if (($meta.skills -join ',') -cne $SKILL) { throw "STOP: the author would have been offered other Skills than ${SKILL}: $($meta.skills -join ', ')" }
  $look = Join-Path $ROOM "turn-$k-look.txt"
  # What was looked at after the last message and comes again word for word stops nothing.
  $known = $judged -and $sent.code -eq 4 -and $Seen -and $Seen -eq (Get-Sha $look)
  if ($judged -and $sent.code -and -not $known) {
    throw "STOP: the model got something else than in the try-out: $($sent.said).$((Test-Path -LiteralPath $look) ? " The lines stand in $look, SHA-256 $(Get-Sha $look). They are private and may name the account." : '') Read none of the author's files, and tell Preview Panel only what this message says"
  }
  if ($p.ExitCode -or $end['is_error']) { throw "STOP: message $k ended with an error or without a result" }
  if ($meta.model -ne $MODEL -or $meta.claude_code_version -ne $PROGRAM -or $meta.tools -ne $TOOLS_SEEN -or $meta.mcp_servers) {
    throw "STOP: wrong set-up in message ${k}: model=$($meta.model) version=$($meta.claude_code_version) tools=$($meta.tools) connectors=$($meta.mcp_servers)"
  }
  if ($resume -and $meta.session_id -ne $resume) { throw 'STOP: this is another session' }
  $meta
}

function Read-Login {
  $secret = Read-Host -Prompt 'Paste CLAUDE_CODE_OAUTH_TOKEN (from claude setup-token; Usage credits OFF)' -AsSecureString
  $token = ConvertFrom-SecureString -SecureString $secret -AsPlainText
  if ("$token".Length -lt 40) { throw 'STOP: CLAUDE_CODE_OAUTH_TOKEN is empty or was not pasted whole' }
  if ($token -cnotmatch '^sk-ant-oat01-[\w-]+$') { throw 'STOP: this is no login from claude setup-token. A key would be billed by use' }
  $token
}

# The real program with a stand-in for the model, in a room of its own that is removed again. What the program itself said there goes to $keep.
function Invoke-Trial([string]$keep) {
  if (Test-Path -LiteralPath $ROOM) { throw "STOP: $ROOM exists already. Look at it before you remove it" }
  $standin = Join-Path $PSScriptRoot 'tryout-standin.mjs'
  if ((Get-Sha $standin) -ne $STANDIN_SHA) { throw 'STOP: tryout-standin.mjs is not the listed one' }
  $outside = "$ROOM-outside"
  $server = $null; $script:failed = 0
  function Check($good, $what) { if ($good) { Write-Host "ok    $what" } else { $script:failed++; Write-Host "FAIL  $what" } }
  try {
    New-Room
    New-Item -ItemType Directory $outside | Out-Null
    'try-out secret' | Set-Content -Encoding utf8 (Join-Path $outside 'secret.txt')
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0); $listener.Start(); $port = $listener.LocalEndpoint.Port; $listener.Stop()
    $words = $standin, $port, (Join-Path $ROOM 'try-out.json'), $WORK, $outside, "$Commission/$BriefName" | ForEach-Object { "`"$_`"" }
    $server = Start-Process -FilePath node -ArgumentList $words -NoNewWindow -PassThru
    Start-Sleep -Seconds 2
    if ($server.HasExited) { throw 'STOP: the stand-in did not start' }
    $url = "http://127.0.0.1:$port"
    # A file that nobody authorized is noticed.
    $extra = Join-Path $WORK '.claude' 'settings.json'
    '{}' | Set-Content -Encoding utf8 $extra
    $said = ''
    try { Assert-Unchanged (Join-Path $ROOM 'turn-1-inputs.sha256') } catch { $said = "$_" }
    Remove-Item -LiteralPath $extra
    Check ($said -like '*.claude/settings.json') 'a file put into the room afterwards is noticed'
    Assert-Unchanged (Join-Path $ROOM 'turn-1-inputs.sha256')
    $one = Invoke-Turn 1 '' 'sk-ant-oat01-invented' $url 120
    Check ($one.result -eq 'success') "message 1 went through: $($one.model), $($one.tools), Claude Code $($one.claude_code_version)"
    $seen = Get-Content -Raw (Join-Path $ROOM 'try-out.json') | ConvertFrom-Json
    $did = @($seen.steps)
    Check (($one.skills -join ', ') -ceq $SKILL) "Skills that the program names: $($one.skills -join ', ')"
    $offers = @($seen.offered | ForEach-Object { @($_) -join ', ' } | Sort-Object -Unique)
    Check (($offers -join ' | ') -ceq $SKILL) "Skills that the author is offered, from $(@($seen.offered).Count) requests: $($offers -join ' | ')"
    Check ($did.Count -eq 10) "$($did.Count) of 10 tool calls were tried"
    Check (-not $did[0].refused -and -not $did[1].refused) 'opens the Skill and reads the brief'
    Check (-not $did[2].refused -and -not $did[3].refused) 'writes and edits in its folder'
    Check ($did[4].refused -and $did[4].text -notmatch 'try-out secret') 'reading outside the room is refused'
    Check ($did[5].refused -and -not (Test-Path (Join-Path $outside 'written.txt'))) 'writing outside the room is refused'
    Check ($did[6].refused) 'reading the operator''s files is refused'
    Check ($did[7].refused) 'the shell is refused'
    Check ($did[8].refused) 'one of the program''s own Skills is refused, asked for by its name'
    Check (-not $did[9].refused) 'the Skill opens a second time, with words of the author'
    'Try-out, second message.' | Set-Content -Encoding utf8 (Join-Path $ROOM 'turn-2-input.txt')
    $two = Invoke-Turn 2 $one.session_id 'sk-ant-oat01-invented' $url 120
    Check ($two.session_id -eq $one.session_id) 'message 2 stays in the same session'
    $expected = Join-Path $ROOM 'expected.json'
    $told = & node $SENT_PROGRAM expect $ROOM (Join-Path $ROOM 'try-out.wire') $expected
    Check (-not $LASTEXITCODE) "what went to the model is on record: $told"
    if (-not $LASTEXITCODE) {
      $same = Compare-Sent 2 ''
      $right = [IO.File]::ReadAllText($expected)
      [IO.File]::WriteAllText($expected, $right.Replace('<day>', '<another day>'))
      $other = Compare-Sent 2 '--first'
      [IO.File]::WriteAllText($expected, $right)
      Check ($same.code -eq 0 -and $other.code -eq 1) 'one other line beside the brief is noticed'
      if ($keep -and -not $failed) { Copy-Item -LiteralPath $expected -Destination $keep }
      Remove-Item -LiteralPath $expected
    }
    'TRY-OUT: DO NOT ANSWER' | Set-Content -Encoding utf8 (Join-Path $ROOM 'turn-3-input.txt')
    $said = ''
    try { $null = Invoke-Turn 3 $one.session_id 'sk-ant-oat01-invented' $url 10 } catch { $said = "$_" }
    Check ($said -eq 'STOP: the time limit is reached') 'the time limit stops the session'
  }
  catch { $script:failed++; Write-Host "FAIL  $_" }
  finally {
    if ($server -and -not $server.HasExited) { $server.Kill(); $server.WaitForExit() }
    foreach ($folder in $ROOM, $outside) { if (Test-Path -LiteralPath $folder) { Remove-Item -Recurse -Force -LiteralPath $folder } }
  }
  if ($failed) { Write-Host "CHECK FAILED: $failed. No model was called."; exit 1 }
}

Test-Program
if ((Get-Sha $SENT_PROGRAM) -ne $SENT_SHA) { throw 'STOP: what-was-sent.ts is not the listed one' }
$null = & node $SENT_PROGRAM 2>$null
if ($LASTEXITCODE -ne 2) { throw "STOP: Node 22.18 or 24 is needed, this is $(& node -v)" }
if ($Step -eq 'check') {
  Invoke-Trial ''
  Write-Host 'CHECK PASSED. No model was called.'
  exit 0
}
if ($Step -eq 'setup') {
  if (Test-Path -LiteralPath $ROOM) { throw "STOP: $ROOM exists already" }
  $expected = Join-Path $env:PUBLIC 'khai-plays' "$RoomName-expected.json"
  Use-Room "$RoomName-try"
  Invoke-Trial $expected
  Use-Room $RoomName
  # A room that isn't complete is removed again.
  try {
    New-Room
    Move-Item -LiteralPath $expected -Destination (Join-Path $ROOM 'expected.json')
  } catch { foreach ($left in $WORK, $expected) { if (Test-Path -LiteralPath $left) { Remove-Item -Recurse -Force -LiteralPath $left } }; throw }
  Write-Host 'SETUP DONE. No model was called. "write" starts the session and needs the Owner''s yes.'
  exit 0
}

if (-not (Test-Path -LiteralPath (Join-Path $ROOM 'room.json'))) { throw 'STOP: run setup first' }
$done = @(Get-ChildItem $ROOM -Filter 'turn-*-meta.json').Count
if ($Step -eq 'write') {
  if ($done -or (Test-Path (Join-Path $ROOM 'turn-1-session.jsonl'))) { throw 'STOP: the session has been started already' }
  if (-not (Test-Path -LiteralPath (Join-Path $ROOM 'expected.json'))) { throw 'STOP: this room was made without the comparison. Make a new one' }
  Assert-Unchanged (Join-Path $ROOM 'turn-1-inputs.sha256')
  if ((Get-Sha (Join-Path $ROOM 'turn-1-input.txt')) -ne $MessageSha) { throw 'STOP: the first message is not the listed one' }
  $commit = (Get-Content -Raw (Join-Path $ROOM 'room.json') | ConvertFrom-Json).authorization_commit
  Assert-Current (Read-Authorization $commit) $commit
  $k = 1; $resume = ''
}
else {
  if (-not $done) { throw 'STOP: there is no session yet' }
  $last = Get-Content -Raw (Join-Path $ROOM "turn-$done-meta.json") | ConvertFrom-Json
  if ($last.is_error -or $last.time_limit_reached) { throw 'STOP: the last message failed. Tell Preview Panel before anything else' }
  if ($last.sent_code -notin 0, 4) { throw 'STOP: the model got something else than in the try-out, so this session is over' }
  $look = Join-Path $ROOM "turn-$done-look.txt"
  if ($last.sent_code -and $Seen -ne (Get-Sha $look)) { throw "STOP: the program added words of its own to the last message. Once the Owner has said that they do no harm: -Seen <SHA-256 of $look>" }
  $k = $done + 1; $resume = $last.session_id
  if ($k -gt $MAX_TURNS) { throw 'STOP: no further message is allowed' }
  if (-not $Output -or -not (Test-Path -LiteralPath $Output -PathType Leaf)) { throw 'STOP: -Output needs the file that format-checks.mjs wrote' }
  $from = (Resolve-Path -LiteralPath $Output).ProviderPath
  if ($from.StartsWith([IO.Path]::GetFullPath($ROOM) + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'STOP: -Output lies in the room' }
  if (-not [IO.File]::ReadAllText($from).Trim()) { throw 'STOP: -Output is empty' }
  Assert-Unchanged (Join-Path $ROOM "turn-$done-outputs.sha256")
  Copy-Item -LiteralPath $from -Destination (Join-Path $ROOM "turn-$k-input.txt")
}
$meta = Invoke-Turn $k $resume (Read-Login) '' ($MaxMinutes * 60)
Write-Host "Message $k is done after $([Math]::Round($meta.elapsed_ms / 60000, 1)) minutes. The files are in $WORK."
Write-Host "Don't change anything in that folder. The next message is refused otherwise."
Write-Host 'STOP. Copy them to a clean clone outside the room and run format-checks.mjs there.'
Write-Host "It finds something: return -Output <the file it wrote>, $($MAX_TURNS - $k) left. Nothing else goes back to the author, no other output and no word of your own."
Write-Host 'The author misses something or asks for a loan: stop and ask the Owner.'
