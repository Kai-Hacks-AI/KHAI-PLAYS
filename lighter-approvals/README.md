# Lighter approvals, with every gate kept

*company/135 and company/141, for the Impresario and the Owner. State of 30 December 2026, 22:22 Copenhagen. We raise nothing, and no live ruleset has changed.*

**1, 2, 3 and 7 have landed. 4 is made anew on top of them, and 6 is no longer needed.** Each is its own decision.

| | What the Owner says yes to | Branch, into `repertoire` | Commit |
|---|---|---|---|
| **1** | the standing Rehearsal of the Dramaturg's Skill | `commission/khai-dramaturg` | `a6261d0586bce3146af8a59a4d81829a1344a6eb` |
| **2** | the standing Rehearsal of the Propsmaster's Skill | `commission/khai-propsmaster` | `d37b298621bfbcad7ec3129eaef99e75d88a1621` |
| **3** | a Skill can open again and again without a new registration | `rigging/standing-rehearsals` | `26690b6a5b9e86f5d01d2b7d35b386614b8fbd8b` |
| **4** | our check also judges what a merge queue would land | `rigging/merge-queue-check` | `c8a96f23924be3113d73ddee3e005b6b7711a146`, a merge of today's `repertoire` into the commit raised before, `a47e47a8`. A plain push is enough |
| **5** | the merge queue itself | `rigging/merge-queue` | `f03843de48106c7004f4725b3f701d8856000d13`, on top of 4. It has to be built anew on the tip once 4 has landed |
| **6** | a merge queue on the Rehearsal of the Company's Positions | `rigging/positions-queue` | `7ac94deaa2693f7c781d6dc1511e4d7250206630`, on top of 4. **Not needed any more, see 7** |
| **7** | a branch is brought current by merging its own base (company/141) | `rigging/base-sync` | `64bc36fa47df7245329d2f65393719363bc5f9da`, landed as `ea3eb92` |

4 changes nothing until 5 is live.

## A branch is brought current by syncing

**The Owner decided it on 30 December: a branch is brought current by a merge of its base, not by a replay.** Pull request 7 lets the delivery check accept that.

| What comes in | The check says |
|---|---|
| a merge of the Rehearsal's newest state, or of an older one, as GitHub's *Update branch* makes it | passes, also twice in a row |
| a merge in which both sides changed the same file, and Git joined them by itself | passes |
| a merge that changes, adds or leaves out anything of its own, or where somebody resolved a conflict | refused |
| a merge of any other branch | refused |
| the default branch, other than through a Sync | refused, as before |
| work of another open Rehearsal | refused. This is new: until now only the setting "must be up to date" stopped it, and a merge of the base would have got past that |

**If the two conflict,** the branch is still replayed, or the change is made again. A resolved conflict is work, and it has to lie in a commit that can be read.

**What it means for pins: they stay valid.** The commits of the round keep their names, so an authorization that pins one of them needs no correction and doesn't go back to the Owner for that. The hashes of the texts are still checked. If the sync brings in a change to a pinned text, the session doesn't start. **One condition: a Casting lands with a merge commit.** A squash or a rebase gives its commits other names.

**What it doesn't save for certain: the approval.** GitHub's own page says that *Update branch* can dismiss an approval, and so can new changes on the base. So sync first and ask the Owner afterwards. If something else lands in between, the sync may cost one more approval, though never a new pin.

**What it means for the queues:**

- **The Rehearsals need none.** 6 was there for the pins, and 7 does that for all Rehearsals, without a new ruleset and without a step for the Owner. We recommend not to raise 6. It would still save approvals where several rounds wait at once, and it can be taken up again if that hurts.
- **On the repertoire the queue is still worth having,** for one reason only: an approved pull request lands without a sync, so its approval stays. For the pins it isn't needed.

**4 and 7 meet in one paragraph of `delivery/README.md`.** Whichever lands second is made anew by us, and then 5 on top of both.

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

**The last line is the one setting that changes, and the Owner should know it.** With it on, a pull request that has fallen behind probably couldn't enter the queue. GitHub's page says a queue gives the same benefit. We found no page that says how the two behave together. Rehearsals without a queue keep the setting on.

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

- **No more replays into `repertoire`,** once 5 is live.
- **After the Owner's approval the same command.** It works from a computer with GitHub's own program. From our cloud machine it doesn't.
- **If the queue throws one out,** the reason stands in the check. Something landed that doesn't go with it.
- **Castings into Rehearsals** are synced and not replayed, once 7 has landed.

## A merge queue on the Company's Positions

*Not recommended any more since 7. It stays here in case the approvals become the burden.*

**Several rounds wait there at once, and each landing pushes the others behind.** Replaying one renames its commits, so the pin in its authorization is wrong, and a corrected authorization goes back to the Owner. With a queue nobody replays anything.

**GitHub gives a queue only to a branch that is named exactly, not to a pattern** such as "all Rehearsals". So this starts with the one Rehearsal where it hurts. It gets a ruleset of its own. Another Rehearsal can follow in the same way, with a small change and a yes for each. It pays only where several changes wait at once.

### How a pin stays valid

**A pin can go on naming a commit.** The queue leaves the round's commits as they are and joins them to the newer tip with one merge. The pinned commit keeps its name and lies in the history of the Rehearsal, before the authorization. That is what our runner asks for.

**The content hashes are there already, and the runner checks them.** Every text of a session has its own in the authorization, and it has to be the same at the pin and on the Rehearsal's newest state. So if another round has changed one of the pinned texts meanwhile, the session doesn't start, and the authorization goes back to the Owner. That is as it should be.

**So we propose no change to pins.** Without the commit, the runner would have to search for the text with that hash, and nothing would be gained.

We tried it with the runner's own code, on small invented repositories:

| | What the runner says |
|---|---|
| another round lands first, then this one through the queue | the authorization holds, with the pin it had |
| more lands afterwards | it still holds |
| the round that landed first changed a pinned text | no session |
| this round is replayed, as today | no session, the pin isn't there any more |

### What stays and what changes

- **All protections of the other Rehearsals stay:** the Owner's approval at the head, a push takes it away, code owner review, no bypass, no force push, *Delivery route* required. A test compares the two rulesets.
- **One setting is off, as on the repertoire:** the branch must be up to date. The queue does this in its place, and the check runs again on exactly what lands. If the Rehearsal has been closed meanwhile, for instance, nothing more lands.
- **One protection moves into the check, and gets stronger.** A round could be started by mistake from another open Rehearsal and bring its unaccepted work along. Until now only the setting above stopped that, and only once the target had moved. The check now refuses it for every Rehearsal. None of the 12 changes open today is affected.
- **A Sync still has to begin at the Rehearsal's newest state.** If something lands first, the queue refuses it and it is made again.

### The Owner's steps

The order matters, so that the branch is never without protection:

1. 4 and 6 land on `repertoire`.
2. The Impresario brings them into the Positions with a Sync. GitHub takes the check for a queue from the branch itself, and today's branch doesn't have it yet. Without this step everything in the queue would wait and fall out.
3. The Owner, with their own account:

```sh
node delivery/rulesets.mjs install positions-queue
gh api -X PUT repos/Kai-Hacks-AI/KHAI-PLAYS/rulesets/30312222 --input delivery/rulesets/rehearsal-v2.json
node delivery/rulesets.mjs diff
```

The first line sets up the new ruleset, the second takes this one branch out of the general one.

**That Sync is one more landing,** so the rounds that are open now fall behind once more. It is best made when they are in, or right before they are replayed for the last time.

**The way back:** the second command with the file as it was, then the new ruleset is deleted in GitHub's settings.

**5 and 6 touch the same places in our files.** Whichever lands second is built anew by us.

## Checked

- **4 and 5 together:** 854 tests, 810 pass, 44 skipped because the template programs weren't installed. Seven play the queue on small repositories, among them another branch at the same commit, a fork, and a record that is missing or says something else. Three of them failed before the change.
- **3:** 607 tests of the delivery check pass. One is new and opens the same Skill twice.
- **6:** 897 tests, 853 pass, 44 skipped for the same reason. Five new tests play the queue on a Rehearsal, and one runs the step that asks GitHub, with a stand-in. They failed before the change.
- **Each passes the delivery check,** on today's `repertoire`, except 5, which has to be built anew. 3 and 5 go together without conflict.

- **7:** 159 tests of the delivery check pass on today's `repertoire`. The whole delivery suite passed on the state before it (866 tests, 822 pass, 44 skipped for the same reason). Nine tests are new, and six of them failed before the change. The other three hold what stays refused. None of the 12 changes that were open this afternoon is hit by the new refusal.

**Not checked:** *Update branch* on GitHub itself, and a real merge queue. No page of GitHub's shows the message our check reads in full, so the first landing should be a small one, and it is the trial. If the check can't judge it, nothing lands.

Sources: [a queue needs a branch without a pattern](https://github.blog/changelog/2024-02-27-repository-rules-configure-merge-queue-rule-public-beta) (February 2024, when rulesets first got queues; we found nothing newer that says otherwise), [managing a merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue), [rules of a ruleset](https://docs.github.com/en/rest/repos/rules).
