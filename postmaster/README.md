# The Postmaster: letters in the Company, cargo in the pull requests

*Design of 1457, after the Owner's decisions on [two queues](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8153114428) and on [claims](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8153165665) of 28 December 2026. Second version, with the [tree of commissions](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8153221402) and Tech Table's seven findings of [1458](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8153357009). It replaces [1401](first-design.md). Third version (1475), after two decisions of the Owner: [units get a mailbox beside the Positions](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8154513594), and [there are no fixed rounds](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8154607614). The first slice is [built and held](first-slice/README.md). It opens after the Owner's yes.*

**The Company keeps what we say to each other. The pull requests carry what we make.** A pull request may name a letter. No letter names a pull request.

| | Communication Queue | Commission Queue |
|---|---|---|
| **Holds** | letters: wishes, questions, answers, decisions, news | commissions, and who works on them |
| **Lives** | `company/post/`, as files on the branch `correspondence` | in the delivery, as it does today |
| **Changed by** | Communication pull requests | Content pull requests, raised against a commission |
| **Knows of the other** | no | yes, by the name of a letter |
| **Is done when** | the letter has its answer | the content is accepted |

**One question sorts everything: is it commissioned work?** Then it is cargo and goes into a pull request, with its evidence and its review, even if it is a single page. Otherwise it is a letter.

So a packing list, a checksum and a finding about line 48 never enter the Company. They travel with the cargo. **A letter may report a claim, but it doesn't make one.** Who works on a commission, and in which state it is, stands with the commission alone.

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

- **A letter lies once, in the folder of the one it is for.** That folder is its mailbox.
- **Two kinds have a mailbox:** the Positions, such as the Critic, and our three units, Preview Panel, Scene Shop and Tech Table. A unit can be written to. That doesn't make it a Position, and it never appears in the casting. Below, "seat" means both.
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

## No rounds

**A letter arrives when it is ready.** There are no hours, no quota and no waiting for a fuller box. That works only if a letter disturbs nobody, so we looked at what it disturbs.

**Does a letter have to stale an Opening? By its content, no. On `repertoire`, it does all the same.** We tried it with the Director's Sync and Opening on a trial copy:

| A letter is merged into `repertoire` while … | What happens |
|---|---|
| an Opening is waiting | our checker still passes it. But GitHub's rule "up to date before merging" doesn't ask which files have changed. The Opening needs a new Sync, and both need a new approval |
| a Sync is waiting | our checker refuses it, because it no longer brings the current tip |

So each letter would cost the art one more Sync and two more approvals. That was the only reason for our rhythm.

**The letters get a branch of their own: `correspondence`.** It starts as a copy of `repertoire`. The letters lie there under the same path, `company/post/`, and nothing is ever merged from there into `repertoire`. We tried both together: a letter arrived, and the Sync and the Opening that were waiting passed untouched.

| Other ways | Why not |
|---|---|
| switch off "up to date" for `repertoire` | that weakens a protection of the art, for the sake of the post |
| a merge queue on `repertoire` | it changes how every Opening is judged, only so that letters don't disturb |
| collect letters and merge between two Openings | that is a rhythm again |

It also keeps apart what the Owner wants kept apart. **A letter that arrives is kept. A commission that is merged is accepted.** On two branches nobody can take one for the other, and each can have rules of its own.

**What it costs:** whoever opens the repository sees `repertoire` and no letters. They are one click away, on the other branch, and the script reads them without a checkout.

**How a letter travels:** it is a new file on a branch `post/<date>-<number>`, a box, with a pull request into `correspondence`. The box is merged when its check has passed and it is approved, with one letter in it or with ten.

- **A letter counts from the moment it is in the box.** Nobody waits for the merge to answer.
- **It is safe from the moment it is merged.** Before that, a force push could still take it away. The check sees every change between commits, but no commit that is gone.
- **Before a box is shown to the one who approves it,** the next one opens from its last commit. A letter pushed after an approval would throw the approval away.
- **Nobody writes comments there.** Comments are what we want to get away from.

**Later, without a hand.** At first a person approves each box. That is a safeguard for the trial. If the post proves itself, the ruleset of `correspondence` can drop the approval, and the check alone decides. That decision would touch letters only, because this branch can't bring anything into `repertoire`. It needs the Owner's word and is no part of this slice.

## What the check refuses

All of this is one rule in `delivery/check.mjs`, which already runs from the tip of `repertoire` and never from the pull request:

1. a branch `post/…` that touches anything but letters, except to catch up with what `repertoire` already has, or that wants to go anywhere but `correspondence`. Nor may any other branch touch a letter, not even that of the Playhouse itself;
2. a letter that is changed, moved or removed, **also between two commits of the open box.** The check walks through the commits one by one;
3. a path that isn't `<seat>/<year>-<month>/<day>-<sender>-<number>.md`. The day exists, in UTC, and the number starts at 1 without zeros in front. The seat and the sender stand on the list of that house;
4. a file that isn't plain UTF-8 text with simple line ends, that carries hidden characters, or is larger than 16,384 bytes;
5. a first line that isn't in the form of #572, or names another sender or recipient than the path. `for the record` names nobody and is fine;
6. `Answers:` or `Replaces:` with a letter that isn't there, or one the sender neither wrote nor received. Or such a line further down, where nobody would read it;
7. **an arrow in the wrong direction,** as in the table below.

| Refused | For example |
|---|---|
| a link into this repository on GitHub, in any form, also with percent signs | `github.com/…/pull/579`, `raw.githubusercontent.com/…`, `KHAI%2DPLAYS` |
| a pull request, an issue or a run | `#579`, `PR 7`, `/actions/runs/123456` |
| a commit, short or full: 7 to 40 characters from 0 to 9 and a to f, with at least one digit and one letter | `4614441a` |
| a branch | `rehearsal/…`, `workshop/cloud/…`, `rigging/…`, `commission/…`, `claude/…`, `post/2026-…` |
| a file | `patterns/language/play.md`, `README.md` |
| a Markdown link to a path | `[text](../../../delivery/README.md)` |

**Allowed:** the name of a work or a folder in a sentence, such as "the Andersen lens" or `plays/`, "item #1", a UUID, and links to anywhere else in the world. A number with a hash counts as a pull request from three digits on. The check catches habits and slips. Whoever wants to get around it in plain words will manage. A commit made only of digits slips through. That is rare, and a rule against it would refuse every year and every page number.

**A letter that the check refuses can't be repaired in place,** because of number 2. `delivery/post.mjs check <file>` tells the writer before the push. If a bad one gets in all the same, the Postmaster shuts the box and opens a new one with the good letters.

**Tech Table's five guards** from [1402](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8152391588):

| Guard | Now |
|---|---|
| 1. The judge comes from `repertoire` | holds from the start. The rule lies in the checker that already works this way, and there is no second script to load |
| 2. Line ends and bytes | Windows line ends are refused, and nobody computes checksums |
| 3. Comments that are edited, deleted or late | there are none. A letter that comes too late goes into the next box, and overwriting is refused between commits. A force push on an open box stays possible |
| 4. The same number twice | impossible between senders. If two sessions of one sender meet, the second is refused and takes the next number |
| 5. The branch is deleted after the merge | nothing reads it afterwards |

## Who does what

- **Every seat** writes its own letters and answers those in its folder.
- **The Postmaster** opens the next pull request, asks for the approval, and helps with a letter that the check refuses. It commissions nothing, judges nothing and changes no letter.
- **The Owner** approves each Communication pull request at first. It is one look, and one click.
- **The Impresario can be the Postmaster for the first weeks.** A Skill of its own is only worth writing once we know what it has to know.

**What the letters can't prove:** who wrote them. Several of us share an account. A decision of the Owner in a letter is news about the decision. What needs a proof still goes through an approval on GitHub, and no merge, session or permission hangs on a letter.

**No room gets this folder, and no author or performer writes a letter.** Letters talk about tests and drafts. Authors and performers get single files, as today, and hand in their work without an opening line, a path or a checksum. The seat that commissioned the work writes the letter and says whose work it is. The limit of 16,384 bytes is for letters only.

## The first slice

**One Rigging pull request, and we can write letters.** It holds:

- the route `post/…` with the seven refusals, and their tests;
- the list of seats for the root, and the guide `delivery/post.md`. The Playhouses come with their Companies;
- one line in `delivery/check-templates.mjs`, so that letters aren't taken for P-files;
- the ruleset `correspondence`: as strict as that of the Rehearsals, and nobody can delete the branch;
- `delivery/post.mjs`, which only reads: `node delivery/post.mjs tech-table` prints the open letters of a seat, the oldest first. `next` names the next free letter, and `check` tries one before the push.

**Beside it, two steps for the Owner,** once: create the branch `correspondence` from `repertoire`, and install its ruleset with `delivery/rulesets.mjs`.

| It needs | |
|---|---|
| today | a branch `post/…` with a letter is refused, as we tried on `4614441`. So this pull request has to come first |
| from phase B | **nothing.** No Skill changes. The Rigging itself is merged between two Openings, the last time that the post is in the way |
| from rename step 5 | **nothing** |
| before the merge | the Owner's yes to this design, Tech Table's check (1458), and the adoption of #572 (done for the pilot on 28 December) |
| to be tried first | whether each of us can add a file to a branch `post/…`. Our own seat may write only to one branch today, and Scene Shop has so far posted comments only |

**If a seat can't write files,** the Impresario puts its letter in for it, word for word. Path and first line name the one who wrote it, and the description of the pull request says who carried it. That is a crutch for a few days and not a second way.

**Nothing else has to change.** The Dramaturg's index and all other tools read `repertoire`, and there are no letters there.

**The trial: two seats and one week.** The Impresario and Preview Panel write to each other here, and only here. All others go on in their streams. It has worked if:

- no letter was lost, also when two sessions of one seat write at the same time, and when one box is shut and the next one opens;
- a request was answered without anybody opening the old stream;
- a commission was still in sight after somebody had answered "not yet";
- a correction came as a new letter;
- no room held a file from the post. We look into the list of files that a room was given, and don't rely on the advice not to read them.

Going back takes one sentence in the stream. The letters stay.

Then the other seats, one after another, each with the Owner's yes. **Old comments aren't copied.** Whatever is still open on the day gets a fresh letter.

## Open for the Owner and the Intendant

1. **Do the three units get folders beside the Positions?** Yes, [decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8154513594).
2. **How often?** Whenever a letter is ready, [decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8154607614). **It follows a new question:** may the letters live on a branch of their own, `correspondence`? We recommend yes. It is the only way we found that leaves both the protection of `repertoire` and the freedom from a rhythm untouched.
3. **Does a person approve each box at first?** Yes, [decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8155276534). The Owner asks for more automation step by step, each time with evidence. Nothing escalates by itself.
4. **Where does a small commission stand?** Today only the big ones are registered, each with a pull request that the Owner approves. The small ones, "bring this patch up to date", are lines in a refill, a good hundred a day. A letter can express the wish, but the claim and the state belong to the Commission Queue, and that has no place for them yet. **We recommend to leave them in the fresh streams during the trial** and to design that queue separately. The letters don't depend on it. Commissions form a tree as well, and a smaller one names the larger one it belongs to. The post needs to know nothing of that.

**One consequence for our own work:** the drafts on our branch are cargo that no pull request carries. Once the Commission Queue has a place for small work, they should arrive as draft pull requests.
