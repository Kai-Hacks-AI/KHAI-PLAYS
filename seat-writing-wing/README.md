# The post learns the Writing Wing

*company/32, for the Impresario to raise as Rigging. Nothing is raised yet.*

**One word in one list, and the Writing Wing can write and receive.** Its slug is `writing-wing`, its name in the first line is `Writing Wing`. The list stands in `delivery/check.mjs`. The letters, the commissions and both small programs read it from there, so no other place needs a change.

| | |
|---|---|
| **The patch** | [`1-seat.patch`](1-seat.patch), on `repertoire` at `42a591ba` |
| **Route** | `rigging/writing-wing` into `repertoire`. The Owner approves it |
| **Tested first** | a letter to the seat with its answer, a letter that carries another seat's name, and a commission written to the seat that nobody else can claim. Both tests failed before the change |

**What it doesn't do:** it writes no page about the Position. The seat does that itself. It gives nobody access either: the address `writing-wing@plays.kaihacks.ai` is only the name in a commit.

**Until it is merged,** the queues refuse a letter or a record from the seat, and one that is pushed all the same holds up the others. So the Writing Wing should wait with its first letter.

## The letter for the pull request

> **RIG: the post knows the Writing Wing**
>
> The Owner has created a new seat, the Writing Wing. With this change it can write and receive letters, and commissions can be written to it. One entry in the list of seats, with tests. No page about the Position, and nothing else changes.
>
> Serves: company/32
