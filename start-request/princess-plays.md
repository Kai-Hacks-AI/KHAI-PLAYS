# For the Owner: may the two Princess Plays be written, one session each?

*Don't show this page to an author. It names both Plays.*

**May the Grimm Play be written in one model session, and after it the Andersen Play in another? One more session for each is only for a technical failure.** Today the honest answer is "not yet", because two things come first. One of them is a condition we recommend to drop.

| Your answer | What happens |
|---|---|
| **"Don't wait for Tongues and Language"**, *we recommend this* | each Play waits only for its own lens. A one-line Casting takes the condition out of both commissions |
| **"Keep it as it is"** | both Plays also wait until Language and Tongues are tested and opened. The first test of Tongues failed, so that may take long |

**Why we recommend it.** The authors get four files of their own lens and nothing of Language or Tongues. The condition comes from a plan in which the Plays used them.

**The yes to a writing session itself comes later,** when the lens has opened. Then the authorization names every file with its hash, and we ask for each Play separately.

## What is written

| | Grimm Play | Andersen Play |
|---|---|---|
| Language | German, from the first word | Danish, from the first word |
| The author gets | the brief, three printed pages of *Die Erbsenprobe* (1843), four files of the Grimm lens, the Playwright Skill | the brief, three printed pages of *Prindsessen paa Ærten* (1835), four files of the Andersen lens, the Playwright Skill |
| The author never gets | the other Play, a Sourcebook, a finding, any other file | the same |
| Sessions | 1, and 1 in reserve | 1, and 1 in reserve |
| Time | at most 180 minutes in all | the same |
| Messages | the first one, and up to three times the unchanged output of the format checks | the same |

Claude Opus 5.6 at medium effort writes, on your subscription. **Together 2 sessions, and 2 in reserve.**

## The stops

1. **The author says that something is missing, or asks for a loan:** stop, and you are asked.
2. **Wrong model, wrong tools, a file read outside the room, or the network used:** stop at once. That is what the reserve is for, and the failure is written down before anybody reads the text.
3. **A weak text is never a reason to run again.** It comes to you as it is.

## The acceptance

It stands in the cast `acceptance.md` of each Play, with one change that waits for your review (1122, [`princess-play-briefs`](../princess-play-briefs)): the brief asks for the forces that meet, the costs and what brings the Play to a stop, and it asks for no list of endings. You judge the requirements on quoted lines. The reading question of #543 asks and doesn't gate. A reading by a second model isn't part of this and would need its own yes.

## What is still missing

| | Grimm Play | Andersen Play |
|---|---|---|
| The lens is tested and opened with its findings | the test waits for your yes on #473 | after Grimm's |
| The brief changes once more (1122) | a small Casting | a small Casting |
| The changes to the Playwright Skill (1119) have opened and arrived by a Sync | open | open |
| Language and Tongues opened | **your decision above** | **your decision above** |
| Three page images, checked against the print | the Impresario fetches them | the same |
| `check` has passed on Windows | can run as soon as the brief is cast | the same |
| The authorization is stamped and cast | last | last |

---

# For the operator

Everything lies in [`writing-sessions`](../writing-sessions). Copy the folder `start` to `%PUBLIC%\khai-plays\start`.

| File in `start` | SHA-256 |
|---|---|
| `write-session.ps1`, does the work | `766ca307996d73c3b2a025bb410486a9922f82667553c5a9cbaf770dad8fadd2` |
| `start-grimm-play.ps1`, room `%PUBLIC%\khai-plays\room-4` | `967b8a2393ba8f602de835846fb3ce6dfa4483da551f7be96dca2a0ccd361e16` |
| `start-andersen-play.ps1`, room `%PUBLIC%\khai-plays\room-5` | `016986e8e74df6e4051cdda78f03729cf8b17afc61150b1caef7cdd568bed780` |
| `write-grimm-play.txt`, the first message | `91cbf80b40d77e3dfcef75c0fade65fb3e86c0779411ef94f2d7d183b8910ba7` |
| `write-andersen-play.txt`, the first message | `4356f7a3e3a4ca77620f66fc5406aff9ee8975a584923c77a63c44d3e8c74ee5` |
| `tryout-standin.mjs`, stands in for the model in `check` | `c0047aef3bd23f28ca1de1aaea4cf19def7af3df0b40761e632277ce6bae5ca3` |

**The briefs after 1122:** Grimm `4cd0634cca911e0dfbe00ebf24ab0d7cc4344213519a52b8ad99baa9937eccac`, Andersen `12cbf3e358bc8538c04f0bf7550a75b5f393d352c65e4a466258a8353fce7705`.

## Before the authorization

Once the brief is cast and the Sync has arrived, this fills the commit and all 21 hashes into the draft:

```
node writing-sessions/stamp-authorization.mjs grimm-play <clone> <tip of rehearsal/plays/grimm-play> <folder with page-1.jpg to page-3.jpg> <new file>
```

Cast the new file as `plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-001.md`. The page images stay on the machine, and only their hashes are published. If any file changes afterwards, the authorization no longer holds.

## The steps

In a normal PowerShell 7 window. Claude Code 2.1.358 lies in `room-4\programs`, installed as for the lens tests, or name another folder with `-ProgramsDir`. The clone is `C:\src\KHAI-PLAYS`, or name another one with `-Repo`. Lock the room to the Owner's account as you did for room-2.

```powershell
$S = "$env:PUBLIC\khai-plays\start\start-grimm-play.ps1"
pwsh -ExecutionPolicy Bypass -File "$S" check  -AuthCommit <commit> -PagesDir <folder>
pwsh -ExecutionPolicy Bypass -File "$S" setup  -AuthCommit <commit> -PagesDir <folder>
pwsh -ExecutionPolicy Bypass -File "$S" write
pwsh -ExecutionPolicy Bypass -File "$S" return -Output <file with the output of the checks>
```

| Step | What it does | Model |
|---|---|---|
| `check` | makes a room of its own, tries the real program with a stand-in, and removes the room | none |
| `setup` | takes exactly the files that the cast authorization lists, compares every hash, and stops at any difference | none |
| `write` | the first message. Asks for the login and keeps it nowhere | **the session starts, needs the Owner's yes** |
| `return` | the unchanged output of the acceptance commands, at most three times, in the same session | the same session |

After each message the script checks model, version, tools, Skill and connectors, and writes a `turn-<n>-meta.json` with times and hashes. Copy the new files to a clean clone outside the room and run the commands of `acceptance.md` there. Nobody uses the text before Tech Table or Preview Panel has read these records. The operator isn't the one who judges the text.
