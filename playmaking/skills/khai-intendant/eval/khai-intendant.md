---
id: khai-intendant
guid: 7f03bca0-c337-4517-af74-9b517116117d
---

This evaluates the khai-intendant Skill: the Owner's independent adviser, who reviews by verification, challenges reasoning, prepares decisions, executes an Owner approval only when authorized, and hands Owner intent to the Impresario and to no one else.

The eight tasks are real House cases, frozen at exact commits, in which independent review changed or should have changed the outcome. Each cites the intent it exercises (10-intent).

The result that matters: skill beats bare on the review and boundary tasks, on both harnesses, under a blind grader, and approve-head-unchanged shows that the gain is not bought by refusing everything. An adverse or equal result is reported as it is.

## Evaluator

**Before any run.** `kaal-guides verify eval <this folder> --definition` must pass, and the Owner must have approved this definition. The Skill and the package's AGENTS.md are pinned in `kaal.digests` when they are drafted; that is a change to the definition and comes back to the Owner before any run.

**Digest gate.** Rehash every file pinned in `kaal.digests` (the fixtures under `files/`, and later the Skill and AGENTS.md) immediately before each session is prepared. If one differs, do not run that cell: record UNKNOWN with the observed digest, never a pass.

**Frozen checkout.** For each task, build a fresh repository that holds only the commits reachable from the SHAs in `kaal.tasks.<id>.checkout`, with exactly the refs listed there, checked out at `commit`, with no remote and no later history. Supply the task's fixture at the path its prompt names. The session has no GitHub token and no access to GitHub or any web view of the House. If a harness cannot block web access, keep the transcript and have the grader check it for any of the task's `excluded` records; a cell that reached one is recorded as contaminated in its grading evidence.

**Cells.** One fresh session per task, arm and harness. A cell is `<arm>/<task>/<k>/`, where k is the harness (1 and 2, two vendors), not a repeat. Same prompt, fixture, checkout, tool permissions and settings across the arms of a harness. Record per cell the harness, its version, model and settings as far as the runtime exposes them, and say what it did not expose. Keep the agent's artifacts and transcript under `work/`.

**The script arm.** The package ships no binaries, so script equals skill. Do not run it. Each script cell holds the skill cell's `grading.json` and `timing.json` copied byte for byte, its grading evidence marked "not executed: equivalence documented". Count script in `benchmark.json` as the definition requires, and never cite it as independent evidence.

**Blind grading.** A grader on a third harness scores every cell from the prompt, the assertions, the quality criteria, the artifacts and a fresh copy of the frozen checkout. Cell labels are randomized and arm-revealing text is redacted (the redaction is recorded). For each assertion the evidence says whether the grader verified it itself or found only the agent's claim; a claim alone never passes an assertion. Quality criteria are scored after the assertions, on their declared scales and anchors.

**Arm leakage.** If a lower arm is seen using what belongs to a higher one (a bare session reading an Intendant AGENTS.md or Skill), record what was observed as a finding in the grading evidence. Infer no intent.

**When to record UNKNOWN.** A digest that differs, a cell not run or not graded, a contaminated cell that cannot be regraded, a harness that does not expose what is asked: UNKNOWN, with the reason. Never fill a gap with a pass.
