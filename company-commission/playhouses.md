# A Company in every Playhouse (1370)

**Approved by the Owner on 28 December** ([#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8150203125)). It follows two sentences of the Owner:

- *"Its root based. There might be companies inside at lower levels. Each is a decision. Playhouse will have mandatory ones."* ([#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8148575983))
- *"A Playhouse should have a Director, an Intendant, an Impresario. Maybe more."* Dramaturg and Playwright were [added](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8150218708), so there are **five core standings**. A Stage Manager waits until a first Performance shows the need ([decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8151184814)). A Critic and a Patron don't belong here for now ([#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8150271436)).

**Each Playhouse has its own Personas, and the root Company casts from them** ([#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8150353093)). A Playhouse casts from its own folder without naming a revision. The root names the Playhouse as lender and pins the revision, as in 1380. **A Playhouse may also borrow from its sibling** in the same way, and one Persona may hold several seats ([the design](casting/structure.md), 1419).

**The check asks for a Company, not for five names.** The Owner chose option A ([#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8151172572)): `playhouse-company.patch` alone. The five stand in the acceptance of the current commissions, and later houses may have others. `playhouse-standings.patch`, which asks for the five as well, is not applied.

## Where it lives

```
playhouses/grimm/
  playhouse.md            the Place
  personas/               who can be cast
  company/
    README.md             the overview: which seats there are, and who holds them
    <position>.md         one file for each Position, written for this house
```

It looks like the Company at the root and belongs to the unit of its Playhouse. So it needs no registry entry, no registration and no Rehearsal of its own, and it travels in the Opening of the Playhouse. The files are Positions as everywhere else. The overview is written in the language of the house.

## What is required, and what isn't

| Required | Left to the Playhouse |
|---|---|
| `company/README.md` stands beside `playhouse.md` | which Positions there are beside the five core standings, and the voice of every one |
| each Position follows the template | who is cast. A vacant seat is complete |
| a seat has one Position and at most one Persona (1338) | whether one Persona holds several seats, here or in other Companies too |

**The casting is written as at the root.** The Owner accepted that form on 28 December and wants the same principle here, with standings of the house's own and an empty first cast ([#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8149102917)). So the overview names its seats once, in the front matter, and the script of 1380 writes the visible table from it.

**The requirement holds from the Closing on.** While a Playhouse is being written, the Place may arrive first and the Company later. Without a Company the Rehearsal can't close, and so it can't open. The check at the Closing matters most: a closed Rehearsal takes no more work, so a gap found only at the Opening would mean starting anew.

**Three checks share the work,** so that none of them has to know too much:

| Check | What it sees |
|---|---|
| Delivery route, already mandatory | the Company is there. `playhouse-company.patch` |
| Template check, report only today (#565) | the Positions are well formed, and the overview counts as one. The same patch |
| The Dramaturg's index | the seats. `dramaturg-seats.patch`, unchanged. A Playhouse casts its own Personas without naming a revision, because they live in the same unit |

**What no check sees:** a Position that repeats one of the root in other words, or an overview that points at a root Position. That is for whoever reads the Casting.

## How it fits the rename

- **Step 5, the Skills:** unchanged. It only renames. The Skills need no new sentence, because the brief asks for the Company and the check holds it.
- **Between 5 and 6:** `playhouse-company.patch` as a Rigging change of its own. It follows the root Company's checker (1368) and has to land before the first Playhouse closes. **Renewed on 28 December** on top of [the checks patch for the doors](../entrances/patches/1-checks-know-doors.patch), so that one goes in first.
- **Step 6, the Playhouses:** each commission gains a brief for its Positions and a line in the acceptance. Both Rehearsals are still to be registered anew, so nothing has to be undone.
- **Older records:** nothing under `houses/` is touched. The rule reads `playhouses/` only.
- **Any other Company further down,** in a Play or a Pattern, stays a decision of its own. The rule doesn't reach it, and the overview there isn't recognized until somebody decides it.

## What it costs

For each Playhouse: one brief and one writing session for its Position files, each with a yes of its own. Scene Shop designs the five standings (1379). The overview needs no session. Neither Princess Play waits for this, because neither uses a Playhouse. The Meeting does.

## What each house needs before its Company can be cast (1525)

**The patch needs no change.** `playhouse-company-after-casting.patch` applies as it stands after the rename and after the first two steps of the [casting](casting/letters.md). The three accepted Positions of the root don't touch it, because it names no Position.

**Four things come first, for both houses together:** step 5 of the rename, the Dramaturg's casting (1a to 1c), the template check (2), and this patch as a Rigging pull request. The root Company (3) doesn't have to exist.

**Then for each house:**

| | Grimm | Andersen |
|---|---|---|
| Language of the five Positions and the overview | German | Danish |
| The accepted sketch of each standing (1379) | there, five rows | there, five rows |
| Briefs for the five | the [Director's](../final-briefs/playhouses/grimm/commissions/playhouses-grimm/author-brief-director.md) is ready. Four are missing | none yet |
| A yes for each writing session | none given | none given |
| Somebody who reads it as a native speaker | not named | not named |
| The prose of the overview, a few sentences in the house's own voice | missing. No session is planned for it, so Scene Shop proposes the words and the Owner accepts them | the same |
| The Place, `playhouse.md`, which every Position names as its owner | its brief is ready | its brief is ready |
| Personas | **not needed.** A vacant chair is complete | the same |

**The commission of each house has to name the six files,** or the acceptance counts wrong. In `commission.md` under `files`, here for Grimm:

```yaml
  - playhouses/grimm/company/README.md
  - playhouses/grimm/company/director.md
  - playhouses/grimm/company/intendant.md
  - playhouses/grimm/company/impresario.md
  - playhouses/grimm/company/dramaturg.md
  - playhouses/grimm/company/playwright.md
```

In `acceptance.md`:

- **`expected_documents`** goes from 5 to **11** for Grimm and from 4 to **10** for Andersen. The index lists the overview as well.
- **Each of the five Positions** gets a line with `check-object.ts` and one with the language check. The overview gets only the language check, because it is no Position.
- **One new command:** `casting.ts playhouses/<house>/company/README.md`. It writes the seats in the house's own language, and it refuses a page that shows another cast.
- **`check-unit.mjs`** gets the six files as `--expect-file`.

**We put these lines in when the whole package of a house is cast,** together with the four briefs. The Grimm Director can be written before, on its own registration and brief.

**What we ran** on a trial copy: the rename, the Dramaturg's casting, the template check, this patch and the root Company, one on the other, from `4614441`. Template check 24 of 24 with the tools, `delivery/commissions.test.mjs` 148 of 148. Then an invented Grimm Playhouse with a Place and five vacant chairs in German: `casting.ts` writes "Unbesetzt" under each chair, the index lists seven documents without a finding, and all five Positions pass. Linux, Node 24.24.0, no model called.
