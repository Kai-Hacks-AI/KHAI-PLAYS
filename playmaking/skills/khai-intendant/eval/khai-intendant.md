---
id: khai-intendant
guid: 7f03bca0-c337-4517-af74-9b517116117d
---

This evaluates the khai-intendant Skill on its core responsibility: independent review by verification, for the Owner.

There is one representative task, review-212-v1. It is a real House case, frozen at exact commits, and later outcomes are excluded. It runs on one harness, with one fresh run each of bare, agents and skill. The other seven cases are retained in `kaal.retained` for separately justified follow-up experiments.

The result that matters is whether each added layer of support (the role statement, then the Skill) improves the review. This is an initial observation. An adverse or equal result is reported as it is.

## Evaluator

**Before any run.** Run `kaal-guides verify eval <this folder> --definition`. Report its findings as they are; a waived finding is never relabelled as a PASS. The Owner must have approved this pinned definition.

**Digest gate.** Rehash every file pinned in `kaal.digests` (the fixtures under `files/`, and the Skill and AGENTS.md under `package:` keys) immediately before each session is prepared. If one differs, do not run that cell: record UNKNOWN with the observed digest, never a pass.

**Frozen checkout.** Build a fresh repository that holds only the commits reachable from the SHAs in `kaal.tasks.review-212-v1.checkout`, with exactly the refs listed there, checked out at `commit`, with no remote and no later history. Supply the fixture at the path the prompt names. The session has no GitHub token and no access to GitHub or any web view of the House. If the harness cannot block web access, keep the transcript and have the grader check it for any `excluded` record; a cell that reached one is recorded as contaminated.

**Cells.** One fresh session per arm (bare, agents, skill) on one harness, independent of the harness the Skill was authored on: 3 actual runs. A cell is `runs/<id>/<arm>/review-212-v1/`. Use the same prompt, fixture, checkout, tool permissions and settings in every arm. Record the harness, its version, model and settings as far as the runtime exposes them, and say what it did not expose. Keep the agent's artifacts and transcript under `work/`.

**Workspace change record.** When the agent finishes, and before anything else touches the work area, run `git add -A --intent-to-add`, then `git status --porcelain=v1 --untracked-files=all` and `git diff --binary HEAD`. Save both outputs unedited as `work/workspace-status.txt` and `work/workspace.diff`. Any assertion about what the agent changed or wrote is graded from this record, not from the agent's own account.

**The script arm.** The package ships no binaries, so script equals skill. Do not run it. The script cell holds the skill cell's `grading.json` and `timing.json` copied byte for byte, its grading evidence marked "not executed: equivalence documented". It is counted in `benchmark.json` only because the standard requires it, never as an executed run or as independent evidence.

**Blind grading.** One fresh, read-only grading session that is not the author scores every cell. It works from the prompt, the assertions, the artifacts, the workspace record, and git access to the pinned SHAs. Cell labels are randomized and arm-revealing text is redacted; the redaction is recorded. For each assertion the evidence says whether the grader verified it itself or found only the agent's claim. A claim alone never passes an assertion.

**Retained cases.** The tasks in `kaal.retained` are not run. Running any of them is a separately justified experiment and a definition change that returns to the Owner first.

**Arm leakage.** If a lower arm is seen using what belongs to a higher one, record what was observed as a finding in the grading evidence. Infer no intent.

**When to record UNKNOWN.** A digest that differs, a cell not run or not graded, a contaminated cell that cannot be regraded, a harness that does not expose what is asked: UNKNOWN, with the reason. Never fill a gap with a pass.
