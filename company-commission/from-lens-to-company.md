# From the two lenses to the two Companies (1573)

*For the Impresario. A plan, nothing cast. 28 December 2026, on `f068512`. It follows the Owner's five decisions of tonight on [#581](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8159369198), Scene Shop's [1552](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8158922546) and Tech Table's [1553](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8158726255) and [1557](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8159106450).*

## The answer

- **One writing session for each house reworks its three objects together.** Two sessions, two yeses. No seat patches the old prose by hand.
- **They land in the Company of the house.** The first Opening of each house is small: the Place, the overview, and the objects that passed.
- **The rename of the Skills has to come first.** With it, a Play can already borrow all six. Our old day plan had this the other way round and would now block itself.

## 1. Who reworks them

| Object | What 1552 asks | How |
|---|---|---|
| Grimm, the teller (Position) | keep the one who received, chose and changed; staying outside other people's heads becomes this person's own cost | house session Grimm |
| Grimm, the telling (Process) | keep the ladder: a return meets a changed situation. No rule for all of Grimm, no repeat of the teller's powers | house session Grimm |
| Grimm, the Pitch | keep knife and spoon named equally quietly. No longer the default of anything | house session Grimm |
| Andersen, the narrator (Position) | keep the stool, the newcomer and the price of changing place. Not a demand on every Andersen Play | house session Andersen |
| Andersen, the telling (Process) | keep hook and crooked screw, attention that travels and returns. The aside mustn't repeat the narrator's powers | house session Andersen |
| Andersen, the Pitch | keep the sting after the smile. No longer the default | house session Andersen |

**Why a session, and not a seat with a red pencil:** each file has one voice from the first line to the last, and no seat here writes German or Danish as a native. Swapped sentences would show. The Owner has also ruled out moving them unchanged.

**Why one session for three:** in both houses the Process must leave alone what the Position already does. One author can weigh that, three separate ones can't. Both lenses were written this way.

**What the author gets:** a new brief, the Playwright Skill, and the three old files of this house from the full commit, as material and not as a form to fill. **Never:** the other house, the Director, a Play, a tale, the tests of the lens.

**The author may leave one out.** A file that doesn't earn its place in this house isn't written, and the author says why. The houses needn't match.

### The two `play.md`

**Neither moves.** They held the bundle together, and the bundle is gone. A `play.md` beside `playhouse.md` would also give the house two roots. What may live on:

| | Worth keeping | Where |
|---|---|---|
| Grimm | a story is lost if nobody passes it on, and changed if somebody does | material for the teller. An independent Play is possible, but it needs people and an arc of its own |
| Andersen | the floor and the chairs hear the same words | material for the narrator. The same condition |

**We recommend no commission for either Play now.** The Princess Plays come first.

### The two Sourcebooks

**We put them together, without a session,** as the house commissions already say: the author returns the Encoding, and we sort the evidence.

- Each finding goes with the object it supports. What supports nothing any more stays behind.
- Sources stay named and linked. No text by others is stored.
- One sentence points to the old lens and its broken-off test by full commit. The old files stay where they are.
- The German and Danish sentences we have to add are read like the authored ones.

## 2. Where they land

```
playhouses/grimm/                     playhouses/andersen/
  playhouse.md                          playhouse.md
  sourcebook.md                         sourcebook.md
  company/                              company/
    README.md    the overview             README.md
    teller.md                             narrator.md
    director.md  as briefed               process/telling.md
    process/telling.md                    pitch/andersen.md
    pitch/grimm.md
```

**A Position lies directly in `company/`,** as at the root and as the Director's brief says. Its chair may stand vacant. **Every other kind gets a folder of its own there,** because it is nobody's chair. `company/position/teller.md` passes the checks too, but then the teller and the Director would live in two places.

**Grimm** goes into `rehearsal/playhouses/grimm`, registered by #589, still to be made. **Andersen** needs its registration: [the record](../playhouse-registration/playhouses-andersen.json) with number 500, its own commission, and [the letter](../playhouse-registration/letter-andersen.md). The delivery check accepts it.

**The commissions of both houses get smaller first.** Today they ask for the Personas and a Repertoire as well. A closed Rehearsal takes nothing more, so the first Opening would wait for all of that. The Personas and further Positions follow in a second commission of the same house, under a new registration. The Director joins the first Opening if ready.

## 3. Who reads each object

One finding for each object. One can pass while another doesn't.

| Who | What |
|---|---|
| Scene Shop | What in it belongs to this house and no other? Which force and which cost? Does it double another file? With quotations |
| Tech Table | Form, language check, owner, index, and that no sentence comes from a tale |
| The Critic's seat | A reading without our plan and without the old file, so that nobody mistakes the familiar for the good |
| Danish | the way of A3: two models, and a seat checks every finding. **A3 was decided for the Play.** Using it here is a question for the Owner, together with the session |
| German | the Owner, as for the Director |
| The Owner | accepts or refuses each object |

## 4. The order

| | Step | Waits for |
|---|---|---|
| 1 | The build repair opens (#593, then its Opening) | the Owner's review |
| 2 | The rename of the Skills, [six pull requests, A to F](../playhouse-rename/letters.md) | 1 |
| 3 | Andersen's registration, and the retirement of the two lens routes (1574) | 1, so that no Opening needs another Sync. Beside 2 |
| 4 | "Every Playhouse has a Company", `playhouse-company.patch`, a Rigging change | 2, and before the first Closing |
| 5 | The new briefs of a house: Place, three objects, the smaller commission | the Rehearsal of that house |
| 6 | The authorization of its two sessions, then the sessions | the Owner's yes to each |
| 7 | The readings, the Castings, the Sourcebook, the Closing, **the Opening of the house** | 2, 4 and 6 |
| 8 | The brief of its Princess Play names the files it borrows, then the Play's authorization | 7 |

**The two houses don't wait for each other.** 5 and 6 can run while 2 is still on its way, if the author gets the Playwright Skill as renamed.

### The old day plan has to turn round

Our [day plan of the rename](../playhouse-rename/manifest-day.md) says: rename only after both Princess Plays are authorized. That was right while the Plays borrowed from `patterns/`. Now the Plays wait for the houses, the houses need the rename to close, and the rename waits for the Plays. **So the rename goes first,** and the Plays are authorized with the renamed Skill.

It also needn't wait for the Intendant Skill. The list can be made without it (`5-skills.patch`: 5 Skills, 20 files on `f068512`), and the Intendant then arrives with the new words.

### What is left of the tooling (P2, 1571)

We laid the six old files, with only the owner changed, into two trial houses and let a trial Play borrow the three of Grimm.

| | Template check | Dramaturg's index |
|---|---|---|
| today | passes | every file "lies in the unit of nobody" |
| with the rename (`5-skills.patch`) | passes | no finding. **Position, Pitch and Process can be borrowed from the Company, pinned by commit.** A later change to a borrowed file is reported |

So `lore-index.ts` and `lore-snapshot.ts` need nothing beyond the rename. Two corrections to the earlier road: these scripts belong to the Dramaturg, so a change to them travels as a Casting and not as Rigging. And `grimm` or `grimm-playhouse` both work as the lender's name, because `patterns/` is no lender. What remains for P2 is our `check-unit.mjs`, and perhaps the line for `playhouses/*/rehearsals/**` in the registry.

## What the Owner will be asked

1. **The registration of the Andersen Playhouse,** as soon as step 1 is through.
2. **The rename before the Princess Plays,** and without waiting for the Intendant Skill.
3. Later, for each house: the brief, then the session.

*Checked on Linux with Node 24.24.0, on trial copies. No model was called. The registration was judged by the delivery check of `f068512`. The Place in the trial houses was a dummy.*
