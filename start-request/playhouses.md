# For the Owner: may the two Playhouses be written, one session for each text?

*Don't show this page to an author. It names every text.*

**May each of these five texts be written in one model session? We ask for one text at a time, and the first is the Place of the Grimm Playhouse.**

**Not yet: this page shows what the question will be.** What it still waits for stands below.

## What is written

| Order | Text | Language | The author gets | Time | Reserve |
|---|---|---|---|---|---|
| 1 | the Place of the Grimm Playhouse | German | the brief, the Playwright Skill | 60 minutes | 1 |
| 2 | the Place of the Andersen Playhouse | Danish | the same | 60 minutes | 1 |
| 3 | Jacob Grimm | German | the brief, the Skill, 14 files from Language and Tongues, and Cultures if it has opened | 120 minutes | 1 for both brothers together |
| 4 | Wilhelm Grimm | German | the same | 120 minutes | see Jacob |
| 5 | Hans Christian Andersen | Danish | the same | 120 minutes | 1 |

Claude Opus 5.6 at medium effort writes, on your subscription. **Together 5 sessions, and 4 in reserve.** Each author also writes a short English text for the Sourcebook. No author sees another text, another brief or this page.

**The Places come first because they use no Pattern.** They don't wait for the tests of Language and Tongues, and you would read one finished text of each Playhouse before any Persona is written. The sessions and the reserve of the two Places are new and come on top of what you have approved so far.

## What changed in the briefs

Your [decision on #553](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/553#issuecomment-8132135104) is in all of them. An author may invent a mother tongue, a dialect or an accent and says in the Sourcebook that it is invented. Feelings and loyalties may be written or may emerge in a Performance.

**One question stays open: may a Persona get a width for thinking?** The briefs say no for now.

## The stops

1. **The author says that something is missing:** stop, and you are asked.
2. **Wrong model, wrong tools, a file read outside the room, or the network used:** stop at once. That is what the reserve is for, and the failure is written down before anybody reads the text.
3. **A weak text is never a reason to run again.** It comes to you as it is.

You read the texts, or a person you name. A yes to this page is a yes to writing only. The readings by a second model that the operator's briefs describe need a yes of their own.

## What is still missing

| | The two Places | The three Personas |
|---|---|---|
| Your yes to the rename plan (#550), and its steps up to the new registrations (step 6), so that no written file has to move | open | open |
| The briefs are accepted and cast under `playhouses/` | open | open |
| The changes to the Playwright Skill (1119) have opened | open | open |
| Language and Tongues are tested and opened | not needed | open. Your decision that a Play needn't wait for them speaks of Plays. A Persona still gets files from both |
| The authorization is stamped, and `check -Draft` has passed with it on Windows | then | then |
| The authorization is cast | last | last |

---

# For the operator

Everything lies in [`writing-sessions`](../writing-sessions). It is the same script as for the two Princess Plays. Copy the folder `start` to `%PUBLIC%\khai-plays\start`.

| File in `start` | SHA-256 |
|---|---|
| `write-session.ps1`, does the work | `39f238b7219a691dfaf85fc08b26ee2778b6790f91944db291c53c9a42cdd6e7` |
| `start-playhouse.ps1`, for all five texts, and for [the Director](grimm-director.md) and [the three texts of each house](playhouse-companies.md) | `6a131c88b01fe29f6c28a3b9b3c199ccf31b3f4d7f99e7ad68a33673c95c43a7` |
| `tryout-standin.mjs`, stands in for the model in `check` | `c0047aef3bd23f28ca1de1aaea4cf19def7af3df0b40761e632277ce6bae5ca3` |
| `write-grimm-place.txt` | `3fcd33712a20f9a44213c5d06f1958a3ded96d916f573451e5fa9957d351d7c4` |
| `write-jacob-grimm.txt` | `2c33ad64baf3fe2106379d98883725650c3b71512f092658dce2d3e90ba76750` |
| `write-wilhelm-grimm.txt` | `98f8f0145a36fc4b1c5529ad5464494162ee28a444522c7c0f37cf69f0d1022b` |
| `write-andersen-place.txt` | `eb9e9f1e87402935b39461a6ad17defcabe135616a62f22c6fef933a73783da1` |
| `write-hans-christian-andersen.txt` | `51426ec661d7371f504484753a3134cf7ac002d1cc4da2d44b166d4a21e27351` |

| Text | `<text>` | Room | Authorization |
|---|---|---|---|
| Place of the Grimm Playhouse | `grimm-place` | `room-6` | `playhouses-grimm`, `auth-003` |
| Jacob Grimm | `jacob-grimm` | `room-7` | `playhouses-grimm`, `auth-001` |
| Wilhelm Grimm | `wilhelm-grimm` | `room-8` | `playhouses-grimm`, `auth-002` |
| Place of the Andersen Playhouse | `andersen-place` | `room-9` | `playhouses-andersen`, `auth-002` |
| Hans Christian Andersen | `hans-christian-andersen` | `room-10` | `playhouses-andersen`, `auth-001` |

## Before each authorization

Once the brief is cast and the Sync has arrived, this fills the commit and every hash into the draft:

```
node writing-sessions/stamp-authorization.mjs writing-sessions/playhouses/grimm/commissions/playhouses-grimm/authorizations/auth-003.md <clone> <tip of rehearsal/playhouses/grimm> <new file>
```

Cast the new file at the same path below `playhouses/`. If Cultures hasn't opened, its file is left out and the program says so. If any file changes afterwards, the authorization no longer holds.

## The steps

In a normal PowerShell 7 window, with the programs, the clone and the locked folder as on the [page for the Princess Plays](princess-plays.md).

```powershell
$S = "$env:PUBLIC\khai-plays\start\start-playhouse.ps1"
pwsh -ExecutionPolicy Bypass -File "$S" grimm-place check  -Draft <stamped file>
pwsh -ExecutionPolicy Bypass -File "$S" grimm-place setup  -AuthCommit <commit that cast the authorization>
pwsh -ExecutionPolicy Bypass -File "$S" grimm-place write
node writing-sessions/format-checks.mjs playhouses/grimm <clean clone> <new file> playhouses/grimm/playhouse.md
pwsh -ExecutionPolicy Bypass -File "$S" grimm-place return -Output <that new file>
```

`check` and `setup` call no model. `write` starts the session and needs the Owner's yes. `format-checks.mjs` checks the one file of this session and writes the only file that may go back. `return` hands it to the same session, at most three times. The script stops if the authorization belongs to another text, names a file that must never reach this author, or has become outdated.

**Run one session at a time, and never tell an author that others exist.** Between two messages nobody touches the author's folder, or the script refuses the next one. The text for the Sourcebook lies in `sourcebook-text.md`. It isn't cast as it is: the operator puts the Sourcebook together from all the texts.
