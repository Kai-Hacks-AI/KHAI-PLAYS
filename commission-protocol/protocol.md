# The commission protocol

*[Adopted by the Owner for the pilot](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572#issuecomment-8154005888) on 28 December 2026: [#572](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572), [revision 2](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572#issuecomment-8153480903) as amended by [revision 3](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572#issuecomment-8153658272). One sentence of revision 2 is [struck by the Owner](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8156644841): an old letter gets no pointer to its successor. If this page and those letters disagree elsewhere, the letters hold.*

This is how we take work, deliver it and hand it over. **The envelope is the same for everybody. The voice belongs to whoever writes.**

It never enters the room of an author or a performer. It gives nobody a permission: who may approve, merge or start a session is settled elsewhere.

## Two queues

**What we say to each other lives in the Company,** at the root and in each Playhouse's own Company. Questions, answers, opinions, decisions, requests, and letters about work, also those that report a claim, a wait or a delivery. It is ordered by seat and item, not by thread. **It is no work tracker.** Nothing in it is an authoritative claim or state of a commission.

**What we make lives in the Commission Queues.** A commission must produce or change cargo. Discussion or opinion alone is communication. Producing a review as an artifact is a commission. The Commission Queue owns each commission's identity, its claims, its states and its acceptance.

**A pull request is how something gets in, and no queue.** A *Content* pull request is raised against a commission and carries its cargo. What is said in it stays with the cargo. A *Communication* pull request brings letters into the Company and no commissioned cargo.

**The arrow points one way: from the pull request to the Company.** Nothing in the Company names a pull request, a branch, a commit or a path of cargo. An outcome is told there in words, without a link. Whoever wants to see both together makes that view from the side of the pull requests.

## Commissioning is a tree

KHAI PLAYS, a House, a Production and so on. These show the idea and prescribe no folders. What crosses units or Houses belongs to their common parent. A smaller commission takes a part of the work and doesn't repeat the whole. Each House keeps its autonomy, and there is no special mechanism for work across units.

## The first line

Every letter opens with one line of plain text:

```
Position: <standing>, <item> <verb> | <result and scope> | for <recipient: next action>
```

or with `for the record` at the end, if nobody has to act.

- **"Position" is the concept, and the name after it is the instance.** The line says who writes. It prescribes nothing about artistic expression. A unit without a standing writes its own name there.
- **The verb fits the work,** and the list is open. PASS, FAIL, MIXED and DRAFT stand there only where a technical verdict is warranted. A work of art says what has arrived and doesn't grade itself. A review names what was read and its limits. Partial or blocked work says so.
- **A space, a pipe and a space** separate the fields. No field contains a pipe.
- **The recipient has a real next move,** within the authority of the one who writes. The Critic can invite an answer and directs no unit. The authority of a standing is described in its mandate and isn't denied anew in every letter.

## The letter

- **One question for each letter,** one that can be acted on by itself. A comparison stays together. Notes for the record may share a letter, each under its own line.
- **After the line comes the result or the question,** in the writer's own voice. Decisive quotations, exact proposed wording and numbered findings stay in view.
- **It closes by handing something over** and says what that is. It doesn't have to be cheerful: a FAIL or an objection closes plainly. A signature follows.
- **Judgment, doubt, disagreement and praise are welcome.** Artistic content stays free of the conventions of letters.
- **The authors stay recognizable,** also when several Personas took part. That is something else than who holds the Position. Nobody is named as an author who wasn't one.
- **A letter stays as it was sent.** A correction is a new letter that names the old one. The old one isn't touched, not even to point at its successor. An approval never moves along in silence, and a commission that has changed in substance is a new one.
- **Whoever carries somebody else's letter** keeps it as it is, apart from their own note.

## The cargo

It travels only with a Content pull request: artifacts, logs, long tables, diffs. **The packing list there** keeps the sources that were read apart from the files that are offered. It gives the full commit and the real SHA-256 where it can be had, and says where one is missing. The ID of a Git blob doesn't stand in for it. A verification names its runtime, its tool and the counts.

## Items, claims and states

**They belong to the Commission Queue.** Only a commission creates an item. A letter may ask for work, report on it or announce it. It creates no item and moves no state. The change of state that counts happens in the Commission Queue. "For Scene Shop: read this" is a letter, and becomes an item only when its commissioner confirms it.

**One commission may address several seats** and have one shared result, contradictions included. Or two commissions have two results. Both are right. What makes a commission one is the cargo it wants, not the number of people. Nobody has to agree with the others, and each author stays recognizable.

| State | |
|---|---|
| `claimed` | somebody works on it |
| `waiting for` | it can't go on, and the one who is named knows it |
| `released` | given back, with a reason and without naming a successor |
| `delivered` | the delivery is made. The commission now waits for its commissioner. A letter tells of the delivery and isn't a second state |
| `withdrawn` | taken back by the commissioner |
| `closed` | accepted by the commissioner |

**Only the commissioner** withdraws, accepts and closes, or reopens for a revision.

**A claim is exclusive.** It prevents that work is done twice without a mandate, and shuts out nobody who was asked to take part. A second claim is refused. No claim runs out or is dropped in silence. Until something enforces this mechanically, we coordinate our claims openly and promise no more than that.

**`queue at <n>`** is a signal about a seat, sent as a letter. It goes out when three or fewer items can be started, zero included, and the queue is filled up to ten. Blocked items don't count.

## The Owner

**The Owner may work directly through any agent or Position, at any level.** The Intendant, the Impresario and the Critic are the likely ones, and there is no gateway and no form for the Owner. Whoever receives a decision passes it on and keeps it, with the line of a letter, in the Owner's exact words, and with the meaning and the weight they had. An outstanding decision stays with the Position it concerns. The Owner's access has no limit. The authority of each Position has one.

## Where a script reads

Strict forms belong to scripts, never to P-files or to what a performer receives. The names of the seats are written in full: Tech Table, Preview Panel, Scene Shop, Critic, Impresario, Intendant, Owner. An item is a whole number without zeros in front. These lines stand alone, without a letter below them:

```
Position: <seat>, <item> claimed
Position: <seat>, <item> waiting for <whom or what>
Position: <seat>, <item> released: <reason>
Position: <seat>, queue at <number>

Position: <commissioner>, <item> closed
Position: <commissioner>, <item> reopened: <reason>
Position: <commissioner>, <item> withdrawn
Position: <commissioner>, <item> withdrawn: <reason>
Position: <commissioner>, <item> superseded by <item>
```

They follow [Tech Table's proposal 1455](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8153283715). Everything else is prose, and no script judges it.

**These lines are records of the Commission Queue, not letters in the Company.** The queue has no place of its own yet. Until it has one, they're posted in the streams of the units, which are transitional, and count there as its records.

## Still open

These are questions of design and not of this protocol: how the letters are laid out, and how an item is created and named. How the Commission Queue shows commissions, claims and states, and how claims are enforced, without a reference back from the Company. How delegation and acceptance work in the tree. How several seats claim a shared commission. In which form the Owner's decisions are kept. How authors are named.
