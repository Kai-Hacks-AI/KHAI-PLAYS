# The Company's casting: written once, shown by a script

The Owner [said "Ok"](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8149102917) to the design (1349), and this is its implementation (1380). Nothing here is in `repertoire` yet, and every seat is vacant.

## How it works

**The casting stands once, in the front matter of `company/README.md`.** It holds one Position and at most one Persona for each seat, and the full revision of each borrowed Persona.

**`casting.ts` writes what a reader sees.** Under each seat's heading it puts the Position, the Persona and the revision. Nobody types these lines.

```
node casting.ts company/README.md            compares, exit 1 if the page says anything else
node casting.ts --write company/README.md    writes the seats from the front matter
```

**One Persona may hold several seats,** and then the page says so at each of them, in a line such as "Other seats here: Impresario". It says nothing more about it.

**The table of standings above it stays as Scene Shop wrote it.** It says what each Position is for, and the script doesn't touch it.

## Who does what

| | |
|---|---|
| **The Owner** | decides who is cast |
| **The author of the page** | writes prose |
| **The script** | writes the seats and refuses a page that disagrees |
| **The index** | finds each file at its revision and refuses two Personas on one seat. One Persona on two seats passes |

## One Persona, several chairs (1419)

The Owner on a Persona with several Positions: *"Allowed but frowned upon. Every other persona should 'fight' it as 'power grap'."* Then *"Also, top level cast vs playhouse cast: power grab!"* and *"Also: cast into a sibling"* ([1](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8150891836), [2](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8150934650), [3](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8150950163)).

**The script allows it and shows it. The frowning belongs to the Personas.** Scene Shop's shared passage ([1421](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8151074443), accepted) gives them the grounds, in the words of each house.

| | What it is | How it is written | Where it shows |
|---|---|---|---|
| **Side by side** | two seats in one Company | the same file under both seats | on the page itself |
| **Up and down** | a seat at home and one at the root | at home without a revision, at the root with lender and revision | `--across` |
| **Sibling** | a guest in another Playhouse | the host names lender and revision | `--across` |
| **From one house** | most seats of a Company held by Personas of one Playhouse | nothing, it follows from the rest | `--across` |

Four rules hold in every case:

- **One Persona per seat,** and one Position. A seat may stand vacant.
- **The file stays where it is.** The Persona belongs to its Playhouse. A guest is named by its path and never copied.
- **Each Company has its own revision.** Two Companies may know the same Persona at different ages. It is one Persona, because it is one file.
- **Nothing is refused, counted against anyone or limited.** Who sits where is decided by a person.

**The page of a Company speaks only of its own seats.** It can't show the others: a new casting in one Playhouse would make the page of every other Company wrong, and each belongs to a different unit. So the view across all of them is made fresh when somebody asks:

```
node casting.ts --across
```

With invented castings it prints:

| Persona | File | Seats | Which |
|---|---|---|---|
| Mathilde | `playhouses/grimm/personas/mathilde.md` | 4 | Intendant, `company`, at `<revision>`<br>Impresario, `company`, at `<revision>`<br>Director, `playhouses/andersen/company`, at `<later revision>`<br>Intendant, `playhouses/grimm/company`, of this house |
| Maren | `playhouses/andersen/personas/maren.md` | 1 | Director, `playhouses/grimm/company`, at `<later revision>` |

| Company | Seats | Vacant | Seats held from |
|---|---|---|---|
| `company` | 3 | 1 | `playhouses/grimm` 2 (1 Persona) |
| `playhouses/andersen/company` | 1 | 0 | `playhouses/grimm` 1 (1 Persona) |
| `playhouses/grimm/company` | 2 | 0 | `playhouses/andersen` 1 (1 Persona)<br>`playhouses/grimm` 1 (1 Persona) |

It ends with an error only if a page can't be read. **We suggest to put it into the letter of every Casting that seats somebody,** so that the Owner sees it before the yes. Nobody has to keep it anywhere.

**One limit:** a Persona is known by its path. If its file is renamed between two pinned revisions, it shows as two.

## Three pull requests

**Ready with letters and one joined patch for the Dramaturg: [`letters.md`](letters.md) (1445).**

| | What | Files here | Goes after |
|---|---|---|---|
| 1 | **The Dramaturg:** seats, a revision for one file, `casting.ts`, several seats, and answers in sentences (1410) | `../dramaturg-after-step-5.patch`, `../dramaturg-seats.patch`, `../dramaturg-pin-per-file.patch`, `dramaturg-casting.patch`, `dramaturg-several-seats.patch`, `dramaturg-prose.patch`, in this order | rename step 5 |
| 2 | **The template check** runs `casting.ts` for the overview of a Company | `check-templates-casting.patch` | the Opening of 1, the checkers of 1368 and `../../playhouse-rename/4-template-test.patch` |
| 3 | **The Company's first Casting**, all seats vacant | `../company/` | 2, and the licence |

`dramaturg-prose.patch` is `3-dramaturg-index.patch` of [1410](../../script-owns-format/patches), fitted to the patches before it. It takes the place of that one here.

Number 1 is a commission for the Skill with its own Rehearsal. Number 2 is Rigging. Number 3 is the Company's own Casting.

**The check fails closed.** If the overview has no casting, or the script isn't there, the check refuses.

## What it leaves alone

- **The Persona and the Position.** A new casting changes the overview and neither of them.
- **Permissions.** Nothing that reads a permission reads this file.
- **The prospect.** The Grimm brothers and Andersen stand in a sentence of their own, not in the front matter.
- **The Playhouses.** The script knows their form: a house's own Persona needs no revision and reads "of this house", and a guest from a sibling is pinned. Every Playhouse has a Company of its own ([1370](../playhouses.md), approved). Each house has its own Personas, and the root casts from them, so every Persona on this page comes from a named Playhouse at a pinned revision.

## The chart

`company-with-casting.svg` shows the same casting in the Company's chart (1361, after Scene Shop's 1334). It is a held draft. `make-chart.py` reads the names from the seats on the page when it is given the overview, and draws today's `company.svg` to the byte when it isn't.

**The first Casting keeps the chart without names.** With three vacant seats the extra line says nothing the page doesn't say, and nothing checks yet that a drawn name is still current. The other chart comes with the first real casting, in the same pull request.
