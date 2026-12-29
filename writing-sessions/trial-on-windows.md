# Jette Wulff's writing setup, tried on Windows

*Commissions company/42 and company/76, for the Impresario to run. No model is asked, the login is invented, and no session is authorized by it.*

**It shows that the author gets the brief, `khai-playwright` and nothing about the Owner.** It fails if another Skill is offered, or if the program's records don't show everything that it sent.

## What is new (company/76)

**With the pasted login no address went out in our trials.** A login from `claude setup-token` can't be renewed, and an invented one brought no account to the model, even where the stand-in for the maker offered it everywhere. When we put a renewable login into the program's folder instead, the address did reach the model, as in company/75. So the gap is smaller here, but nothing watched for it.

**Something else did reach the author: what the maker switches on or off for a login.** Without the new switch the program's own words were two paragraphs shorter than without an account. That changed nothing about the brief, but nobody had decided it.

| Now | |
|---|---|
| **The program asks its maker for nothing more** | `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`, and it doesn't update itself |
| **It keeps no memory** | until now it told the author of a folder for memories in the empty room. The authorizations say "without memory", and now that is so |
| **Only the pasted login counts** | a login file in the program's folder stops the session, and so does a key that is billed by use |
| **`setup` makes the trial itself** | with the stand-in, without an account, and keeps what the program said there. It takes half a minute longer |
| **The first request is compared while the author begins** | one line more, fewer or in another place than in that trial, or a part that no record shows, and the session is stopped and is over |
| **Every later request is compared at the end** | if the program added words of its own, the script stops and names a private file with those lines |

**When a login runs out can't be read from it.** One from `claude setup-token` holds for a year from the day it was made. If it has run out, the first message fails and nothing has been written.

**If the script says that lines were added later:** send us its message, not the lines. They may be harmless, such as "the file exists but the contents are empty". Nobody reads the author's files until the Owner has decided. If the lines do no harm, `return` goes on with `-Seen <SHA-256 from the message>`.

## The Skills (company/42)

**The first texts of both houses were written while fourteen other Skills were offered beside ours.** Two settings switch them off. `disableBundledSkills` removes all but `doctor` and `plugin-authoring`, and `skillOverrides` turns these off by name. If the program ever names another Skill, or none at all, the session is stopped at once.

## Before you begin

| | |
|---|---|
| PowerShell 7, Node 24, or 22.18 and later | as for the earlier sessions |
| Claude Code 2.1.358 | in `%PUBLIC%\khai-plays\programs`, as for the earlier sessions |
| The clone | `C:\src\KHAI-PLAYS`, fetched. Her cast authorization lies on `rehearsal/playhouses/andersen-personas` at `aac714f8` |
| No folder | `%PUBLIC%\khai-plays\room-17-try` |

These files of [`start`](start) go to `%PUBLIC%\khai-plays\start`, with exactly these hashes:

| File | SHA-256 |
|---|---|
| `write-session.ps1` | `61c74a8653f4bb4362ed00f4888f3377b69b5666cd9140aadeae3da80f0315b2` |
| `start-playhouse.ps1` | `b6a501b1f28a3ddeed2808c8cf82671eb4bffd05a19c9124f475bdcc70870d7e` |
| `tryout-standin.mjs` | `13baf6fe152e0f35231864e3f49e223399e0393908c3b286736cb2d4166a25c9` |
| `what-was-sent.ts`, new: compares what the model got | `2d9c0c19683282976277333068031f645e4a51f783508965dd5b1e08fd25f4cd` |
| `write-henriette-wulff.txt` | `c6cd82fbe4b94a215c152f181a9eee5739f0de9132d6b13fa272c1ffc95df739` |

## The trial

It takes her cast authorization, so no draft has to be stamped any more:

```powershell
git -C C:\src\KHAI-PLAYS fetch origin
$S = "$env:PUBLIC\khai-plays\start\start-playhouse.ps1"
pwsh -ExecutionPolicy Bypass -File "$S" henriette-wulff check -AuthCommit aac714f82100916694497125257f89b9d8136aa1 | Tee-Object "$env:PUBLIC\khai-plays\jette-trial.txt"
```

**It has passed if the last line says `CHECK PASSED` and these five stand above it:**

```
ok    Skills that the program names: khai-playwright
ok    Skills that the author is offered, from 11 requests: khai-playwright
ok    one of the program's own Skills is refused, asked for by its name
ok    what went to the model is on record: 12 requests, and the records show all of them
ok    one other line beside the brief is noticed
```

`jette-trial.txt` is the record. The room is removed again.

## The twentieth Skill

**`eval-builder` comes with the program and appears only with a real login.** Your comparison found it: rooms 15 and 16 each hold 20 names, and our list had 19. It is one of the program's own Skills, and a switch that the login brings turns it on.

**We could reproduce it here.** With that switch set by hand in an empty settings folder, and an invented login, the program names the same 20 Skills as in your rooms. Then we tried the settings:

| Settings | What the program names |
|---|---|
| none, as in rooms 15 and 16 | all 20 |
| `disableBundledSkills` alone | `khai-playwright`, `doctor`, `plugin-authoring` |
| with `doctor` and `plugin-authoring` off, as you ran it | `khai-playwright` |
| with `eval-builder` off by name too, as it is now | `khai-playwright` |

**So the session wouldn't have stopped, as far as we can see.** The first setting already removes `eval-builder`. It is now off by its name as well, as you asked, and that works without the first setting too.

**The readings aren't touched by this.** The runner uses `disableBundledSkills` and expects no Skill but the two that stay.

**What is left:** only a real login shows what that login brings on the day. If another name appears, the session stops before the author has written, with the name in the message.

## Checked here

On Linux, with the real program 2.1.358, invented logins and stand-ins for the model and for the maker. No model was called.

| Case | What happened |
|---|---|
| Jette's trial with her cast authorization, and the trial of the Andersen Play | both pass |
| `setup`, `write` and `return` as on the day | go through, "as in the try-out" |
| Without the new switch | stopped, the session is over |
| With a renewable login in the program's folder, and the guard against it taken out | the address reached the model, and the session is over. The message doesn't name it |
| The program adds a line later on | stopped, goes on only with `-Seen` |

The comparison has eight tests, `node --test writing-sessions/trial/what-was-sent.test.ts`. **Windows is yours.** How the real login behaves shows only on the day, and then the first request decides.

**The comparison is one new TypeScript file.** The start files stay PowerShell until the runner can hold a writing session. Then both go.

Ludwig Emil Grimm's session has [a trial of its own](trial-ludwig-emil-grimm.md). The two Princess Plays use the same files, and their pages name the new hashes.
