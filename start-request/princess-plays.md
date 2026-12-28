# For the Owner: may the two Princess Plays be written, one session each?

*Don't show this page to an author. It names both Plays.*

**May the Grimm Play be written in one model session, and after it the Andersen Play in another? One more session for each is only for a technical failure.**

**Not yet: this page shows what the question will be.** Each Play waits for the test and the Opening of its own lens. Then the authorization names every file with its hash, and we ask for each Play separately.

**Language and Tongues no longer hold the Plays up.** That is your [decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8132647908): a Play takes one of them in only where it adds meaningful dramatic tension.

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

It stands in the cast `acceptance.md` of each Play, with one change that waits for your review (1122 and 1145, [`princess-play-briefs`](../princess-play-briefs)): the brief asks for a choice that the tale doesn't pose, the forces that meet, the costs and what can bring the Play to a stop, and it asks for no list of endings. You judge the requirements on quoted lines. The reading question of #543 asks and doesn't gate. A reading by a second model isn't part of this and would need its own yes.

**Version 4 is ready (1188), and it answers the Critic.** It comes in two parts. The plain corrections change nothing that you judge. Three small changes need your word, and each can be taken or left alone: [`princess-play-briefs/v4`](../princess-play-briefs/v4).

## What is still missing

| | Grimm Play | Andersen Play |
|---|---|---|
| The lens is tested and opened with its findings | the test waits for your yes on #473 | after Grimm's |
| The brief and the commission change once more (1122, 1135, 1145), best with [version 4](../princess-play-briefs/v4) | [#555](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/555) | [#556](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/556) |
| The changes to the Playwright Skill (1119) have opened and arrived by a Sync | open | open |
| Three page images, checked against the print. [Which ones, and how](../page-images) | the Impresario fetches them | the same, with page 42 cut above the title |
| `check` has passed on Windows | can run as soon as the brief is cast | the same |
| The authorization is stamped and cast, with `prepare-authorization.mjs` | last | last |

## The whole way to the first writing session

The Grimm Play comes first. **You decide 12 times,** and most of these are short: one comment and eleven pull requests. The two rows with letters can run side by side.

| | Step | Who does it | Your yes | Closes |
|---|---|---|---|---|
| 1 | Merge the registration [#557](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/557) | you | 1 | |
| 2 | Merge the brief [#555](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/555) | you | 2 | the brief is cast, with the right pages |
| **a** | **The Playwright Skill** | | | |
| a1 | Casting of the new wording | Impresario | 3 | |
| a2 | Closing | Impresario | 4 | |
| a3 | Opening | Impresario raises it | 5 | **point 3:** the Skill has opened |
| **b** | **The Grimm lens** | | | |
| b1 | "Yes" to the lens tests on [#473](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473) | you | 6 | |
| b2 | 21 test sessions, one after the other | Impresario | | |
| b3 | Compare the answers in a list of 139 rows, then make the record | a person, Impresario | | |
| b4 | Casting of the record, with three small changes to the lens | Impresario | 7 | |
| b5 | Closing. If the test shows no value, you first decide whether the lens opens | Impresario | 8 | |
| b6 | Sync with `repertoire` | Impresario | 9 | |
| b7 | Opening, after a3 | Impresario raises it | 10 | **points 1 and 2:** the lens has opened, with its findings |
| 3 | Sync of the Grimm Play, after a3 and b7 | Impresario | 11 | **points 4 and 5:** the Play has the lens and the Skill as they opened |
| 4 | Fetch three page images. Somebody who reads Fraktur looks at them | Impresario, a person | | the images are checked. Possible at any time |
| 5 | `prepare-authorization.mjs`, then the Casting of the authorization | Impresario | 12 | **the stamp** |
| 6 | `check`, `setup`, then one session of at most 180 minutes | Impresario | | |

- **The two Openings never stand open together.** Whichever is ready first goes first, and the other gets a Sync.
- **What takes longest** is b2 and b3. Nothing else waits for a model.
- **An extra Sync** is needed whenever something else merges into `repertoire` in between. Each one is another yes.
- **The Andersen Play** goes the same way with [#556](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/556), its 29 sessions and 185 rows. The Skill has opened by then, so that part falls away.

---

# For the operator

Everything lies in [`writing-sessions`](../writing-sessions). Copy the folder `start` to `%PUBLIC%\khai-plays\start`.

| File in `start` | SHA-256 |
|---|---|
| `write-session.ps1`, does the work | `8916655993d56485a9b77619c0051a94f5816c57eefdc0872eefedeac4b9bd71` |
| `start-grimm-play.ps1`, room `%PUBLIC%\khai-plays\room-4` | `967b8a2393ba8f602de835846fb3ce6dfa4483da551f7be96dca2a0ccd361e16` |
| `start-andersen-play.ps1`, room `%PUBLIC%\khai-plays\room-5` | `016986e8e74df6e4051cdda78f03729cf8b17afc61150b1caef7cdd568bed780` |
| `write-grimm-play.txt`, the first message | `91cbf80b40d77e3dfcef75c0fade65fb3e86c0779411ef94f2d7d183b8910ba7` |
| `write-andersen-play.txt`, the first message | `4356f7a3e3a4ca77620f66fc5406aff9ee8975a584923c77a63c44d3e8c74ee5` |
| `tryout-standin.mjs`, stands in for the model in `check` | `c0047aef3bd23f28ca1de1aaea4cf19def7af3df0b40761e632277ce6bae5ca3` |

**The briefs in #555 and #556 as they are now, before version 4:** Grimm `1c6a1953370ec112a5cad69b067565880498a9350fa695a466ef7215b96b7c13`, Andersen `a06e6a5c469f2f92d31f1dfa1fbe2abfaa6246f3f35304d529bafba6790f32ea`.

## Before the authorization

The three page images come first. [`page-images`](../page-images) says where they are, what a person looks at, and which check has to pass.

Then one command looks whether everything has arrived: the lens with the findings of its test, the changes to the Playwright Skill, the Sync, the brief and the page images. If something is open, it names it and writes nothing. If not, it writes the authorization with the commit and all 21 hashes, and the text for its pull request:

```
git -C <clone> fetch origin
node writing-sessions/prepare-authorization.mjs grimm-play <clone> <folder with the page images> <new folder>
```

Cast `auth-001.md` from the new folder as `plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-001.md`, with `pr.md` as the description. The page images stay on the machine, and only their hashes are published. If any file changes afterwards, the authorization no longer holds.

## The steps

In a normal PowerShell 7 window. Claude Code 2.1.358 lies in `%PUBLIC%\khai-plays\programs`, beside the rooms, installed as for the lens tests, or name another folder with `-ProgramsDir`. The clone is `C:\src\KHAI-PLAYS`, or name another one with `-Repo`. Lock `%PUBLIC%\khai-plays` before `setup`, as you did for room-2, but give the right also to `SYSTEM` and `Administrators`, or Windows itself can't work there.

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

**Between two messages nobody touches the author's folder.** Before `write` and before `return` the script compares every file with what it saw last, and stops if a file was added, changed or removed, or if a link lies there. It also stops if the login stands in anything it keeps.

## If the reserve is needed

Only for a technical failure, written down before anybody reads the text.

1. Rename the whole room, for example `room-4` to `room-4-failed`. Nothing in it is changed or deleted, because it is the evidence.
2. Write next to it what failed, with the time and the last line of the script.
3. Run `setup` again with the same commit. The hashes must be the same, and then `write` starts the second and last session.

A third session is never allowed.
