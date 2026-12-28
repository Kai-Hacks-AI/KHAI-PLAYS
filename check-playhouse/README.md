# One command for a finished house

*Item 1636, for the Impresario and Tech Table. Held. It answers what was left of 1571: a check that knows a Playhouse without Personas and without `house.md`.*

**Before a house closes, one command says whether it is whole.** Today the acceptance lists fourteen commands for the Grimm house, most of them one text at a time, and three things that somebody has to look at or try by hand.

```
node delivery/check-playhouse.mjs playhouses/grimm
```

It needs a clone in which `npm ci --ignore-scripts` has run in the Playwright, the Dramaturg and the language check, as the acceptance does too. It takes about ten seconds and writes nothing into the clone.

## What it asks

| | |
|---|---|
| **shape** | Is there a Place, the overview of the Company, a Repertoire and a Sourcebook? Of everything else a house may hold any number or none. Each text says what it is and names the Place as its owner. Nothing lies there that is no text |
| **format** | Does each text have the chapters of its kind? |
| **personas** | Only if there are any |
| **language** | Does each text pass on its own, in the one language of the house? It names the texts that are too short to judge |
| **links** | Does the overview name each Position? Does every link inside the house arrive? Does none lead a visitor to a commission or into a rehearsal? |
| **index** | Does the Dramaturg's index list every text, without a finding? |
| **loans** | Can each text be borrowed alone, and is a later change noticed? It tries this in a copy that it throws away |

**It judges no text.** What people judge stands in the acceptance, unchanged.

**We tried it on two trial houses, German and Danish, with the older texts of both houses.** It found one thing: the front pages still held `LINK-TO-THE-CONVERSATION` where the address of the conversation belongs. With that filled in, both pass.

## Why it isn't `check-unit.mjs`

The draft [`check-unit.mjs`](../check-unit-source) grew to 942 lines, because it checks Playhouses and Plays and still knows old forms. For a house it asks for Personas. This script has 181 lines, does one thing, and uses the checks of the Skills as they are. For the Plays the old draft stays until we get there.

## The way in

**One Rigging pull request with two new files:** [`1-check-playhouse.patch`](1-check-playhouse.patch), +317.

| File | Blob |
|---|---|
| `delivery/check-playhouse.mjs` | `334357dba393dc1ad332d514067570426cf8f6d0` |
| `delivery/check-playhouse.test.mjs` | `355ea7db65eac7d5b1acb5bd228dcb38040ad751` |

**It touches no other file, so it fits at any point of [the road](../road-after-company/README.md)** and changes no value there. We suggest number 19, after the queues. It is needed before the first house closes, and nothing waits for it earlier.

With `Add-Patch` from the road page:

```powershell
Add-Patch rigging/check-playhouse check-playhouse/1-check-playhouse.patch "RIG: one command says whether a Playhouse is whole"
```

> **For the letter:** This adds a script that we run by hand before a Playhouse closes. It decides nothing by itself, and no pull request depends on it. Its tests run with the other delivery tests and take less than a minute.

**The acceptances of both houses stay as they are.** Their commands ask the same, one by one. Whoever runs them may use this one instead and says so.

## Checked

Linux, Node 24, with the Skills as they are on `repertoire`: 8 tests pass, among them one house with ten mistakes, each found by its own check. The patch passes as Rigging on `repertoire` after the root Company, after number 3 and after number 16, and it is the same patch each time. Not run: Windows.
