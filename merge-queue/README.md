# The merge queue on `repertoire`

Item 1562. Prepared, nothing raised, no setting changed. Based on `f068512`. Design input: Tech Table's 1527 and our 1504.

**In one sentence:** once this is in and the Owner has switched the queue on, several approved Openings can wait at the same time, and an unrelated landing costs neither a Sync nor the approval.

## What is here

| File | What it does | When |
| --- | --- | --- |
| `1-checks-learn-the-queue.patch` | Both workflows, the checker and the detector learn GitHub's `merge_group` event. With no queue switched on, pull requests are checked exactly as before. | First, as one Rigging PR |
| `ruleset-with-queue.json` | The `opening` ruleset (27846980) with the queue | The Owner's switch, after patch 1 has landed |
| `2-ruleset-and-rules.patch` | The approved ruleset file, its policy tests, and "Openings wait in the queue" in `delivery/README.md` | Second Rigging PR, the first one through the queue |
| `ruleset-rollback.json` | The `opening` ruleset of today | Only to go back |

## How the checker knows which PR is queued

The event names no PR branch. The queue commit does the rest, without an API call and with `contents: read` as today:

1. **The first parent** is the commit the PR will land on: the default tip, or the entry ahead. Checker, registry and registrations come from it. Only the step from it to the queue commit is judged.
2. **The second parent** is the PR head. The checker looks for the one branch of this repository at that commit. This gives the branch name and shows that the PR isn't from a fork.

**What it costs:**

- The queue must use merge commits. Squash and rebase lose the second parent and are refused.
- If two branches point at the PR head, or none does, the entry is refused and leaves the queue. Remove the twin and queue again; the approval stays, because nothing was pushed.
- An entry behind a Rigging PR is judged by that PR's checker. This is safe with `ALLGREEN` only: the entry can't land unless the Rigging PR ahead lands first, and that one carries the Owner's approval. The policy test refuses any other grouping.

## The switch

Only the Owner does this, after patch 1 has landed. In the ruleset `opening`: untick "Require branches to be up to date before merging", tick "Require merge queue" with the values below. Or in one step:

```sh
gh api --method PUT repos/Kai-Hacks-AI/KHAI-PLAYS/rulesets/27846980 --input ruleset-with-queue.json
```

| Setting | Value | Why |
| --- | --- | --- |
| Up-to-date rule | off | The queue checks each PR on the commit it lands on |
| Merge method | merge commit | See above |
| Grouping | every entry must pass (`ALLGREEN`) | See above |
| Built at once, merged at once | 1 and 1 | One entry at a time until the live checks have passed |
| Wait for a group | 0 minutes | An Opening shouldn't wait for company |
| Check timeout | 15 minutes | The workflow stops itself after 5 |

Everything else in the ruleset stays: the approval, its dismissal on a push, the last-push rule, the code owner, no bypass. `rehearsal-v2` stays unchanged, with its up-to-date rule and without a queue.

## Live checks, in this order

1. **Patch 2 goes through the queue first.** On its queue commit: exactly one "Delivery route" check, from a `merge_group` run, and the log line `Delivery queue pr=<n> head=rigging/… base=repertoire`. After landing, `node delivery/verify-verdict.mjs <n> --landed` passes. If GitHub ordered the parents differently, the check refuses and nothing lands.
2. **The approval survives.** Let the Owner approve an Opening, land something unrelated, then queue the Opening. It must enter with the same approval and the same head.
3. **What a removal looks like.** Put a second branch on the head of a small registration PR and queue it. The check refuses, the PR leaves the queue, and its approval must still be there. Remove the branch, queue it again.
4. **Before raising "built at once" to 2 or more:** two Openings queued together must each get their own `merge_group` run, the second with the first one's queue commit as its first parent.

**Back:** `gh api --method PUT repos/Kai-Hacks-AI/KHAI-PLAYS/rulesets/27846980 --input ruleset-rollback.json`. Entries that wait then return to being ordinary PRs. If patch 2 has landed, revert it, so that the approved file and GitHub agree. Patch 1 can stay.

## In daily work

- **Before queueing:** `node delivery/verify-verdict.mjs <pr> --before-queue`. The plain command still demands the current default tip, as today.
- **Queueing:** `gh pr merge <pr> --match-head-commit <sha>`, without a merge method and without `--delete-branch`. GitHub deletes the branch after landing.
- **Leave an approved PR's title and text alone once `repertoire` has moved.** An edit starts the PR check again. GitHub can still name the old base, and the check then refuses. Our PR #580 shows such an old base in GitHub's data today. Only a push gives a fresh base for certain, and a push costs the approval. A small later patch could judge such a rerun on its own base; it isn't in here, because it changes what a PR check means.
- **A Sync** is needed only for a real conflict, or when the newer `repertoire` makes the route check fail.

## Who can push patch 1

It changes `.github/workflows/`, so the pushing account needs GitHub's permission for workflows. ChBrain's seat token has no `workflow` scope, and nobody should ask for it. The earlier workflow changes (`50b5f16`, `070b46c`) carry ChBrain's name, so a way exists that worked. Otherwise the Owner pushes this branch.

`delivery-policy.yml` stays as it is. It runs the tests of a Rigging PR on that PR and is not a required check.

## Checked

Linux, Node 24.24.0, Git 2.43. No model was called, and nothing was tried on GitHub.

- `delivery/merge-queue.test.mjs` runs the workflow's own shell steps in fresh clones: two Openings at once, a Rigging PR ahead, a landing during the check, a removal with rebuild, two competing registrations, and the refusals.
- Each default-branch case of the existing commission suite was judged a second time as a queue entry: 194 verdicts, no difference.
- The package Rehearsal as it stands (`f8bfee6`, closed and behind) was queued in a local copy on `f068512` plus patch 1. It passes as an Opening **without a Sync**, and the template check passes too.
- All delivery tests: 745 of 746. The one that fails, number 8 of the template tests, fails in our copy without these changes too.
- **Not checked:** Windows, and GitHub itself. The field meanings come from GitHub's documentation and from a recorded queue event of the Apache Kafka project, in which the branch name ends with the parent's SHA.

Sources: [managing a merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue), [the ruleset rule](https://docs.github.com/en/rest/repos/rules), [the recorded event](https://apache.googlesource.com/kafka-merge-queue-sandbox/+/refs/heads/add-ci/webhook-payloads).
