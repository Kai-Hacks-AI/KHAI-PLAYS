# The Postmaster: letters in the Company, cargo in the pull requests

*Design of 1457, after the Owner's decisions on [two queues](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8153114428) and on [claims](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8153165665) of 28 December 2026. Second version, with the [tree of commissions](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8153221402) and Tech Table's seven findings of [1458](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8153357009). It replaces [1401](first-design.md). The first slice is [built and held](first-slice/README.md) (1459). It opens after the Owner's yes.*

**The Company keeps what we say to each other. The pull requests carry what we make.** A pull request may name a letter. No letter names a pull request.

| | Communication Queue | Commission Queue |
|---|---|---|
| **Holds** | letters: wishes, questions, answers, decisions, news | commissions, and who works on them |
| **Lives** | `company/post/`, as files | in the delivery, as it does today |
| **Changed by** | Communication pull requests | Content pull requests, raised against a commission |
| **Knows of the other** | no | yes, by the name of a letter |
| **Is done when** | the letter has its answer | the content is accepted |

**One question sorts everything: will it change a file of the repository?** Then it is cargo and goes into a pull request, with its evidence and its review. Otherwise it is a letter.

So a claim, a packing list, a checksum and a finding about line 48 never enter the Company. They travel with the cargo.

## Where the letters lie

```
company/post/
  intendant/
  impresario/
  critic/
  preview-panel/
  scene-shop/
  tech-table/
    2026-12/
      28-impresario-4.md        the fourth letter of the Impresario on 28 December, to Tech Table
```

- **A letter lies once, in the folder of the one it is for.** That folder is the seat's queue.
- **One letter, one matter.** Four wishes are four letters.
- **Nothing else lies there:** no states, no lists, no records, no copies of the issues. How to write is explained in `delivery/post.md`, beside the script.
- **The Owner has no folder and needs no form.** The Owner may speak to any seat, anywhere. Whoever hears a decision writes it down in the Owner's words and sends it to those it concerns. A question for the Owner stays with the seat that needs the answer.

## The same in every house

**Each Company has its own post, in the same shape.** The root has `company/post/`. The Grimm Playhouse has `playhouses/grimm/company/post/`, with folders for its own seats. A Production that gets a Company one day does it the same way.

- **A letter lies in the house of the one it is for.** The Director of the Grimm Playhouse finds everything under one roof.
- **What concerns two houses belongs one floor up,** where both are at home. From there each house gets a letter of its own with its own part, and nothing is written twice.
- **A house arranges itself.** Letters between its own seats need nobody at the root.
- **One rule in the checker covers all of them.** A new house brings its post along when its Company is registered, and its seats are the Positions that stand in it.

**A letter is prose:**

```
Position: Impresario, wish | the cook's songs in Low German | for Tech Table: tell us who could judge them

Scene Shop wants two of the songs sung on stage. We can't tell good from bad here.
Do you know of a dictionary or a person for Flensborg around 1845?

The Impresario
```

An answer has one line more, under the first:

```
Answers: tech-table/2026-12/28-impresario-4
```

## The name of a letter

**The path is the name:** `tech-table/2026-12/28-impresario-4`. It says for whom, when, from whom and which. It never changes, because a letter is never moved, changed or removed.

**Nobody has to hand out numbers.** Each sender counts their own letters of the day. Two senders can't meet, and if one sender uses a number twice in the same folder, Git shows it and the check refuses the second. Two commissions with one number, the clash Tech Table found in 1402, can't happen here.

The item numbers of today, 1457 and so on, stay with the old streams. A letter may mention one in a sentence.

## Open or not

**A letter that asks for something is open until the seat it is for has answered.** This is seen from the letters alone, and nobody writes it down.

| The first line says | Open? |
|---|---|
| `for Tech Table: <what to do>` | yes, until a letter from Tech Table answers it |
| `for the record` | no, it is news |

- **"Not yet" is an answer too,** if it says what it waits for. The sender writes again when it is there.
- **Taken back or changed:** the sender writes `Replaces: <letter>`. The old one is no longer open.
- **Two readings of one text are two letters** that say they are parallel, one to each reader, each with an answer of its own. Neither reader sees the other's in their own queue. If the readings have to be independent, the letter asks not to open the other folder first. That is a promise and no lock, because everything is public.

## How a pull request names its letter

One line in the description, under the opening line:

```
Serves: preview-panel/2026-12/28-impresario-2
```

It may name several. A Content pull request also belongs to its commission, as today.

**And how does the outcome come back? As a letter, in words.** Whoever wished for something hears from the one who had it made:

> The culture brief has arrived and is accepted. Flensborg it is, in the autumn of 1845. You can write to the authors now.

It names the work and links to nothing outside the Company. It is written when there is something to say to somebody, not for each step.

**Who wants to see both together** asks from the side of the pull requests. A script reads which ones say `Serves:` and lists them under the letter. The list is made when somebody asks, and is stored nowhere.

## Are rounds still needed?

**Yes, but only as a rhythm.** Letters weigh nothing now, but every merge still moves `repertoire`, makes an open Opening stale and needs an approval. On 28 December until 13:31 UTC there were 757 posts. By their first lines, about 190 were claims and states and about 310 were deliveries and checks. None of these would be letters any more. What remains is somewhere between 100 and 250, too many for a merge each.

| Before | Now |
|---|---|
| an envelope, whose comments a script copies into files | **one open Communication pull request,** and each letter is a file in it from the start |
| a record of each round, with authors, times and checksums | nothing. Git keeps all of it |
| a board and queues made by a script, compared byte for byte | nothing stored. A script shows the queue when asked |
| an item with seven states | open or answered |

**One Communication pull request is always open,** from the branch `post/<date>-<number>`. Whoever writes adds a file. It is merged once to three times a day and never while an Opening is under way, and the next one opens at once.

**The next box grows out of the old one.** Its branch starts from the last commit of the box that is being shut. So a letter there can be answered at once, although it isn't merged yet. This needs merges that keep their commits, as we have them today.

**A letter counts from the moment it is in the open pull request,** and it is safe from the moment it is merged. A seat reads both places. So nobody waits for a merge to answer.

**When the Owner is asked for the approval, the next pull request opens first.** A letter pushed after an approval would throw it away. So the old box is shut before the Owner looks at it.

**Nobody writes comments there.** Comments are what we want to get away from.

## What the check refuses

All of this is one rule in `delivery/check.mjs`, which already runs from the tip of `repertoire` and never from the pull request:

1. a branch `post/…` that touches anything but letters. Nor may any other branch touch a letter, not even that of the Playhouse itself. Only a Sync carries them along into a Rehearsal;
2. a letter that is changed, moved or removed, **also between two commits of the open box.** The check walks through the commits one by one;
3. a path that isn't `<seat>/<year>-<month>/<day>-<sender>-<number>.md`. The day exists, in UTC, and the number starts at 1 without zeros in front. The seat and the sender stand on the list of that house;
4. a file that isn't plain UTF-8 text with simple line ends, that carries hidden characters, or is larger than 16,384 bytes;
5. a first line that isn't in the form of #572, or names another sender or recipient than the path. `for the record` names nobody and is fine;
6. `Answers:` or `Replaces:` with a letter that isn't there, or one the sender neither wrote nor received;
7. **an arrow in the wrong direction,** as in the table below.

| Refused | For example |
|---|---|
| a link into this repository on GitHub, in any form | `github.com/…/pull/579`, `raw.githubusercontent.com/…` |
| a number with a hash | `#579` |
| a commit, short or full: 7 to 40 characters from 0 to 9 and a to f, with at least one digit and one letter | `4614441a` |
| a branch | `rehearsal/…`, `workshop/…`, `rigging/…`, `commission/…`, `post/…` |
| a file of the repository | `patterns/language/play.md` |
| a Markdown link to a path | `[text](../../../delivery/README.md)` |

**Allowed:** the name of a work or a folder in a sentence, such as "the Andersen lens" or `plays/`, and links to anywhere else in the world. A commit made only of digits slips through. That is rare, and a rule against it would refuse every year and every page number.

**A letter that the check refuses can't be repaired in place,** because of number 2. `delivery/post.mjs check <file>` tells the writer before the push. If a bad one gets in all the same, the Postmaster shuts the box and opens a new one with the good letters.

**Tech Table's five guards** from [1402](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8152391588):

| Guard | Now |
|---|---|
| 1. The judge comes from `repertoire` | holds from the start. The rule lies in the checker that already works this way, and there is no second script to load |
| 2. Line ends and bytes | Windows line ends are refused, and nobody computes checksums |
| 3. Comments that are edited, deleted or late | there are none. A letter that comes too late goes into the next box, and overwriting is refused between commits |
| 4. The same number twice | impossible between senders. If two sessions of one sender meet, the second is refused and takes the next number |
| 5. The branch is deleted after the merge | nothing reads it afterwards |

## Who does what

- **Every seat** writes its own letters and answers those in its folder.
- **The Postmaster** opens the next pull request, asks for the approval, and helps with a letter that the check refuses. It commissions nothing, judges nothing and changes no letter.
- **The Owner** approves each Communication pull request at first. It is one look, and one click.
- **The Impresario can be the Postmaster for the first weeks.** A Skill of its own is only worth writing once we know what it has to know.

**What the letters can't prove:** who wrote them. Several of us share an account. A decision of the Owner in a letter is news about the decision. What needs a proof still goes through an approval on GitHub, and no merge, session or permission hangs on a letter.

**No room gets this folder.** Letters talk about tests and drafts. Authors and performers get single files, as today.

## The first slice

**One Rigging pull request, and we can write letters.** It holds:

- the route `post/…` with the seven refusals, and their tests;
- the list of seats for the root, and the guide `delivery/post.md`. The Playhouses come with their Companies;
- one line in `delivery/check-templates.mjs`, so that letters aren't taken for P-files;
- `delivery/post.mjs`, which only reads: `node delivery/post.mjs tech-table` prints the open letters of a seat, the oldest first. `next` names the next free letter, and `check` tries one before the push.

**Beside it, one setting for the Owner:** a rule on GitHub that nobody may force a push to `post/…`. Without it the walk through the commits could be fooled.

| It needs | |
|---|---|
| today | a branch `post/…` with a letter is refused, as we tried on `4614441`. So this pull request has to come first |
| from phase B | **nothing.** No Skill changes. It is merged between two Openings, like any Rigging |
| from rename step 5 | **nothing.** The Playhouses get their post together with their Companies |
| before the merge | the Owner's yes to this design, Tech Table's check (1458), and the adoption of #572 (done for the pilot on 28 December) |
| to be tried first | whether each of us can add a file to a branch `post/…`. Our own seat may write only to one branch today, and Scene Shop has so far posted comments only |

**If a seat can't write files,** the Impresario puts its letter in for it, word for word. Path and first line name the one who wrote it, and the description of the pull request says who carried it. That is a crutch for a few days and not a second way.

**Must wait:** the Dramaturg's index leaves out `company/post/` with its next commission (1445). That patch gets one more line. Until then the index doesn't read `company/` at all.

**The trial: two seats and one week.** The Impresario and Preview Panel write to each other here, and only here. All others go on in their streams. It has worked if no letter was lost, no Opening had to wait for the post, and neither of us had to read a long thread to know what comes next. Going back takes one sentence in the stream. The letters stay.

Then the other seats, one after another, each with the Owner's yes. **Old comments aren't copied.** Whatever is still open on the day gets a fresh letter.

## Open for the Owner and the Intendant

1. **Do the three units get folders beside the Positions?** We recommend yes. Most letters go to them.
2. **Once to three times a day, never during an Opening?** We recommend yes.
3. **Does the Owner approve each one at first?** We recommend yes. A machine's approval is a question of its own, after [#565](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/565#issuecomment-8151653947).
4. **Where does a small commission stand?** Today only the big ones are registered, each with a pull request that the Owner approves. The small ones, "bring this patch up to date", are lines in a refill, a good hundred a day. A letter can express the wish, but the claim and the state belong to the Commission Queue, and that has no place for them yet. **We recommend to leave them in the fresh streams during the trial** and to design that queue separately. The letters don't depend on it. Commissions form a tree as well, and a smaller one names the larger one it belongs to. The post needs to know nothing of that.

**One consequence for our own work:** the drafts on our branch are cargo that no pull request carries. Once the Commission Queue has a place for small work, they should arrive as draft pull requests.
