# The engagements: which agent takes which role

**Positions and Personas are content. The agents who take them are not.** The engagements say which agent takes which role, since when and until when, and on whose word. They live on the branch `queue/engagement`, are pushed directly, and **never land in content**. No page names an agent or links here. The Owner changes agents often, so a change is one line and one plain push, without a pull request.

## A file for each role

The file lies where the role lives:

- `company/engagements/<role>.md` for a Position of the Company, or a seat that only the post knows;
- `playhouses/<house>/engagements/<role>.md` for a Position or Persona of a house.

It is a table, and it only grows at its end. **Earlier lines never change.** The check holds that the file as it was is the beginning of the file as it is.

```
| id | sent | step | by | agent | model | effort | line | words |
|---|---|---|---|---|---|---|---|---|
| 6f0c1a2b-5d3e-4f60-8a71-0b2c3d4e5f60 | 2026-12-30T14:00:00Z | opened | impresario |  |  |  |  | The Critic is cast by an agent from now on. |
```

**Each line has an identity of its own.** The identity of an `accepted` line is the identity of the engagement. A round's record names that identity to say who played, and never the agent.

| Step | Written by | Says | Names |
|---|---|---|---|
| `opened` | the Impresario | the role is open | nothing. Again only after an engagement there has ended, and nobody holds or waits |
| `applied` | the agent | it would like to take the role | the agent, its model and its effort |
| `accepted` | the Impresario | the agent is taken, waiting for the Owner | the agent, its model and its effort, and the application if there was one |
| `approved` | the Intendant, or the Impresario, writing down the Owner's approval as it was given | the Owner approves this engagement | the `accepted` line it approves |
| `replaced` | the Impresario | this engagement ends because another takes its place | the `accepted` line it ends |
| `ended` | the Impresario | this engagement ends | the `accepted` line it ends |

- **The agent is named exactly:** the harness and its version, the model, and the effort, such as *Claude Code 2.1.358, claude-opus-5-6, medium*. A change of model or effort is a new engagement: accept and approve the new one, and replace the old one by name.
- **An approval names the line it approves.** A second acceptance written before the first is approved changes nothing about the first.
- **A role may have several holders at once,** for double casting or to compare two performances. Each stays until a `replaced` or `ended` names it. A new acceptance ends nobody by itself.
- **A role is vacant** while nobody holds it.
- Everything here is public for good. The check refuses mail addresses, accounts, the addresses of sessions and keys.

## The tool

```
git fetch --prune
node delivery/engagements.ts                                   who holds each role now, who waits, what is vacant
node delivery/engagements.ts at 2026-12-30T15:00:00Z [critic]  who held each role, or one, at that time
node delivery/engagements.ts rounds 6f0c1a2b                   where content and the queues name an engagement
node delivery/engagements.ts next critic applied --by agent --agent "Claude Code 2.1.358" --model claude-opus-5-6 --effort medium --words "I would like to read."
node delivery/engagements.ts next critic approved --by intendant --line 6f0c1a2b --words "The Owner approves, as recorded today."
node delivery/engagements.ts check company/engagements/critic.md
```

`next` writes the line into the file in this clone, on top of what the queue has, and tries it. Commit that one file on top of `queue/engagement` and push it plainly. If somebody was faster, Git refuses: fetch, and write the line again.

**The Postmaster only reads the engagements, to route by them,** and never writes a holder.

## What lands, and what doesn't

Nothing of the queue lands. Every route into the default branch refuses an engagement, and a pull request from `queue/engagement` is refused. If the Owner wants one, a dated record of who held what may land apart from the artistic files, under a route of its own that doesn't exist yet.
