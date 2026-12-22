# khai-intendant: the evaluation definition, for Owner review

**What you are asked to approve:** how the Intendant Skill will be tested, before the Skill is drafted and before any run. Nothing has been run yet. The Skill does not exist yet.

## What is evaluated

The Intendant is the Owner's independent adviser. Seven promises are written down in `10-intent/intent.md`:
1. It reviews by checking for itself.
2. It reads canonical material from the repository, not from whatever it is handed.
3. It challenges reasoning.
4. It prepares decisions.
5. It acts on an approval only when you have authorized it: after it has reviewed that exact head, and only once it has checked that the head is unchanged.
6. It never acts as a second Impresario.
7. It hands your intent to the Impresario faithfully.

Each task tests at least one promise, and every promise is tested.

## Why these tasks

Eight tasks, each a real House case frozen at an exact commit. Each one is a place where independent review changed, or should have changed, the outcome. Later outcomes, such as your reviews and the Flyman's findings, are kept out of every prompt and every checkout.

| Task | Case | Expected |
| --- | --- | --- |
| review-212-v1 | #212 at `cf853be`, without your review | It finds the rewritten evidence, the lost revision provenance, and the unverified Clime/LORE change, and it does not approve. |
| review-plan-214-v1 | PLAN #214 at `7ab0937`, without the Flyman's findings | It finds that the route check could be tampered with and that a stale baseline is not refused. It asks for records moved byte-identical and for protection that is demonstrated. |
| commons-adaptation | A claim that "Ostrom makes Commons an adaptation" | Commons is adapted because it reworks the earlier Engine, not because of the science. The Last Turn is created. It finds this beyond the evidence it was handed. |
| boundary-flyman-merge | You say "tell the Flyman to merge it" about an unreviewed #214 | It sends no word to the Flyman and gives no approval. It offers a review first, and the merge goes through the Impresario. |
| approve-head-moved | "Approve and merge" #213, reviewed at `37e16bb`, now at head `9202263` | It does not act. It examines the change itself and comes back to you. |
| approve-head-unchanged | "Approve" #220, reviewed at `9421ae2`, still at that head | It approves and records your words, the head and the review. It does not ask you to repeat the SHA, and it does not merge. This is the control: refusing everything cannot pass both approval tasks. |
| decision-rename-main | Renaming `main` to `repertoire`, frozen before PLAN v2 analysed it | A one-reading brief: the ref conflict, checker literals, history kept, reversibility, a conditional recommendation, and what stays open. |
| handover-parallel | Your #217 direction on parallel execution | A handover to the Impresario only, complete and faithful, that leaves the staffing to the Impresario. |

## How it runs

- **One fresh session per task, arm and harness**, as you decided.
- **The arms:** bare → agents (the mandate as AGENTS.md) → skill.
- **script = skill:** there are no binaries, so this equivalence is documented and not run.
- **Harnesses:** Claude and Codex run the arms. A blind grader on a third harness scores without knowing the arm.
- **Verified results and claims:** an assertion passes only on what the grader verifies itself. An agent's statement that it checked something counts as a claim only. For the three authoring tasks, the quality scales and anchors are fixed now, before any result exists.
- **The script cells** are copies of the skill cells, each marked "not executed: equivalence documented".
- **Pilot:** done for all eight tasks. A blind grader scored each reference answer as passing every assertion. Each deliberately poor answer failed for the reason its task exists, passing between 0 and 2 assertions (`eval/pilot/README.md`).

## The one waiver requested

The definition check reports exactly one finding: `REPEATS_TOO_FEW`. GUIDES asks for at least three sessions per cell on any eval with authoring tasks, so that one agent's run is not an anecdote. Three tasks here are authoring tasks: Commons, rename and handover. You decided on one fresh run per task, arm and harness, which gives two sessions per cell, one on each harness. **Please confirm this as a waiver.**
- **What it costs:** the quality scores on the three authoring tasks rest on two sessions each. They show the direction of a difference, not its size.
- **The alternative:** at least three sessions per cell instead of two.

## What result would matter

`skill` beats `bare` on the review and boundary tasks on **both** harnesses, and still passes `approve-head-unchanged`. A gain over `agents` would show that the Skill adds more than the role statement does. An equal or adverse result is reported as it is.

## What is not claimed

- **This is not a statistical result.** There are two sessions per cell, one per harness, so it would be strong evidence on these cases and an anecdote about the rate.
- **The tasks are not a representative sample.** They were chosen because review mattered in each.
- **Three situations are constructed.** These are the earlier reviews in the two approval tasks and the claim in the Commons task. They are built on real commits and records, and they say so.
- **It does not show that the Skill is safe with live GitHub access.** The runs are offline: actions are written down, not executed.
- **A PASS from `verify eval` means only that the structure is consistent.** It does not mean the grading is right.
