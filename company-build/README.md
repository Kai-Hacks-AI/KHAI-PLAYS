# The build of the OPERA package (1447, 1490)

`playmaking/opera/company/build.mjs` packs the Skills for installation. It has failed since 26 December, and nobody noticed because no check runs it. Nothing on the way to the Plays uses this package.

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

## The way in

**The commission exists already: [#442](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/442).** It is about the same file, the Owner authorized it, and it is registered. It rests since the Owner's word of 26 December: ["Then use KAAL packages and don't build our own."](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8097661043)

| | What it means |
|---|---|
| **A. Let it rest (recommended)** | One Rigging pull request puts a sentence into the root `README.md` that the package doesn't build at present. The patch stays here, and is brought up to date when somebody needs the package, or falls away with KAAL's. No CI job, because it would only report what we have decided not to repair |
| **B. Repair through #442** | Rehearsal, Casting, Closing and Opening. Makes sense if the package is needed before KAAL's is published, or before the next change of the language check opens, because the Owner tied that Opening (#441) to a package that builds |
| **C. Repair, and a CI job** | B, and a Rigging pull request for the job. From then on each Skill that changes such a paragraph is red until the package follows. As the two are different units, they can't travel together. So the job may report, but not block |

A new commission isn't needed in any case, and it would stand beside a registered one for the same folder.

## What a CI job would need

Nobody builds one now. For the day when somebody wants it:

- **The same setup as the policy tests:** Node 24 and `npm ci --ignore-scripts` in the Playwright, the Dramaturg and `shared/lang-check`. The build takes the TypeScript compiler from there.
- **Network:** one test installs the packed file with npm, and gets the ten public packages it depends on if they aren't in the cache.
- **Time:** the build takes 3 seconds here and the tests 20, the installing not counted.
- **When:** on pull requests that touch `playmaking/opera/skills/`, `playmaking/opera/shared/lang-check/`, `playmaking/opera/company/` or `LICENSE.md`.
- **It can only report.** A Skill and the package are two units, and one pull request can't change both. A job that blocks would stop a Skill for a mistake that has to be repaired elsewhere.
