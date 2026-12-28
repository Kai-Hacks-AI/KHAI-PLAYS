# How the merge queue gets in

*Item 1597, for the Impresario and the Owner. Nothing is raised, and no setting is changed.*

**We propose: the Owner pushes one small commit with the two workflow files, and ChBrain pushes the rest on top of it.** Then no seat needs a new permission, and the Owner can still approve the pull request.

## Why it has to be two pushes

- **GitHub lets a token change a workflow file only if it has the `workflow` scope.** ChBrain's token doesn't have it, and the standing rule says that it isn't asked for.
- **The patch can't avoid these files.** A check runs for the queue only if its workflow names the event `merge_group`, and workflows live in `.github/workflows/`. A new file there needs the same scope.
- **If the Owner pushed everything, the Owner couldn't approve it.** The ruleset asks for an approval by somebody other than the last one who pushed, and only the Owner is a code owner of `/delivery/` and `/.github/`. With ChBrain's push on top, the Owner approves as always.
- **ChBrain's push on top is allowed.** GitHub's documentation says that a workflow file ["can be committed without this scope if the same file (with both the same path and contents) exists on another branch in the same repository"](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps). Here it is already on the same branch.

## How `50b5f16` was pushed

**ChBrain's account pushed it.** GitHub's activity list shows ChBrain for all three pushes to `rigging/template-compliance` that changed a workflow, from 27 December 22:44 to 28 December 08:04 UTC. The Owner's account did not push there. So the Git on the Impresario's machine sent something with more rights than the token of `gh`, for example an SSH key or a sign-in stored in Windows. GitHub doesn't show which.

**That way probably still works, and we don't recommend it without a word from the Owner.** It would use a right that the rule tells the seats not to ask for. If the Owner says that this sign-in may push workflow files, both pushes below can be ChBrain's.

| | Who pushes the workflow files | New permission | Can the Owner approve? |
|---|---|---|---|
| **A, recommended** | the Owner, one commit | none | yes |
| **B** | ChBrain, with the sign-in that pushed `50b5f16` | none, but it needs the Owner's word | yes |
| **C** | the Owner, everything | none | **no** |

## When

**After the doors patch, the check for a Company and the patch for the six copies.** In that order everything applies as it is. The other way round, the doors patch no longer fits beside the queue. Between the two pushes nothing else has to wait.

## The two pushes

In PowerShell 7. `$Src` is a clone, `$Ours` and `$Work` are new folders.

**1. The Owner,** signed in to Git with the Owner's account:

```powershell
git -C $Src fetch --prune origin
git -C $Src -c core.autocrlf=false worktree add --detach $Ours <commit of the letter that brought you here>
git -C $Src -c core.autocrlf=false worktree add -b rigging/merge-queue-checks $Work origin/repertoire --no-track
$Patch = "$Ours/merge-queue/1-checks-learn-the-queue.patch"
git -C $Work -c core.autocrlf=false apply --index --include=".github/*" $Patch
git -C $Work commit -m "RIG: both workflows listen to the merge queue"
git -C $Work ls-tree HEAD .github/workflows/
git -C $Work push origin rigging/merge-queue-checks
```

| File | Blob |
|---|---|
| `.github/workflows/delivery.yml` | `29f8d41888988e9ad7c25f7c983da5f3d712d363` |
| `.github/workflows/template-compliance.yml` | `e687427366bf66ce444be21cf650e079ad29fd30` |

**2. ChBrain,** on top of it, in folders of its own:

```powershell
git -C $Src fetch --prune origin
git -C $Src -c core.autocrlf=false worktree add --detach $Ours <commit of the letter that brought you here>
git -C $Src -c core.autocrlf=false worktree add -b rigging/merge-queue-checks $Work origin/rigging/merge-queue-checks --no-track
$Patch = "$Ours/merge-queue/1-checks-learn-the-queue.patch"
git -C $Work -c core.autocrlf=false apply --index --exclude=".github/*" $Patch
git -C $Work commit -m "RIG: the checks learn the merge queue"
git -C $Work diff --stat origin/repertoire HEAD
git -C $Work push origin rigging/merge-queue-checks
```

The last command but one lists 9 files with 480 lines added and 61 removed. Only then is the pull request opened.

## The letter for patch 1

> RIG: the checks learn the merge queue
>
> Position: Impresario, checks for the merge queue proposed | nine files, nothing changes until you switch the queue on | for the Owner: approve
>
> **With this approved, our checks can judge a pull request while it waits in a queue.** Without a queue they judge every pull request exactly as before.
>
> - **You pushed the two workflow files yourself,** because no seat has the right to. Everything on top is ChBrain's, so your approval counts.
> - **What the checker does in the queue:** it finds out which branch is waiting, and judges only that branch's own step. If it can't tell, it refuses.
> - **What stays:** your approval, its loss after every push, the code owner and the rule that nobody bypasses.
>
> `<packing list: 9 files; base and head; delivery tests and route at this head>`
>
> For the Owner, a waiting room, still without a door. The Impresario

## The Owner's switch, after patch 1 has landed

On GitHub under *Settings, Rules, Rulesets, opening*: untick *Require branches to be up to date before merging*, tick *Require merge queue*, and set the values from [the table](README.md#the-switch). Or in one step:

```sh
gh api --method PUT repos/Kai-Hacks-AI/KHAI-PLAYS/rulesets/27846980 --input ruleset-with-queue.json
```

**The way back** is the same command with `ruleset-rollback.json`.

## What the first pull request in the queue proves

Patch 2 brings the approved ruleset into the repository, and it is the first to go through the queue. Its landing answers four questions that no trial on our side can:

| Question | It is answered when |
|---|---|
| Does GitHub start our required check for the queue? | the queue commit has exactly one *Delivery route*, from a `merge_group` run |
| Does the checker find the right branch? | the log says `Delivery queue pr=<n> head=rigging/… base=repertoire` |
| Does GitHub build the queue commit as we expect, with `repertoire` first and the pull request second? | the check passes. If the order were different, it would refuse, and nothing would land |
| Does our own check after the landing agree? | `node delivery/verify-verdict.mjs <n> --landed` passes |

**What it doesn't prove:** that an approval survives somebody else's landing. That is [the second live check](README.md#live-checks-in-this-order), and it is the reason for the queue. If the first pull request gets stuck, the Owner switches back, and nothing is lost.
