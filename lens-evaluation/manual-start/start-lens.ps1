# Sections 1 to 3 of Tech Table's 923 with the corrections of Preview Panel.
# Starts nothing by itself. In a new PowerShell 7 window, after the login:  . .\start-lens.ps1

# Fill from the merged auth-001.md (Grimm shown; Andersen values in 924):
$SESSION_ID   = 'patterns-grimm-w1'
$REPO         = 'C:\src\KHAI-PLAYS'   # operator clone; never enters $WORK
$PIN_COMMIT   = 'a4aa02dbdb457dc699a61f05b7d6948344345c8e'
$BRIEF_REL    = 'patterns/grimm/commissions/patterns-grimm/author-brief.md'
$BRIEF_SHA256 = 'cb66685b67ed2b7ec1274e2df834404e4db88cd23eb96278c0810a72e14396cf'
$MSG_SHA256   = '9c5d4e990cdc9ab32907411eab69a98baae770b419e2db03d9d078cea6849bad'
$MSG_COMMIT   = 'a80358e4fef6317a0c5c32e5524c7db2dc167b1b'
$MSG_FILE     = 'write-grimm.txt'
$SKILL_NAME   = 'khai-playwright'
$LOGIN_VAR    = 'CLAUDE_CODE_OAUTH_TOKEN'
$MAX_MINUTES  = 120
$CLAUDE_CMD   = 'C:\khai-tools\claude-2.1.358\node_modules\@anthropic-ai\claude-code\bin\claude.exe'

$ROOM     = "C:\khai-rooms\$SESSION_ID"
$WORK     = Join-Path $ROOM 'work'
$HOME_ISO = Join-Path $ROOM 'home'
$CFG      = Join-Path $ROOM 'claude-config'
$TMP_ISO  = Join-Path $ROOM 'temp'

# Gap 1: outside USERPROFILE and refuse any pre-existing room
if ($ROOM.StartsWith($env:USERPROFILE, [StringComparison]::OrdinalIgnoreCase)) { throw 'STOP: ROOM must be outside USERPROFILE' }
if (Test-Path $ROOM) { throw "STOP: room already exists: $ROOM" }

# Gap 2 + no metered key
Remove-Item Env:ANTHROPIC_API_KEY -ErrorAction SilentlyContinue
if (-not $env:CLAUDE_CODE_OAUTH_TOKEN) { throw 'STOP: CLAUDE_CODE_OAUTH_TOKEN is missing' }

# Node & npm-12 placeholder binary guard
$nodeVer = (node -v).Trim()
if ($nodeVer -notmatch '^v(22|24)\.') { throw "STOP: expected Node 22/24, got $nodeVer" }
if (-not (Test-Path $CLAUDE_CMD)) { throw "STOP: pinned binary missing at $CLAUDE_CMD (do not fall back to Get-Command claude)" }
$binSize = (Get-Item $CLAUDE_CMD).Length
if ($binSize -lt 100000) { throw "STOP: placeholder binary ($binSize B) — reinstall via npm ci --strict-allow-scripts" }
$claudeVer = (& $CLAUDE_CMD --version | Select-Object -First 1).Trim()
if ($claudeVer -notmatch '^2\.1\.358\b') { throw "STOP: expected Claude Code 2.1.358, got $claudeVer" }

New-Item -ItemType Directory -Force -Path $WORK, $HOME_ISO, $CFG, $TMP_ISO | Out-Null

# Stage Skill (exact bytes via git archive + hash-object verification)
$SKILL_SRC = "playmaking/opera/skills/$SKILL_NAME"
$SKILL_DST = Join-Path $WORK ".claude/skills/$SKILL_NAME"
New-Item -ItemType Directory -Force -Path $SKILL_DST | Out-Null
git -C $REPO -c core.autocrlf=false archive --format=tar -o "$ROOM/skill.tar" "${PIN_COMMIT}:$SKILL_SRC" SKILL.md references
if ($LASTEXITCODE) { throw 'STOP: git archive Skill failed' }
tar -xf "$ROOM/skill.tar" -C $SKILL_DST
if ($LASTEXITCODE) { throw 'STOP: tar Skill failed' }
$want = @(git -C $REPO ls-tree -r "${PIN_COMMIT}:$SKILL_SRC" SKILL.md references/ | ForEach-Object { ($_ -split '\s+', 4)[2,3] -join ' ' } | Sort-Object)
$got  = @(Get-ChildItem -Recurse -File $SKILL_DST | ForEach-Object { (git hash-object --no-filters $_.FullName) + ' ' + $_.FullName.Substring($SKILL_DST.Length + 1).Replace('\', '/') } | Sort-Object)
if (-not $want.Count -or (Compare-Object $want $got)) { throw 'STOP: Skill differs from pinned commit' }

# Stage author brief (exact bytes via git archive) + Gap 3 automated SHA-256 check
git -C $REPO -c core.autocrlf=false archive --format=tar -o "$ROOM/brief.tar" $PIN_COMMIT $BRIEF_REL
if ($LASTEXITCODE) { throw 'STOP: git archive brief failed' }
tar -xf "$ROOM/brief.tar" -C $WORK
if ($LASTEXITCODE) { throw 'STOP: tar brief failed' }
$briefGot = (Get-FileHash -Algorithm SHA256 (Join-Path $WORK $BRIEF_REL)).Hash.ToLower()
if ($briefGot -ne $BRIEF_SHA256) { throw "STOP: brief SHA-256 mismatch: got $briefGot want $BRIEF_SHA256" }

# Stage the first message (exact bytes via git archive), then verify SHA-256:
git -C $REPO -c core.autocrlf=false archive --format=tar -o "$ROOM/message.tar" "${MSG_COMMIT}:lens-evaluation/messages" $MSG_FILE
if ($LASTEXITCODE) { throw 'STOP: git archive message failed' }
tar -xf "$ROOM/message.tar" -C $ROOM
if ($LASTEXITCODE) { throw 'STOP: tar message failed' }
Move-Item (Join-Path $ROOM $MSG_FILE) (Join-Path $ROOM 'turn-1-input.txt')
Remove-Item "$ROOM/message.tar"
$msgGot = (Get-FileHash -Algorithm SHA256 (Join-Path $ROOM 'turn-1-input.txt')).Hash.ToLower()
if ($msgGot -ne $MSG_SHA256) { throw "STOP: first message SHA-256 mismatch: got $msgGot want $MSG_SHA256" }

function Save-Hashes($folder, $file) {
  Get-ChildItem -Recurse -File -Force $folder | Sort-Object FullName | ForEach-Object {
    (Get-FileHash -Algorithm SHA256 $_.FullName).Hash.ToLower() + '  ' + $_.FullName.Substring($folder.Length + 1).Replace('\', '/')
  } | Set-Content -Encoding utf8 $file
}
Save-Hashes $WORK "$ROOM/turn-1-inputs.sha256"

$keep = 'PATH', 'PATHEXT', 'SYSTEMROOT', 'WINDIR', 'COMSPEC', 'LANG', $LOGIN_VAR
Get-ChildItem Env: | Where-Object { $_.Name -notin $keep } | ForEach-Object { Remove-Item "Env:$($_.Name)" }
if ($env:ANTHROPIC_API_KEY) { throw 'STOP: ANTHROPIC_API_KEY must not be set' }
if (-not $env:CLAUDE_CODE_OAUTH_TOKEN) { throw 'STOP: CLAUDE_CODE_OAUTH_TOKEN missing after scrub' }
$env:HOME = $HOME_ISO; $env:USERPROFILE = $HOME_ISO; $env:CLAUDE_CONFIG_DIR = $CFG
$env:TEMP = $TMP_ISO; $env:TMP = $TMP_ISO; $env:TMPDIR = $TMP_ISO

$TOOLS = 'Read,Write,Edit,Skill'; $TOOLS_SEEN = 'Edit,Read,Skill,Write'; $MAX_TURNS = 4
$script:used = 0.0
function Start-Turn($k, $resume) {
  if ($k -gt $MAX_TURNS) { throw 'STOP: no further message is allowed' }
  $left = $MAX_MINUTES * 60000 - $script:used
  if ($left -le 0) { throw 'STOP: the time is used up' }
  $inFile = "$ROOM/turn-$k-input.txt"
  $msgSha = (Get-FileHash -Algorithm SHA256 $inFile).Hash.ToLower()
  $list = "-p --model claude-opus-5-6 --effort medium --output-format stream-json --verbose --tools $TOOLS --disallowedTools Bash,WebFetch,WebSearch,Agent,Task --strict-mcp-config --setting-sources project --permission-mode acceptEdits"
  if ($resume) { $list += " --resume $resume" }
  $startedAt = [DateTimeOffset]::UtcNow.ToString('o')
  $clock = [Diagnostics.Stopwatch]::StartNew()
  $p = Start-Process -FilePath $CLAUDE_CMD -ArgumentList $list -WorkingDirectory $WORK -NoNewWindow -PassThru `
    -RedirectStandardInput $inFile -RedirectStandardOutput "$ROOM/turn-$k-session.jsonl" -RedirectStandardError "$ROOM/turn-$k-stderr.log"
  $null = $p.Handle
  $late = -not $p.WaitForExit([int]$left)
  if ($late) { $p.Kill($true) }
  $p.WaitForExit()
  $clock.Stop()
  $endedAt = [DateTimeOffset]::UtcNow.ToString('o')
  $script:used += $clock.ElapsedMilliseconds
  "$($p.ExitCode)" | Set-Content -Encoding utf8 "$ROOM/turn-$k-exit.txt"
  Save-Hashes $WORK "$ROOM/turn-$k-outputs.sha256"
  $init = Get-Content "$ROOM/turn-$k-session.jsonl" | Where-Object { $_ -match '^\{.*\}$' } | ForEach-Object { $_ | ConvertFrom-Json } | Where-Object { $_.type -eq 'system' -and $_.subtype -eq 'init' } | Select-Object -First 1
  $end = Get-Content "$ROOM/turn-$k-session.jsonl" | Where-Object { $_ -match '^\{.*\}$' } | ForEach-Object { $_ | ConvertFrom-Json } | Where-Object { $_.type -eq 'result' } | Select-Object -Last 1
  $tools = @($init.tools | Sort-Object) -join ','
  $meta = [ordered]@{
    turn = $k; started_at = $startedAt; ended_at = $endedAt; elapsed_ms = $clock.ElapsedMilliseconds
    message_sha256 = $msgSha; exit_code = $p.ExitCode; session_id = $init.session_id
    model = $init.model; claude_code_version = $init.claude_code_version
    tools = $tools; mcp_servers = @($init.mcp_servers).Count
    skills = @($init.skills); api_key_source = $init.apiKeySource; time_limit_reached = $late; result = $end.subtype; is_error = $end.is_error
  }
  $meta | ConvertTo-Json -Depth 4 | Set-Content -Encoding utf8 "$ROOM/turn-$k-meta.json"
  if ($late) { throw 'STOP: the time limit is reached' }
  if (-not $end -or $end.is_error) { throw "STOP: turn $k ended with an error or without a result" }
  if ($init.skills -notcontains $SKILL_NAME) { throw "STOP: the Skill $SKILL_NAME was not loaded" }
  if ($p.ExitCode -ne 0 -or $init.model -ne 'claude-opus-5-6' -or $init.claude_code_version -ne '2.1.358' -or $tools -ne $TOOLS_SEEN -or @($init.mcp_servers).Count) {
    throw "STOP: turn $k failed: exit=$($p.ExitCode) model=$($init.model) ver=$($init.claude_code_version) tools=$tools"
  }
  $init.session_id
}
