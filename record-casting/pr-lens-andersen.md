CAST: record of the Andersen lens test, Not established (#473)

**Casting** of the test record for the Andersen lens (#473), run on 28 December 2026 under [the Owner's authorization](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8143826393). **The result under the plan is *Not established*, and it stays so. This Casting records it and opens nothing.**

**What happened:** the test stopped at the first check of its reader, after 1 of 29 planned sessions. In the check texts the reader found every move in every text and could tell none of the five apart. Three were needed. No scene was made. **So the result says nothing for or against the lens.** The Owner has [kept it](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8144856306), and no session is repeated.

**What enters:**
- **The record,** 60 files under `patterns/andersen/rehearsals/evaluation-1/`: what the session was given, its receipts, `findings.md` and `protocol.md`.
- **One line for Git,** `.gitattributes` in the same folder, so that Windows doesn't change line ends and the lists of hashes stay true.
- **Small changes to the lens, in a commit of their own** ([`andersen.patch`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/tree/claude/project-thread-rvkaru/lens-opening)): `play.md` names itself as owner. The Sourcebook gives the right pages of *Die Erbsenprobe*, and it says where the test ended, with a link to the findings. "Andersen House" becomes "Andersen Playhouse" in `play.md`.

**Not in it:** the eight texts of the reader's check, their key and the reader's answers about them. They stay on the operator's machine. `left-out.json` has the hashes of the answers.

**Unchanged:** everything that tells a performer how to tell.

| | SHA-256 |
|---|---|
| `findings.md` | `1562d7c5…` |
| `results/SHA256SUMS` on the operator's machine, [posted before the record was made](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8144270998) | `ae19d4b3b2b3…` |

**The record freezes with this Casting.** A later mistake stays, and is corrected in a new record.

**Checks:** <the output of `cast.mjs` and of the acceptance steps>

**What comes next:** the Owner has [decided to open this lens](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8144856306) for artistic reasons and apart from the test. The Closing, the Sync and the Opening each come as a pull request of their own.
