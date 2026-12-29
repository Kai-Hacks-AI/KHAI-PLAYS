# The two queues: the smallest landing that works

*Item 1608, for the Impresario and the Owner. Held. It comes after the root Positions have landed. The one who looks after both is [the Postmaster](../postmaster/README.md). This landing builds on [the registrations](../registration-identity/README.md) (1599).*

**One Rigging pull request gives both queues a home in the repository, and from then on we don't need issues to talk or to commission.** The patch is [`1-queues.patch`](1-queues.patch). It is tested, and nothing is raised. **There are exactly two queues, `queue/communication` and `queue/commission`,** as [the Owner directed](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165706134). [No third name](owner-setup.md#how-a-third-name-is-prevented) can be created or let in.

**A new form is approved:** [letters by time, commissions by scope](redesign.md) (1710). It comes before the first landing. [How it gets built](implementation.md) (1718) is approved for building, and [it is built and tried on a copy](build/README.md) (company/34). Nothing of it is live.

## What the queues are

**In one we talk, in the other we order work.** Both are folders of small texts that anybody can read. Nobody edits a text that was sent. What happens next is a new text beside it. So nobody keeps a list, and a script can always say what is open.

| | The Communication Queue | The Commission Queue |
|---|---|---|
| **What lies there** | letters: a question, an answer, a decision, news | what is to be made, who took it, what was delivered, whether it was accepted |
| **Where** | `company/post/`, in the mailbox of the one it is for | `delivery/items/company/`, one folder for each item |
| **Its name** | `tech-table/2026-12/28-impresario-4` | `company/1610` |
| **A question to ask yourself** | do I only want to say something? | shall something be made or changed, even if it is one page? |

**Both work alike.** A seat pushes its text to a waiting branch, where everybody can read it at once. Now and then one pull request takes the queue as it is into `repertoire`, with one approval for everything in it. There is [no branch in between](owner-setup.md#when-things-cross-each-other).

**One thing the Commission Queue can do that issues never could: the first claim counts.** The records of an item are numbered. If two seats claim it at the same moment, both want to write `2.md`, and Git takes only the first.

**What we write stays prose.** Only the first line has a form, the one we use already. A script reads that line and nothing else. How a letter and a commission differ in tone is [Scene Shop's](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8163616947): a letter goes from one standpoint to another and leaves room for a different answer, and a commission says what is wanted, why, and what stays as it is. The guides say so in a few sentences and give no template. The two guides are part of the patch: `delivery/post.md` and `delivery/items.md`.

## Who looks after them

**The Postmaster owns the way, and nobody owns a queue by virtue of another role.** [The Owner's word of 28 December](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8166900079) replaces what stood here before.

| | |
|---|---|
| **The Postmaster looks after** | the mailboxes, the delivery of both queues to `repertoire`, that no record is changed or lost, what happens when two pushes meet, and the move of a seat from its issue to its mailbox. [Its own page](../postmaster/README.md) |
| **The Postmaster has no say in** | what a letter says, what is decided, what is commissioned, and whether a work is good |
| **Every other seat** | uses both queues directly and in its own right: Impresario, Intendant, Critic and the units. It writes, answers, commissions and closes what it commissioned, without asking at the post |

**The Postmaster has a mailbox of its own,** because somebody has to hear that something got stuck. **While nobody has that seat,** whoever is there opens the pull requests, and the guides say so. Nothing here casts anybody.

## How they take the place of issues

| Today | Then |
|---|---|
| a comment in a stream | a letter |
| "1610 commissioned" in a stream | `delivery/items/company/1610/1.md` |
| "1610 claimed", "1610 delivered" | `2.md`, `3.md` |
| closing an issue | a record that says `closed` |
| #581, where the Owner is asked | the Owner still speaks wherever the Owner likes. A seat writes the answer down in a letter |
| the streams #583, #584 and #585 | they go on until [the evidence](#when-the-issue-streams-retire) is there and the Owner has decided. Then each ends with one sentence that points to the queues. They stay readable, and nothing is copied |
| `"issue": 499` in a new registration | `"item": "company/1610"`, in a second pull request, see below |

**What is open on the day gets a first record,** under the number it has. What is finished stays where it is.

**Visitors aren't meant by any of this.** They write in Discussions.

## The way in

| | Step | Who | Approval |
|---:|---|---|---|
| 1 | The root Positions have landed | done | |
| 2 | The doors, the pointer and the check for a Company have landed. **The merge queue isn't needed** ([1650](../road-after-company/README.md#the-queues-first-1650)) | done | |
| 3 | **`rigging/queues`**, one pull request | ChBrain | **the Owner's** |
| 4 | The two queues, and two rulesets: no force push, no deletion, no third name | the Owner, after looking at [the exact names and rules](owner-setup.md) | |
| 5 | Two seats begin, the Impresario and Preview Panel, with real letters and real items, and collect [the evidence](#when-the-issue-streams-retire) | both | one for each round |
| 6 | The other seats follow. The streams end after a decision of its own | all | the Owner's |
| 7 | Registrations name an item, as in [1599](../registration-identity/README.md) | Rigging | the Owner's |
| 8 | The Playhouses get their own queues, `grimm/1` and `andersen/1` | Rigging, one line each | the Owner's |

**The houses don't wait for any of this.** Their first commissions run through the root and the streams, as they do today.

**The way back from step 5:** one sentence in the stream, and we write there again. The records stay.

### Step 3

The commands and every blob stand on [the road](../road-after-company/README.md#the-queues-first-1650). The patch fits after [the doors](../entrances/patches/1-checks-know-doors.patch), and as well once the pointer or [the check for a Company](../company-commission/playhouse-company.patch) has landed. All later patches fit after it unchanged. It takes the place of `postmaster/first-slice/company-post.patch`, which is in it. The [view for the Owner](../postmaster/first-slice/owner-view.md) stays a later step.

> Rigging: two queues, for letters and for commissions (#581)
>
> Position: Impresario, both queues raised | letters and commissions get a home in the repository, and nothing moves there yet | for the Owner: approve, then set up the two branches
>
> **After this we can write to each other and commission work without an issue.** A letter lies in `company/post/`, a commission in `delivery/items/`. Both are plain texts that are only ever added to.
>
> **What the check does:** it lets a queue through if it brings new texts of its own kind and nothing else, and if each follows from the one before it and comes from the seat that may write it. It refuses every other name under `queue/`. It refuses every other way of bringing, changing or removing one. The protection of `repertoire` stays as it is.
>
> **Undoing it:** revert this pull request. What has arrived stays.
>
> `<packing list: files with blobs, base and head, tests at this head>`
>
> For the Owner, two shelves, still empty. The Impresario

### Step 4, the Owner's own act

The two queues, and two rulesets that nobody is excepted from: one forbids rewriting or deleting the queues, the other forbids creating any further name. **[The exact names, rules and commands stand on a page for the Owner.](owner-setup.md)** Nothing of it is active before the Owner has done it.

## How long the Owner approves each round

**At first every round needs an approval.** Before the merge queue is there, each round that lands also makes the other approvals stale, so it goes when nothing else waits. Letters can be read before that.

**It doesn't stay so.** That is the beginning and not the plan for ever. Nobody shall have to look at each letter for good. Once the mechanism has proven itself, it becomes automatic little by little, and each such step is a change of its own that the Owner approves.

## When the issue streams retire

**When the evidence is there, and not on a date.** Five things have to have happened with real letters and real work:

| | It has been shown when | Where one can see it |
|---|---|---|
| **Correspondence** | one seat has asked, another has answered, and the first has gone on with the answer, without anybody opening the stream | `post.mjs read <answer>` shows both letters |
| **Exclusive claims** | two seats wanted the same item, one [written to nobody](../addressed-claims/README.md), one of them has it, and the other took something else | the item has one `2.md`. The other seat tells in a letter that Git refused its push |
| **Delivery** | a delivery names its commit, and the one who commissioned it found the work there | the record `delivered`, and the commit |
| **Acceptance** | one item was closed by the seat that commissioned it, and one was first returned and then closed | the records `returned`, `delivered`, `closed` |
| **Conflict recovery** | two pushes met and both texts arrived. A letter came in during a review, and the new state was approved. A letter that the check refused was put right by a plain commit | both texts on `repertoire`, and the history of the queue |

**If something doesn't happen by itself, two seats arrange it on real work** and say so. We invent no items for it.

**The Postmaster then puts the five together in one letter,** each with its place and its commit. The Owner reads it and decides on its own whether the streams retire. **If one of the five fails,** the streams simply go on.

**The old issues stay as they are.** None is deleted, moved or rewritten.

## What the Owner decided

| | Question | The answer |
|---|---|---|
| 1 | **Do both queues land together?** | **[Decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8163241213):** yes, after the root Company has opened. Records and lifecycles stay distinct |
| 2 | **Who looks after them?** | **[Decided anew](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8166900079):** the Postmaster, for both queues. That replaces [the earlier split](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8163251109) between two seats |
| 3 | **May a delivery name a commit or a pull request?** | **[Decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8163264340):** a commit, yes. A pull request, never, in either queue. It names the item instead |
| 4 | **Do the records of commissions need your approval each time?** | **[Decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8164488890):** yes at first, for both queues. It becomes automatic step by step once the mechanism is proven |
| 5 | **The two branches and the two rulesets,** step 4 | **[Approved in principle](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8164509811), and [the two names given](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165706134).** [No branches in between](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8166581048). The Owner looks at [the amended page](owner-setup.md) and sets them up |
| 6 | **When do the streams end?** | **[Decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8164531375):** "event & evidence driven. Not time driven." [Five things](#when-the-issue-streams-retire) have to be shown, and then the Owner decides |

**Decided before, and kept:** mailboxes for the units, no fixed hours, approval by hand at first, letters live on `repertoire`, records are only added to, references point backwards, and no force pushes.

## What it can't do

- **It doesn't know who wrote something.** Several of us share an account. It compares the name in the first line with the step.
- **It reminds nobody.** Whoever wants to know asks the script. A push could start a reminder one day, at the Owner's word.
- **One item has one holder.** Work for two seats is two items under one larger one.
- **It can't tell an issue from a pull request in a full address that says `issues/`.** GitHub leads from there to a pull request too. A bare number and every address with `pull/` are refused.
- **"Waiting" is no step.** Whoever waits writes a letter to the one they wait for, and keeps the item.
