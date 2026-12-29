# Jette Wulff's writing setup, tried on Windows

*Commission company/42, for the Impresario to run. No model is asked, the login is invented, and no session is authorized by it.*

**It shows which Skills the author is offered, and it fails if there is any other than `khai-playwright`.** The answer comes from two places: what the program says about itself, and the request that would have gone to the model.

## What we found

**Until now the author was offered fourteen Skills beside ours,** among them `code-review`, `claude-api` and `init`, and the program held eighteen. That is what version 2.1.358 does here on Linux, with the settings that the first texts of both houses were written with. The old start file checked only that ours was there. They couldn't read outside the room or use the network, but their names and descriptions stood in front of the author.

**The present start program can switch them off,** so writing sessions needn't move to the runner for this. It takes two settings. `disableBundledSkills` removes all but `doctor` and `plugin-authoring`, and `plugin-authoring` would still have been offered. `skillOverrides` turns these two off by name.

**If the program ever names another Skill, or none at all, the session is stopped at once.** The old file looked only after the author had finished.

## Before you begin

| | |
|---|---|
| PowerShell 7, Node 22 or 24 | as for the earlier sessions |
| Claude Code 2.1.358 | in `%PUBLIC%\khai-plays\programs`, as for the earlier sessions |
| The clone | `C:\src\KHAI-PLAYS`, fetched. Her brief lies on `rehearsal/playhouses/andersen-personas` at `d555b941` |
| No folder | `%PUBLIC%\khai-plays\room-17-try` |

These files of [`start`](start) go to `%PUBLIC%\khai-plays\start`, with exactly these hashes:

| File | SHA-256 |
|---|---|
| `write-session.ps1` | `155409116c1784d88acf639742c228d11d2e4cfad02af91f26637991da90811b` |
| `start-playhouse.ps1` | `5197d742157cec6419cf954c3de06fd726815fa005ad18ace8dce7075364bb41` |
| `tryout-standin.mjs` | `e143ba3550cc10cd44d661072dff0e96561bab58e404d0baaf6fed1fd3e8514c` |
| `write-henriette-wulff.txt` | `c6cd82fbe4b94a215c152f181a9eee5739f0de9132d6b13fa272c1ffc95df739` |

## The trial

From a checkout of our branch, stamp the draft for the trial. It goes nowhere, and it is no authorization:

```powershell
$B = "final-briefs/playhouse-personas/andersen/commissions/playhouses-andersen-personas/authorizations/auth-001.md"
node writing-sessions/stamp-authorization.mjs $B C:\src\KHAI-PLAYS d555b9410cf023faeb42eed050cf28ac0ea62343 "$env:PUBLIC\khai-plays\jette-trial.md"
```

Then, in a normal PowerShell 7 window:

```powershell
$S = "$env:PUBLIC\khai-plays\start\start-playhouse.ps1"
pwsh -ExecutionPolicy Bypass -File "$S" henriette-wulff check -Draft "$env:PUBLIC\khai-plays\jette-trial.md" | Tee-Object "$env:PUBLIC\khai-plays\jette-trial.txt"
```

**It has passed if the last line says `CHECK PASSED` and these three stand above it:**

```
ok    Skills that the program names: khai-playwright
ok    Skills that the author is offered, from 10 requests: khai-playwright
ok    one of the program's own Skills is refused, asked for by its name
```

`jette-trial.txt` is the record. The room is removed again.

## One thing the trial can't show

**The login is invented, so it can't tell whether a real account brings Skills of its own.** The rooms of the earlier sessions can: `turn-1-meta.json` in `room-15` and `room-16` has a line `skills`, written with the real login. Please compare it with this list. Every name in it that isn't here came from somewhere else, and we would have to switch it off as well:

> khai-playwright, deep-research, design-sync, dataviz, update-config, verify, debug, code-review, simplify, batch, fewer-permission-prompts, doctor, loop, schedule, claude-api, workflow-authoring, run, run-skill-generator, plugin-authoring

If something did slip through, the session would stop before the author has written, with the name in the message.

## Checked here

On Linux, with the real program 2.1.358 and the stand-in: the trial passes. It fails, as it should, without the settings, with only the first of the two, when the program says nothing about its Skills, and when the request words its list in another way. **Windows is yours.**

Ludwig Emil Grimm's session uses the same files. His page names the new hash too.
