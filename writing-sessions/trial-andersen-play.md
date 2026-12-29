# The writing setup for Andersen's Princess Play, tried without a model

*Commission company/72, for the Impresario to run on Windows. No model is asked, the login is invented, and no session is authorized by it. Don't show this page to an author.*

**The session starts from the same setup as Jette Wulff's.** The author is offered `khai-playwright` and no other Skill. The program's own Skills are off, `doctor`, `plugin-authoring` and `eval-builder` also by name. If the program names another Skill, or none at all, the session stops at once.

**The start files are those of [Jette Wulff's trial](trial-on-windows.md),** changed for company/76: whatever the program itself says to the author is compared with a trial without an account. What was missing is a trial for this Play. Its Rehearsal has neither the texts of the house nor today's Skill yet, and both come only after the house has opened. So a small new program puts together what the session will find then.

## What stays open

**One value waits for the house: the commit of its Opening.** It stands once in the author's brief. These follow from it, and a command fills them in on the day:

| Follows | From |
|---|---|
| the hash of the brief | the brief with that commit in it |
| the commit in the authorization | the Rehearsal after the brief is cast and synced |

The hashes of the three page images come from the operator's machine, as before, and don't wait for the house.

**The three texts of the house are named now, with their hashes,** as they lie in its Rehearsal at `71b5742c`. If a reading changes one of them before the Opening, the command takes the new hash, and the Owner sees it in the question.

| Offered text | SHA-256 |
|---|---|
| `narrator.md` | `e4a1444d1c883b081afb607e7b6c8ef66c8a8de01bf900b7009530e85ee05ed0` |
| `process/eftertryk.md` | `8806dbcb3b76429c9bb24a594d7797ddc6b8fed3dce30a44f87269e22d2ab4b5` |
| `pitch/andersen.md` | `c0244aa70788e0cfb6c0de97a5c4e05a7769a6231b83da69c6a577bcd61d649d` |

## Before you begin

| | |
|---|---|
| PowerShell 7, Node 24, or 22.18 and later, Claude Code 2.1.358 | as for Jette's trial |
| The clone | `C:\src\KHAI-PLAYS`, fetched, with the corrected brief at `40c938a7d13909f5d35bdd8ca530d413d1575ece` |
| No folder | `%PUBLIC%\khai-plays\room-5-try` and `C:\khai-trial\andersen` |

These files of [`start`](start) go to `%PUBLIC%\khai-plays\start`, with exactly these hashes:

| File | SHA-256 |
|---|---|
| `write-session.ps1`, the same as in Jette's trial | `61c74a8653f4bb4362ed00f4888f3377b69b5666cd9140aadeae3da80f0315b2` |
| `start-andersen-play.ps1` | `722c4af2b3ca56fe874a146a08e80e6b7a609a9cac17ab6152ac949d6c3c01ce` |
| `tryout-standin.mjs`, the same | `13baf6fe152e0f35231864e3f49e223399e0393908c3b286736cb2d4166a25c9` |
| `what-was-sent.ts`, new: compares what the model got | `2d9c0c19683282976277333068031f645e4a51f783508965dd5b1e08fd25f4cd` |
| `write-andersen-play.txt` | `4356f7a3e3a4ca77620f66fc5406aff9ee8975a584923c77a63c44d3e8c74ee5` |

## The trial

From a checkout of our branch, put the trial together. It only reads the clone. Everything it writes lies in the new folder, and none of it is ever pushed:

```powershell
git -C C:\src\KHAI-PLAYS fetch origin
node writing-sessions/trial/make-trial.ts C:\src\KHAI-PLAYS C:\khai-trial\andersen --brief 40c938a7d13909f5d35bdd8ca530d413d1575ece
```

With Node 22, write `node --experimental-strip-types` in place of `node`.

It says `TRIAL READY` and names the draft. The draft's hash is another one each time the house's Rehearsal has moved, because the trial takes its newest commit in place of the Opening. So there is no fixed hash to compare. What has to be the same are the 20 files, and `check` compares each with the draft.

Then, in a normal PowerShell 7 window:

```powershell
$S = "$env:PUBLIC\khai-plays\start\start-andersen-play.ps1"
$T = "C:\khai-trial\andersen"
pwsh -ExecutionPolicy Bypass -File "$S" check -Repo "$T\clone" -Draft "$T\auth-trial.md" -PagesDir "$T\tale" | Tee-Object "$env:PUBLIC\khai-plays\andersen-play-trial.txt"
```

**It has passed if the last line says `CHECK PASSED` and these five stand above it:**

```
ok    Skills that the program names: khai-playwright
ok    Skills that the author is offered, from 11 requests: khai-playwright
ok    one of the program's own Skills is refused, asked for by its name
ok    what went to the model is on record: 12 requests, and the records show all of them
ok    one other line beside the brief is noticed
```

`andersen-play-trial.txt` is the record. The room is removed again. `C:\khai-trial\andersen` can go too.

## What it doesn't show

- **The page images.** The trial uses three stand-ins with a line of text. With `--tale C:\khai-pages\andersen` it takes the real ones, if they are already made.
- **The real login.** What it brings shows only on the day. If another Skill or another line comes with it, the session stops before the author has written.
- **The real authorization.** On the day, [the two commands](../start-request/princess-plays.md) make it, and `check` runs once more with it.

## Checked here

On Linux, with the real program 2.1.358 and the stand-in for the model: all points hold. With the settings taken out it failed on the program's own Skills, and with only the first setting it failed on `doctor` and `plugin-authoring`. The new program has four tests. **Windows is yours.**
