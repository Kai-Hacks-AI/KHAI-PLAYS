# The first texts of the two Playhouses: the operator's page

*Don't show this page to an author. It names both houses.*

**The two questions for the Owner stand on their own pages:** [Grimm](house-grimm.md) and [Andersen](house-andersen.md). One yes doesn't include the other. This page holds what both starts have in common (1578, renewed with 1619).

| | Grimm | Andersen |
|---|---|---|
| The house is registered | done | done |
| The Skills are renamed, `repertoire` at `9c44c4c04b19f77e59f7d4498ab938a6deb1a755` | done | done |
| The draft names every file by its hash | done | done |
| The yes, by the draft's SHA-256 | open | open |
| [The commission](../final-briefs/playhouse-openings) is cast. This makes the Rehearsal, from the tip of `repertoire` | open | open |
| The commit is added, and `check -Draft` has passed on Windows | then | then |
| The authorization is cast | then | then |

**If the Playwright Skill changes on `repertoire` before the commission is cast,** the script refuses, the drafts are filled again and the Owner gets new questions. The four pull requests of the root Company don't touch the Skill.

---

# For the operator

| | Grimm | Andersen |
|---|---|---|
| Rehearsal | `rehearsal/playhouses/grimm` | `rehearsal/playhouses/andersen` |
| `<text>` | `grimm-company` | `andersen-company` |
| Draft of the authorization | [`auth-005.md`](../writing-sessions/playhouses/grimm/commissions/playhouses-grimm/authorizations/auth-005.md) | [`auth-003.md`](../writing-sessions/playhouses/andersen/commissions/playhouses-andersen/authorizations/auth-003.md) |
| SHA-256 of the draft | `eef92b99d9afb31d6fa38663a378d98b4b2a27ff6229c1cc168ee1df4700cbed` | `6562b2d3380c00e67cba0b2af0f80cca33d6119da6e939111f11a5fe5e9e9513` |
| Room | `%PUBLIC%\khai-plays\room-15` | `%PUBLIC%\khai-plays\room-16` |

| File in [`start`](../writing-sessions/start) | SHA-256 |
|---|---|
| `write-session.ps1`, since 1598 with the texts that a Play may borrow | `39f238b7219a691dfaf85fc08b26ee2778b6790f91944db291c53c9a42cdd6e7` |
| `start-playhouse.ps1`, knows both texts now | `6a131c88b01fe29f6c28a3b9b3c199ccf31b3f4d7f99e7ad68a33673c95c43a7` |
| `tryout-standin.mjs`, unchanged | `c0047aef3bd23f28ca1de1aaea4cf19def7af3df0b40761e632277ce6bae5ca3` |
| `write-grimm-company.txt` | `595a85788e107632e8d1509e02f0dbdbf805b839b9e6d1d4c18f6cc501eef4fe` |
| `write-andersen-company.txt` | `72f5153dfdedb6962f95d25afc03b1bafcdeedcaced9f1f059f1f2e12a2111a4` |

**`stamp-authorization.mjs` refuses since 1619** when a file at the commit has another hash than the draft names. So the stamped file differs from the draft in one line, the commit. Show it with `git diff --no-index <draft> <stamped file>`.

For Andersen, change `grimm` to `andersen`, `auth-005` to `auth-003` and the names of the files.

```
node writing-sessions/stamp-authorization.mjs writing-sessions/playhouses/grimm/commissions/playhouses-grimm/authorizations/auth-005.md <clone> <tip of rehearsal/playhouses/grimm> <new file>
```

```powershell
$S = "$env:PUBLIC\khai-plays\start\start-playhouse.ps1"
pwsh -ExecutionPolicy Bypass -File "$S" grimm-company check  -Draft <stamped file>
pwsh -ExecutionPolicy Bypass -File "$S" grimm-company setup  -AuthCommit <commit that cast the authorization>
pwsh -ExecutionPolicy Bypass -File "$S" grimm-company write
node writing-sessions/format-checks.mjs playhouses/grimm <clean clone> <new file> playhouses/grimm/company/teller.md playhouses/grimm/company/process/<name>.md playhouses/grimm/company/pitch/grimm.md
pwsh -ExecutionPolicy Bypass -File "$S" grimm-company return -Output <that new file>
```

- **`check` and `setup` call no model.** `write` starts the session and needs the Owner's yes and the cast authorization.
- **Name every file that the author handed in, and only those.** The author chooses the name of the Process, and one text may be missing. `format-checks.mjs` takes several files for a Playhouse now.
- **`return` hands back the one file that `format-checks.mjs` wrote,** at most three times.
- **Never run the two houses in one conversation,** and tell neither author that the other exists.
- Everything else is as on the page for [the Playhouses](playhouses.md).
