# The build of the OPERA package (1447)

`playmaking/opera/company/build.mjs` packs the Skills for installation. It has failed since 26 December, and nobody noticed because no check runs it. Nothing on the way to the Plays uses this package.

**It fails because it rewrites whole paragraphs that have to match to the letter.** Whoever changes such a paragraph in a Skill breaks the build:

| Change | Place |
|---|---|
| The language check learned `--root`, 26 December | two passages, repaired by Tech Table's patch of [1434](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8152152461) |
| **The Playwright's Opening, 28 December (#579)** | one more, so 1434 alone is no longer enough |
| The Dramaturg's casting (1445), later | will break it once more: its guide names a script that the package doesn't hold |

`opera-package-build.patch` is 1434 with the third passage. With it the package builds, 40 files, and 4 of 4 tests pass, on `4614441` and after a simulated rename step 5. Linux, Node 24.24.0.

## The way in

**The commission exists already: [#442](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/442).** It is about the same file, the Owner authorized it, and it is registered. It rests since the Owner's word of 26 December: ["Then use KAAL packages and don't build our own."](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8097661043)

| | What it means |
|---|---|
| **A. Let it rest (recommended)** | One Rigging pull request puts a sentence into the root `README.md` that the package doesn't build at present. The patch stays here, and is brought up to date when somebody needs the package, or falls away with KAAL's. No CI job, because it would only report what we have decided not to repair |
| **B. Repair through #442** | Rehearsal, Casting, Closing and Opening. Makes sense if the package is needed before KAAL's is published, or before the next change of the language check opens, because the Owner tied that Opening (#441) to a package that builds |
| **C. Repair, and a CI job** | B, and a Rigging pull request for the job. From then on each Skill that changes such a paragraph is red until the package follows. As the two are different units, they can't travel together. So the job may report, but not block |

A new commission isn't needed in any case, and it would stand beside a registered one for the same folder.
