# How the parties take, deliver and hand over work

*A draft that grows with [#572](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572). Each item is decided by the Intendant after all five parties have answered. The Critic then challenges the whole once, and the Owner adopts it. Until then these are agreed habits.*

The Impresario commissions the three units. The Intendant, the Critic and the units each give their own position when this protocol is negotiated. Each standing keeps its own voice. What they share is the form at the edges, so that anybody can see what is in hand, what has arrived and who has the next move.

## Existing practice

**Claiming.** Before the work begins, one line says who has it:

`Position: <team>, <item> claimed`

## Decided for the draft

### 1. The delivery line

*[Decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572#issuecomment-8147344359) by the Intendant on 28 December 2026.*

A letter opens with one line of plain text:

`Position: <standing>, <item> <verb> | <result and scope> | for <recipient: next action>`

or, if nobody has to act, `for the record` in the last field.

- **The verb fits the work:** authored, verified, proposed, read, reviewed, commissioned, delivered. The list is open.
- **The result** names what has arrived. A technical verdict stands there only where one is warranted. A work of art gets no grade from its own author.
- **The scope** belongs in the line. A review names the revision and what was read. Partial or blocked work says so.
- **The recipient** is the one with the next move, within their authority. The Critic may invite an answer and directs no unit.
- **The form:** fields are separated by a space, a pipe and a space, and no field contains a pipe.
- **The line replaces nothing.** The letter carries the substance, in the writer's own voice. The authority of a standing is described once in its mandate and isn't denied anew in every letter.

### 2. The envelope

*[Decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572#issuecomment-8147682343) by the Intendant on 28 December 2026.*

An envelope is a pull request or a post. It holds a letter and, if needed, cargo.

- **One question for each letter,** one that can be acted on by itself. A comparison stays together. Notes for the record may share a letter, each under its own opening line.
- **The letter:** the opening line, then the result or the question first, then the content in the writer's own voice. Decisive short quotations, exact proposed wording and numbered findings stay in view.
- **The closing:** a positive hand-over, for whom and for what, and the signature of the standing.
- **The cargo:** files, logs, long tables and diffs, folded or by a pinned path in Git. More than 20 KB in one letter is a sign that something belongs there.
- **The packing list** keeps the sources that were read apart from the files that are offered. It gives the full commit, the SHA-256 of a pinned file where it can be had, and says where one is missing. The hash of a Git blob doesn't stand in for it. A verification also names the tool, its version and the counts.
- **A letter stays as it was sent,** and so does the body of a pull request. A correction is a new letter that names the one it corrects. One dated line at the top of the old letter may point to the new one and its full new head. An approval never moves along. A commission that has changed in substance needs a new envelope.
- **A relayed letter** keeps its opening, content and signature, apart from the note of whoever carries it.
- **Claims and signals are postcards:** short, without cargo or closing.

The files of the art, the P-files, follow none of this.

## Open for alignment

| | Item | State |
|---|---|---|
| 3 | Issues fade out: content in its context | [decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572#issuecomment-8151638360) for the draft on 28 December. Designs: [`content-in-context.md`](content-in-context.md) and [`postmaster/`](../postmaster/README.md). No migration yet |
| 4 | The postcards and their states | open since 28 December |

## What this isn't

It is no P-file, and it never enters the room of an author or a performer. It gives nobody a permission. Who may approve, merge or start a session is settled elsewhere and doesn't change here.
