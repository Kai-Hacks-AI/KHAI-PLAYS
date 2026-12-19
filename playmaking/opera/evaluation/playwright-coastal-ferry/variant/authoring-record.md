# Authoring record

| Field | Record |
| --- | --- |
| First arm | [*A Light at the Side Door*](../work/play.md) and its evidence remain at [`cfb50c6`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/commit/cfb50c6bae96fa9209888b5ce3181f53590a61a0). |
| Frozen baseline | [`ec47529`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/commit/ec475291abcd20b12b41275dec4978cd2bd42c4b), the merged PR #68 package. |
| Variant | Only staged `SKILL.md` and `references/choosing-material.md` were revised. The [staged-input manifest](staged-inputs.json) records both originals' Git blobs and digests, the variant digests, and the 19 matching staged inputs. [Owner decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/69#pullrequestreview-6423073749) |
| Dispatch | One fresh Codex sub-session, with no inherited conversation or model override, received the [exact dispatch](../commission.md) from the first session. It was given access instructions for the staged Skill and its handoff directory. The first authored Play, its evidence, the review discussion, and the assessment dimensions were outside the dispatch. |
| Timing | Dispatch was observed by 2026-12-19 10:54:34 UTC. The author confirmed handoff by 2026-12-19 10:58:39 UTC. |
| Environment | Windows x64, build 10.0.26300, Windows PowerShell 5.1.26100.10248, Node.js 24.20.0, npm 12.2.3. |
| Model identity | No exact model identifier was exposed or reported. |
| Coordinator preflight | `npm.cmd ci --ignore-scripts`, strict TypeScript checking, and the 108-test suite passed on the staged package. The installed upstream Agent Skills validator accepted the assembled Skill through its Python entry point. All 23 relative links in the two guidance files resolved, with direct links to all nine references from both. |

## Author's handoff

The [Playwright's checks](author-checks.md) are preserved from the handoff. Its first and final mixed batches both passed all 12 files. It reports no structure corrections. Before the final check it clarified Vale's departure call and what happens to anyone aboard when red comes first, added a possible offstage question at the bend, and named Neri's father in the Persona's pressure cue.

The coordinator independently checked all 12 files in one mixed batch and eight explicit type challenges. The [structural record](structural-results.json) preserves the invocations, results, link walk, file sizes and digests. Both the delivered Play and the author's log were archived byte for byte.

## Setup notes

Both authors worked in fresh conversations on a shared filesystem under the same restriction to use the staged Skill and designated handoff paths. The first author made a temporary checker copy for its own installation and tests. The second used the coordinator's already installed locked dependencies. The second author reports that the bundled tests used their normal operating-system temporary directory. These differences are recorded separately from the staged guidance change.

The two authoring outcomes are a comparison of individual runs. The checker verifies structure and the link check verifies navigation. The Workshop supplies no Performance evidence.
