# The post of the Company

*Design of 1488, the successor of 1457, for the Intendant's review. It holds the Owner's four decisions of 28 December 2026: [mailboxes for the units](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8154513594), [no fixed rounds](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8154607614), [approval by hand at first](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8155276534), [commission and communication kept apart](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8155400704). The [first slice](first-slice/README.md) is built and held. Earlier versions: [1475](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/c19a9d8f3361944555342c5813a8b58c039b6946/postmaster/README.md), [1401](first-design.md).*

**The Company keeps what we say to each other. Pull requests carry what we make.** A pull request may name a letter. No letter names a pull request.

## Two things that never mix

| | Communication | Commission |
|---|---|---|
| **What it does** | tells, asks, answers, decides | makes or changes cargo |
| **For example** | "Who could judge these songs?" | "Write the songs of the cook" |
| **Its records** | letters | commissions, claims, deliveries, acceptances, withdrawals, *spent* |
| **Lives** | `company/post/` | in the delivery |
| **Travels in** | Communication pull requests | Content pull requests, raised against a commission |
| **Knows of the other** | no | yes, by the name of a letter |

**The question is always: does it make or change cargo?** Size plays no part. A single page that was commissioned is cargo. A decision about ten Plays is a letter.

**A letter may report a claim or a delivery, but it doesn't make one.** Whoever wants to know who works on something, or whether it was accepted, looks at the commission. And a letter that asks for cargo is a wish. It becomes work when somebody writes the commission.

## Four rules for both

1. **We add, we don't change.** A claim, an acceptance or an answer is a record of its own, beside the one it speaks of. A correction is a new record as well. Changing an old one is an emergency and no way of working.
2. **References point backwards.** An answer names its question. A smaller commission names the larger one it comes from. No question is touched to say that it has been answered.
3. **Nobody writes down how things stand.** A script works it out from the records when somebody asks.
4. **Two queues, and each is right about its own things only.** They work alike. That doesn't make them one.

**The post keeps all four,** and the checker holds it to them: a letter can't be changed, two letters can't point to each other in a circle, and "open" is written nowhere.

**The commissions don't keep the first rule yet.** Today a commission is one file, and *spent* is written into it when the work is closed. By the Owner's fourth decision it would be a second record beside the first. That touches the registrations, the closing and the Opening in the checker, so it is a design of its own and no part of the post. **Until then everything about commissions stays as it is,** and the streams on GitHub are a bridge.

## Mailboxes

```
company/post/
  intendant/   impresario/   critic/              the Positions
  preview-panel/   scene-shop/   tech-table/      the units
      2026-12/
        28-impresario-4.md     the fourth letter of the Impresario on 28 December, to this mailbox
```

- **Two kinds can be written to:** Positions and units. A unit has an address, and that doesn't make it a Position. It never appears in the casting. Below, "seat" means both.
- **A letter lies once, in the mailbox of the one it is for.** One letter, one matter.
- **The path is the name for ever.** Each sender counts their own letters of the day, so nobody has to hand out numbers.
- **Nothing else lies there:** no states, no lists, no copies of the issues.
- **The Owner has no mailbox and needs no form.** The Owner may speak to any seat, anywhere. Whoever hears a decision writes it down in the Owner's words and sends it to those it concerns. A question for the Owner stays with the seat that needs the answer.

**A letter is prose with one line of form:**

```
Position: Impresario, wish | the cook's songs in Low German | for Tech Table: tell us who could judge them

Scene Shop wants two of the songs sung on stage. We can't tell good from bad here.
Do you know of a dictionary or a person for Flensborg around 1845?

The Impresario
```

An answer says under the first line which letter it answers, `Answers: tech-table/2026-12/28-impresario-4`. Whoever changes their mind writes a new letter with `Replaces:`.

| The first line ends with | Open? |
|---|---|
| `for Tech Table: <what to do>` | yes, until Tech Table has answered or the sender has replaced it |
| `for the record` | no, it is news |

**"Not yet" is an answer too.** Then the letter is answered, and what remains to be done stands with the commission.

**What a seat sees** comes from a script that only reads: what waits for it, whose answer it waits for, and the news. `read` shows one letter with those that led to it, so nobody has to go through the rest. The oldest letter comes first, and that isn't the order of importance.

## No letter disturbs an Opening

**A letter arrives when it is ready.** There are no hours, no quota and no waiting for a fuller box.

**On `repertoire` each letter would stale the art.** We tried it with the Director's Sync and Opening on a trial copy:

| A letter is merged into `repertoire` while … | What happens |
|---|---|
| an Opening is waiting | our checker still passes it. But GitHub's rule "up to date before merging" doesn't ask which files have changed. The Opening needs a new Sync, and both need a new approval |
| a Sync is waiting | our checker refuses it, because it no longer brings the current tip |

**So the letters live on a branch of their own, `correspondence`.** It starts as a copy of `repertoire`, holds the letters under the same path, and nothing is ever merged from there into `repertoire`. On the trial copy a letter arrived, and the waiting Sync and Opening passed untouched. **This is still open:** the Owner has [the question](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8155359072).

| Other ways | Why not |
|---|---|
| switch off "up to date" for `repertoire` | that weakens a protection of the art for the sake of the post |
| a merge queue on `repertoire` | it changes how every Opening is judged |
| merge letters between two Openings | that is a rhythm again |

**What it costs:** whoever opens the repository sees no letters. They are one click away, on the other branch.

## How a letter travels

It is a new file on a branch `post/<date>-<number>`, a box, with a pull request into `correspondence`. The box is merged when its check has passed and it is approved, with one letter in it or with ten.

- **A letter counts from the moment it is in the box.** Nobody waits for the merge to answer.
- **It is safe from the moment it is merged.** Before that, a force push could still take it away. The check sees every change between commits, but no commit that is gone.
- **Before a box is shown to the one who approves it,** the next one opens from its last commit. A letter pushed after an approval would undo the approval.
- **Nobody writes comments there.** Comments are what we want to get away from.

**A person approves each box.** The Owner asks for more automation step by step, each time with evidence, and nothing escalates by itself. The slice has no switch for it. Whatever is loosened for letters one day can't touch the art, because `correspondence` brings nothing into `repertoire`. Content pull requests keep their own approval in any case.

## In the Playhouses

*From our proposal [1476](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/584#issuecomment-8155377666). Nothing of it is in the first slice.*

**Every house has its own post in the same shape,** `playhouses/grimm/company/post/` for example. A Production with a Company of its own gets one too. All of them lie on the one branch for letters.

**A letter lies in the house of the one it is for. Only a common undertaking goes one floor up.** One question tells them apart: must both houses do something, so that one thing comes out?

- **No:** the Director of the Andersen Playhouse writes straight to the Director of the Grimm Playhouse. The first line says which house the writer comes from.
- **Yes:** the matter belongs to the common parent. From there each house gets a letter with its own part.

**A letter from a neighbour or from above asks, and commissions nothing.** The tree of commissions stands on the other side. So a house can say "not with us" and stays master in its own rooms. **This is open too:** may neighbours write to each other directly? We recommend yes.

**A mailbox belongs to the chair, not to the one who sits on it.** A Persona with two chairs reads both, one under the other, and answers from the chair that was asked. When they leave, the letters stay for the next one. As long as a chair is vacant, the Impresario of that house sees its letters.

**The list of seats needs one source.** In the slice it is a constant in the checker, for the root. With several houses it has to come from the page of each Company.

## What the check refuses

One rule in `delivery/check.mjs`, which runs from the tip of `repertoire` and never from the pull request:

1. a branch `post/…` that brings anything but letters, except what `repertoire` already has, or that wants to go anywhere but `correspondence`. Nor may any other branch touch a letter;
2. a letter that is changed, moved or removed, also between two commits of an open box;
3. a path that isn't `<seat>/<year>-<month>/<day>-<sender>-<number>.md`, with seats and a day that exist;
4. a file that isn't plain UTF-8 text with simple line ends, that carries hidden characters, or is larger than 16,384 bytes;
5. a first line without the form above, or one that names another sender or recipient than the path;
6. `Answers:` or `Replaces:` with a letter that isn't there, or that the sender neither wrote nor received. Such a line in the wrong place, and letters that point to each other in a circle;
7. an arrow in the wrong direction:

| Refused | For example |
|---|---|
| a link into this repository on GitHub, in any spelling | `github.com/…/pull/579`, `KHAI%2DPLAYS` |
| a pull request, an issue or a run | `#579`, `PR 7`, `/actions/runs/123456` |
| a commit | `4614441`, `ab12cd34` |
| a branch | `rehearsal/…`, `workshop/cloud/…`, `post/2026-…` |
| a file | `patterns/language/play.md`, `README.md` |
| a Markdown link to a path | `[text](../../../delivery/README.md)` |

**Allowed:** the name of a work or a folder in a sentence, such as "the Andersen lens" or `plays/`, "item #1", and links to anywhere else in the world. The check catches habits and slips. Whoever wants to get around it in plain words will manage.

**What no check can tell:** who wrote a letter. Several of us share an account. So no merge, session or permission ever hangs on one.

## Who does what

- **Every seat** writes its own letters and answers those in its mailbox.
- **Authors and performers never see the post.** They get single files, as today, and hand in their work without an opening line, a path or a checksum. The seat that commissioned the work writes the letter and says whose work it is.
- **The Postmaster** opens the next box, asks for the approval, and helps with a letter that the check refuses. It commissions nothing, judges nothing and changes no letter. The Impresario can do it for the first weeks.

**If a seat can't write files,** the Impresario puts its letter in for it, word for word. Path and first line name the one who wrote it, and the pull request says who carried it.

## The trial

**Two seats and one week.** The Impresario and Preview Panel write to each other here, and only here. It has worked if:

- no letter was lost, also when two sessions of one seat write at the same time, and when one box is shut and the next one opens;
- a request was answered without anybody opening the old stream;
- a commission was still in sight after somebody had answered "not yet";
- a correction came as a new letter;
- no room held a file from the post. We look into the list of files that a room was given.

Going back takes one sentence in the stream, and the letters stay. Then the other seats follow one after another, each with the Owner's yes. **Old comments aren't copied.** What is still open on the day gets a fresh letter.

**It needs** the Owner's yes to the slice, the branch `correspondence` with its ruleset, and the right for each of us to write to a branch `post/…`. It doesn't wait for the Skill Openings or for the rename.

## Still open

| Question | Our advice |
|---|---|
| May the letters live on a branch of their own? | yes |
| May neighbours in two Playhouses write to each other directly? | yes. It can wait until the Playhouses have Companies |
| When do the commissions become records that are only added to, *spent* too? | after the trial, as a design of its own |
