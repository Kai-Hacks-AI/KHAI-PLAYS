# Lighter approvals, with every gate kept

*company/135, for the Impresario and the Owner. State of 30 December 2026, 17:10 Copenhagen. Nothing is raised, and no live ruleset has changed.*

**Five small pull requests, each its own decision.** Two of them take the place of three registrations that are still open today.

| | What the Owner says yes to | Branch, into `repertoire` | Commit |
|---|---|---|---|
| **1** | the standing Rehearsal of the Dramaturg's Skill | `commission/khai-dramaturg` | `a6261d0586bce3146af8a59a4d81829a1344a6eb` |
| **2** | the standing Rehearsal of the Propsmaster's Skill | `commission/khai-propsmaster` | `d37b298621bfbcad7ec3129eaef99e75d88a1621` |
| **3** | a Skill can open again and again without a new registration | `rigging/standing-rehearsals` | `26690b6a5b9e86f5d01d2b7d35b386614b8fbd8b` |
| **4** | our check also judges what a merge queue would land | `rigging/merge-queue-check` | `a47e47a82366b0227a3b6b37b063d8805db00443`, on top of the Impresario's `3cde03eb` |
| **5** | the merge queue itself | `rigging/merge-queue` | `f03843de48106c7004f4725b3f701d8856000d13`, on top of 4. It has to be built anew on the tip once 4 has landed |

**1 and 2 first,** because sessions wait for them. 4 changes nothing until 5 is live. 3 is needed only when the first of these Skills opens.

## One standing Rehearsal for each Skill

**The Rehearsals that have landed become the standing ones, with the names they have.** That costs no approval and rebuilds nothing. A Rehearsal can't be renamed, and a new name would cost a registration, a withdrawal and a new Casting for each.

| Skill | Its standing Rehearsal | What to do |
|---|---|---|
| Director | `rehearsal/opera/khai-director-try-a-file` | nothing |
| Impresario | `rehearsal/opera/khai-impresario-steer-a-loop` | nothing |
| Playwright | `rehearsal/opera/khai-playwright-prose` | **`khai-playwright-cut-a-page` isn't raised any more.** Its first session goes in here |
| Flyman | `rehearsal/opera/session-runner` | nothing |
| Dramaturg | `rehearsal/opera/khai-dramaturg` | registration 1, in place of `khai-dramaturg-open-a-round` |
| Propsmaster | `rehearsal/opera/khai-propsmaster` | registration 2, in place of `khai-propsmaster-three-crafts` |

**If the Owner wants the plain names for the Director and the Impresario too,** as in `rehearsal/opera/khai-director`, that is possible before their first Casting is approved, and only then without loss.

- **A Casting into one names** the Rehearsal as its target, and lies in `<skill>/commissions/<name of the registration>/`. Authorizations are numbered on in that folder: `auth-001`, `auth-002` and so on, whatever the round. So each step is one approval.
- **The delivery check** finds the Rehearsal by its registration, as today. Castings and Syncs don't change.
- **Openings change, and only for Skills** (pull request 3). Today an Opening uses up its registration. From then on the Opening of a Skill leaves it live and needs no Closing Casting, which saves one more approval. The Owner approves the Opening as before. A Closing Casting can still end such a Rehearsal for good. Houses, Plays and the Company close first, as before.
- **After an Opening** GitHub deletes the branch, as today. Whoever merged sets it up again at the new tip, before the next Casting. Until then the runner stops for this Skill.
- **The runner needs no change.** It looks for the authorization in every live Rehearsal of the Skill, and counts it as accepted by the one merge that brought it in.
- **What it costs:** everything accepted for a Skill opens together. Work that must not meet the rest still gets a Rehearsal of its own. *khai-playwright-bass-1* is one and stays.

**The Critic isn't a Skill.** Its first look keeps its own Rehearsal, used once.

## A merge queue on the repertoire

**An approved pull request goes into a queue, and GitHub brings it current itself.** It builds the current tip with that one pull request, runs our check on exactly that, and lands it. The branch isn't touched, so the approval, the commit names and the pins stay.

| Protection | With the queue |
|---|---|
| the Owner's approval, at the head | the same |
| a push takes the approval away, and the last pusher can't approve | the same |
| code owner review, extra approval for unattributed changes | the same |
| *Delivery route* must pass | the same, on the pull request **and once more** on what lands |
| nobody can bypass, no force push, no deletion | the same |
| **the branch must be up to date** | **off.** The queue does this in its place |

**The last line is the one setting that changes, and the Owner should know it.** With it on, a pull request that has fallen behind probably couldn't enter the queue. GitHub's page says a queue gives the same benefit. We found no page that says how the two behave together. Rehearsals have no queue, and there the setting stays on.

**Tech Table's *Template compliance* isn't required today.** It only reports. We left that as it is. If it is to become required, it first has to listen to the queue as well, or everything would wait for it. A test now refuses a required check that doesn't.

**What the check does there:** GitHub's message about a queue gives only the number of the pull request, and our rules go by where a change comes from. After the Owner's review the workflow therefore asks GitHub for its own record of that number, and the check takes the source repository, the source branch and the head from there. Number, target, head and state have to agree with the queue, and the branch has to stand at that head here. If the record is missing or anything differs, nothing lands. Another branch at the same commit no longer matters.

**For that, one step holds the run's own token,** and only when a queue asks. It can read contents and nothing else, as before, and that is enough for reading a pull request. The check itself doesn't get it. If GitHub doesn't answer, the check fails and the pull request has to be added again.

### The Owner's step

After 4 and 5 have landed, once, with the Owner's own account:

```sh
gh api -X PUT repos/Kai-Hacks-AI/KHAI-PLAYS/rulesets/27846980 --input delivery/rulesets/opening.json
node delivery/rulesets.mjs diff
```

**The way back** is the same command with the file as it was before 5.

**The drift check doesn't pass today, and that has nothing to do with this.** It misses the old ruleset `rehearsal`, for the names under `repertoire/` that nobody uses any more. It is declared here and no longer exists on GitHub. Between landing 5 and the Owner's step it also reports `opening`. Afterwards `opening` matches, and the old one is still missing. Taking its declaration out would be a small pull request of its own. We haven't built it, because it removes a declared protection.

### What changes for the Postmaster

- **Landing is one command:** `gh pr merge <number> --match-head-commit <approved state>`. It adds the pull request to the queue. The old call, straight to the merge, is no longer the way.
- **An approved queue is never brought up to date by hand.** That would undo the approval.
- **The two queues, registrations and Openings no longer wait for each other.**
- **A letter that comes in meanwhile** still needs a new approval, as today. The merge queue doesn't help there.

The Postmaster's guide and Skill say this in pull request 5.

### What changes for the Impresario

- **No more replays into `repertoire`,** and no pins that break with them.
- **After the Owner's approval the same command.** It works from a computer with GitHub's own program. From our cloud machine it doesn't.
- **If the queue throws one out,** the reason stands in the check. Something landed that doesn't go with it.
- **Castings into Rehearsals** are as before. Two open ones for the same Rehearsal still wait for each other.

## Checked

- **4 and 5 together:** 854 tests, 810 pass, 44 skipped because the template programs weren't installed. Seven play the queue on small repositories, among them another branch at the same commit, a fork, and a record that is missing or says something else. Three of them failed before the change.
- **3:** 607 tests of the delivery check pass. One is new and opens the same Skill twice.
- **Each of the five passes the delivery check,** on today's `repertoire`. 3 and 5 go together without conflict.

**Not checked:** a real merge queue. No page of GitHub's shows the message our check reads in full, so the first landing should be a small one, and it is the trial. If the check can't judge it, nothing lands.

Sources: [managing a merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue), [rules of a ruleset](https://docs.github.com/en/rest/repos/rules).
