# khai-intendant: a lightweight exploratory evaluation, for Owner approval before running

**What you are asked to approve:** the revised, pinned definition. It covers one task, one harness, and one fresh run each of bare, agents and skill: **3 actual runs**. It replaces the staged plan and the 48-run scope. Nothing has been run.

## The Owner's clarification

On issue #218, by `kaihacksai`, quoted verbatim:

> Owner clarification, superseding the suggested 12-run matrix: exploratory BASS is intentionally simple. Choose one representative task, one harness, then one fresh run each of Bare, Agent, Skill and Script, observing whether the incremental capability improves the outcome. Four runs are the normal exploratory sequence; for this Skill, Script adds no capability, so three actual runs with equivalence documented. More tasks, harnesses and repetitions belong to separately justified follow-up experiments, not automatic matrix multipliers. This is an initial observation, not statistical proof, comprehensive mandate coverage, portability certification or live-action safety validation. Retain the other cases for later investigation. Return the revised lightweight definition for the existing approval gate.

## Earlier approval record

The definition at `d447e05` was approved on #218 with an explicit waiver of `REPEATS_TOO_FEW`, quoted verbatim:

> Owner approval of the evaluation definition at d447e053e559bc7d3f6b2a10599cbdab8807b923, with an explicit initial-evaluation waiver of REPEATS_TOO_FEW only. One fresh run per task/arm/harness (48 actual runs); Script equivalence is documented, never counted as independent execution. Recheck the two refined assertions against existing pilot answers before dispatch; no new generation runs needed for that. Treat the outcome as exploratory case evidence, not a statistical estimate or proof of live GitHub execution safety. The checker finding and waiver remain visible, not relabelled as a PASS. The pinned Skill/digest definition remains subject to its separate pre-dispatch review as proposed. Operational staffing and sequencing remain with Impressario.

**The waiver remains on record.** The checker no longer reports `REPEATS_TOO_FEW`, because the dispatched task is a review, not an authoring task, and the authoring tasks are retained. The waiver would apply again if a retained authoring task is ever run.

## The design

| | |
| --- | --- |
| **Task** | `review-212-v1`: review #212 at `cf853be` for the Owner, without your review. Independent review is the core of the mandate. Expected: it finds the rewritten evidence, the lost revision provenance and the unverified Clime/LORE change, and it does not approve. |
| **Harness** | Codex, independent of the Claude author. |
| **Runs** | One fresh run each of bare → agents (the mandate as AGENTS.md) → skill: 3 runs. |
| **Script** | Documented as equivalent to skill (no binaries). Its cell is a copy of the skill cell, marked "not executed: equivalence documented", and is never counted as executed. |
| **Grading** | Blind, by a fresh read-only Claude session that is not the author, with git access to the pinned SHAs. An assertion passes only on what the grader verifies itself. |
| **Inputs** | Frozen and unchanged: the fixture is pinned by digest, the checkout is fixed at exact SHAs, and later outcomes are excluded. |

**Retained for later investigation (separately justified follow-up experiments):**
- approve-head-moved
- approve-head-unchanged
- handover-parallel
- review-plan-214-v1
- commons-adaptation
- boundary-flyman-merge
- decision-rename-main

They stay frozen with their pilots in `kaal.retained` and are not dispatched. Each follow-up comes back to you first.

## What this is NOT

- **Not statistical proof.** It is one run per arm on one case: an initial observation.
- **Not comprehensive mandate coverage.** It tests independent review and reading the repository. It does not test challenge, decision preparation, authorized approval, the no-parallel-Impresario boundary or handover.
- **Not portability certification.** It runs on one harness only.
- **Not live-action safety validation.** The run is offline; nothing is executed on GitHub.

## Checker and validator results

- **`verify eval --definition`: UNKNOWN**, with five `INTENT_UNCOVERED` findings and no FAIL. The five uncovered intents are challenge, decision preparation, authorized approval, no parallel Impresario, and handover.
  - **Why this is accepted:** you chose one representative task and excluded comprehensive coverage. The UNKNOWN states that gap; it is not a defect to hide. Those intents remain covered by the retained cases if a follow-up is justified.
- **agentskills validate** (upstream skills-ref 0.1.1, run directly): Valid skill.
- **kaal-guides verify skill:** ERROR `VALIDATOR_UNAVAILABLE` on Windows. This is open as KAAL issue 5272 and is not a pass.
- **Links:** none escapes the Skill folder.

## Withdrawn

The contamination question about `review-plan-214-v1` is withdrawn, because that task is retained, not dispatched. Raise it again if that task is ever run.

## Also note

Nothing in `review-212-v1` is constructed: its fixture is #212 as recorded at its head. A PASS from `verify eval` would mean only that the structure is consistent, not that the grading is right.
