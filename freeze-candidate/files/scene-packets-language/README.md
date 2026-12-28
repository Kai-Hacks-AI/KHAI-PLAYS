# The 34 scene packets for Language

**A candidate, not frozen.** It is built with `scene-packets/build.py` from Language at `cff18bf`, the state of #476, and from Tongues at `b062f33`. If the merged files are the same, the packets are too, and this folder can be frozen as it is.

| Packets | Freeze when |
|---|---|
| 29 that hold only Language files | #476 is merged and Scene Shop has read them once |
| 5 that also hold Tongues files: `p-08`, `p-11`, `p-13`, `p-22`, `p-42` | the same, and the result for Tongues hasn't changed Tongues |

| Path | What it holds |
|---|---|
| `packets/` | the packets and `seat.txt`, with their hashes in `SHA256SUMS`. That list has the hash `5243cb9454c0a594cccfe93118f698456e1b64a54f6b54f1568f5798b38c198b` |
| `SHA256SUMS-other-inputs` | the 27 messages, files and readings, seen from the root of the repository |
| `check-freeze.mjs` | checks everything before the freeze: the lists, every file on them, that no other file lies there, and that every Pattern file in the packets is the merged one |

## The check after the merge of #476

In a normal PowerShell 7 window, not in Git Bash. It calls no model. Two values are filled in: the merge commit of #476 and the commit of this branch that holds the packets.

```powershell
$MERGE = '<merge commit of #476, 40 characters>'
$TOOLS = '<commit of this branch, 40 characters>'
$r = "$env:PUBLIC\khai-plays\packets"
if (Test-Path $r) { throw "STOP: $r exists already" }
git init -q "$r\source"
Set-Location "$r\source"
git config core.autocrlf false
git fetch -q --depth 1 https://github.com/Kai-Hacks-AI/KHAI-PLAYS.git $MERGE $TOOLS
if ($LASTEXITCODE) { throw 'STOP: fetch failed' }
git checkout -q $TOOLS
if ($LASTEXITCODE) { throw 'STOP: checkout failed' }
node scene-packets-language/check-freeze.mjs 1 $MERGE
if ($LASTEXITCODE) { throw 'STOP: do not freeze' }
node host-checks/check-scenes.mjs both "$r\rehearsal" scene-packets-language/packets
"exit code $LASTEXITCODE"
```

It is right when one line begins with `PASS: stage 1, 29 packets, 316 files` and the last ones are `RESULT: PASS` and `exit code 0`.

The five packets with Tongues follow after the result of the Tongues test, with the Tongues commit that is accepted then:

```powershell
node scene-packets-language/check-freeze.mjs 2 $MERGE <Tongues commit>
```

This commit has to be fetched first, like the two above. If it changes a Tongues file in the packets, the check stops and the packets are built again.

For the operator only.
