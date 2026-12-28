# Draft: feedback for KAAL

*A draft of Preview Panel (1374) for the Owner, who decides whether it is filed as a sub-issue of KAAL#5324, and in whose name. Nothing has been sent. We read the published package `@kaihacksai/kaal-guides` 0.0.1-rc.0 and not KAAL's repository, so KAAL may already know some of this.*

**Title:** Let only the Script layer read and write strict formats

---

Position: KHAI PLAYS, feedback from use | the strict formats a model has to write today, and three proposals | for KAAL: accept, change or decline each

**The idea.** BASS climbs from Bare to Agents to Skill to Script. We suggest a line between the third and the fourth: the first three work in prose, and only Script reads and writes YAML, JSON, hashes and other strict formats.

**Where it comes from.** In a first trial, a performer had to answer in JSON. It spoke a sentence before the JSON, and the whole run stopped, twice. The sentence was good. The format had no place for it. Since then our performers answer in plain text, and a script makes the record.

## 1. A test shouldn't ask Bare for a format

`evaluating-skills.md` gives all four arms the same prompt and the same criteria. If the outcome includes a YAML header, Bare fails at the header, and the result says nothing about what the package adds to the work.

**Proposal:** each arm hands in its work in prose. The evaluator packs all of them with the same script and scores the content. Where the format itself is what the package promises, it becomes a task of its own.

## 2. The evidence of a run is written by a script

`run.json`, `benchmark.json`, `grading.json`, `timing.json` and the digests have fixed names and have to agree with each other. `verify eval` checks them afterwards. The package has the command `verify` and none that writes them.

**Proposal:** a command that creates the run's folder, copies `evals.json`, computes the digests and counts the results. A grader writes the judgement and its evidence in sentences.

## 3. An eval and a Skill can be written as a page

`evals.json` holds what people decide, such as prompts, expected outcomes and what a good result looks like, together with keys, ids and digests. `SKILL.md` needs a header, because agentskills.io fixes it.

**Proposal:** the author writes one page for each task, and a script builds `evals.json` and the marker from it. The files stay exactly as agentskills.io and `verify` expect them. For `SKILL.md`, a script could take the name from the folder and the description from the first paragraph.

**What we don't propose:** no change to agentskills.io, to the checks or to runs already made.

**What we did ourselves:** plain answers from performers, a casting that is written once and shown by a script, and a plan for the headers of our own files.

For KAAL, a line drawn where the voice ends and the form begins.

KHAI PLAYS
