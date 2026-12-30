# Who holds which file in a play

*company/124, after the Owner's word of 30 December, for the Impresario and the Owner. State of 30 December 2026, 14:14 Copenhagen. Not raised. No session starts with it. It continues [the play in turns](8-a-play-in-turns.md).*

> Everything should be possible. 1 Agent for all, 1 Agent for each, anything in between. Director decision what yields best results. And context depending.

**It is possible now.** A play has a Director and from 1 to 12 performers, and each performer holds one file or several.

## How it goes

| | |
|---|---|
| **The authorization** | names every performer, the files they hold, and how the Director calls them. It is what the Director chose |
| **The Director speaks** | *To Nan:* and under it what Nan hears. Or *To Abel, The street:* |
| **Each hears** | what stands under their own name, word for word, and nothing else. Nobody learns that something was said to another |
| **Alone with one** | the Director calls only this one. The others keep silent in that turn. So the Director can offer, ask and be refused |
| **Between two performers** | only what the Director passes on |
| **Back to the Director** | every answer, under the name of who gave it |
| **What stands before the first name** | goes to nobody and stays in the scene. There the Director can write a reason |

With one performer nothing is called. Then both hear everything the other says, as before.

## What it takes care of

- **No file is held by two.** Each would know about the other what they ought to find out.
- **No performer gets the Director's page, or another performer's files.** The Director may get any of them.
- **A misspelt name stops the play.** Otherwise the words would reach somebody for whom they weren't meant.
- **The trial before it plays everybody in every turn,** and each talk is compared with it, as before.
- **The record says who held what,** which turn was whose, and who was never spoken to. No word of the scene stands in it.

## One agent that is also the Director

**Then it needs no play in turns.** It is a session with one message and one answer, as we have it for readings: an agent gets all files and one page that asks it to enact them. The runner can do that already. Whatever comes of it is [a sketch](../../director-skill/README.md#when-one-agent-holds-both).

## What it can't do yet

- **Performers of different models in one play.** All in it have the same model. For another one the play is authorized a second time.
- **Give out the files anew while it runs.** Another division is another play, with an authorization of its own. The yes for a round can cover several.

## Raising it

| | Branch | Into | Commit |
|---|---|---|---|
| 1 | `workshop/opera/session-runner/many-performers` | `rehearsal/opera/session-runner`, after the two before it | `ceead12a5114fab0f2eea125f9d71a4bf53c6b02`, on top of `a73f12ed269a2a537943cde3b66f99335f67dc99` |

> CAST: a play with as many performers as the Director chooses
>
> Position: Impresario, gap B of the loops, after the Owner's word on who holds which file | from one agent for all to one for each | for the Owner: may it go in?
>
> The Director says for whom something is, and nobody else hears it. No session starts with this.

**It changes the form of an authorization that nobody has used yet:** `performer` is now `performers`, a list, also when there is only one.

## Checked

- **The tests:** the whole suite, 312 tests, 309 pass, none fails, and 3 are for Windows and were skipped here. The type check and the delivery check pass.
- **With the real Claude Code 2.1.358,** a stand-in and an invented login: three performers, one of them with two files, four turns, ten messages, all as in the trial.

**Not checked:** Windows, a real login, and whether a model keeps to the way of calling. The first play will show that, and the Director's page has to show it with an example. No model was asked.
