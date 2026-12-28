# The three casting steps, with their letters (1445, completed in 1491)

The Owner [authorized the sequence](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8152382542) on 28 December for the time after rename step 5: one promotion at a time, and each pull request with a review of its own. What isn't known yet stands in angle brackets. **Each packing list is made on the day** by `delivery/packing-list.mjs` from the real commit: the full SHAs, the SHA-256 of each file, the sources that were only read, runtime, tool and counts.

**Every pull request here is cargo,** also the registrations. So a letter may name other pull requests. The five files of `company/` name none, and Tech Table found none in them (1483).

| | Pull request | Holds | Goes after |
|---|---|---|---|
| 1a | `commission/khai-dramaturg-company` | [`khai-dramaturg-company.json`](khai-dramaturg-company.json) to `delivery/commissions/` | rename step 5 is open |
| 1b | `workshop/opera/khai-dramaturg-company/cast` into the Rehearsal | [`dramaturg-all.patch`](dramaturg-all.patch), 8 files: the six single patches in one | 1a |
| 1c | the Closing, then **the Opening** | the spent mark | 1b |
| 2 | `rigging/company-casting-check` | [`check-templates-casting.patch`](check-templates-casting.patch), 2 files | 1c and `4-template-test.patch` |
| 3a | `commission/company-standing` | [`company-standing.json`](../company-standing.json) to `delivery/commissions/` | 2 |
| 3b | `workshop/company/standing/initial` into the Rehearsal | [`company/`](../company), 5 files, three vacant seats | 3a, the Owner has accepted all three Positions |
| 3c | the Closing, then **the Opening** | the spent mark | 3b |

**The Playhouses' own Companies (1370)** go after 2 with [`playhouse-company-after-casting.patch`](../playhouse-company-after-casting.patch), as Rigging, and before the first Playhouse closes. What each house needs stands in [`playhouses.md`](../playhouses.md#what-each-house-needs-before-its-company-can-be-cast-1525). The older `playhouse-company.patch` fits only without number 2.

## 1a. The Dramaturg's commission

> REGISTER: the Dramaturg learns who sits where (#581)
>
> Position: Impresario, the Dramaturg's casting commission registered | one record, for one Skill | for the Owner: approve
>
> **With your approval the Dramaturg may be changed for the casting, and nothing else may.** The record opens a Rehearsal at `rehearsal/opera/khai-dramaturg-company` for `playmaking/opera/skills/khai-dramaturg`. It holds no part of the change yet.
>
> You authorized the three casting steps on 28 December for the time after the rename. The rename has opened with <PR>.
>
> `<packing list: delivery/commissions/khai-dramaturg-company.json>`
>
> For the Owner, a line in the book and an empty rehearsal room. The Impresario

## 1b. The Dramaturg

> CAST: the Dramaturg reads who sits where (#581)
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

## 1c. Closing and opening the Dramaturg

> CLOSE: the Dramaturg's casting is ready to open (#581)
>
> Position: Impresario, the Dramaturg's Rehearsal closed | the spent mark, nothing else | for the Owner: approve
>
> **With this approved, nothing can be added to the Dramaturg any more before it opens.** The eight files stay as you approved them in <PR of 1b>.
>
> `<packing list: delivery/commissions/khai-dramaturg-company.json; read: the eight files at the head of the Rehearsal>`
>
> For the Owner, a door that is shut before the evening. The Impresario

> OPEN: the Dramaturg reads who sits where (#581)
>
> Position: Impresario, Opening of the Dramaturg's casting proposed | the eight files as approved | for the Owner: approve, or say what is missing
>
> **With your approval each session can ask the Dramaturg who sits where, and gets the same answer as the page.** Nobody is cast by it, and no page is checked against it yet. That is number 2.
>
> **The OPERA package keeps building.** The repair of #586 already reckons with the new script.
>
> `<packing list: eight files and the record; tests of the Dramaturg and type check at this head>`
>
> For the Owner, a Dramaturg who knows the cast. The Impresario

## 2. The template check

> RIG: the page of a Company has to show its casting (#581)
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

## 3a. The Company's commission

> REGISTER: the Company of KHAI PLAYS (#581)
>
> Position: Impresario, the root Company registered | one record, for `company/` | for the Owner: approve
>
> **With your approval the Company may be built, at the root and nowhere else.** The record opens a Rehearsal at `rehearsal/company/standing`. The Companies of the Playhouses get records of their own.
>
> `<packing list: delivery/commissions/company-standing.json>`
>
> For the Owner, the plot on which three chairs will stand. The Impresario

## 3b. The Company

> CAST: three Positions, an overview and a chart, all seats vacant (#581)
>
> Position: Impresario, the root Company proposed | the Intendant, the Impresario and the Critic as you accepted them, and nobody cast | for the Owner: review the words
>
> **With this approved, the three Positions have their final text.** You accepted the Impresario at `9242741fb7538fb6e2eddf3a0bcbff2512136ef9`, and the Intendant and the Critic at `69350bbeeefde9ca54f99e50d86b5d65ed8cd90b`. The files here are the same, byte for byte.
>
> - **All three seats are vacant.** The front matter of the overview says so, and `casting.ts` compares the page with it.
> - **The chart carries your brand.** Your logo and its use stay outside the open licence, as the licence says.
> - **The Company names no pull request, branch or commit.** What we make never appears there, only what we are.
>
> `<packing list: five files; read: the three files at the two accepted revisions; template check, Dramaturg's index and casting.ts at this head>`
>
> For the Owner, three chairs carried in, to be looked at from all sides. The Impresario

## 3c. Closing and opening the Company

> CLOSE: the Company is ready to open (#581)
>
> Position: Impresario, the Company's Rehearsal closed | the spent mark, nothing else | for the Owner: approve
>
> **With this approved, the five files stay as you approved them in <PR of 3b>.**
>
> `<packing list: delivery/commissions/company-standing.json; read: the five files at the head of the Rehearsal>`
>
> For the Owner, everything in its place before the doors open. The Impresario

> OPEN: the Company of KHAI PLAYS, three chairs and nobody in them yet (#581)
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
