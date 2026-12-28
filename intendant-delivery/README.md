# The Intendant Skill, from acceptance to Opening (1417)

The Owner accepted `khai-intendant` on 22 December ([#218](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/218)) at `4388c029e7233e61cc5755d282e04c19eeac596b`, "for later delivery through the approved routes". This folder holds what that delivery needs. Nothing here is delivered yet.

## The way in

| | What | Route |
|---|---|---|
| 1 | `1-registration.patch`, one file | `commission/khai-intendant` into `repertoire` |
| 2 | the Rehearsal `rehearsal/opera/khai-intendant`, made at that tip | |
| 3 | 66 files, placed by `node place.mjs <clone>`, letter in [`casting.md`](casting.md) | `workshop/opera/khai-intendant/deliver` into the Rehearsal |
| 4 | the Closing: `,"spent":true` in the registration | `workshop/opera/khai-intendant/close` into the Rehearsal |
| 5 | a Sync if `repertoire` has moved, then the Opening, letter in [`opening.md`](opening.md) | the Rehearsal into `repertoire` |

`place.mjs` moves Git blobs and never opens the text, so there is no patch of 2,000 lines to apply and no line ending to lose. `--verify <commit>` compares any later head with the accepted one, and also reads the 14 digests that the evaluation pinned.

## What the new layout changes

**In the content: nothing.** All 66 files are identical.

| | Accepted at | Now at |
|---|---|---|
| the Skill, 5 files | `playmaking/skills/khai-intendant/skill/khai-intendant/` | `playmaking/opera/skills/khai-intendant/` |
| the evidence, 61 files | `playmaking/skills/khai-intendant/` | `playmaking/opera/skills/khai-intendant/evaluation/` |

- **Front matter:** no change. `name`, `description` and `license`, as in the other Skills.
- **Links:** no change. All five stay inside the Skill.
- **Promptbook:** the Skill names none.
- **Digests:** the evaluation pinned its inputs under their old places. `place.mjs` reads them through the same move. To repeat the evaluation itself, take the accepted commit.

**Why the evidence lies inside the Skill:** the delivery rules protect `playmaking/opera/skills/*/evaluation/**` as evidence, so nobody can change it after the Opening. A study under `playmaking/opera/evaluation/` would be a second unit, with a registration and an Opening of its own. Whoever copies the whole folder to install the Skill also copies the evidence. The Company package leaves `evaluation/` out by its own rule, and doesn't include this Skill so far.

## Two changes for later, not forced today

`playhouse-words.patch` changes five files of the Skill:

- "House" becomes "Playhouse", as step 5 of the rename does in the other Skills.
- The description says "KHAI PLAYS or one of its Playhouses", because a Company now stands at the root as well.
- The review reference also names `patterns/`, `playhouses/` and `company/`.

**It belongs to step 5.** Joined to `5-skills.patch` it makes one transition of six Skills and 25 files, and the manifest check passes. If the Skill opens after step 5, the same patch needs a registration and an Opening of its own.

## Where it fits in the order

**We recommend the end of phase B:** Playwright, Director, Grimm, Andersen, Intendant, and then step 5.

- The four before it are closed and only wait for their Sync. The Intendant still needs four pull requests. Its registration, Casting and Closing can go ahead while the others open, because no Rehearsal touches another.
- Before step 5 it shares the rename. After it, the same words cost four more pull requests.
- Nothing waits for it. The Princess Plays need the Playwright and the lenses.

## What we ran

On `ff761462f76a00e06123976f317a96990484a6c2`, Node 24.24.0, Linux, no model called: the delivery check passes all four routes (Registration, Casting, Closing Casting, Opening). `delivery/`: 717 tests, 717 pass (23 of them with the template tools). The Dramaturg's 26 tests pass, and the index doesn't pick up the new folder. A changed byte in `SKILL.md` is refused by `--verify`.
