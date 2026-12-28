# From the accepted Place to the open house

*Items 1662 to 1664, for the Owner and the Impresario. State of 28 December 2026, 23:55 Copenhagen. This page authorizes nothing and casts nothing.*

**Andersen is seven steps from its Opening and Grimm seven too, with one more text on the way.** Both Places are accepted and stand in their Rehearsals. The sessions for the first texts have the Owner's yes. Nothing in one house waits for the other, except the last step: only one Opening goes at a time.

**One thing on this road doesn't exist yet: a way to run the readings.** The Critic's encounter and the two Danish readings are sessions with a model. Today's scripts only know authors, and there shall be [no new PowerShell](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/584#issuecomment-8167008660). So [the new runner](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/613) has to be able to read before the first house can close. That is why its design comes next.

## The road

| | Step | Andersen | Grimm | What it needs from the Owner |
|---:|---|---|---|---|
| **1** | **The first texts are written,** one session for each house | *Fortæller*, a Process, a Pitch. Each may be left out | *Erzähler*, a Process, a Pitch. Each may be left out. **The Director** in a session of its own. It holds nothing up | given ([#617](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/617), [#618](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/618)). The Owner starts them |
| **2** | **They are read and accepted,** each text by itself. Scene Shop reads, the programs check | | the Owner reads the German | a yes or no for each text |
| **3** | **The house is put together:** the overview with the names of its chairs, the Repertoire, the Sourcebook, the front page with its table of works, `AGENTS.md` | in Danish and English | in German and English | the approval of one pull request |
| **4** | **The Danish is read** by the two tested models, and every mark is checked by hand | the texts and the overview together | not needed | a yes for two sessions |
| **5** | **The Critic meets the finished Company,** once, with [one question](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165269376). The letter goes to the Owner unedited. It is no gate | | | a yes for each house |
| **6** | **The Closing.** The whole house is checked with one command first ([1636](../check-playhouse/README.md)) | | | the approval |
| **7** | **The Opening** into `repertoire`, after a Sync if something else has landed | first, if nothing holds it up | second, or first if it is ready earlier | the approval |
| | **The root front page** gets the link to the house | right after the Opening, because the link leads nowhere before | the same, by itself | the approval |

**If something changes a text in step 4,** the change is cast before step 5. The Critic should meet what will open.

**If no text but the Place is accepted,** the house can still close, with an overview that names no chair. The Owner is asked first whether that is worth opening.

**The Personas come later,** in a second commission of each house. They hold nothing up.

## What can go on at the same time

| | |
|---|---|
| **both houses** | steps 1 to 6, each at its own pace |
| **already now, before the first texts** | the Sourcebook with what the Places' authors handed in, the records of the two sessions, the front pages, the questions for steps 4 and 5, the root front page |
| **one after the other** | the two Openings, and every other pull request into `repertoire`, such as the queues. Each landing makes the other approvals stale until the merge queue is there |

## What only the Owner can bring

1. **A place for the conversation.** All front pages invite the visitor to write, and the link has to lead somewhere. GitHub Discussions are approved in principle and still switched off. *Settings, General, Features, Discussions* turns them on, and then one conversation is opened for each house and one for the root. **Without them** the houses can open all the same: their pages go out without the invitation and get it later.
2. **The yes for the readings** in steps 4 and 5. We bring the exact questions once the runner is decided.

## The Sourcebook of a house

**Each house has one, in English: `playhouses/<house>/sourcebook.md`.** It is a record and isn't lent. A visitor finds there what is known, what isn't, and what was made up.

**It grows with the texts and isn't written at the end.** Each author hands in an account of their own choices. The account goes into the Sourcebook in the same pull request as the text. So nothing can be lost between a session and the Opening. **Both Places are accepted already, so their accounts come in first, and that can happen now.**

**The four sections keep what is attested apart from what is invented:**

| Section | Holds |
|---|---|
| *Line of Work* | what the author wanted to find out or decide |
| *Origin* | **what is attested:** which witness says what, and whether the author saw it or only heard of it |
| *Restrictions* | what the witnesses don't show, and what nobody knows |
| *Encoding* | **what the author made of it,** with every invention called one |

Under each section the texts of the house stand one after the other, each with its author's own words. Nobody smooths them. **What the authors haven't seen themselves,** the operator adds under *Origin*: the evidence that [the operator's brief](../final-briefs/playhouse-openings/andersen/commissions/playhouses-andersen/operator-brief.md) assigns to each text, with its sources named and linked. That comes in step 3, when it is clear which texts were accepted.

[`sourcebook.ts`](../house-records/sourcebook.ts) puts the accounts together. It moves words and writes none, and it stops if a section is missing.

```
node sourcebook.ts andersen <account of the Place> <account of the next text> > sourcebook.md
```

We tried it with both real accounts, as they stand in [#614](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/614) and [#616](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/616). Every line is there. **For the pull request please use the two files from the rooms,** because a pull request's text may differ from them by a line break. If the author of the first texts hands in one account for all three, it goes in as one.

## The record of a session

**Today only one machine knows what happened in a session.** If it breaks, nobody can show any more that an accepted text came from its author unchanged.

**We propose one page for each session, beside its authorization:** `commissions/playhouses-<house>/authorizations/auth-002-record.md`. That folder is protected already, so what lands there can't be changed later.

| Stands there | Doesn't stand there |
|---|---|
| when it began and how long it took, for each message | the login |
| model, program, tools, number of connectors | names of folders or accounts on the machine |
| every file that went in and came out, with its hash | the number of the session |
| that the accepted file is the author's, byte for byte | **what was said in the session.** Only its hash stands there |
| how it ended, with every stop | |

**Every session gets one,** also a session that failed or whose text was refused. Otherwise the reserve looks as if it had never been used.

**The words of the session never enter the repository.** The Owner [keeps them privately or deletes them](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8167226151), as the Owner likes. No period is promised, so the hash in the record can be compared with the words only while they exist. The public record stands on its own, and no later author receives the words.

[`session-record.ts`](../house-records/session-record.ts) writes the page from the room. It changes nothing there and stops if a login or a path of the machine would stand in the page.

```
node session-record.ts <room-9> auth-002 playhouses/andersen/playhouse.md=<its path in the room> > auth-002-record.md
```

**In the new runner** this becomes its last step, and nobody has to think of it. Until then the five sessions of today need the script.

## The next pull request for each house

**One Casting, `workshop/playhouses/<house>/records`, with two files:** the Sourcebook begun with the Place, and the record of the session that wrote it. It can wait for the first texts and travel with them. Then the Owner has one approval less.

## Checked

Linux, Node 24, on the Andersen Rehearsal as it is (`716ef3d`). The Casting with both files passes the delivery check. The Dramaturg's index accepts the begun Sourcebook without a finding. The house check names exactly what is still missing: the overview and the Repertoire. The record was made from a room of our own with Windows line ends, not from the real one. It stopped for a file that wasn't the author's, for a path of the machine, and for a message without a result. **Not run:** Windows. No session was started and no room was opened.
