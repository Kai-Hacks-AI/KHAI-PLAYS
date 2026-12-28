# The Company's casting: written once, shown by a script

The Owner [said "Ok"](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8149102917) to the design (1349), and this is its implementation (1380). Nothing here is in `repertoire` yet, and every seat is vacant.

## How it works

**The casting stands once, in the front matter of `company/README.md`.** It holds one Position and at most one Persona for each seat, and the full revision of each borrowed Persona.

**`casting.ts` writes what a reader sees.** Under each seat's heading it puts the Position, the Persona and the revision. Nobody types these lines.

```
node casting.ts company/README.md            compares, exit 1 if the page says anything else
node casting.ts --write company/README.md    writes the seats from the front matter
```

**The table of standings above it stays as Scene Shop wrote it.** It says what each Position is for, and the script doesn't touch it.

## Who does what

| | |
|---|---|
| **The Owner** | decides who is cast |
| **The author of the page** | writes prose |
| **The script** | writes the seats and refuses a page that disagrees |
| **The index** | finds each file at its revision and refuses two Personas on one seat |

## Three pull requests

| | What | Files here | Goes after |
|---|---|---|---|
| 1 | **The Dramaturg:** seats, a revision for one file, `casting.ts` | `../dramaturg-after-step-5.patch`, `../dramaturg-seats.patch`, `../dramaturg-pin-per-file.patch`, `dramaturg-casting.patch`, in this order | rename step 5 |
| 2 | **The template check** runs `casting.ts` for the overview of a Company | `check-templates-casting.patch` | the Opening of 1, the checkers of 1368 and `../../playhouse-rename/4-template-test.patch` |
| 3 | **The Company's first Casting**, all seats vacant | `../company/` | 2, and the licence |

Number 1 is a commission for the Skill with its own Rehearsal. Number 2 is Rigging. Number 3 is the Company's own Casting.

**The check fails closed.** If the overview has no casting, or the script isn't there, the check refuses.

## What it leaves alone

- **The Persona and the Position.** A new casting changes the overview and neither of them.
- **Permissions.** Nothing that reads a permission reads this file.
- **The prospect.** The Grimm brothers and Andersen stand in a sentence of their own, not in the front matter.
- **The Playhouses.** The script knows their form: a house's own Persona needs no revision and reads "of this house". Every Playhouse has a Company of its own ([1370](../playhouses.md), approved). Each house has its own Personas, and the root casts from them, so every Persona on this page comes from a named Playhouse at a pinned revision.

## The chart

`company-with-casting.svg` shows the same casting in the Company's chart (1361, after Scene Shop's 1334). It is a held draft. `make-chart.py` reads the names from the seats on the page when it is given the overview, and draws today's `company.svg` to the byte when it isn't.

**The first Casting keeps the chart without names.** With three vacant seats the extra line says nothing the page doesn't say, and nothing checks yet that a drawn name is still current. The other chart comes with the first real casting, in the same pull request.
