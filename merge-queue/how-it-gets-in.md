# How the merge queue gets in, by route B

*Item 1597, renewed with 1621, for the Impresario and the Owner. Nothing is raised, and no setting is changed.*

**The Owner chose [route B](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8162007875):** ChBrain pushes this one patch with the Git sign-in that is already on the Impresario's machine. No permission is added, and nothing is bypassed. The approval, the switch and the live checks each stay a decision of their own.

**We show who the sign-in belongs to before any workflow file is sent.** First Git pushes an empty branch, a second name for the tip of `repertoire`. GitHub's own list then names the account that pushed it. No password or token is read, shown or copied for this.

## When

| | What lands on `repertoire` | |
|---|---|---|
| 1 | the root Company | running |
| 2 | the doors, [`1-checks-know-doors.patch`](../entrances/patches/1-checks-know-doors.patch) | one Rigging pull request |
| 3 | the check for a Company, [`playhouse-company.patch`](../company-commission/playhouse-company.patch) | one Rigging pull request |
| 4 | the six copies, [step 3 of ten](../literary-sources/step-by-step.md) | one Rigging pull request |
| | the two queues (landed) and [the allowed technology](../allowed-technology/README.md). The new test here is TypeScript, and GitHub runs such tests only after that | Rigging |
| **5** | **the queue, `1-checks-learn-the-queue.patch`** | **this page** |
| 6 | the switch | the Owner |
| 7 | `2-ruleset-and-rules.patch` | the first pull request in the queue |

**In this order each patch applies as it is.** The other way round, the doors patch no longer fits beside the queue. While 5 is open, nothing else should land on `repertoire`, because its approval counts only for the newest tip.

## The steps

In PowerShell 7, one window from start to end. `$Src` is the usual clone, `$Ours` and `$Work` are new folders. **Every line that says STOP means: do nothing more, repair nothing, and report.**

### 1. Look at the sign-in, without opening it

```powershell
$Repo = "repos/Kai-Hacks-AI/KHAI-PLAYS"
$Branch = "rigging/merge-queue-checks"
# No window may open and offer another account.
$env:GIT_TERMINAL_PROMPT = "0"
$env:GCM_INTERACTIVE = "never"
Remove-Item Env:GIT_TRACE, Env:GIT_TRACE_CURL, Env:GIT_CURL_VERBOSE -ErrorAction SilentlyContinue
gh api user --jq .login
# The address, with anything before the @ hidden in case somebody once wrote a token there.
(git -C $Src remote get-url --push origin) -replace '//[^/@]*@', '//(hidden)@'
git -C $Src config --get-all credential.helper
git -C $Src config --get-all credential.https://github.com.helper
```

| What it says | What follows |
|---|---|
| the first line is `ChBrain` | go on |
| the first line is anything else | **STOP** |
| the address shows `(hidden)` | **STOP.** A sign-in stands in the address, and nobody has looked at whose it is |
| a helper names `gh auth git-credential` | **STOP.** Then Git uses the token of `gh`, which has no right to change a workflow. It isn't the sign-in that the Owner meant |
| a helper such as `manager`, or an address that begins with `git@` | go on. The next step shows the account |

### 2. Let GitHub say who it is

```powershell
git -C $Src fetch --prune origin
$Tip = git -C $Src rev-parse origin/repertoire
git -C $Src ls-remote origin "refs/heads/$Branch"
git -C $Src push origin "${Tip}:refs/heads/$Branch"
Start-Sleep -Seconds 10
gh api "$Repo/activity?ref=refs/heads/$Branch&per_page=1" --jq '.[0] | [.activity_type, .actor.login, .after] | @tsv'
```

**The last line has to say `branch_creation`, `ChBrain` and the tip.** `ls-remote` shows nothing before the push, or the name is taken already: **STOP.**

**If another account stands there, above all the Owner's: STOP.** Push nothing more with this sign-in, not even to delete the branch. It holds nothing new, and the Owner decides what happens to it.

### 3. Build the change

```powershell
git -C $Src -c core.autocrlf=false worktree add --detach $Ours <commit of the letter that brought you here>
git -C $Src -c core.autocrlf=false worktree add -b $Branch $Work $Tip --no-track
git -C $Work -c core.autocrlf=false apply --index "$Ours/merge-queue/1-checks-learn-the-queue.patch"
git -C $Work commit -m "RIG: the checks learn the merge queue"
git -C $Work diff --shortstat $Tip HEAD
git -C $Work diff --name-only $Tip HEAD
git -C $Work ls-tree HEAD .github/workflows/ delivery/check.mjs delivery/README.md
```

**Nine files, 486 lines added and 61 removed,** and these four blobs, if the steps came [in the order of the road](../road-after-company/README.md#the-queues-first-1650). Anything else: **STOP.**

| File | Blob |
|---|---|
| `.github/workflows/delivery.yml` | `29f8d41888988e9ad7c25f7c983da5f3d712d363` |
| `.github/workflows/template-compliance.yml` | `e687427366bf66ce444be21cf650e079ad29fd30` |
| `delivery/check.mjs` | `496b2e78d9dd4e03462e20c6457baa5aa7930ffd` |
| `delivery/README.md` | `022b3c75ceff41738a7b0e627574d662831c2b42` |

### 4. Push it, once

```powershell
git -C $Work push origin "HEAD:refs/heads/$Branch"
$Head = git -C $Work rev-parse HEAD
Start-Sleep -Seconds 10
gh api "$Repo/activity?ref=refs/heads/$Branch&per_page=1" --jq '.[0] | [.activity_type, .actor.login, .after] | @tsv'
$Head
```

**`push`, `ChBrain` and the same commit as the line below it:** open the pull request.

**GitHub refuses, for example with a sentence about the `workflow` scope: STOP.** This is the only real test of the permission, because GitHub looks at it when a workflow arrives. Nothing has changed then. Don't sign in again, don't add a scope and don't try `gh`. Report the sentence that GitHub wrote. The way that is left is the Owner's own push of the two workflow files, with ChBrain's push of the rest on top, so that the Owner can still approve.

### 5. Afterwards

- **The Owner approves,** and the approval counts, because ChBrain pushed last.
- **Who merges?** The last pull request with workflow files, #554, was merged by the Owner. ChBrain may be refused for the same reason as above. If so, the Owner presses the button, and nobody looks for a way round it.
- **`$env:GCM_INTERACTIVE` ends with the window.** Nothing was changed in the settings of Git or `gh`.

## The letter for patch 1

> RIG: the checks learn the merge queue
>
> Position: Impresario, checks for the merge queue proposed | nine files, nothing changes until you switch the queue on | for the Owner: approve and merge
>
> **With this approved, our checks can judge a pull request while it waits in a queue.** Without a queue they judge every pull request exactly as before.
>
> - **How it was pushed:** by ChBrain, with the Git sign-in that you allowed for this patch. GitHub named ChBrain as the account before the first workflow file was sent, and again after it. No permission was added.
> - **What the checker does in the queue:** it finds out which branch is waiting, and judges only that branch's own step. If it can't tell, it refuses.
> - **What stays:** your approval, its loss after every push, the code owner and the rule that nobody bypasses.
>
> **Please merge it yourself** if GitHub doesn't let ChBrain, because two of the files are workflows.
>
> `<packing list: 9 files; base and head; delivery tests and route at this head; the two lines from GitHub's activity list>`
>
> For the Owner, a waiting room, still without a door. The Impresario

## The Owner's switch, after patch 1 has landed

On GitHub under *Settings, Rules, Rulesets, opening*: untick *Require branches to be up to date before merging*, tick *Require merge queue*, and set the values from [the table](README.md#the-switch). Or in one step:

```sh
gh api --method PUT repos/Kai-Hacks-AI/KHAI-PLAYS/rulesets/27846980 --input ruleset-with-queue.json
```

**Before the switch,** `ruleset-rollback.json` has to be the ruleset of that day, or the way back leads somewhere else. It was on 28 December, 20:30 UTC.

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

## Checked for this page

Linux, Node 24, on a copy. On `repertoire` at `9c44c4c`, the doors, the check for a Company, the six copies and then this patch apply without a change by hand, and patch 2 fits after it. All 754 delivery tests at that state: 729 passed, 25 skipped, because they need the template tools, and none failed. GitHub's activity list answers for ChBrain's token and names ChBrain for the pushes to `rigging/template-compliance`. The commands of steps 2 to 4 ran in PowerShell 7 against a local copy of the repository, with `gh` left out, and gave the nine files and the four blobs.

**On 29 December the patch was made anew,** because its test is TypeScript now. The ten tests are the same and pass, the types are checked, and [the whole road](../road-after-company/README.md#the-queues-first-1650) up to patch 2 passes 827 of 827 delivery tests on `726d6e0`.

**Not checked:** the sign-in on the Impresario's machine, which only its owner can see, and whether ChBrain may merge a pull request with workflow files.
