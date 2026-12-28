# The build of the OPERA package (1447, 1490)

`playmaking/opera/company/build.mjs` packs the Skills for installation. It failed from 26 December on, and nobody noticed because no check runs it. Nothing on the way to the Plays uses this package.

**It fails because it rewrites whole paragraphs that have to match to the letter.** Whoever changes such a paragraph in a Skill breaks the build:

| Change | Place |
|---|---|
| The language check learned `--root`, 26 December | two passages, repaired by Tech Table's patch of [1434](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8152152461) |
| **The Playwright's Opening, 28 December (#579)** | one more, so 1434 alone is no longer enough |
| The Dramaturg's casting (1445), later | its guide calls `scripts/casting.ts` in the middle of a paragraph that the build never rewrote. **Repaired in advance (1490)** |

**One patch repairs all of it: `opera-package-build.patch`.** It holds 1434, the third passage, and for the Dramaturg a rule instead of a passage: every command in its guide that names one of its scripts is pointed at the compiled file, wherever it stands. The next script in the Dramaturg no longer breaks the build. The passages of the Playwright and the language check still have to match to the letter.

| On | Files in the package | Tests |
|---|---|---|
| `repertoire` `4614441` | 40 | 4 of 4 |
| the same with the Openings of phase B and rename step 5, simulated | 40 | 4 of 4 |
| the same with the Dramaturg's casting | 42, with `casting.js` and `prose.js` | 4 of 4, and the installed `casting.js` runs |

Linux, Node 24.24.0. So the patch can go in before the casting or after it.

## The way in: chosen and half gone (1521)

The Owner chose the repair through [#442](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/442). The patch landed in its Rehearsal with [#586](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/586). What is left:

| | Step | |
|---:|---|---|
| 1 | The installed package is tested on Windows | [`acceptance.md`](acceptance.md) |
| 2 | Closing Casting: `workshop/opera/opera-company-front-matter/close` into the Rehearsal | [`close.patch`](close.patch), [`closing.md`](closing.md) |
| 3 | A Sync, if `repertoire` has moved, in `workshop/opera/opera-company-front-matter/sync-<first seven of repertoire>` | with a merge commit |
| 4 | Opening of the Rehearsal into `repertoire` | [`opening.md`](opening.md) |

Whoever approves the Opening doesn't merge into the Rehearsal. One Opening is open at a time, and **the Director goes first:** its letter is complete, and every Opening before it would cost it a new Sync. Step 1 and 2 don't have to wait for it.

## What a CI job would need

The Owner wants none in this repair. For the day when somebody wants it:

- **The same setup as the policy tests:** Node 24 and `npm ci --ignore-scripts` in the Playwright, the Dramaturg and `shared/lang-check`. The build takes the TypeScript compiler from there.
- **Network:** one test installs the packed file with npm, and gets the ten public packages it depends on if they aren't in the cache.
- **Time:** the build takes 3 seconds here and the tests 20, the installing not counted.
- **When:** on pull requests that touch `playmaking/opera/skills/`, `playmaking/opera/shared/lang-check/`, `playmaking/opera/company/` or `LICENSE.md`.
- **It can only report.** A Skill and the package are two units, and one pull request can't change both. A job that blocks would stop a Skill for a mistake that has to be repaired elsewhere.
