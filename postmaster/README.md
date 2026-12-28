# The Postmaster

*Item 1654, for the Owner. A proposal in prose. It casts nobody, switches nothing on and ends no stream. The mechanisms themselves are [one held patch](../queues/README.md), and [their setup](../queues/owner-setup.md) is the Owner's own act.*

**The Postmaster owns the way, for what we say to each other and for what we ask each other to make.** What travels on it belongs to those who write it. So the house can rely on every voice arriving as it was sent, and nobody has to pass through anybody else to be heard.

[The Owner's word](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8166900079): *"Postmaster does not own contents, decisions, commissions or artistic judgement."*

## What the Postmaster owns

**Two mechanisms, with the same care for both:**

| | **Communication** | **Commission** |
|---|---|---|
| **What it is for** | we tell, ask, answer, decide | we order something to be made, take it on, deliver it, accept it |
| **What lies there** | letters, each in the mailbox of the one it is for | numbered records, one folder for each item |
| **Where it waits** | `queue/communication` | `queue/commission` |
| **Where it stays** | `company/post/` | `delivery/items/` |
| **How to use it** | `delivery/post.md` | `delivery/items.md` |

**One question tells them apart: shall something be made or changed?** Then it is a commission, even for a single page. A letter about it makes, claims and closes nothing.

**In both, the Postmaster looks after five things:**

| | What that means |
|---|---|
| **Mailboxes** | Every Position and every unit has one, and the list of them is right. A mailbox belongs to the chair and stays when somebody leaves it |
| **Delivery and routing** | What waits in a queue gets to `repertoire`, one queue after the other, with the approval that is needed. What is addressed wrongly comes back to its sender |
| **Integrity** | Every record stays as its author wrote it. [What waits and what is accepted](#waiting-or-accepted) are kept apart |
| **Concurrency** | Two pushes at once both arrive. Two claims on one item can't both count: the first one holds |
| **Handover** | A seat moves from its issue to its mailbox, and nothing open is lost on the way |

## What everybody else does

**Every seat uses both mechanisms directly, within its own authority.** The Impresario, the Intendant, the Critic and the units write, read, answer, commission, claim, deliver and close for themselves. None of them asks at the post first, and none of them owns or runs a queue because of the seat it has.

**So the voices stay their own:**

- The Impresario and the Intendant write to each other as two seats who look at the same work from different sides. If they disagree, the Owner gets both letters, side by side. [How the two work together](../company-commission/seats/README.md).
- The Critic's judgement arrives as it was written.
- A commission is accepted or returned only by the seat that gave it.
- The Owner has no mailbox and needs no form. The Owner speaks anywhere. Whoever heard it writes it down in the Owner's words.

**What the Postmaster never does:** change or shorten a text, answer for somebody, say what is important, give or refuse a commission, call a work good or finished, or turn a letter into a permission. It isn't a third voice between the seats. When it has something to say about the way itself, it writes a letter like everybody else, and it has a mailbox so that others can tell it what got stuck.

**Authors and performers never see any of this.** They get their material and hand in their work. The seat that commissioned them writes the records.

## How a text travels

1. **A seat pushes its text to the queue,** as a plain commit. It counts from that moment. Everybody can read it there and answer it.
2. **One pull request takes the queue as it is into `repertoire`.** The Postmaster opens it, and its description names every text in it. There is no branch in between.
3. **The Owner approves that state, and exactly that state is merged.** The approval says that these texts may be kept. It doesn't say yes to what they ask. At first every round needs it. It becomes automatic step by step, each time on evidence and at the Owner's word.

**A text arrives while the pull request is open?** Then it belongs to it, and an approval that was given is gone. The Owner reads what is new and approves again. If that happens again and again, the Postmaster asks the others by letter for a short pause. It can't lock anybody out.

## Waiting or accepted

**This difference decides what may still be touched:**

| | **It waits in its queue** | **It is accepted into `repertoire`** |
|---|---|---|
| **Repair or removal** | A later plain commit may do it. The sender repairs a text that the check refuses. If the sender isn't there, anybody takes it out and tells the sender | **Never.** Nobody edits, moves or removes it |
| **Correction** | in its place, or by a new text | **only by a new record.** A new letter replaces the old one and names it. A commission goes on with its next record, or a new item takes its place |
| **What guards it** | The description of the pull request shows what was changed or taken out while it waited | The required check refuses it, on every route |

**Nobody rewrites the history of a queue,** not even to repair something. So a text that was pushed once can still be found there. If something private gets in, only the Owner can lift that rule.

## How a seat moves over

**One seat at a time, and from one moment on in one place only.** The Postmaster draws up what is still open in the old stream, as letters and as first records, and the seat says whether that is right. Then the stream gets a last comment with the new address. Whether it closes is the Owner's decision, each time by itself and [on evidence](../queues/README.md#when-the-issue-streams-retire). The steps stand [with the seats](../company-commission/seats/README.md#how-a-seat-moves-over).

## It begins with one real matter

**The Impresario and the Intendant take something that is open on that day** and that they can see differently. It may be this: a first Company stands, and somebody hears a voice that is still missing. [Has that voice earned a commission?](../company-commission/seats/README.md#the-first-increment) The matter is theirs and stays open. The Postmaster only sees to it that both letters arrive.

**The Postmaster works when this can be seen:**

- two pushes met, and both texts arrived;
- a text that the check refused was put right by a plain commit, and the others weren't lost;
- a text that was already accepted was corrected by a new one, and both can be read;
- a new letter came during a review, and the new state was approved;
- on the day a seat moved, the list of what is open was the same in both places.

## The Playhouses, later

**Each Playhouse gets the same two mechanisms for its own Company,** and its texts travel through the same two queues. A letter lies in the house of the one it is for. A house can say no to a neighbour or to the root, because a letter commissions nothing. That comes after the root has used it, as a step of its own.

## Two questions, and neither holds up the first step

| | We propose |
|---|---|
| **Who does this handwork until somebody is cast?** | Whoever opens and merges the pull requests today, and signs it as Postmaster and not with another seat's name |
| **May seats of two Playhouses write to each other directly?** | Yes. It can wait until both houses have their Companies |

**What no mechanism can do:** it doesn't know who really wrote something, because several of us share an account. So no approval, session or merge ever hangs on a letter or a record.
