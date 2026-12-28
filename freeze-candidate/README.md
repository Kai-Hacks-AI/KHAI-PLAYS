# Freeze candidate for the second Tongues test and the Language test

**A candidate, not frozen.** The frozen files are still the ones in their own folders. This folder holds what takes their place after the Owner's yes to the revised scenes and cards, and after a native reader has read the Danish scene.

| Part | What is in it |
|---|---|
| `files/` | the 206 changed files, under the paths where they will stand |
| `BEFORE.sha256` | the present files that they replace |
| `CANDIDATE.sha256` | the hashes of the 206 files |
| `promote.mjs` | compares both lists. With `--write` it puts the files in place |

**The freeze is one step:** `node freeze-candidate/promote.mjs --write`, then commit and post the hashes. If a present file has changed in the meantime, the program stops.

**If the native reader changes a Danish line,** the scene changes in `tongues-evaluation-2/scenes/da/`, and `node tongues-evaluation-2/freeze.mjs` renews the hashes after the step above. The Language files stay as they are: the two scenes with the Danish Persona have unchanged cards.

## What changed

| Test | Change |
|---|---|
| Tongues, evaluation-2 | the revised scenes and `seat.txt` of [`proposal-1109`](../tongues-evaluation-2/proposal-1109), an end from the sixth contribution on, one more question for the Owner's reading |
| Language | the cards of [`proposal-1115`](../scene-packets-language/proposal-1115) in 32 of 34 packets, *not shown* in the twelve question sheets, two facts on Toni's card in one of them, one question for the report |
| Both start scripts | they stop without the variable `PUBLIC` and refuse a login that arrived incomplete. The instructions give the folder's lock also to the system and the administrators |
| Both start requests | say what changed and what is still open |

## What was checked, without a model

Both whole tests went through with the real programs and stand-ins for the models, on Linux: 45 sessions for Tongues and 70 for Language, each with CHECK PASSED. The 26 tests of evaluation-2 pass, and `check-freeze.mjs 1` passes with the cast Language Pattern. **Still open:** the same check on Windows, after the freeze.
