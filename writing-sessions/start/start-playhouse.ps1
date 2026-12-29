# start-playhouse.ps1: one writing session of a Playhouse, one step at a time.
# In a normal PowerShell 7 window:  pwsh -ExecutionPolicy Bypass -File "$env:PUBLIC\khai-plays\start\start-playhouse.ps1" <text> <check | setup | write | return>
# write and return call the model. They need the Owner's yes and the cast authorization.
param(
  [Parameter(Mandatory = $true)][ValidateSet('grimm-place', 'jacob-grimm', 'wilhelm-grimm', 'andersen-place', 'hans-christian-andersen', 'grimm-director', 'grimm-company', 'andersen-company', 'henriette-wulff', 'ludwig-emil-grimm')][string]$Text,
  [Parameter(Mandatory = $true)][ValidateSet('check', 'setup', 'write', 'return')][string]$Step,
  [string]$Repo = 'C:\src\KHAI-PLAYS',
  [string]$AuthCommit = '',
  [string]$Draft = '',
  [string]$ProgramsDir = '',
  [string]$Output = '',
  [string]$Seen = ''
)
$ErrorActionPreference = 'Stop'
$global:LASTEXITCODE = 0
$one = @{
  'grimm-place' = @{ Playhouse = 'grimm'; Brief = 'place'; Auth = 'auth-003'; Room = 'room-6'; Minutes = 60; Message = '3fcd33712a20f9a44213c5d06f1958a3ded96d916f573451e5fa9957d351d7c4' }
  'jacob-grimm' = @{ Playhouse = 'grimm'; Brief = 'jacob'; Auth = 'auth-001'; Room = 'room-7'; Minutes = 120; Message = '2c33ad64baf3fe2106379d98883725650c3b71512f092658dce2d3e90ba76750' }
  'wilhelm-grimm' = @{ Playhouse = 'grimm'; Brief = 'wilhelm'; Auth = 'auth-002'; Room = 'room-8'; Minutes = 120; Message = '98f8f0145a36fc4b1c5529ad5464494162ee28a444522c7c0f37cf69f0d1022b' }
  'andersen-place' = @{ Playhouse = 'andersen'; Brief = 'place'; Auth = 'auth-002'; Room = 'room-9'; Minutes = 60; Message = 'eb9e9f1e87402935b39461a6ad17defcabe135616a62f22c6fef933a73783da1' }
  'hans-christian-andersen' = @{ Playhouse = 'andersen'; Brief = 'andersen'; Auth = 'auth-001'; Room = 'room-10'; Minutes = 120; Message = '51426ec661d7371f504484753a3134cf7ac002d1cc4da2d44b166d4a21e27351' }
  'grimm-director' = @{ Playhouse = 'grimm'; Brief = 'director'; Auth = 'auth-004'; Room = 'room-14'; Minutes = 60; Message = 'dab2fcdc113f7e1270defe196f18b4bbe1f6d21e2297eaced808b92ac01d26a7' }
  'grimm-company' = @{ Playhouse = 'grimm'; Brief = 'company'; Auth = 'auth-005'; Room = 'room-15'; Minutes = 120; Message = '595a85788e107632e8d1509e02f0dbdbf805b839b9e6d1d4c18f6cc501eef4fe' }
  'andersen-company' = @{ Playhouse = 'andersen'; Brief = 'company'; Auth = 'auth-003'; Room = 'room-16'; Minutes = 120; Message = '72f5153dfdedb6962f95d25afc03b1bafcdeedcaced9f1f059f1f2e12a2111a4' }
  'henriette-wulff' = @{ Playhouse = 'andersen'; Track = '-personas'; Brief = 'henriette'; Auth = 'auth-001'; Room = 'room-17'; Minutes = 120; Message = 'c6cd82fbe4b94a215c152f181a9eee5739f0de9132d6b13fa272c1ffc95df739' }
  'ludwig-emil-grimm' = @{ Playhouse = 'grimm'; Track = '-personas'; Brief = 'ludwig'; Auth = 'auth-001'; Room = 'room-18'; Minutes = 120; Message = '9785ca42dcef25b4511a19deb443fa009856bc1341073d89aab946a150b2b6b5' }
}[$Text]
$null = $PSBoundParameters.Remove('Text')
$commission = "playhouses/$($one.Playhouse)/commissions/playhouses-$($one.Playhouse)$($one.Track)"
& (Join-Path $PSScriptRoot 'write-session.ps1') -Name $Text -RoomName $one.Room -MessageSha $one.Message -Commission $commission -AuthName "$($one.Auth).md" -BriefName "author-brief-$($one.Brief).md" -MaxMinutes $one.Minutes @PSBoundParameters
exit $LASTEXITCODE
