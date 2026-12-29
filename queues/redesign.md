# Letters by time, commissions by scope

*Item 1710, for the Owner's review, renewed on 29 December with [the Owner's three points](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8180340294). A design: nothing is built, moved or switched. It answers the Owner's four directions of 29 December, for [the letters](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8179458795), [the commissions](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8179525793), [their grammar](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8179850486) and [the end of the issues](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8179603289).*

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
- **The first record alone** has `scope` and `subject`, and if they apply `to`, `part-of` for the larger commission it belongs to, and `replaces` for a withdrawn one. Without `to`, any seat may claim it.
- **`step`** is the word for what happened. [Which word may follow which](#where-a-commission-stands), and who may say it, stands below.

**The first claim still counts.** The next record is always the next number in the same folder. If two seats claim at once, both need `2.md`, and Git takes only the first. The identities can't get around this: one commission lies in exactly one folder, and two records that follow the same one are refused.

**The folder has a name in words and no longer a number.** Numbers were the reason why two commissions met on `company/2` this morning. "*casting-regie* in the Grimm house" can also be said aloud.

### Where a commission stands

**There are four standings on the way:** *Commissioned*, *Claimed*, *Created*, *Closed*. A commission is always in exactly one, unless it was *withdrawn* before it got to the end.

| The record says | It may, if the commission is | Who may say it | Then it is |
|---|---|---|---|
| `commissioned` | not there yet | any seat, within its own authority | **Commissioned** |
| `claimed` | Commissioned | the seat it is written to. Any seat, if it is written to none or was released | **Claimed** |
| `released` | Claimed | the seat that holds it | **Commissioned** again, for any seat |
| `created` | Claimed | the seat that holds it | **Created** |
| `reviewed` | Created | any seat, also the one that holds it | Created |
| `reworked` | Created | the seat that holds it | Created |
| `returned` | Created | the seat that commissioned it | **Claimed** again, by the same seat |
| `closed` | Created | the seat that commissioned it | **Closed**, for good: accepted |
| `withdrawn` | Commissioned, Claimed or Created | the seat that commissioned it, or the Owner | [**Withdrawn**](#when-a-commission-is-withdrawn), for good: ended, and nothing accepted |

**Review and rework go round as often as it helps, and the commission stays in *Created*.** A review says what somebody sees in the work and accepts nothing. **Only `closed` accepts,** and it needs no review before it. `returned` is something else than a review: the work isn't accepted as it is and is taken up again.

**Three things that must not be mistaken for each other:**

| | Who | What it is worth |
|---|---|---|
| **Own review** | the seat that made it | it looked at its own work again and says what it found. Welcome, and no proof |
| **Independent review** | any other seat | somebody who didn't make it has looked |
| **Acceptance** | the seat that commissioned it, by `closed` | the work is what was wanted |

**Nobody has to say which kind a review is.** The script sees it from who wrote it and who holds the commission, so an own review can't pass for an independent one. The board says so for the current creation: *not reviewed*, *own review only* or *independently reviewed*, and by whom. After a rework it begins again. If the same seat commissioned the work and made it, the board says at *Closed* that it accepted its own work. We ask for no independent review before acceptance as a general rule. A commission that needs one says so in its text.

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

### When a commission is withdrawn

**Withdrawing says: this is no longer wanted.** It says nothing about how good the work is.

| | |
|---|---|
| **Who may** | the seat that commissioned it. The Owner may too, for any commission, and the seat that writes it down stands under `carried`. No file can prove who spoke, so the board marks such a withdrawal, and the Owner sees it before it arrives. The seat that holds it can't withdraw it, and gives it back with `released` |
| **When** | as long as it isn't closed: from *Commissioned*, *Claimed* or *Created*. What has been accepted can't be withdrawn. If it is no longer right, a new commission says so |
| **What it is then** | ended for good. **It isn't *Closed*,** because nobody accepted anything, and it counts nowhere as finished work. No record can follow |
| **The record says** | why, and what shall happen to the work that is there. If there is a creation, `creation` names the current one, so that everybody knows what was on the table |
| **The work itself** | stays where it is, with its maker's name, and isn't deleted. It counts as not accepted, so nothing is built on it. The one who made it may offer it elsewhere |
| **If it is wanted again** | a new commission, with `replaces` and the identity of the old one. It may take up the old work |
| **Its parts** | go on. A larger commission takes none of its parts with it. The board shows which are still open, and each is withdrawn by itself |
| **A registration that names it** | is withdrawn as well, by its own route. Until then the board shows it as a loose end, and nothing new can be registered for it |

**If the maker delivers in the same moment,** only one of the two gets the next number. The other sees what has happened and decides anew.

### The board

**Four columns, worked out from the records and from nothing else.** The script takes all records from `repertoire` and from the queue. One that lies in both counts once, by its identity, and if the two differ it says so and stops. It puts the records of each commission in order by `follows`. The last one that changes the standing gives the column. What was withdrawn stands in no column but in a line of its own beneath the board, with the number and the names.

| Commissioned | Claimed | Created | Closed |
|---|---|---|---|
| for which seat, or for any | who holds it | who holds it; whether a review or a rework came last, and which reviews have no answer yet; not reviewed, own review only or independently reviewed | what was accepted, by whom, and whether it had been reviewed independently |

> *Withdrawn: 1. Grimm, evidence-louis-grimm, by the Impresario on 3 January; one creation, not accepted.*

The same board can be asked for one scope with everything beneath it, for one seat, or for one holder. **The history** shows one commission with all its records, also a closed or withdrawn one.

#### Seeing it at any moment

**The board is live, and the Owner doesn't have to wait for a landing.** One script makes it, and there are two ways to ask:

| | How | For whom |
|---|---|---|
| **A page on GitHub** | *Actions*, *The board*, *Run workflow*. A minute later the four columns stand on the page of that run. The same runs by itself after every push to one of the queues, so the newest run usually has it already | the Owner, on any device, without a clone. It can be asked for a scope or a seat |
| **A command** | `node delivery/items.ts board`. It fetches both queues and `repertoire` first | the seats |

**Below the commissions it shows the letters that wait for the Owner.** At the top stand the exact commits of `repertoire` and of both queues that it was made from. The same commits always give the same board, letter for letter: commissions are sorted by scope and then by age, no clock and no model has a say, and nothing is guessed. If a record can't be read, the board names it and doesn't leave it out silently.

The workflow may only read. It changes nothing, stores no board in the repository, and GitHub forgets old runs after a while. It is part of the first Rigging pull request.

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

**A scope chosen wrongly isn't repaired by moving the file.** It takes a new commission. The wrong one is withdrawn, and the new one names it with `replaces`.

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

**The Owner needs no clone.** The page [on GitHub](#seeing-it-at-any-moment) shows the board and the letters that wait for the Owner, at any moment. We keep no list as a file, because it would have to change with every push, and two seats would always be in each other's way.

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

**The check asks** that this commission has arrived, is neither closed nor withdrawn, and is for that unit. `issue` is refused in anything new.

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
| 2 | **One Rigging pull request:** check, scripts, the page with the board and both guides in the new form. It knows only the new form | Preview Panel builds, Owner approves |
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
5. After a release any seat may claim. A seat may rework without having been reviewed.
6. Only the seat that commissioned, or the Owner, withdraws. Withdrawn work stands beneath the board and in no column.
