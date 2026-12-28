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
| **index** | The Dramaturg's index lists every text, without a finding, and every loan names the version it was taken at | What the house borrows, from whom, and in which language. A fault in a lending house, in a text that isn't borrowed, is named and doesn't fail this house |
| **loans** | Each text can be borrowed alone, and a later change is noticed. It tries this in a copy that it throws away | Whether anybody should borrow it |

### Which findings count against the house

**Every finding of the index lands in exactly one place, and none is dropped without a word.** The Owner [asked for this point](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8166683641).

| Where the finding lies | What happens |
|---|---|
| in the house itself | **fails**, under *index* |
| in a text that the house borrows, or that such a text needs | **fails**, under *index* |
| elsewhere in the house that lends | named as a note, because that house isn't the one being closed |
| in one of the trial Plays that borrow each text once | **fails**, under *loans*, with the name of the text |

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

The draft [`check-unit.mjs`](../check-unit-source) grew to 942 lines, because it checks Playhouses and Plays and still knows old forms. For a house it asks for Personas. This script has 209 lines, does one thing, and uses the checks of the Skills as they are. For the Plays the old draft stays until we get there.

## The way in

**One Rigging pull request with two new files:** [`1-check-playhouse.patch`](1-check-playhouse.patch), +467.

| File | Blob |
|---|---|
| `delivery/check-playhouse.mjs` | `95ed6310941db926b92661ef15d784d9831b8f35` |
| `delivery/check-playhouse.test.mjs` | `53a19806b1131787132340702495788e55048570` |

**It touches no other file, so it fits at any point of [the road](../road-after-company/README.md)** and changes no value there. We suggest number 19, after the queues. It is needed before the first house closes, and nothing waits for it earlier.

With `Add-Patch` from the road page:

```powershell
Add-Patch rigging/check-playhouse check-playhouse/1-check-playhouse.patch "RIG: one command says whether a Playhouse is whole"
```

> **For the letter:** This adds a script that we run by hand before a Playhouse closes. It decides nothing by itself, and no pull request depends on it. Its tests run with the other delivery tests and take about two minutes.

**The acceptances of both houses stay as they are.** Their commands ask the same, one by one. Whoever runs them may use this one instead and says so.

## Checked

Linux, Node 24, with the Skills as they are on `repertoire`: 15 tests pass.

- **The house's own faults.** Two faults that only the index can see, each alone in an otherwise complete house, fail the check. A third test puts one of them beside a sound lender, and it fails too.
- **The lender's faults.** One in the borrowed text fails, one in its neighbour is named.
- **We turned the filter around on purpose,** so that it kept only findings of lenders and trial Plays. The three tests for this then fail. With a false version in the trial Plays, *loans* fails for each text.
- **As before:** a house with a Play of each kind of ownership, a German text and a German section in an English house, loans from a house that speaks another language, a loan without a true version, a README and AGENTS further inside, and one house with ten mistakes, each found by its own check.

**Tried on both houses with their real Places** ([#614](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/614) and [#616](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/616)), and with the older texts of each as stand-ins for the rest. First we gave them their old Sourcebooks as well, which still point to files that have moved. The check failed both houses for it, under *links* and under *index*. With a plain Sourcebook both pass.

Not run: Windows.
