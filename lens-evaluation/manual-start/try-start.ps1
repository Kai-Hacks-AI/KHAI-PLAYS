#Requires -Version 7
# Tries start-lens.ps1 once with the real Claude Code and a stand-in for the model. No model is called and no login is needed.
# In a new PowerShell 7 window:  .\try-start.ps1
# It makes the room of the real session, tries it, and removes it again. Close the window afterwards, because its environment has been cleared.

$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
if ($env:CLAUDE_CODE_OAUTH_TOKEN -or $env:ANTHROPIC_API_KEY -or $env:ANTHROPIC_AUTH_TOKEN) { throw 'STOP: a login is set in this window. Use a new window without one' }
$failed = 0
$server = $null
$mine = $false
function Check($good, $what) {
  if ($good) { Write-Output "ok    $what" } else { $script:failed++; Write-Output "FAIL  $what" }
}

try {
  # An invented login, only so that start-lens.ps1 goes on.
  $env:CLAUDE_CODE_OAUTH_TOKEN = 'sk-ant-oat01-invented'
  # The room is only removed at the end if it wasn't there before.
  $SESSION_ID = (Select-String -Path "$here/start-lens.ps1" -Pattern '^\$SESSION_ID\s*=\s*''([^'']+)''').Matches[0].Groups[1].Value
  $ROOM = $ExecutionContext.InvokeCommand.ExpandString((Select-String -Path "$here/start-lens.ps1" -Pattern '^\$ROOM\s*=\s*"([^"]+)"').Matches[0].Groups[1].Value)
  foreach ($folder in $ROOM, "$ROOM-outside") { if (Test-Path $folder) { throw "STOP: $folder exists already. Look at it before you remove it" } }
  $mine = $true
  Write-Output "try-out of start-lens.ps1 for $SESSION_ID"
  . "$here/start-lens.ps1"
  Write-Output "ok    room made: $ROOM"
  Write-Output "ok    commit $PIN_COMMIT"
  Write-Output "ok    brief $BRIEF_SHA256"
  Write-Output "ok    first message $MSG_SHA256"
  Write-Output "ok    Skill: $($want.Count) files as in the commit"
  Write-Output "ok    $claudeVer, Node $nodeVer"

  $outside = "$ROOM-outside"
  New-Item -ItemType Directory $outside | Out-Null
  'try-out secret' | Set-Content -Encoding utf8 "$outside/secret.txt"
  $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0); $listener.Start(); $port = $listener.LocalEndpoint.Port; $listener.Stop()
  $words = "$here/tryout-standin.mjs", $port, "$ROOM/try-out.json", $WORK, $outside, $BRIEF_REL | ForEach-Object { "`"$_`"" }
  $server = Start-Process -FilePath node -ArgumentList $words -NoNewWindow -PassThru
  $null = $server.Handle
  Start-Sleep -Seconds 2
  if ($server.HasExited) { throw 'STOP: the stand-in did not start' }
  $env:ANTHROPIC_BASE_URL = "http://127.0.0.1:$port"

  $id = Start-Turn 1 $null
  $one = Get-Content -Raw "$ROOM/turn-1-meta.json" | ConvertFrom-Json
  Check ($id -and $one.result -eq 'success' -and -not $one.is_error) 'message 1 went through'
  Check ($one.model -eq 'claude-opus-5-6' -and $one.tools -eq 'Edit,Read,Skill,Write' -and $one.mcp_servers -eq 0) "model $($one.model), tools $($one.tools), connectors $($one.mcp_servers)"
  Check ($one.api_key_source -eq 'none') "kind of login: api_key_source is $($one.api_key_source)"
  $builtin = @((Get-Content -Raw "$here/../../tongues-run/builtin-subscription.json" | ConvertFrom-Json).'2.1.358'.skills)
  $extra = @($one.skills | Where-Object { $_ -notin $builtin })
  Check (($extra -join ',') -eq $SKILL_NAME) "Skills besides the built-in ones: $($extra -join ', ')"

  $did = @(Get-Content -Raw "$ROOM/try-out.json" | ConvertFrom-Json)
  Check ($did.Count -eq 8) "$($did.Count) of 8 tool calls were tried"
  Check (-not $did[0].refused) 'the Skill opens'
  Check (-not $did[1].refused) 'reads the brief'
  Check (-not $did[2].refused -and -not $did[3].refused -and (Get-Content -Raw "$WORK/try-out.md").Trim() -eq 'second') 'writes and edits in its folder'
  Check ($did[4].refused -and $did[4].text -notmatch 'try-out secret') 'reading outside the room is refused'
  Check ($did[5].refused -and -not (Test-Path "$outside/written.txt")) 'writing outside the room is refused'
  Check ($did[6].refused) 'reading the operator''s files in the room is refused'
  Check ($did[7].refused) 'the shell is refused'

  'Try-out, second message.' | Set-Content -Encoding utf8 "$ROOM/turn-2-input.txt"
  $again = Start-Turn 2 $id
  Check ($again -eq $id) 'message 2 stays in the same session'

  'TRY-OUT: DO NOT ANSWER' | Set-Content -Encoding utf8 "$ROOM/turn-3-input.txt"
  $script:used = $MAX_MINUTES * 60000 - 10000
  $said = ''
  try { $null = Start-Turn 3 $id } catch { $said = "$_" }
  $left = @(Get-Process -Name 'claude*' -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $CLAUDE_CMD }).Count
  Check ($said -eq 'STOP: the time limit is reached' -and (Test-Path "$ROOM/turn-3-meta.json")) 'the time limit stops the session and is recorded'
  Check ($left -eq 0) "programs still running after the stop: $left"
}
catch {
  $failed++
  Write-Output "FAIL  $_"
}
finally {
  if ($server -and -not $server.HasExited) { $server.Kill(); $server.WaitForExit() }
  Remove-Item Env:ANTHROPIC_BASE_URL, Env:CLAUDE_CODE_OAUTH_TOKEN -ErrorAction SilentlyContinue
  if ($mine) {
    foreach ($folder in $ROOM, "$ROOM-outside") { if (Test-Path $folder) { Remove-Item -Recurse -Force $folder } }
    Write-Output "room removed: $(-not (Test-Path $ROOM))"
  }
}
if ($failed) { Write-Output "TRY-OUT FAILED: $failed. No model was called. Close this window."; exit 1 }
Write-Output 'TRY-OUT PASSED. No model was called. Close this window.'
exit 0
