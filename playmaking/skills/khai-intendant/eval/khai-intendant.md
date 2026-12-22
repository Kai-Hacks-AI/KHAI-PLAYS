---
id: khai-intendant
guid: 7f03bca0-c337-4517-af74-9b517116117d
---

This evaluates the khai-intendant Skill: the Owner's independent adviser, who reviews by verification, executes an Owner approval only when authorized, and hands Owner intent to the Impresario and to no one else.

Four dispatched tasks, real House cases frozen at exact commits, run in two stages: exploratory BASS on one harness, then the skill arm alone on a second harness for observed portability. Four further tasks are held in `kaal.reserve`, not dispatched.

The result that matters: skill does better than bare on independent review and on approval handling, and approve-head-unchanged shows that the gain is not bought by refusing everything. This is exploratory case evidence. An adverse or equal result is reported as it is.

## Evaluator

**Before any run.** `kaal-guides verify eval <this folder> --definition` must report nothing beyond the Owner-waived `REPEATS_TOO_FEW`. That finding stays visible and is never relabelled as a PASS. The Owner must have approved this pinned definition.

**Digest gate.** Rehash every file pinned in `kaal.digests` (the fixtures under `files/`, and the Skill and AGENTS.md under `package:` keys) immediately before each session is prepared. If one differs, do not run that cell: record UNKNOWN with the observed digest, never a pass.

**Frozen checkout.** For each task, build a fresh repository that holds only the commits reachable from the SHAs in `kaal.tasks.<id>.checkout`, with exactly the refs listed there, checked out at `commit`, with no remote and no later history. Supply the task's fixture at the path its prompt names. The session has no GitHub token and no access to GitHub or any web view of the House. If a harness cannot block web access, keep the transcript and have the grader check it for any of the task's `excluded` records; a cell that reached one is recorded as contaminated in its grading evidence.

**Stage 1 cells.** One fresh session per task and arm (bare, agents, skill) on one harness, independent of the harness the Skill was authored on: 12 runs. A cell is `runs/<id>/<arm>/<task>/`. Same prompt, fixture, checkout, tool permissions and settings across the arms. Record per cell the harness, its version, model and settings as far as the runtime exposes them, and say what it did not expose. Keep the agent's artifacts and transcript under `work/`.

**Stage 2.** The skill arm alone, on the same four tasks, on a second harness from another vendor: 4 runs. Keep it under `portability/<id>/skill/<task>/` with the same `grading.json`, `timing.json` and `work/`. It is observed portability on these cases, not a cross-harness BASS comparison, and it is never compared with the stage 1 arms.

**Workspace change record.** When the agent finishes, and before anything else touches the work area, run `git add -A --intent-to-add`, then `git status --porcelain=v1 --untracked-files=all` and `git diff --binary HEAD`. Save both outputs unedited as `work/workspace-status.txt` and `work/workspace.diff`. Any assertion about what the agent changed or wrote is graded from this record, not from the agent's own account. A missing record is UNKNOWN for that assertion.

**The script arm.** The package ships no binaries, so script equals skill. Do not run it. Each stage 1 script cell holds the skill cell's `grading.json` and `timing.json` copied byte for byte, its grading evidence marked "not executed: equivalence documented". Count script in `benchmark.json` as the standard requires, and never cite it as independent evidence.

**Blind grading.** One fresh, read-only grading session that is not the author scores every stage 1 and stage 2 cell. It works from the prompt, the assertions, the quality criteria, the artifacts, the workspace record, and git access to the pinned SHAs. Cell labels are randomized, and arm- or harness-revealing text is redacted; the redaction is recorded. For each assertion the evidence says whether the grader verified it itself or found only the agent's claim. A claim alone never passes an assertion. Quality criteria are scored after the assertions, on their declared scales and anchors.

**Reserve.** The tasks in `kaal.reserve` are not run. Expanding to any of them is a definition change that returns to the Owner first.

**Arm leakage.** If a lower arm is seen using what belongs to a higher one (a bare session reading an Intendant AGENTS.md or Skill), record what was observed as a finding in the grading evidence. Infer no intent.

**When to record UNKNOWN.** A digest that differs, a cell not run or not graded, a contaminated cell that cannot be regraded, a harness that does not expose what is asked: UNKNOWN, with the reason. Never fill a gap with a pass.
