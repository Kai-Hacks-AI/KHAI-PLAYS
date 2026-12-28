# The writing sessions of the two Playhouses: the operator's page

*Don't show this page to an author. It names every text.*

**The questions for the Owner stand on pages of their own now,** one for each session:

| House | Place | First texts | Director |
|---|---|---|---|
| Grimm | [question](grimm-place.md) | [question](house-grimm.md) | [question](grimm-director.md) |
| Andersen | [question](andersen-place.md) | [question](house-andersen.md) | none is asked for |

**The Personas come later,** with [briefs and a Rehearsal of their own](../final-briefs/playhouse-personas). What stands about Jacob Grimm, Wilhelm Grimm and Hans Christian Andersen below belongs to the older briefs. It is renewed when that track comes up.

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

**For the two Places every command stands on [a page of its own](place-sessions.md).** Cast the new file at the same path below `playhouses/`. If Cultures hasn't opened, its file is left out and the program says so. If any file changes afterwards, the authorization no longer holds.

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
