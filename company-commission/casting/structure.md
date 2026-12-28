# The Company's casting: where it is written, and how the table stays true

A design for the Owner (1349), after the [acceptance of Scene Shop's wording](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8147986708). Nothing here is implemented.

## The proposal

**A casting is written once, in the front matter of `company/README.md`. The table in the text shows it, and a check refuses a table that says anything else.**

| | What it holds | Who changes it |
|---|---|---|
| **Front matter** | for each seat, one Position and at most one Persona, and for each lender the full revision | the Casting that the Owner approves |
| **Table** | the same, in words a reader can use: names, links, revision, "Vacant" | nobody by hand: a command writes it from the front matter |

**Why the front matter leads and the table doesn't:** the index already reads and checks the front matter. It finds the file at the revision, says when it has changed since, and refuses two Personas in one seat. In KHAI PLAYS a link only navigates, so a table of links can't lend anything.

**Why the table stays at all:** someone who opens the page sees who is cast without reading front matter.

## The headings

Each seat needs a heading of its own, or the index refuses the file. Three empty headings below the table would say everything a third time.

**So the overview's first table becomes three short sections.** "Intendant", "Impresario" and "Critic" are the headings, and under each stands the sentence it already has, word for word. The headings then carry something, and no new text is needed. This is the one change to a passage that Scene Shop wanted to leave as it is.

`overview.patch` shows the whole page with all three seats vacant, and with the accepted wording.

## What can go wrong, and what catches it

| Case | Caught by |
|---|---|
| The table names another Persona, another revision or a wrong vacancy, or is missing | the comparison of table and front matter, **new** |
| Two Personas on one seat, two Positions, one Position on two seats | `dramaturg-seats.patch` (1338), held |
| The revision doesn't exist, or the file wasn't there | the index, today |
| The Persona has changed since | the index reports it, and the casting stays valid |
| One brother needs an older revision than the other | `dramaturg-pin-per-file.patch` (1337), held. The table shows the revision that counts for each |
| The checkers don't know `company/` | the patches of 1336, held |

## What it leaves alone

- **The Persona and the Position:** a new casting changes one file, and neither of them.
- **Permissions:** nothing that reads a permission reads this file.
- **The prospect:** the Grimm brothers and Andersen stand in a sentence of their own, not in the front matter and not in the table.
- **Playhouses and Plays:** each composes its cast in its own way. A Playhouse can take over this form later.

## If the Owner accepts it

1. The comparison goes into the template check for `company/README.md`, with tests, together with the held patches.
2. `overview.patch` goes into the Company's first Casting, with all seats vacant.
3. A first real casting needs the three Personas on `repertoire` and a decision of its own.

`casting-table.mjs` is the trial of the command and the comparison. Nothing calls it.
