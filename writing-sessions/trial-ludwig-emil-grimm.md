# Ludwig Emil Grimm's writing setup, tried without a model

*Commission company/83, for the Impresario to run on Windows. No model is asked, the login is invented, and no session is authorized by it. Don't show this page to an author.*

**It is Jette Wulff's setup with another brief.** The start files are the same. What they keep out, and why, stands on [her page](trial-on-windows.md).

**It runs against the real Rehearsal.** His package is cast there. His authorization isn't, because that waits for the Owner's yes, so the trial takes [the draft](../final-briefs/playhouse-personas/grimm/commissions/playhouses-grimm-personas/authorizations/auth-001.md). The start accepts a draft for this step only.

## Before you begin

| | |
|---|---|
| PowerShell 7, Node 24, or 22.18 and later, Claude Code 2.1.358 | as for Jette's trial |
| The clone | `C:\src\KHAI-PLAYS` |
| No folder | `%PUBLIC%\khai-plays\room-18-try` |

These files of [`start`](start) lie in `%PUBLIC%\khai-plays\start`, with exactly these hashes. The first four are there since Jette's trial:

| File | SHA-256 |
|---|---|
| `write-session.ps1` | `61c74a8653f4bb4362ed00f4888f3377b69b5666cd9140aadeae3da80f0315b2` |
| `start-playhouse.ps1` | `b6a501b1f28a3ddeed2808c8cf82671eb4bffd05a19c9124f475bdcc70870d7e` |
| `tryout-standin.mjs` | `13baf6fe152e0f35231864e3f49e223399e0393908c3b286736cb2d4166a25c9` |
| `what-was-sent.ts` | `2d9c0c19683282976277333068031f645e4a51f783508965dd5b1e08fd25f4cd` |
| `write-ludwig-emil-grimm.txt`, his first message | `9785ca42dcef25b4511a19deb443fa009856bc1341073d89aab946a150b2b6b5` |

## The trial

In a normal PowerShell 7 window:

```powershell
$T = "C:\khai-trial"
$D = "$T\ludwig-auth-001.md"
$F = "final-briefs/playhouse-personas/grimm/commissions/playhouses-grimm-personas/authorizations/auth-001.md"
New-Item -ItemType Directory -Force $T | Out-Null
git -C C:\src\KHAI-PLAYS fetch origin claude/project-thread-rvkaru
cmd /c "git -C C:\src\KHAI-PLAYS show origin/claude/project-thread-rvkaru:$F > $D"
(Get-FileHash $D).Hash.ToLower()

$S = "$env:PUBLIC\khai-plays\start\start-playhouse.ps1"
pwsh -ExecutionPolicy Bypass -File "$S" ludwig-emil-grimm check -Draft $D | Tee-Object "$env:PUBLIC\khai-plays\louis-trial.txt"
```

The hash must be `604ced3654379b33b46e892d0f7d8f0475048f17fbf69b5617dfe19f3cb5b3b0`, the one on [the Owner's page](../start-request/ludwig-emil-grimm.md).

**It has passed if the last line says `CHECK PASSED` and these stand above it:**

```
ok    room made: …\room-18-try, 14 files as authorized, commit 06e1da7d7a5044d744ce982ac456f0da3e85b753
ok    Skills that the program names: khai-playwright
ok    Skills that the author is offered, from 11 requests: khai-playwright
ok    one of the program's own Skills is refused, asked for by its name
ok    what went to the model is on record: 12 requests, and the records show all of them
ok    one other line beside the brief is noticed
```

`louis-trial.txt` is the record. The room is removed again, and the draft in `C:\khai-trial` can go too. Above the lines stands `LOOK  this is a try-out with a draft`, as it should.

**Once the authorization is cast,** the same check takes it instead of the draft:

```powershell
pwsh -ExecutionPolicy Bypass -File "$S" ludwig-emil-grimm check -AuthCommit <commit on the Rehearsal>
```

## Checked here

On Linux, with the real program 2.1.358 and a stand-in for the model: the check with the draft against the real Rehearsal, and the check with the authorization cast in a copy of it. Both passed. The PowerShell lines that fetch the draft are untried, and Windows is yours.
