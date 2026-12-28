# One command for a finished house

*Item 1636, for the Impresario and Tech Table, amended on 28 December to [the Owner's remarks](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165832282). Held. It answers what was left of 1571: a check that knows a Playhouse without Personas and without `house.md`.*

**Before a house closes, one command says whether it is whole.** Today the acceptance lists fourteen commands for the Grimm house, most of them one text at a time, and three things that somebody has to look at or try by hand.

```
node delivery/check-playhouse.mjs playhouses/grimm
```

It needs a clone in which `npm ci --ignore-scripts` has run in the Playwright, the Dramaturg and the language check, as the acceptance does too. It takes about ten seconds, for a house with other houses' loans somewhat longer, and writes nothing into the clone.

## What it enforces, and what it leaves open

| | It enforces | It leaves open |
|---|---|---|
| **shape** | A house has its Place, the overview of its Company, a Repertoire and a Sourcebook. Each text says what it is and whose it is | **How many texts of which kind.** Any number or none of every KHAI type, a Play too. It never calls a house incomplete |
| **format** | Each text has the chapters of its kind | What stands in them |
| **language** | Each text says its language, and is written in the one that it says. A section in another language is declared as such | **Which language that is.** A text in another language than the house passes and is named in the output, because only the Owner decides that |
| **links** | The overview names each Position of the Company. Every link inside the house arrives. None leads a visitor to a commission or into a rehearsal | Every link that leaves the house |
| **index** | The Dramaturg's index lists every text, without a finding, and every loan names the version it was taken at | What the house borrows, from whom, and in which language. The lending house isn't judged here |
| **loans** | Each text can be borrowed alone, and a later change is noticed. It tries this in a copy that it throws away | Whether anybody should borrow it |

## Whose is a text?

**The folder says it,** and the Dramaturg's index reads it the same way.

| Where it lies | Whose it is |
|---|---|
| `playhouses/<name>/company/` | the house's. It is **part of its Company** |
| elsewhere in the house | the house's, beside the Company |
| in a folder of the house with a `play.md` of its own | the Play's. The Play stands for itself, and so does everything in its folder |
| `plays/<name>/`, or in another house | not this house's. The **Repertoire** links to it, or a text of the house borrows it at a named version |

The first version refused a Play in a house and any text in another language. Both were our mistakes.

**A README or AGENTS further inside** is read as a way in and not as a text without a type. Whether one may be delivered there is decided by the delivery check. That stays the follow-up that the Owner asked for with #606.

**It judges no text, and no completeness.** What people judge stands in the acceptance, unchanged.

**We tried it on two trial houses, German and Danish, with the older texts of both houses.** It found one thing: the front pages still held `LINK-TO-THE-CONVERSATION` where the address of the conversation belongs. With that filled in, both pass.

## Why it isn't `check-unit.mjs`

The draft [`check-unit.mjs`](../check-unit-source) grew to 942 lines, because it checks Playhouses and Plays and still knows old forms. For a house it asks for Personas. This script has 192 lines, does one thing, and uses the checks of the Skills as they are. For the Plays the old draft stays until we get there.

## The way in

**One Rigging pull request with two new files:** [`1-check-playhouse.patch`](1-check-playhouse.patch), +416.

| File | Blob |
|---|---|
| `delivery/check-playhouse.mjs` | `a209ef8fb6cf16a3bf26520b2741ddeac49da7c3` |
| `delivery/check-playhouse.test.mjs` | `c38d9326bef83c36b357acdda429d99a08e0e2d1` |

**It touches no other file, so it fits at any point of [the road](../road-after-company/README.md)** and changes no value there. We suggest number 19, after the queues. It is needed before the first house closes, and nothing waits for it earlier.

With `Add-Patch` from the road page:

```powershell
Add-Patch rigging/check-playhouse check-playhouse/1-check-playhouse.patch "RIG: one command says whether a Playhouse is whole"
```

> **For the letter:** This adds a script that we run by hand before a Playhouse closes. It decides nothing by itself, and no pull request depends on it. Its tests run with the other delivery tests and take about two minutes.

**The acceptances of both houses stay as they are.** Their commands ask the same, one by one. Whoever runs them may use this one instead and says so.

## Checked

Linux, Node 24, with the Skills as they are on `repertoire`: 12 tests pass. New are a house with a Play of each kind of ownership, a German text and a German section in an English house, loans from a house that speaks another language, both by a Position and by a Play, a loan without a true version, and a README and AGENTS further inside. One house has ten mistakes, each found by its own check. The two trial houses pass. The patch passes as Rigging on number 3 (#609) with the queues. Not run: Windows.
