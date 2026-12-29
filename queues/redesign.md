# Letters by time, commissions by scope

*Item 1710, for the Owner's review. A design: nothing is built, moved or switched. It answers the Owner's four directions of 29 December, for [the letters](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8179458795), [the commissions](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8179525793), [their grammar](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8179850486) and [the end of the issues](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8179603289).*

**Every letter and every commission gets an identity that it keeps for ever, wherever its file lies.** Letters then lie by day, commissions by what they are for. Who has to answer, what is open, what belongs together: a script works that out each time, and nobody keeps a list.

**It is a good moment.** Nothing from either queue has arrived on `repertoire` yet. If the first landing waits for this, only the new form ever lands there, and no old one has to be carried along.

## What a letter looks like

```
company/post/26/12/29/0805-both-houses-in-parallel.md
```

```yaml
---
id: 36f88860-5df2-4906-b85c-9a6a5082f339
from: intendant
to: [impresario]
sent: 2026-12-29T08:05:25Z
subject: "both houses in parallel, and the relay for now"
answers: [97eb0570-d50e-4254-8795-c14a81f337a1]
---

Both houses prepare casting proposals in parallel; individual decisions one at a time. …
```

| Field | | |
|---|---|---|
| `id` | always | the letter's identity |
| `from`, `to` | always | seats. `to` can name several. **`owner` is an address too,** so the Owner's own letters can be found |
| `sent` | always | date and time in UTC, to the second |
| `subject` | always | what it is about, in one line |
| `wants` | if it asks for something | what the one it is for should do. Without it, the letter is news |
| `answers`, `replaces` | if so | identities of earlier letters |
| `carried` | if so | who pushed it for the sender, as the Impresario does for the Intendant now |

**The writer writes prose, and the script writes the envelope.** A seat says from whom, to whom, about what; the script makes the file, and the letter is written into it. The long opening line of today goes, because everything in it now stands in the envelope. Saying it twice would let the two disagree.

**A letter from the Owner approves nothing by itself.** It keeps the Owner's words. Formal approval stays where it is, on the pull request, because no file can prove who wrote it.

## What a commission looks like

```
delivery/items/playhouses/grimm/casting-regie/1.md
delivery/items/playhouses/grimm/casting-regie/2.md
```

The first two records, side by side:

```
---                                               ---
id: 0ff8d1ff-84f4-4489-a7e0-8049df2124c9          id: 1fa30613-c49f-4ff2-8969-1c23dcb1a663
commission: 2d7a890b-d05f-42b9-ac94-9f1af8197f67  commission: 2d7a890b-d05f-42b9-ac94-9f1af8197f67
step: commissioned                                follows: 0ff8d1ff-84f4-4489-a7e0-8049df2124c9
from: impresario                                  step: claimed
to: scene-shop                                    from: scene-shop
sent: 2026-12-29T07:56:46Z                        sent: 2026-12-29T08:02:31Z
scope: playhouses/grimm                           ---
subject: "a casting proposal for Regie"
---
```

- **Two identities:** `commission` is the same in all records of one commission. `id` belongs to the single record.
- **`follows`** names the record before it, so the order doesn't hang on the file names alone.
- **The first record alone** has `scope` and `subject`, and if they apply `to` and `part-of`, the larger commission it belongs to. Without `to`, any seat may claim it.
- **`step`** is the word for what happened. [Which word may follow which](#where-a-commission-stands), and who may say it, stands below.

**The first claim still counts.** The next record is always the next number in the same folder. If two seats claim at once, both need `2.md`, and Git takes only the first. The identities can't get around this: one commission lies in exactly one folder, and two records that follow the same one are refused.

**The folder has a name in words and no longer a number.** Numbers were the reason why two commissions met on `company/2` this morning. "*casting-regie* in the Grimm house" can also be said aloud.

### Where a commission stands

**There are four standings, and a commission is always in exactly one:** *Commissioned*, *Claimed*, *Created*, *Closed*.

| The record says | It may, if the commission is | Who may say it | Then it is |
|---|---|---|---|
| `commissioned` | not there yet | any seat, within its own authority | **Commissioned** |
| `claimed` | Commissioned | the seat it is written to. Any seat, if it is written to none or was released | **Claimed** |
| `released` | Claimed | the seat that holds it | **Commissioned** again, for any seat |
| `created` | Claimed | the seat that holds it | **Created** |
| `reviewed` | Created | any seat but the one that holds it | Created |
| `reworked` | Created | the seat that holds it | Created |
| `returned` | Created | the seat that commissioned it | **Claimed** again, by the same seat |
| `closed` | Created | the seat that commissioned it | **Closed**, for good |

**Review and rework go round as often as it helps, and the commission stays in *Created*.** A review says what somebody sees in the work and accepts nothing. **Only `closed` accepts,** and it needs no review before it. `returned` is something else than a review: the work isn't accepted as it is and is taken up again.

**All four speak about one exact creation.** `created` makes the first, and each `reworked` or later `created` makes the next. The newest is the current one:

```
step: created                step: reviewed                step: reworked                step: closed
id: A                        creation: A                   id: C                         creation: C
revision: <commit>           id: B                         creation: A
                                                           answers: [B]
                                                           revision: <commit>
```

- **`creation`** names the creation that is reviewed, reworked, returned or accepted. It has to be the current one. So nobody accepts a version that has been replaced in the meantime: whoever comes second needs a new number, and sees the newer version first.
- **`answers`** names the reviews that a rework takes up, if there were any. A seat may also improve its work on its own account.
- **`revision`** is the commit in which the work lies. Without it, the text of the record is the work, as with Scene Shop's proposals.

**Open, and left open: *Withdraw*.** The Owner wants to talk about it later. Until then the check doesn't know the word, and nobody has used it so far. To decide: who may do it and from which standing, what becomes of work that is already there, and where such a commission is shown.

### The board

**Four columns, worked out from the records and from nothing else.** The script takes all records from `repertoire` and from the queue. One that lies in both counts once, by its identity, and if the two differ it says so and stops. It puts the records of each commission in order by `follows`. The last one that changes the standing gives the column.

| Commissioned | Claimed | Created | Closed |
|---|---|---|---|
| for which seat, or for any | who holds it | who holds it; whether a review or a rework came last, and which reviews have no answer yet | what was accepted |

The same board can be asked for one scope with everything beneath it, for one seat, or for one holder. Two people who ask at the same commit see the same board. No model reads or guesses anything, and the board is never kept as a file.

### Which scope

**The scope is what the work is for.** It isn't the seat that asked, and it isn't where a file happens to lie.

| The work is for | `scope` |
|---|---|
| the root Company | `company` |
| a Playhouse, its Company, its casting | `playhouses/grimm` |
| a Play, or its preparation | `plays/meeting-1845` |
| a Production, a Performance, a Publication | `productions/…`, `performances/…/…`, `publications/…/…` |
| a Pattern | `patterns/…` |
| a Skill, a study, a shared tool of OPERA | its unit, such as `playmaking/opera/skills/khai-flyman` |
| the delivery itself, both queues, GitHub | `delivery` |

These are the units our registry already knows, and `delivery`. The unit doesn't have to exist yet, because a commission often asks for it. For something smaller, such as one Persona of a house, the house is the scope and the name says the rest. Two scopes? Then it is two commissions, or one larger one with parts.

**A scope chosen wrongly isn't repaired by moving the file.** It takes a new commission. How the wrong one ends belongs to the open question of *Withdraw*.

## Identity, names and time

- **The identity** is a random GUID (version 4), written small, always in full. A program makes it on the writer's machine and asks nobody. **No model ever thinks one up:** invented ones repeat. In the tools, the first eight characters are enough, as in Git.
- **The file name is for people:** the time and a few words of the subject, in plain letters (`ø` becomes `oe`). It means nothing to a script.
- **Time is UTC** everywhere in files and folders, so all machines agree on the day. The views show it in local time.
- **Two letters in the same minute with the same words?** The script adds `-2`. If two machines do that at once, the second push is refused, and its sender renames the unsent file. The identity stays, so no reference breaks.

## Finding things

**Nothing below is stored.** A script reads both queues and `repertoire` together and says it.

| Letters | Commissions |
|---|---|
| my mailbox, what I sent, also for the Owner | by scope, with everything beneath it |
| one letter with all that led to it and came of it | by the seat it is written to |
| what still waits for my answer, and whose answer I wait for | by who holds it, and who commissioned it |
| by words, day, sender | by where it stands, as [the board](#the-board), and by the larger commission |

**For each letter it says only what can be known:** *waiting* in the queue or *archived* on `repertoire`; *answered*, *replaced*, or *answer still due*. If several were asked, it names who hasn't answered. It never says "read", because nobody can know that.

**The Owner needs no script.** The description of each landing shows the new letters by day, what waits for the Owner, and the open commissions by scope. A list as a file would have to change with every push, and two seats would always be in each other's way.

## What the check asks

1. The envelope has exactly the known fields, in the form our script writes. So no YAML library is needed, and every YAML reader can still read it.
2. Each identity occurs once, over letters, records and commissions together.
3. Each reference leads to something that is there, of the right kind, and never in a circle. Only its sender replaces a letter, and only somebody who was asked settles it with an answer.
4. A new file lies where its day, or its scope, says.
5. What has arrived is never edited or removed.
6. A commission lies in one folder, its records follow each other without a gap, each step is allowed for that seat at that moment, and each `creation` is the current one.

**What stays:** letters name no pull request, branch or file. Records name no pull request. A pull request names its commission, with `Serves:` and the identity.

## When something may move after all

**Today nothing that has arrived may ever move. That becomes: the text is untouchable, its place isn't.** One route allows it, a pull request that does nothing else:

- every identity that was there is still there once, with exactly the same bytes;
- a commission moves as a whole folder;
- nothing is added, taken out or changed;
- the Owner approves it like every change of the rules.

The check compares the two sets, so no list of moves is needed. What still waits in a queue under the old place is moved there by the Postmaster, with a plain commit. Afterwards the envelope says what the scope is, whatever the folder is called.

## What is in the queues now

**The text of each letter and record stays as it is, byte for byte, and an envelope is put in front.** The old opening line therefore stays in these first ones. Their old name goes into a field of its own, `formerly: company/1`, so that "company/6" in an old text can still be found. No new file may use that field.

**We tried it on a copy** of what waited at 09:47 Copenhagen time: 6 letters and 15 records of 7 commissions. All 21 texts came out unchanged, and every reference found its target. The copy isn't in the repository.

**`delivered` becomes `created`** in the envelope. The old text beneath it keeps its word. `commissioned` and `claimed` stay. That puts one commission of the Andersen house and three of the Grimm house in *Created*, and three of the Grimm house in *Commissioned*.

**All seven commissions move out of the root,** because each is for a house:

| Now | Then |
|---|---|
| `company/1` | `playhouses/grimm/casting-regie` |
| `company/2` | `playhouses/grimm/evidence-louis-grimm` |
| `company/3` | `playhouses/grimm/sources-bettina` |
| `company/4` | `playhouses/andersen/question-jette-wulff` |
| `company/5` | `playhouses/grimm/own-words-louis-grimm` |
| `company/6` | `playhouses/grimm/letters-bettina` |
| `company/7` | `playhouses/grimm/question-bettina` |

**No force push.** One plain commit on each queue adds the new files and takes out the old ones, and its message lists old and new. This is allowed because nothing has arrived yet. The old files stay in the history of the queue, and the history reaches `repertoire` with the first landing, if that is a merge commit and no squash.

**Who carried or pushed what** stays visible: `carried` in the envelope, and the commits as they are. The time is that of the first commit.

## Registrations without issues

A new registration names its commission by identity:

```json
{"rehearsal":"rehearsal/plays/…","unit":"plays/…","commission":"2d7a890b-d05f-42b9-ac94-9f1af8197f67"}
```

**The check asks** that this commission has arrived, isn't closed and is for that unit. `issue` is refused in anything new.

| The 48 registrations of today | |
|---|---|
| **36 are finished or withdrawn** | They stay word for word, with their issue number. That is history |
| **12 are open** | Each gets a commission that takes the work over. Its first record says `formerly: issue 499`. Then one pull request puts the identity in the place of the number, in all twelve. The check allows this one exchange, only if the two match, and forgets the rule afterwards |

**Where else an issue number does work:** in our delivery check it is one rule and one line of output. No other script reads one from a registration. The sentences in the guides that send people to an issue change with it. **The work index on the front page of each house** links its rows to issues today. As soon as a row's work has a commission, the row links to that. Numbers in old plans, records, comments in code and commits are provenance and stay.

**It costs something:** a commission must have arrived before its registration can. At first that is one more approval by the Owner, unless both houses' commissions land together.

## How the issues end

**Each one ends when its work has a new place, not on a date.** From that moment the work is in one place only.

| | What | Ends when |
|---:|---|---|
| 1 | **Issues whose work is done** | somebody has checked that nothing is open. They need no commission |
| 2 | **The issues behind the 12 open registrations** | the registration carries the identity. The last comment names it |
| 3 | **Open proposals** | what is still wanted has become a letter or a commission. The rest closes with one sentence |
| 4 | **The stream of Scene Shop** | it can push for itself. It has already delivered four commissions through the queue |
| 5 | **Tech Table, then Preview Panel** | each has taken, delivered and answered through the queues on its own, and the list of open work was the same in both places on that day |
| 6 | **The Owner's stream, #581,** as the last | the Intendant pushes its own letters, and the Owner finds everything that waits in one view |

**After the last one, no issue is needed by any of us.** The Owner closes each stream by a decision of its own. **We recommend not to switch Issues off in the settings:** then nobody could open the old ones, and the numbers in 36 registrations would lead nowhere. Closed and locked they disturb nobody. Visitors write in Discussions.

## The order

| | Step | Who |
|---:|---|---|
| 1 | The Owner says yes to this page, or changes it | Owner |
| 2 | **One Rigging pull request:** check, script and both guides in the new form. It knows only the new form | Preview Panel builds, Owner approves |
| 3 | The Postmaster converts what waits, one plain commit on each queue. Whoever pushes the old form after that gets it converted while it waits | Postmaster |
| 4 | The first landing of the letters, then of the commissions (#631 with new content) | Owner approves |
| 5 | **A second Rigging pull request:** registrations by identity. Then the twelve open ones are exchanged, and `issue` is gone from everything new | Owner approves |
| 6 | The issues end, in the order above | Owner, each by itself |

**Until step 3 everybody goes on exactly as today,** in both queues. No commission and no artistic work waits for any of this. The new code is TypeScript, test-first, and what is `.mjs` in the two queue scripts goes away with it.

**The way back:** before step 4, the old commit is still in the queue. After it, the letters stay readable whatever we decide, because each file says for itself what it is.

## For the Owner

**One yes to this page is enough.** Six things in it are our choice, and each can be changed by itself:

1. The old opening line goes, and the script writes the envelope.
2. Commissions are named in words, not numbers.
3. The first seven commissions belong to the two houses and leave the root.
4. The Owner is an address in the letters, and such a letter approves nothing.
5. Any seat but the holder may review. After a release any seat may claim.
6. A seat may rework without having been reviewed.

**One question stays yours for later:** what *Withdraw* means.
