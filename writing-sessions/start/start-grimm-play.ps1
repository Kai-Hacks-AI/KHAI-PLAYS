# start-grimm-play.ps1: the writing session of this Play, one step at a time.
# In a normal PowerShell 7 window:  pwsh -ExecutionPolicy Bypass -File "$env:PUBLIC\khai-plays\start\start-grimm-play.ps1" <check | setup | write | return>
# write and return call the model. They need the Owner's yes and the cast authorization.
param(
  [Parameter(Mandatory = $true)][ValidateSet('check', 'setup', 'write', 'return')][string]$Step,
  [string]$Repo = 'C:\src\KHAI-PLAYS',
  [string]$AuthCommit = '',
  [string]$Draft = '',
  [string]$PagesDir = '',
  [string]$ProgramsDir = '',
  [string]$Output = '',
  [string]$Seen = ''
)
$ErrorActionPreference = 'Stop'
$global:LASTEXITCODE = 0
& (Join-Path $PSScriptRoot 'write-session.ps1') -Name 'grimm-play' -Lens 'grimm' -RoomName 'room-4' -MessageSha '7fcd4846ab4213c66a10368c84fb43aec549c54220a00fafe9421d2624d6337c' @PSBoundParameters
exit $LASTEXITCODE
