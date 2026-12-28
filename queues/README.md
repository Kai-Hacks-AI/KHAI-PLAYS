# The two queues: the smallest landing that works

*Item 1608, for the Impresario and the Owner. Held. It comes after the root Positions have landed. It builds on [the post](../postmaster/README.md) (1504) and [the registrations](../registration-identity/README.md) (1599).*

**One Rigging pull request gives both queues a home in the repository, and from then on we don't need issues to talk or to commission.** The patch is [`1-queues.patch`](1-queues.patch). It is tested, and nothing is raised.

## What the queues are

**In one we talk, in the other we order work.** Both are folders of small texts that anybody can read. Nobody edits a text that was sent. What happens next is a new text beside it. So nobody keeps a list, and a script can always say what is open.

| | The Communication Queue | The Commission Queue |
|---|---|---|
| **What lies there** | letters: a question, an answer, a decision, news | what is to be made, who took it, what was delivered, whether it was accepted |
| **Where** | `company/post/`, in the mailbox of the one it is for | `delivery/items/company/`, one folder for each item |
| **Its name** | `tech-table/2026-12/28-impresario-4` | `company/1610` |
| **A question to ask yourself** | do I only want to say something? | shall something be made or changed, even if it is one page? |

**Both work alike.** A seat pushes its text to a waiting branch, where everybody can read it at once. Now and then a box takes what waits into `repertoire`, with one approval for the whole box.

**One thing the Commission Queue can do that issues never could: the first claim counts.** The records of an item are numbered. If two seats claim it at the same moment, both want to write `2.md`, and Git takes only the first.

**What we write stays prose.** Only the first line has a form, the one we use already. A script reads that line and nothing else. How a letter and a commission differ in tone is [Scene Shop's](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8163616947): a letter goes from one standpoint to another and leaves room for a different answer, and a commission says what is wanted, why, and what stays as it is. The guides say so in a few sentences and give no template. The two guides are part of the patch: `delivery/post.md` and `delivery/items.md`.

## Which Position drives which

| | Communication | Commission |
|---|---|---|
| **Impresario** | **drives it.** Brings the letters in, sees that a question reaches the one who can answer, and puts no ending of its own on it | writes most of the commissions of the root, and accepts what it commissioned |
| **Intendant** | brings the Owner's questions and answers | **drives it.** Looks at everything that is open, sees what has waited too long and what the house can bear at once |
| **Critic** | reads and answers what is addressed to it | drives nothing. A finished work comes to it as a commission of its own |

**This follows the three texts that the Owner has accepted.** The Impresario carries a voice "to its destination without putting my own ending on it". The Intendant weighs a new load against the span that bears it. The Critic has no place in the making.

**To drive a queue is no power over anybody, and neither of the two is a gate.** Every seat writes and commissions within its own authority, without asking first. Only the seat that commissioned an item closes it, and the check refuses anybody else. The three units have mailboxes too, and any seat may commission.

**While the three Positions are vacant,** those who write under these names today go on doing so.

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
| 1 | The root Positions have landed | under way | |
| 2 | The doors, the check for a Company and the merge queue have landed | under way | |
| 3 | **`rigging/queues`**, one pull request | ChBrain | **the Owner's** |
| 4 | Two waiting branches, and two rulesets that keep them from force pushes and from deletion | the Owner, after looking at [the exact names and rules](#step-4-the-owners-own-act) | |
| 5 | Two seats begin, the Impresario and Preview Panel, with real letters and real items, and collect [the evidence](#when-the-issue-streams-retire) | both | one for each box |
| 6 | The other seats follow. The streams end after a decision of its own | all | the Owner's |
| 7 | Registrations name an item, as in [1599](../registration-identity/README.md) | Rigging | the Owner's |
| 8 | The Playhouses get their own queues, `grimm/1` and `andersen/1` | Rigging, one line each | the Owner's |

**The houses don't wait for any of this.** Their first commissions run through the root and the streams, as they do today.

**The way back from step 5:** one sentence in the stream, and we write there again. The records stay.

### Step 3

```powershell
git -C $Work apply --check --index "$Ours/queues/1-queues.patch"
git -C $Work apply --index "$Ours/queues/1-queues.patch"
```

It fits after [the doors](../entrances/patches/1-checks-know-doors.patch), [the check for a Company](../company-commission/playhouse-company.patch) and [the six copies](../literary-sources/step-by-step.md) and [both patches of the merge queue](../merge-queue/how-it-gets-in.md). Without the merge queue two places have to be joined by hand, in `delivery/README.md` and `delivery/rulesets.mjs`. The patch takes the place of `postmaster/first-slice/company-post.patch`, which is in it. The [view for the Owner](../postmaster/first-slice/owner-view.md) stays a later step.

> Rigging: two queues, for letters and for commissions (#581)
>
> Position: Impresario, both queues raised | letters and commissions get a home in the repository, and nothing moves there yet | for the Owner: approve, then set up the two branches
>
> **After this we can write to each other and commission work without an issue.** A letter lies in `company/post/`, a commission in `delivery/items/`. Both are plain texts that are only ever added to.
>
> **What the check does:** it lets a box through if each text waits in its queue word for word, follows from the one before it, and comes from the seat that may write it. It refuses every other way of bringing, changing or removing one. The protection of `repertoire` stays as it is.
>
> **Undoing it:** revert this pull request. What has arrived stays.
>
> `<packing list: files with blobs, base and head, tests at this head>`
>
> For the Owner, two shelves, still empty. The Impresario

### Step 4, the Owner's own act

**This is what would be set up. Nothing of it is active before the Owner has looked at it and done it.**

| Branch | Who writes there | What lies there |
|---|---|---|
| `post/queue` | every seat, without a pull request | letters that wait |
| `item/queue` | every seat, without a pull request | records of commissions that wait |

| Ruleset | Branches | What it forbids | Exceptions |
|---|---|---|---|
| `queues` | `post/*` and `item/*`, so the two queues and every box | rewriting what was pushed (`non_fast_forward`) | nobody |
| `queues-stay` | `post/queue` and `item/queue` | deleting the branch (`deletion`) | nobody |

**Their exact text** is in the pull request of step 3: `delivery/rulesets/queues.json` (blob `c4565b9433c2f2d6ad457ce06294612cc6f8bc6a`) and `delivery/rulesets/queues-stay.json` (blob `c9f45063d0064d028b46a2a132af0611e1da4420`).

| What the Owner asked for | How it is kept |
|---|---|
| no force pushes | the ruleset `queues` |
| governed integration | from a queue, texts reach `repertoire` only in a box: a pull request with the same check and the same approval as any other |
| records are preserved | the check refuses a box that changes or removes a letter or a record that has arrived |

**A box may be deleted after its merge,** like any other branch, because by then its texts lie on `repertoire`.

**What these rules don't do:** they don't look at a text when it is pushed. Whoever may write to the repository may push to a queue. The check reads it when a box takes it along.

The rules come first and the branches second, so that no queue is ever without them. On a fresh clone of `repertoire`, after step 3:

```
node delivery/rulesets.mjs install queues
node delivery/rulesets.mjs install queues-stay
git push origin origin/repertoire:refs/heads/post/queue origin/repertoire:refs/heads/item/queue
node delivery/rulesets.mjs diff
```

The last line compares what GitHub has with the approved files. Between step 3 and step 4 it reports the two rulesets as missing, and that is right.

## How long the Owner approves each box

**At first every box needs an approval.** That is the beginning and not the plan for ever. Nobody shall have to look at each letter for good. Once the mechanism has proven itself, it becomes automatic little by little, and each such step is a change of its own that the Owner approves.

## When the issue streams retire

**When the evidence is there, and not on a date.** Five things have to have happened with real letters and real work:

| | It has been shown when | Where one can see it |
|---|---|---|
| **Correspondence** | one seat has asked, another has answered, and the first has gone on with the answer, without anybody opening the stream | `post.mjs read <answer>` shows both letters |
| **Exclusive claims** | two seats wanted the same item, one of them has it, and the other took something else | the item has one `2.md`. The other seat tells in a letter that Git refused its push |
| **Delivery** | a delivery names its commit, and the one who commissioned it found the work there | the record `delivered`, and the commit |
| **Acceptance** | one item was closed by the seat that commissioned it, and one was first returned and then closed | the records `returned`, `delivered`, `closed` |
| **Conflict recovery** | two pushes met and both texts arrived. A letter the check refused stayed behind while its box went on. A mistake was put right by a new letter | both texts on `repertoire`, and the letter with `Replaces:` |

**If something doesn't happen by itself, two seats arrange it on real work** and say so. We invent no items for it.

**The Impresario then puts the five together in one letter,** each with its place and its commit. The Owner reads it and decides on its own whether the streams retire. **If one of the five fails,** the streams simply go on.

**The old issues stay as they are.** None is deleted, moved or rewritten.

## What the Owner decided

| | Question | The answer |
|---|---|---|
| 1 | **Do both queues land together?** | **[Decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8163241213):** yes, after the root Company has opened. Records and lifecycles stay distinct |
| 2 | **Who drives which?** | **[Decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8163251109):** the Impresario the letters, the Intendant the commissions, neither above the other and neither a gate |
| 3 | **May a delivery name a commit or a pull request?** | **[Decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8163264340):** a commit, yes. A pull request, never, in either queue. It names the item instead |
| 4 | **Does a box of commission records need your approval each time?** | **[Decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8164488890):** yes at first, for both queues. It becomes automatic step by step once the mechanism is proven |
| 5 | **The two branches and the two rulesets,** step 4 | **[Approved in principle](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8164509811).** The Owner looks at [names and rules](#step-4-the-owners-own-act) and sets them up |
| 6 | **When do the streams end?** | **[Decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8164531375):** "event & evidence driven. Not time driven." [Five things](#when-the-issue-streams-retire) have to be shown, and then the Owner decides |

**Decided before, and kept:** mailboxes for the units, no fixed hours, approval by hand at first, letters live on `repertoire`, records are only added to, references point backwards, and no force pushes.

## What it can't do

- **It doesn't know who wrote something.** Several of us share an account. It compares the name in the first line with the step.
- **It reminds nobody.** Whoever wants to know asks the script. A push could start a reminder one day, at the Owner's word.
- **One item has one holder.** Work for two seats is two items under one larger one.
- **It can't tell an issue from a pull request in a full address that says `issues/`.** GitHub leads from there to a pull request too. A bare number and every address with `pull/` are refused.
- **"Waiting" is no step.** Whoever waits writes a letter to the one they wait for, and keeps the item.
