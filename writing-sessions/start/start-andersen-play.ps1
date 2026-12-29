# start-andersen-play.ps1: the writing session of this Play, one step at a time.
# In a normal PowerShell 7 window:  pwsh -ExecutionPolicy Bypass -File "$env:PUBLIC\khai-plays\start\start-andersen-play.ps1" <check | setup | write | return>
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
& (Join-Path $PSScriptRoot 'write-session.ps1') -Name 'andersen-play' -Lens 'andersen' -RoomName 'room-5' -MessageSha '4356f7a3e3a4ca77620f66fc5406aff9ee8975a584923c77a63c44d3e8c74ee5' @PSBoundParameters
exit $LASTEXITCODE
