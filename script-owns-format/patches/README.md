# Moves 1 and 2, ready for review (1410)

The Owner [approved both moves](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8150641437) on 28 December. Three patches, one pull request each. They don't depend on each other, and each applies to `repertoire` at `6b1f3f6e3f0932bd0057bef4d961b320a29376ae` alone.

| Order | Patch | What it brings | Route |
|---|---|---|---|
| 1 | `1-packing-list.patch` | `delivery/packing-list.mjs` writes the folded list of a letter from Git | `rigging/packing-list`, can go at once |
| 2 | `2-language-check.patch` | `lang-check.mjs --prose` | a commission of its own for `playmaking/opera/shared/lang-check` |
| 3 | `3-dramaturg-index.patch` | `query-lore.ts --prose` | best inside the Dramaturg's commission of [1380](../../company-commission/casting/structure.md), after rename step 5. That saves a registration, a Closing and an Opening |

## How it sounds

The language check on a page where two languages meet:

```
fixtures/unmarked-switch.md is declared as English (en).
Its form is in order.
- Line 8, in "An Unmarked Switch", reads as German, but English is declared: “bent flat by the current. Er schrieb die …”. The words around it are too close to call.
8 stretches of about 20 words agree with the declaration.

Something here has to be put right. (exit code 1)
```

The index on a claim:

```
The claim playmaking/opera/foundations/common-pool-governance.md#subtractable-use is in this index.

It rests on, directly or through another entry:
- the publication “Beyond Markets and States: Polycentric Governance of Complex Economic Systems” by Ostrom, Elinor (2010, doi:10.1257/aer.100.3.641)
- a credit to Ostrom, Elinor, not tied to one known person
```

## What doesn't change

- **Without the new option every script answers as before.** For the language check we compared old and new on 154 files, in all four ways of calling it: 616 of 616 answers are the same to the byte.
- **The exit code is the same with and without prose,** and the last line names it.
- **The prose adds nothing of its own.** It quotes the words at the place the check found, taken from the file. Where the check doesn't know, it says so and who has to decide.
- **CI keeps reading the JSON.** No workflow is touched.
- **Nothing frozen is touched.**

## What the packing list refuses

A command is recorded only if the working copy is exactly the offered commit. A folder, a missing file or a revision Git doesn't know ends without a list. When only a part of the changed files is offered, the list says how many more changed. It warns when the commit isn't on a remote branch yet.

It can't know which files somebody has read. That stays with the author, who names them.

## Found on the way

**The build of the Company package fails on `repertoire` today,** without our patches. `playmaking/opera/company/build.mjs` looks for a passage in the README of the language check that changed when `--root` arrived. No workflow runs that test, so nobody noticed. It needs a small correction in the unit `company` before the package is built the next time.
