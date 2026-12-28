# Shared Sourcebook wording: the choices that matter, and no ledger (1236)

`sourcebook.patch` changes the shared Sourcebook convention in three places, word for word as Scene Shop proposed (1221). An author accounts for the significant choices and inventions. The Sourcebook no longer asks for a file and a section for each decision, and nobody has to invent a claim for an invention.

The text has one original, `playmaking/opera/shared/sourcebook/sourcebook.md`, and three copies: Director, Dramaturg and Playwright. All four change in one **transition**, because the shared-copy check refuses anything else.

**Order.** After the Openings of the Playwright and Director Skills. It may go before or after step 5 of the Playhouse rename: no file is in both.

0. **The issue:** [`issue.md`](issue.md), for its number.
1. **Rigging, one pull request with one file:** the transition, made on the tip of `repertoire` of that day:
   ```
   node playhouse-rename/make-transition.mjs <clean clone> <full commit> delivery/transitions/sourcebook-choices.json sourcebook-wording/sourcebook.patch sourcebook-choices
   ```
   Then the registration on `commission/sourcebook-choices`, again one file: `delivery/commissions/sourcebook-choices.json`, as in [`sourcebook-choices.json`](sourcebook-choices.json) here, with the number of the issue.
2. **Casting:** `git apply sourcebook.patch`, and nothing else.
3. **Closing, Sync, Opening** as usual.

**Tried on `0101d02`:** the manifest is verified, the shared-copy tests pass (10), and so do the Dramaturg's (26) and the Playwright's (124). No existing Sourcebook has to change. Rigging, registration and Casting pass the real route checker, in a throwaway clone in which both Skills and both lenses have opened.
