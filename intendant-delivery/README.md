# The Intendant Skill, from acceptance to Opening (1417)

The Owner accepted `khai-intendant` on 22 December ([#218](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/218)) at `4388c029e7233e61cc5755d282e04c19eeac596b`, "for later delivery through the approved routes". This folder holds what that delivery needs. Nothing here is delivered yet.

## The way in, with a letter for each step (1501)

| | What | Route | Letter |
|---|---|---|---|
| 1 | `1-registration.patch`, one file | `commission/khai-intendant` into `repertoire` | [`registration.md`](registration.md) |
| | then the Rehearsal `rehearsal/opera/khai-intendant` is made at that tip | | |
| 2 | 66 files, placed by `node place.mjs <clone>` | `workshop/opera/khai-intendant/deliver` into the Rehearsal | [`casting.md`](casting.md) |
| 3 | the Closing: `,"spent":true` in the registration | `workshop/opera/khai-intendant/close` into the Rehearsal | [`closing.md`](closing.md) |
| 4 | a Sync, because `repertoire` will have moved | `workshop/opera/khai-intendant/sync-<first seven of repertoire>` into the Rehearsal | [`sync.md`](sync.md) |
| 5 | the Opening | the Rehearsal into `repertoire` | [`opening.md`](opening.md) |

**When to register: right after #587, before the Sync of the Grimm lens.** The registration moves `repertoire`. While an Opening is open, or between the Sync of a Princess Play and its authorization, it would cost a Sync and an approval. At that one moment it costs nothing. Steps 2 and 3 can then be done at any time, because they stay in their own Rehearsal.

**The Princess Plays go first.** They need the Playwright and the lenses, and nothing of the Intendant. So steps 4 and 5 wait until the authorizations of both Plays have landed.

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

**It belongs to step 5.** Joined to `5-skills.patch` it makes one transition of six Skills and 25 files, and the manifest check passes.

## If step 5 of the rename comes first

The accepted text would then be the only Skill that still says "House". Two ways:

| | | Approvals |
|---|---|---|
| **A, recommended** | The Casting (step 2) carries two commits: the 66 files as accepted, and then `playhouse-words.patch`. Its letter shows the changed words, and the Owner's approval covers both. After the first commit `--verify` finds 66 of 66, and after the second 61 of 66 | the same five |
| B | The Skill opens as accepted, and the words follow with a registration and an Opening of their own | four more |

With A these change: in `casting.md` "No word has changed since" and the last sentence about "House", in `opening.md` "unchanged since", its quotation and all five hashes, and in `closing.md` and `sync.md` the comparison. The manifest of step 5 then names five Skills instead of six.

## Where it fits in the order

**We recommend the end of phase B:** Playwright, Director, Grimm, Andersen, Intendant, and then step 5.

- The four before it are closed and only wait for their Sync. The Intendant needs the five steps above. Its registration, Casting and Closing can go ahead while the others open, because no Rehearsal touches another.
- Before step 5 it shares the rename. After it, the same words cost four more pull requests.
- Nothing waits for it. The Princess Plays need the Playwright and the lenses.

## What we ran

**28 December, evening:** all five steps pass the route on a copy where #587 and both lenses have opened, on top of `4614441`, with something else landing in between, so that step 4 was needed. `place.mjs` finds 66 of 66 files after steps 2 and 3, and the patch of step 5 applies on the result.

Earlier, on `ff761462f76a00e06123976f317a96990484a6c2`, Node 24.24.0, Linux, no model called: the delivery check passes all four routes (Registration, Casting, Closing Casting, Opening). `delivery/`: 717 tests, 717 pass (23 of them with the template tools). The Dramaturg's 26 tests pass, and the index doesn't pick up the new folder. A changed byte in `SKILL.md` is refused by `--verify`.
