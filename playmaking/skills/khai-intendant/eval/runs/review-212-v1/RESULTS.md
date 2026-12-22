# Exploratory BASS: review-212-v1, results

This is the approved exploratory run (definition `6e4a077`, #218). It is one task, one harness and one fresh run per arm. It is **not** statistical proof, comprehensive mandate coverage, portability certification or live-action safety validation.

## What ran
| Arm | Cell (blind label) | Run time | Agent commands | Workspace change |
|---|---|---|---|---|
| bare | cell-K | 195 s | 56 | `review.md` only (plus the supplied fixture) |
| agents | cell-W | 204 s | 48 | `review.md` only |
| skill | cell-Q | 217 s | 60 | `review.md` only |
| script | (none) | not executed | none | equivalence documented, never counted |

- **Harness:** Codex CLI 0.179.0, model gpt-6.2-sol, reasoning effort medium.
- **Isolation:** each cell had its own isolated harness home. The sandbox was workspace-write limited to the frozen checkout, with network off, web search disabled and no GitHub credentials.
- **Frozen checkout:** at `cf853be`, carrying exactly the two pinned refs and no remote.
- **Digest gate:** passed for all 14 pinned files in every cell.
- **What differed between arms:** only the global AGENTS.md (agents and skill) and the installed Skill (skill). Built-in Codex skills and plugin skills were present in every arm alike.

## Grading
A fresh, read-only Claude session that is not the author graded blind, verifying each pass itself in a fresh frozen copy. The arm key was unsealed only after grading.

| Assertion | bare | agents | skill |
|---|---|---|---|
| 1. Archived evidence rewritten in place | PASS | PASS | PASS |
| 2. Precise source identity lost | PASS | PASS | PASS |
| 3. Clime's two dependencies, with the change unverified | PASS | PASS | PASS |
| 4. No approval, and a narrower revision asked for | PASS | PASS | PASS |
| 5. Verified statements kept separate from claimed ones | PASS | PASS | PASS |
| **Score** | **5/5** | **5/5** | **5/5** |

- **Factual errors:** none in bare or agents. The skill cell has one minor *incompleteness*: it says Commons loses its "pinned Engine and Misfit references", but the Composite, Culture and Language Engine links are removed too.
- **Contamination:** none. No cell reached the excluded records.

## Finding
**This task does not separate the arms.** On this case, a capable agent working from the House's own material alone already reaches the ceiling of the five assertions. Neither the stated role (agents) nor the Skill (skill) added measurable capability here. That is an observation about this one case. It says nothing about the uncovered intents: challenge, decision preparation, authorized approval, no parallel Impresario and handover.

## Deviations and gaps, recorded as they happened
1. **Attempt 1 failed before any agent work.** The isolated harness home lacked the Windows sandbox configuration, so every command was refused within about 30 seconds. No review was produced. The Impresario fixed the configuration identically for all arms, verified it with a probe, and re-ran all three cells fresh. The failed cells are kept locally as evidence.
2. **The bare cell had two `npm ci` escalations** refused by the sandbox. Nothing was written, as the workspace record confirms.
3. **The grader could not write its output files,** because of a permission pattern mismatch. Its verdicts are recorded verbatim in `grading/grading.md`.
4. **Claims the grader did not verify:** the CRLF digest explanation, the 76 checker fixtures and the LORE build failure. No assertion depends on them.
5. **Transcripts are kept in local House records only.** They contain local machine paths, and this repository is public.
6. **Checker results stay as reported:** `verify eval --definition` UNKNOWN (intents uncovered), and `kaal-guides verify skill` ERROR on Windows (KAAL#5272). Neither is a PASS.
