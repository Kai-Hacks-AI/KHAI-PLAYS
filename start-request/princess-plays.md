# For the Owner: may the two Princess Plays be written, one session each?

*Don't show this page to an author. It names both Plays.*

**May the Grimm Play be written in one model session, and after it the Andersen Play in another? One more session for each is only for a technical failure.**

**Not yet: this page shows what the question will be.** Each Play waits for the Opening of its own lens. Then the authorization names every file with its hash, and we ask for each Play separately.

**Language and Tongues no longer hold the Plays up.** That is your [decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8132647908): a Play takes one of them in only where it adds meaningful dramatic tension.

## What is written

| | Grimm Play | Andersen Play |
|---|---|---|
| Language | German, from the first word | Danish, from the first word |
| The author gets | the brief, three printed pages of *Die Erbsenprobe* (1843), four files of the Grimm lens, the Playwright Skill | the brief, three printed pages of *Prindsessen paa Ærten* (1835), four files of the Andersen lens, the Playwright Skill |
| The author never gets | the other Play, a Sourcebook, a finding, any other file | the same |
| Sessions | 1, and 1 in reserve | 1, and 1 in reserve |
| Time | at most 180 minutes in all | the same |
| Messages | the first one, and up to three times the unchanged output of the two format checks | the same |

Claude Opus 5.6 at medium effort writes, on your subscription. **Together 2 sessions, and 2 in reserve.**

## The stops

1. **The author says that something is missing, or asks for a loan:** stop, and you are asked.
2. **Wrong model, wrong tools, a file read outside the room, or the network used:** stop at once. That is what the reserve is for, and the failure is written down before anybody reads the text.
3. **A weak text is never a reason to run again.** It comes to you as it is.

## The acceptance

It stands in the cast `acceptance.md` of each Play, as you approved it in #555 and #556: the brief asks for a choice that the tale doesn't pose, the forces that meet, the costs and what can bring the Play to a stop, and it asks for no list of endings. You judge the requirements on quoted lines. The reading question of #543 asks and doesn't gate. A reading by a second model isn't part of this and would need its own yes.

**Version 4 is in both briefs (1188, 1210).** It answers the Critic, with the changes you authorized on 28 December.

## What is still missing for the Grimm Play

*As of 28 December 2026, 11:30 in Copenhagen. Only `prepare-authorization.mjs` says what is open on the day: three of its nine points are done, and six are open.*

**You approve seven more times. The last one starts the writing.**

| | Step | Who does it | Your yes | Closes |
|---|---|---|---|---|
| 1 | Playwright Skill: Sync, [#570](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/570) | Impresario | 1 | |
| 2 | Playwright Skill: Opening | Impresario | 2 | **point 3:** the Skill has opened |
| 3 | Grimm lens: Sync, after 2 | Impresario | 3 | |
| 4 | Grimm lens: Opening | Impresario | 4 | **points 1 and 2:** the lens has opened, with the record of its test |
| 5 | Grimm Play: small Casting of [Scene Shop's wording](../princess-play-briefs/grimm-1278.patch). Possible today | Impresario | 5 | |
| 6 | Grimm Play: Sync | Impresario | 6 | **points 4 and 5:** the Play has the lens and the Skill as they opened |
| 7 | Three page images. Somebody who reads Fraktur looks at each | Impresario, a person | | **point 9.** Possible today, it waits for nothing |
| 8 | `prepare-authorization.mjs`, then `check` with the stamped draft on Windows, then the Casting | Impresario | 7 | **the authorization** |
| 9 | `setup`, then one session of at most 180 minutes | Impresario | | |

- **Done:** the registration, the brief with its forces and the right pages, the Skill's Casting and Closing, the lens's Closing, the record of its test, and your artistic decision to open it.
- **Step 5 is optional.** Without it there is one approval less, and the brief stays as you approved it.
- **Other merges into `repertoire`** (#566, #567, the Director Skill, the Andersen lens) make a Sync stale. Merge them before step 1 or after step 6. Otherwise a Sync comes again, and with it a yes. The shared Sourcebook wording (1236) changes a file that the author gets, so it belongs before step 6 or after the writing.
- **One Opening at a time.** Steps 2 and 4 never stand open together.
- **The whole way was rehearsed** in a throwaway clone, with stand-in pictures instead of the pages. All nine points turned green, and the authorization names 21 files. [Its text](grimm-play-authorization-preview.md) is there to read now.

## And for the Andersen Play

**Five more approvals, once the Skill has opened.** The lens is closed, and three of the nine points are done here too.

| | Step | Your yes |
|---|---|---|
| 1 | Andersen lens: Sync | 1 |
| 2 | Andersen lens: Opening | 2 |
| 3 | Andersen Play: small Casting of [Scene Shop's wording](../princess-play-briefs/andersen-1278.patch), optional | 3 |
| 4 | Andersen Play: Sync | 4 |
| 5 | Three page images, looked at by somebody who reads the old Danish print. Possible today | |
| 6 | The authorization | 5 |

This way was rehearsed as well, with all nine points green and 21 files. [Its text](andersen-play-authorization-preview.md).

---

# For the operator

**Look here first: which Play is it?** The names of the two differ only in one word. Use the names of one column and never mix them.

| | Grimm Play | Andersen Play |
|---|---|---|
| Tale | *Die Erbsenprobe*, pages **441 to 443** | *Prindsessen paa Ærten*, pages **42 to 44**, page 42 cut above the title |
| Branch | `rehearsal/plays/grimm-play` | `rehearsal/plays/andersen-play` |
| The authorization is cast as | `plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-001.md` | `plays/andersen-play/commissions/plays-andersen-play/authorizations/auth-001.md` |
| Folder with the page images | `C:\khai-pages\grimm` | `C:\khai-pages\andersen` |
| Folder for the stamped draft | `C:\khai-auth\grimm` | `C:\khai-auth\andersen` |
| Script | `start-grimm-play.ps1` | `start-andersen-play.ps1` |
| Room | `room-4` | `room-5` |

Everything lies in [`writing-sessions`](../writing-sessions). Copy the folder `start` to `%PUBLIC%\khai-plays\start`.

| File in `start` | SHA-256 |
|---|---|
| `write-session.ps1`, does the work | `0b3e45f7a431a189fb5e3c2d14de16e06fd916d4ca37dbf865dc2a3c1ea68052` |
| `start-grimm-play.ps1`, room `%PUBLIC%\khai-plays\room-4` | `e60e791f13956fcdfa550eb003cec761ddb8719a7f95a384a0ba5aa68ddaeb16` |
| `start-andersen-play.ps1`, room `%PUBLIC%\khai-plays\room-5` | `a722cd7265bf6e04edc33f8879ddefeddb00ab7b99902f9ff76f800dd5d810af` |
| `write-grimm-play.txt`, the first message | `91cbf80b40d77e3dfcef75c0fade65fb3e86c0779411ef94f2d7d183b8910ba7` |
| `write-andersen-play.txt`, the first message | `4356f7a3e3a4ca77620f66fc5406aff9ee8975a584923c77a63c44d3e8c74ee5` |
| `tryout-standin.mjs`, stands in for the model in `check` | `c0047aef3bd23f28ca1de1aaea4cf19def7af3df0b40761e632277ce6bae5ca3` |

Compare the copied files with this table before the first step: `Get-FileHash "$env:PUBLIC\khai-plays\start\*"`. The hash of a brief stands only in its cast authorization, because the briefs still change.

## Before the authorization

The three page images come first. [`page-images`](../page-images) says where they are, what a person looks at, and which check has to pass. A hash proves that a file is the same. Only the person who looked can say that it is the right page.

Then one command looks whether everything has arrived: the lens with the findings of its test, the changes to the Playwright Skill, the Sync, the brief and the page images. If something is open, it names it and writes nothing. If not, it writes `auth-001.md` with the commit and every hash, and `pr.md`, the text for its pull request.

Run it in a checkout of `claude/project-thread-rvkaru`, the branch with these pages, at the commit that the Impresario writes down. `C:\src\KHAI-PLAYS` is the clone that it reads.

**Grimm Play**

```powershell
git -C C:\src\KHAI-PLAYS fetch origin
node writing-sessions/prepare-authorization.mjs grimm-play C:\src\KHAI-PLAYS C:\khai-pages\grimm C:\khai-auth\grimm
pwsh -ExecutionPolicy Bypass -File "$env:PUBLIC\khai-plays\start\start-grimm-play.ps1" check -Draft C:\khai-auth\grimm\auth-001.md -PagesDir C:\khai-pages\grimm
```

**Andersen Play**

```powershell
git -C C:\src\KHAI-PLAYS fetch origin
node writing-sessions/prepare-authorization.mjs andersen-play C:\src\KHAI-PLAYS C:\khai-pages\andersen C:\khai-auth\andersen
pwsh -ExecutionPolicy Bypass -File "$env:PUBLIC\khai-plays\start\start-andersen-play.ps1" check -Draft C:\khai-auth\andersen\auth-001.md -PagesDir C:\khai-pages\andersen
```

`check` with a draft is a try-out on Windows and no authorization. When it has passed, cast `auth-001.md` at the path in the table above, with `pr.md` as the description. The page images stay on the machine, and only their hashes are published. **If any file on the list changes afterwards, the authorization no longer holds.** If the Owner takes in Language or Tongues, the list gets longer, and it is reviewed again.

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

- The author misses a source or asks for a loan: stop, and the Owner is asked.
- The model or the program can't be had, or `setup` stops: nothing has started, so the session waits.
- The text is weak: it comes to the Owner as it is.
- A file on the list has changed: a new authorization is needed, not a second try.

If you aren't sure which it is, stop and ask. For a real failure, before anybody reads the text:

1. Rename the whole room to a name that doesn't exist yet, for example `room-4` to `room-4-failed-1`. Nothing in it is changed or deleted, because it is the evidence.
2. Write next to it: which Play and which attempt, the step that failed, the time, the last line of the script, and the commit of the Casting.
3. Run `setup` again with the same commit. The hashes must be the same, and then `write` starts the second and last session.

A third session is never allowed. The other Play stays apart in all of this: its author learns nothing of the first one, not even that it failed.
