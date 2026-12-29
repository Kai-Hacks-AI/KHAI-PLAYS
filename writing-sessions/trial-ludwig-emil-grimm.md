# Ludwig Emil Grimm's writing setup, tried without a model

*Commission company/83, for the Impresario to run on Windows. No model is asked, the login is invented, and no session is authorized by it. Don't show this page to an author.*

**It is Jette Wulff's setup with another brief.** The start files are the same. What they keep out, and why, stands on [her page](trial-on-windows.md).

**It can run before anything is raised.** His Rehearsal doesn't exist yet, and the start asks for it. So the trial makes a small copy on your disk in which the package and the authorization lie as they will after the Casting. The copy is never pushed, and the commit `3aef3d2b` in it is for this trial only.

## Before you begin

| | |
|---|---|
| PowerShell 7, Node 24, or 22.18 and later, Claude Code 2.1.358 | as for Jette's trial |
| The clone | `C:\src\KHAI-PLAYS` |
| No folder | `%PUBLIC%\khai-plays\room-18-try` and `C:\khai-trial\louis` |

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
$T = "C:\khai-trial\louis"
$A = "3aef3d2bf53c3b5cd11293b2944494bb549416a2"
$B = "rehearsal/playhouses/grimm-personas"
git -C C:\src\KHAI-PLAYS fetch origin
git init --bare "$T\hub.git"
git -C C:\src\KHAI-PLAYS push "$T\hub.git" "${A}:refs/heads/$B"
git clone -b $B "$T\hub.git" "$T\clone"

$S = "$env:PUBLIC\khai-plays\start\start-playhouse.ps1"
pwsh -ExecutionPolicy Bypass -File "$S" ludwig-emil-grimm check -Repo "$T\clone" -AuthCommit $A | Tee-Object "$env:PUBLIC\khai-plays\louis-trial.txt"
```

The push goes to the new folder and not to GitHub. A warning about "push negotiation" does no harm.

**It has passed if the last line says `CHECK PASSED` and these stand above it:**

```
ok    room made: …\room-18-try, 14 files as authorized, commit 1faf690100f35aa0db9a796e37a57944b73dac60
ok    Skills that the program names: khai-playwright
ok    Skills that the author is offered, from 11 requests: khai-playwright
ok    one of the program's own Skills is refused, asked for by its name
ok    what went to the model is on record: 12 requests, and the records show all of them
ok    one other line beside the brief is noticed
```

`louis-trial.txt` is the record. The room is removed again, and `C:\khai-trial\louis` can go too.

**After the Casting it is one command,** if you want to try the real thing once more:

```powershell
pwsh -ExecutionPolicy Bypass -File "$S" ludwig-emil-grimm check -AuthCommit <commit on the Rehearsal>
```

## Checked here

On Linux, with the real program 2.1.358 and a stand-in for the model: exactly these steps, and the check passed. Windows is yours.
