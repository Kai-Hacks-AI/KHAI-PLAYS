# The two Princess Plays: the page for the operator

*Don't show this page to an author. It names both Plays.*

**What the Owner is asked stands on a page for each Play:** [the Grimm Play](grimm-play.md) and [the Andersen Play](andersen-play.md). Two questions, and two separate yeses.

**Both are held until their house has opened its first texts.** The two houses don't wait for each other.

## On the day the house has opened

One command finishes the question. It looks which texts the house has opened, whatever their author named them, and fills them into the brief and the draft with their hashes. It calls no model, commits nothing and pushes nothing.

Run it in a checkout of `claude/project-thread-rvkaru`, at the commit that the Impresario writes down. The tale has to lie on the machine first, checked as [`page-images`](../page-images) says.

```powershell
git -C C:\src\KHAI-PLAYS fetch origin
node writing-sessions/ready-to-ask.mjs grimm-play C:\src\KHAI-PLAYS C:\khai-pages\grimm C:\khai-ask\grimm
```

For Andersen: `andersen-play`, `C:\khai-pages\andersen` and `C:\khai-ask\andersen`.

| It writes | For |
|---|---|
| `question.md` | the Owner: the question, the words of a yes with the draft's SHA-256, and every value that was open |
| `brief.patch` | the Casting of the brief on the Rehearsal of the Play, with `git apply`. **It takes the place of the patch in `princess-play-briefs`** |
| `auth-001.md` | the draft that the yes names. Only the commit is still open |

If the house has two texts of a kind, it stops and asks for a choice by people: put the paths to be offered at the end of the command, with commas between them. It also stops if the house has nothing to lend, if the tale is not the right one, or if the brief or the Skill has changed since they were reviewed. **Cast nothing from its folder before the yes, except the brief if the Owner wants to review it first.**

---

# For the operator

**Look here first: which Play is it?** The names of the two differ only in one word. Use the names of one column and never mix them.

| | Grimm Play | Andersen Play |
|---|---|---|
| Tale | *Die Erbsenprobe*, **as text**, one file `tale.txt` | *Prindsessen paa Ærten*, **as images**, pages **42 to 44**, page 42 cut above the title |
| Branch | `rehearsal/plays/grimm-play` | `rehearsal/plays/andersen-play` |
| The authorization is cast as | `plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-001.md` | `plays/andersen-play/commissions/plays-andersen-play/authorizations/auth-001.md` |
| Folder with the tale | `C:\khai-pages\grimm` | `C:\khai-pages\andersen` |
| Folder for the stamped draft | `C:\khai-auth\grimm` | `C:\khai-auth\andersen` |
| Script | `start-grimm-play.ps1` | `start-andersen-play.ps1` |
| Room | `room-4` | `room-5` |

Everything lies in [`writing-sessions`](../writing-sessions). Copy the folder `start` to `%PUBLIC%\khai-plays\start`.

| File in `start` | SHA-256 |
|---|---|
| `write-session.ps1`, does the work | `61c74a8653f4bb4362ed00f4888f3377b69b5666cd9140aadeae3da80f0315b2` |
| `start-grimm-play.ps1`, room `%PUBLIC%\khai-plays\room-4` | `a863ca246c7f9b2fc9c1b679ea7333f543ffda38f74dcdd69ba82d5bda35afd9` |
| `start-andersen-play.ps1`, room `%PUBLIC%\khai-plays\room-5` | `722c4af2b3ca56fe874a146a08e80e6b7a609a9cac17ab6152ac949d6c3c01ce` |
| `write-grimm-play.txt`, the first message | `7fcd4846ab4213c66a10368c84fb43aec549c54220a00fafe9421d2624d6337c` |
| `write-andersen-play.txt`, the first message | `4356f7a3e3a4ca77620f66fc5406aff9ee8975a584923c77a63c44d3e8c74ee5` |
| `tryout-standin.mjs`, stands in for the model in `check` | `13baf6fe152e0f35231864e3f49e223399e0393908c3b286736cb2d4166a25c9` |
| `what-was-sent.ts`, new: compares what the model got | `2d9c0c19683282976277333068031f645e4a51f783508965dd5b1e08fd25f4cd` |

**Before the house has opened,** the setup of the Andersen Play can be tried on Windows already: [the trial](../writing-sessions/trial-andersen-play.md).

**Since company/76 the session stops if anything but the authorized files reaches the author,** and `setup` makes a trial with the stand-in first. [Jette Wulff's trial](../writing-sessions/trial-on-windows.md) explains it.

Compare the copied files with this table before the first step: `Get-FileHash "$env:PUBLIC\khai-plays\start\*"`. The hash of a brief stands only in its cast authorization, because the briefs still change.

## Before the authorization

The tale comes first. It is fetched onto the own machine and never put into GitHub. [`page-images`](../page-images) says where it is, what a person looks at, and which check has to pass. A hash proves that a file is the same. Only a person can say that it is the right one.

After the brief is cast and the Sync has landed, a second command looks whether everything has arrived: the texts of the Playhouse, the changes to the Playwright Skill, the Sync, the brief and the tale. If something is open, it names it and writes nothing. If not, it adds the commit to the draft from `C:\khai-ask`, refuses if any hash differs, and writes `auth-001.md` and `pr.md`, the text for its pull request.

Run it in a checkout of `claude/project-thread-rvkaru`, the branch with these pages, at the commit that the Impresario writes down. `C:\src\KHAI-PLAYS` is the clone that it reads.

**Grimm Play**

```powershell
git -C C:\src\KHAI-PLAYS fetch origin
node writing-sessions/prepare-authorization.mjs grimm-play C:\src\KHAI-PLAYS C:\khai-pages\grimm C:\khai-auth\grimm C:\khai-ask\grimm\auth-001.md
pwsh -ExecutionPolicy Bypass -File "$env:PUBLIC\khai-plays\start\start-grimm-play.ps1" check -Draft C:\khai-auth\grimm\auth-001.md -PagesDir C:\khai-pages\grimm
```

**Andersen Play**

```powershell
git -C C:\src\KHAI-PLAYS fetch origin
node writing-sessions/prepare-authorization.mjs andersen-play C:\src\KHAI-PLAYS C:\khai-pages\andersen C:\khai-auth\andersen C:\khai-ask\andersen\auth-001.md
pwsh -ExecutionPolicy Bypass -File "$env:PUBLIC\khai-plays\start\start-andersen-play.ps1" check -Draft C:\khai-auth\andersen\auth-001.md -PagesDir C:\khai-pages\andersen
```

`check` with a draft is a try-out on Windows and no authorization. When it has passed, cast `auth-001.md` at the path in the table above, with `pr.md` as the description. The tale stays on the machine, and only its hashes are published. **If any file on the list changes afterwards, the authorization no longer holds.** If the Owner takes in Language or Tongues, the list gets longer, and it is reviewed again.

## The steps

In a normal PowerShell 7 window. Claude Code 2.1.358 lies in `%PUBLIC%\khai-plays\programs`, beside the rooms, installed as for the lens tests, or name another folder with `-ProgramsDir`. Lock `%PUBLIC%\khai-plays` before `setup`, as you did for room-2, but give the right also to `SYSTEM` and `Administrators`, or Windows itself can't work there.

`<casting>` is the full commit on the Rehearsal that brought in `auth-001.md`. It is not the commit inside that file, and not the head of a pull request.

**Grimm Play**

```powershell
$S = "$env:PUBLIC\khai-plays\start\start-grimm-play.ps1"
pwsh -ExecutionPolicy Bypass -File "$S" setup  -AuthCommit <casting> -PagesDir C:\khai-pages\grimm
pwsh -ExecutionPolicy Bypass -File "$S" write
# copy the new files to a clean clone, here C:\khai-clean\grimm, then:
node writing-sessions/format-checks.mjs plays/grimm-play C:\khai-clean\grimm C:\khai-auth\grimm\checks-1.txt
pwsh -ExecutionPolicy Bypass -File "$S" return -Output C:\khai-auth\grimm\checks-1.txt
```

**Andersen Play**

```powershell
$S = "$env:PUBLIC\khai-plays\start\start-andersen-play.ps1"
pwsh -ExecutionPolicy Bypass -File "$S" setup  -AuthCommit <casting> -PagesDir C:\khai-pages\andersen
pwsh -ExecutionPolicy Bypass -File "$S" write
# copy the new files to a clean clone, here C:\khai-clean\andersen, then:
node writing-sessions/format-checks.mjs plays/andersen-play C:\khai-clean\andersen C:\khai-auth\andersen\checks-1.txt
pwsh -ExecutionPolicy Bypass -File "$S" return -Output C:\khai-auth\andersen\checks-1.txt
```

`setup` prints the tale, its edition and its pages. **Read these lines before `write`.**

| Step | What it does | Model |
|---|---|---|
| `check` | makes a room of its own, tries the real program with a stand-in, and removes the room | none |
| `setup` | takes exactly the files that the cast authorization lists and compares every hash. It stops if the authorization belongs to another session, if a file on it must never reach this author, or if anything on the list has changed on the Rehearsal since | none |
| `write` | looks at the Rehearsal once more, then sends the first message. Asks for the login and keeps it nowhere | **the session starts, needs the Owner's yes** |
| `format-checks.mjs` | runs the two format checks on the author's files. If all pass, it writes no file, and nothing goes back | none |
| `return` | sends the file that `format-checks.mjs` wrote, at most three times | the same session |

**Only that file ever goes back to the author, unchanged and without a word of your own.** The output of the language check, the index, the acceptance script and the comparison with the tale stays with you, and so does every judgement. If one of them shows something that the author would have to change, stop and ask the Owner.

After each message the script checks model, version, tools, Skill and connectors, and writes a `turn-<n>-meta.json` with times and hashes. The commands of `acceptance.md` run in the clean clone after the last message. Nobody uses the text before Tech Table or Preview Panel has read these records. The operator isn't the one who judges the text.

**Between two messages nobody touches the author's folder.** Before `write` and before `return` the script compares every file with what it saw last, and stops if a file was added, changed or removed, or if a link lies there. It also stops if the login stands in anything it keeps.

## If the reserve is needed

**Only a technical failure of a session that has started uses the reserve.** These are none:

- The author misses a source or asks for a loan that isn't offered: stop, and the Owner is asked.
- The model or the program can't be had, or `setup` stops: nothing has started, so the session waits.
- The text is weak: it comes to the Owner as it is.
- A file on the list has changed: a new authorization is needed, not a second try.

If you aren't sure which it is, stop and ask. For a real failure, before anybody reads the text:

1. Rename the whole room to a name that doesn't exist yet, for example `room-4` to `room-4-failed-1`. Nothing in it is changed or deleted, because it is the evidence.
2. Write next to it: which Play and which attempt, the step that failed, the time, the last line of the script, and the commit of the Casting.
3. Run `setup` again with the same commit. The hashes must be the same, and then `write` starts the second and last session.

A third session is never allowed. The other Play stays apart in all of this: its author learns nothing of the first one, not even that it failed.
