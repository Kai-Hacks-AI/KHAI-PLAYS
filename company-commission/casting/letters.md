# The three casting steps, with their letters (1445)

The Owner [authorized the sequence](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8152382542) on 28 December for the time after rename step 5: one promotion at a time, and each pull request with a review of its own. What isn't known yet stands in angle brackets.

| | Pull request | Holds | Goes after |
|---|---|---|---|
| 1a | `commission/khai-dramaturg-company` | [`khai-dramaturg-company.json`](khai-dramaturg-company.json) to `delivery/commissions/` | rename step 5 is open |
| 1b | `workshop/opera/khai-dramaturg-company/cast` into the Rehearsal | [`dramaturg-all.patch`](dramaturg-all.patch), 8 files: the six single patches in one | 1a |
| 1c | the Closing, then **the Opening** | the spent mark | 1b |
| 2 | `rigging/company-casting-check` | [`check-templates-casting.patch`](check-templates-casting.patch), 2 files | 1c and `4-template-test.patch` |
| 3a | `commission/company-standing` | [`company-standing.json`](../company-standing.json) to `delivery/commissions/` | 2 |
| 3b | `workshop/company/standing/initial` into the Rehearsal | [`company/`](../company), 5 files, three vacant seats | 3a, and the Owner's yes to the Intendant and the Critic |
| 3c | the Closing, then **the Opening** | the spent mark | 3b |

**The Playhouses' own Companies (1370)** go after 2 with [`playhouse-company-after-casting.patch`](../playhouse-company-after-casting.patch), as Rigging, and before the first Playhouse closes. The older `playhouse-company.patch` fits only without number 2.

## 1. The Dramaturg

> CAST: the Dramaturg reads who sits where (#217)
>
> Position: Impresario, casting in the Dramaturg proposed | seats, a revision for each borrowed Persona, and a script that writes what the reader sees | for the Owner: approve
>
> **With this approved, a casting is written once and shown by a script.** You decide who is cast. The front matter of a Company's page says so, and `casting.ts` writes the Position, the Persona and the revision under each seat.
>
> - **Playhouses own their Personas.** The root and a sibling borrow them at a full revision, and one Playhouse can have two Personas at different ages.
> - **One Persona on several seats is allowed and shown.** The script never refuses it and never comments on it. The frowning is left to the other Personas, as you wished.
> - **Two Personas on one seat are refused.**
> - **Answers in sentences:** `query-lore.ts --prose` tells what a claim rests on, without JSON.
>
> 31 of 31 tests pass, and the type check.
>
> <packing list: 8 files; base and head; checks at this head>
>
> For the Owner, a cast list that can't disagree with itself. The Impresario

## 2. The template check

> RIG: the page of a Company has to show its casting (#217)
>
> Position: Impresario, casting check proposed | the template check runs the Dramaturg's script on each Company's page | for the Owner: approve
>
> **With this approved, a page that shows another cast than its front matter is refused.** So is a page without a casting. The check only reports as long as the template check isn't required.
>
> 23 of 23 tests with the template tools.
>
> <packing list: 2 files; base and head; checks at this head>
>
> For the Owner, somebody who reads the programme against the stage. The Impresario

## 3. The Company

> OPEN: the Company of KHAI PLAYS, three chairs and nobody in them yet (#217)
>
> Position: Impresario, the root Company proposed | three Positions, the overview and the chart, all seats vacant | for the Owner: approve, or say what is missing
>
> **With your approval the Company has its place at the root.** The Intendant, the Impresario and the Critic stand there as you accepted them, and their seats are empty.
>
> **It gives nobody a permission and casts nobody.** A Persona sits down here only by a casting of its own, borrowed from a Playhouse at a fixed revision, and with your yes.
>
> <packing list: 5 files and the record; base and head; checks at this head>
>
> For the Owner, three chairs, and the light is on. The Impresario

## What we ran

On a trial copy of `repertoire` at `4614441706b387e810eb87d3fe9679e4a11e9247`, with the Director's and the Intendant's Openings and rename step 5 in it. Linux, Node 24.24.0, no model called.

| | |
|---|---|
| The delivery check | passes all nine routes |
| Dramaturg | 31 of 31, type check passes |
| Template check with this Dramaturg | 23 of 23 after number 2, 24 of 24 with the Playhouses' Companies |
| `casting.ts` on `company/README.md` | the seats agree with the front matter |
| `casting.ts --across` | three seats, three vacant |
| `delivery/` after number 3 | 717 tests, 694 pass, 23 skipped without the template tools |
