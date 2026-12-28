# For the Owner: may the first texts of a Playhouse be written, in one session per house?

*Don't show this page to an author. It names both houses.*

**May one author write up to three texts for the Grimm Playhouse, in German: a Position, a Process and a Pitch? And may another write up to three for the Andersen Playhouse, in Danish? Each house is a question of its own, and one yes doesn't include the other.**

**Not yet: this page shows what the questions will be.** What they still wait for stands below.

## What is written

| House | Up to three texts | Language | The author gets | Time | Reserve |
|---|---|---|---|---|---|
| Grimm | *Erzähler*, somebody who passes stories on, a Process that the author names, a Pitch | German, today's spelling | [the brief](../final-briefs/playhouse-openings/grimm/commissions/playhouses-grimm/author-brief-company.md) and the Playwright Skill, 14 files in all | 120 minutes | 1 |
| Andersen | *Fortæller*, whose words reach every listener differently, a Process that the author names, a Pitch | Danish, today's spelling | [the brief](../final-briefs/playhouse-openings/andersen/commissions/playhouses-andersen/author-brief-company.md) and the same Skill | 120 minutes | 1 |

Claude Opus 5.6 at medium effort writes, on your subscription. Each author also writes a short English account for the Sourcebook.

**What you decided stands in both briefs:**

- *["Each Playhouse must be true to its own artistic core concept"](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8159702146)*: each brief begins with what its house is about. Neither names the other house or what it has.
- **Each text needs a meaning of its own.** An author may leave out any of them and say why. No session has failed because of that, and nobody asks for it afterwards.
- **Telling or narrating:** no word is prescribed and no difference is laid down. Each author names the Process by what moves in it.
- **The older texts are material,** and so are the forces that the brief finds in them. They stand at the end of the brief. The author keeps a sentence, rewrites it or begins anew.

**What you would get:** up to three texts per house, and you accept or refuse each on its own.

**What you wouldn't get:** a Persona, a casting, a Play, or the Place of the house. The Place is [a session of its own](playhouses.md), and so is [the Director](grimm-director.md).

## The words of a yes

> Yes to one session that writes up to three texts of the Grimm Playhouse, as in `auth-005` at commit `<full SHA>`, with one in reserve. Writing only.

> Yes to one session that writes up to three texts of the Andersen Playhouse, as in `auth-003` at commit `<full SHA>`, with one in reserve. Writing only.

## The stops

1. **The author says that something is missing:** stop, and you are asked.
2. **Wrong model, wrong tools, a file read outside the room, or the network used:** stop at once. That is what the reserve is for, and the failure is written down before anybody reads a text.
3. **A weak text, or a text left out with a reason, is never a reason to run again.** It comes to you as it is.

## Who reads

| | The German | The Danish |
|---|---|---|
| Language | **you** | the two tested readers, once, with the finished texts and the overview together. Neither sees the other's marks, and each session needs a yes of its own. A seat checks every mark by hand |
| What the record says | that you read it | **that no native Danish literary reader has read it** |
| Artistic | Scene Shop, then you | the same |
| The finished Company as a whole, once, before the Closing | the Critic's seat, without the plan or the older versions | the same |
| Technical | Tech Table | the same |

The Danish way is the one that you [extended to these texts](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8159766382).

## What is still missing

| | Grimm | Andersen |
|---|---|---|
| The house is registered | done | done |
| [The smaller commission](../final-briefs/playhouse-openings) is accepted and cast | open | open |
| The Skills are renamed, [#550](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/550) steps 4 and 5 | open | open |
| The authorization is stamped, and `check -Draft` has passed with it on Windows | then | then |
| The authorization is cast | then | then |
| Your yes, with its commit | last | last |

**After the rename, and not across it.** The rename changes words in the Playwright Skill, and the authorization names every file of the Skill by its hash. Stamp it only when the renamed Skill has arrived in the Rehearsal of the house.

---

# For the operator

| | Grimm | Andersen |
|---|---|---|
| Rehearsal | `rehearsal/playhouses/grimm` | `rehearsal/playhouses/andersen` |
| `<text>` | `grimm-company` | `andersen-company` |
| Draft of the authorization | [`auth-005.md`](../writing-sessions/playhouses/grimm/commissions/playhouses-grimm/authorizations/auth-005.md) | [`auth-003.md`](../writing-sessions/playhouses/andersen/commissions/playhouses-andersen/authorizations/auth-003.md) |
| Room | `%PUBLIC%\khai-plays\room-15` | `%PUBLIC%\khai-plays\room-16` |

| File in [`start`](../writing-sessions/start) | SHA-256 |
|---|---|
| `write-session.ps1`, since 1598 with the texts that a Play may borrow | `39f238b7219a691dfaf85fc08b26ee2778b6790f91944db291c53c9a42cdd6e7` |
| `start-playhouse.ps1`, knows both texts now | `6a131c88b01fe29f6c28a3b9b3c199ccf31b3f4d7f99e7ad68a33673c95c43a7` |
| `tryout-standin.mjs`, unchanged | `c0047aef3bd23f28ca1de1aaea4cf19def7af3df0b40761e632277ce6bae5ca3` |
| `write-grimm-company.txt` | `595a85788e107632e8d1509e02f0dbdbf805b839b9e6d1d4c18f6cc501eef4fe` |
| `write-andersen-company.txt` | `72f5153dfdedb6962f95d25afc03b1bafcdeedcaced9f1f059f1f2e12a2111a4` |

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

- **`check` and `setup` call no model.** `write` starts the session and needs the Owner's yes.
- **Name every file that the author handed in, and only those.** The author chooses the name of the Process, and one text may be missing. `format-checks.mjs` takes several files for a Playhouse now.
- **`return` hands back the one file that `format-checks.mjs` wrote,** at most three times.
- **Never run the two houses in one conversation,** and tell neither author that the other exists.
- Everything else is as on the page for [the Playhouses](playhouses.md).
