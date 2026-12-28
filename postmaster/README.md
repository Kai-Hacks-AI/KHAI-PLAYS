# The post of the Company

*Design of 1504, the successor of 1488. It holds the Owner's decisions of 28 December 2026: [mailboxes for the units](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8154513594), [no fixed rounds](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8154607614), [approval by hand at first](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8155276534), [commission and communication kept apart](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8155400704), [no separate home for letters](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8156387625), [a standing queue is possible](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8156422964), [no force pushes](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8156435740), [parallel streams](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8156908487). The [first slice](first-slice/README.md) is built and held. Earlier versions: [1488](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/1c1feedba4c48922ad0c932b7c5b83fadd083a9c/postmaster/README.md), [1475](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/c19a9d8f3361944555342c5813a8b58c039b6946/postmaster/README.md), [1401](first-design.md).*

**Two things have changed since this was written.** The Owner decided on 28 December that a queue goes straight into `repertoire`, so there are no boxes, and that there are exactly two queues. [The two queues](../queues/README.md) and [the page for the Owner](../queues/owner-setup.md) hold what counts. Where this page speaks of a box, read: the pull request of the queue itself.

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

**The post keeps all four:** a letter that has arrived can't be changed, two letters can't point to each other in a circle, and "open" is written nowhere.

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

## How a letter travels

**A letter waits on one branch and lives on another.** The branch `queue/communication` is the way in. `repertoire` is the home.

```
a seat  ── push ──▶  queue/communication  ── a box, with an approval ──▶  repertoire
                     read at once                                     kept for ever
```

1. **A seat pushes its letter to `queue/communication`.** From then on everybody can read it and answer it. Nobody waits for an approval to go on talking.
2. **The Postmaster takes what waits into a box,** the branch `box/communication` with a pull request into `repertoire`.
3. **The check compares each letter with the queue, word for word.** Then the Owner approves, and the box is merged.

**Nothing is added to a box.** A letter that comes later takes the next one, so an approval holds. If the check refuses a letter, it stays behind and the others go.

**Why a queue of our own, and not a pull request for each letter?** Two seats can write at once, and Git takes one push after the other. A letter written while the Owner reads doesn't undo the approval. A seat reads in two places that never change, and not on every open box. And later one event, the push, is enough to start whatever the Owner wants done by itself.

### What the queue is not

- **It is no second home.** What has arrived is read from `repertoire`. If the queue were gone one day, only the letters that still wait would be missing.
- **It is no place to work.** A box takes letters from it. Anything else that lies there stays there.
- **Nothing vanishes from it quietly.** With force pushes refused, its history is complete. If a good letter is changed or taken out before it arrives, `post.mjs` shows that to everybody. A letter that the check refuses may be repaired by its sender, with an ordinary commit.

### What the Owner sees and approves

**A box shows new letters in full, and nothing else.** Its description lists their first lines: who wants what from whom. The Owner reads them there and doesn't have to look for them.

**The approval says: these letters may be kept.** It doesn't say yes to what they ask. A wish for cargo still needs its commission, and a decision still needs the Owner's own words.

**What stands guard until then:**

| | |
|---|---|
| Only letters, only new ones | our check |
| Each as it waits in the queue | our check |
| No reference to a pull request, an issue, a branch, a commit or a file | our check |
| Nothing that has arrived is changed, moved or removed, on any route | our check |
| Up to date, approved by somebody else than the one who pushed last | the protection of `repertoire`, unchanged |

**More by itself comes only at the Owner's word,** step by step, each time with evidence. The slice has no switch for it.

### Which settings the queue needs

**None on `repertoire`.** For the new branches there are two rules, and they are the Owner's to switch on:

- `post/*` refuses force pushes, as the Owner decided in principle;
- `queue/communication` can't be deleted. Otherwise somebody could take it away and set it up anew, which comes to the same as a force push.

## Many streams into `repertoire`

**The Owner wants work to arrive side by side.** A letter shall not wait because an Opening is open. The same goes for a registration, a repair or a second Opening.

### What stands in the way today

We tried it on a trial copy, with the Director's real Sync and Opening:

| A letter is merged while … | Our checker | GitHub |
|---|---|---|
| an Opening waits | passes it on the new tip | stops it. "Up to date before merging" asks for a Sync. That is a new commit, so the approval is gone |
| a Sync waits | refuses it. A Sync has to bring the newest tip | lets it pass |

**Can the rule of freshness simply overlook letters? No.** The condition could be said exactly: everything merged since then only adds files under `company/post/`. For the content that would be safe. No unit owns that folder, and no other route may touch it. But GitHub's rule knows the whole branch or nothing. We'd have to switch it off, and our check can't stand in for it. It runs when a pull request changes, not when `repertoire` moves. An Opening judged this morning would stay green, whatever was merged since.

### Merge queue and stacks

**A [merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue)** lines up approved pull requests. GitHub builds each merge on the newest tip and those before it, runs the check on that result, and merges when it passes. It is there for public repositories of an organization, as ours is.

**A [stack](https://docs.github.com/en/pull-requests/reference/stacked-pull-requests)** is a chain of pull requests, each one built on the one below. They land from the bottom up. GitHub has offered this for everyone since October.

| | Merge queue | Stack | Both |
|---|---|---|---|
| **Independent work side by side** | yes, this is what it is for | no. It makes one thing wait for another that it doesn't need | yes |
| **Merges one after the other** | yes | only inside the chain | yes |
| **Judged on the result, before the merge** | yes, on the real one | as if each part went to `repertoire` | yes |
| **Work that needs other work first** | only in the order in which it was lined up | yes | yes. If one falls out, all above it fall out too |
| **Approval** | stays. Nobody pushes to the pull request | stays after a rebase, if the change itself is the same | stays |
| **Our Rehearsals** | fit | don't fit. A stack needs a history without merges, and a Rehearsal consists of them | stacks don't fit |
| **No force pushes** | kept | broken. To move a stack, its branches are rebased, and that rewrites them | broken by the stack |
| **Our checker** | has to learn a second kind of event | loads its rules and registrations from the tip. The upper part can't use what the lower one brings before that is merged | both |

**We recommend the merge queue, one entry at a time, and no stacks.** Where one piece needs another, our order already says so: checker, then registry, then registration, then Casting. The upper piece can't be judged earlier, stack or no stack.

**It would help more than the post.** On the trial copy our checker passed the Opening on the tip that already held the letter, without any new Sync. So in the queue an Opening would need a Sync only if there is a real conflict. That saves a merge and an approval each time.

**Letters keep their own queue in front of it.** One box means one approval for ten letters. The two queues do different things: ours collects letters, GitHub's orders merges.

### What would have to change

| | Today | For a merge queue |
|---|---|---|
| the ruleset `opening` | up to date before merging | the rule "require merge queue", with one entry built and merged at a time, by merge commit. Whether "up to date" may stay on beside it isn't documented |
| `delivery.yml` | runs for `pull_request` | runs for `merge_group` too. That event doesn't name the branch of the pull request, and our routes are read from that name. So the job has to look it up, with a right to read pull requests |
| `check.mjs` | base and tip must be the same | the same, as long as one entry is built at a time. We tried the other case: an Opening that is built behind a letter still in line is refused |
| `verify-verdict.mjs` | is run by hand between the green check and the merge | has to run before the pull request is lined up |
| `delivery/README.md` | at most one Opening open at a time | that rule could go. Two Openings would land one after the other |
| `rulesets.mjs` | demands "up to date" of every ruleset | accepts the merge queue in its place, for `opening` only |

**Nothing gets looser in the content:** the approval, the code owners, the approval of the last push and our check all stay. Each merge would be judged on the tip it really lands on.

**One thing is lost: the last look.** Today the Impresario verifies the green check and then merges by hand. In a queue GitHub merges as soon as the check is green. The hand moves forward, to the moment when somebody lines the pull request up.

**The Rehearsals stay as they are.** Their ruleset covers a pattern of branches, and GitHub doesn't allow a merge queue for patterns. Two Castings into one Rehearsal still go one after the other.

### What we don't know yet

GitHub's pages don't answer these. An empty repository of its own would, in an afternoon and without risk to ours:

1. Does "up to date before merging" beside the queue still ask for a Sync?
2. Has the commit that the queue builds exactly two parents, the tip and the pull request? Our checker insists on it.
3. With one entry at a time, is the base always the current tip?
4. What happens to an approval when another entry is merged first? One page says that an approval falls when the shared ancestor of the two branches changes. By that, a letter changes nothing.
5. Who appears as the one who merged?

### Until then

**The slice works with both.** Without a merge queue a box lets a waiting Sync or Opening go first and follows right after it. Its letters are read all the while. The last four Openings took 13, 14, 25 and 36 minutes from Sync to merge, but the Director's has been waiting for more than two hours. With a merge queue the box waits for nothing but its approval. In the guide that is one sentence.

## In the Playhouses

*From our proposal [1476](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/584#issuecomment-8155377666). Nothing of it is in the first slice.*

**Every house has its own post in the same shape,** `playhouses/grimm/company/post/` for example. A Production with a Company of its own gets one too. All of them travel through the one queue.

**A letter lies in the house of the one it is for. Only a common undertaking goes one floor up.** One question tells them apart: must both houses do something, so that one thing comes out?

- **No:** the Director of the Andersen Playhouse writes straight to the Director of the Grimm Playhouse. The first line says which house the writer comes from.
- **Yes:** the matter belongs to the common parent. From there each house gets a letter with its own part.

**A letter from a neighbour or from above asks, and commissions nothing.** The tree of commissions stands on the other side. So a house can say "not with us" and stays master in its own rooms. **This is open too:** may neighbours write to each other directly? We recommend yes.

**A mailbox belongs to the chair, not to the one who sits on it.** A Persona with two chairs reads both, one under the other, and answers from the chair that was asked. When they leave, the letters stay for the next one. As long as a chair is vacant, the Impresario of that house sees its letters.

**The list of seats needs one source.** In the slice it is a constant in the checker, for the root. With several houses it has to come from the page of each Company.

## What the check refuses

One rule in `delivery/check.mjs`, which runs from the tip of `repertoire` and never from the pull request:

1. a box that brings anything but letters, or a letter that doesn't wait like this in the queue. Nor may any other branch bring a letter. A Sync may carry those that have arrived;
2. a letter that has arrived and is changed, moved or removed, on any route;
3. a path that isn't `<seat>/<year>-<month>/<day>-<sender>-<number>.md`, with seats and a day that exist;
4. a file that isn't plain UTF-8 text with simple line ends, that carries hidden characters, or is larger than 16,384 bytes;
5. a first line without the form above, or one that names another sender or recipient than the path;
6. `Answers:` or `Replaces:` with a letter that isn't there, or that the sender neither wrote nor received. Such a line in the wrong place, and letters that point to each other in a circle;
7. an arrow in the wrong direction:

| Refused | For example |
|---|---|
| a link into this repository on GitHub, in any spelling | `github.com/…/pull/579`, `KHAI%2DPLAYS` |
| a pull request, an issue or a run | `#579`, `PR 7`, `/actions/runs/123456` |
| a commit | `4614441`, `ab12cd34`. Digits alone are refused only if this repository has such a commit |
| a branch | `rehearsal/…`, `workshop/cloud/…`, `post/2026-…` |
| a file | `patterns/language/play.md`, `README.md` |
| a Markdown link to a path | `[text](../../../delivery/README.md)` |

**Allowed:** the name of a work or a folder in a sentence, such as "the Andersen lens" or `plays/`, "item #1", and links to anywhere else in the world. The check catches habits and slips. Whoever wants to get around it in plain words will manage.

**What no check can tell:** who wrote a letter. Several of us share an account. So no merge, session or permission ever hangs on one.

## Who does what

- **Every seat** writes its own letters and answers those in its mailbox.
- **Authors and performers never see the post.** They get single files, as today, and hand in their work without an opening line, a path or a checksum. The seat that commissioned the work writes the letter and says whose work it is.
- **The Postmaster** makes the box, asks for the approval, and helps with a letter that the check refuses. It commissions nothing, judges nothing and changes no letter. The Impresario can do it for the first weeks.

**If a seat can't push,** the Impresario puts its letter into the queue for it, word for word. Path and first line name the one who wrote it, and the commit says who carried it.

## The trial

**Two seats, until the evidence is there.** The Owner decided on [28 December](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8164531375): "event & evidence driven. Not time driven." What has to be shown stands with [the queues](../queues/README.md#when-the-issue-streams-retire). The Impresario and Preview Panel write to each other here, and only here. It has worked if:

- no letter was lost, also when two sessions of one seat push at the same time, and when a letter comes while a box is waiting for its approval;
- no Sync and no Opening had to be made anew because of a box;
- a request was answered without anybody opening the old stream;
- a commission was still in sight after somebody had answered "not yet";
- a correction came as a new letter;
- no room held a file from the post. We look into the list of files that a room was given.

Going back takes one sentence in the stream, and the letters stay. Then the other seats follow one after another, each with the Owner's yes. **Old comments aren't copied.** What is still open on the day gets a fresh letter.

**It needs** the Owner's yes to the slice, the branch `queue/communication` with its two rules, and the right for each of us to push there. It doesn't wait for the Skill Openings or for the rename.

## Still open

| Question | Our advice |
|---|---|
| May we try a merge queue in an empty repository of its own? | yes, before anything here is changed |
| Does the post begin before that, with boxes that let an Opening go first? | yes, as a step on the way and not as the goal |
| May neighbours in two Playhouses write to each other directly? | yes. It can wait until the Playhouses have Companies |
| When do the commissions become records that are only added to, *spent* too? | after the trial, as a design of its own |
