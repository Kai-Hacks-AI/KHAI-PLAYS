# The engagements: which unit takes which role

**Work ← Skill ← Position ← Persona ← Unit ← Agent.** Positions and Personas are content. A **unit** is an agent swarm used off the shelf, such as Claude Code, Codex or Antigravity. The **agents** are the model instances a unit starts: a main session, its subagents, its forks, a cloud task. The engagements say which unit takes which role, what it may do there, since when and until when, and on whose word.

They live on the branch `queue/engagement`, are pushed directly, and **never land in content**. No page names a unit or links here. The Owner changes units often, so a change is one line and one plain push, without a pull request.

**The agents a unit actually used** show in each round's own record, with their models and effort, and the record names the engagement it played under. That joins the round to the unit, for comparing performances. The engagement line names no agent.

## A file for each role

The file lies where the role lives:

- `company/engagements/<role>.md` for a Position of the Company, or a seat that the post knows;
- `playhouses/<house>/engagements/<role>.md` for a Position or Persona of a house.

No role is assumed: a role is any seat of the post or page of the Company, and nothing in the queue names today's units.

It is a table, and it only grows at its end. **Earlier lines never change.** The check holds that the file as it was is the beginning of the file as it is.

```
| id | sent | step | by | unit | web | models | agents | line | successor | words |
|---|---|---|---|---|---|---|---|---|---|---|
| 6f0c1a2b-5d3e-4f60-8a71-0b2c3d4e5f60 | 2026-12-30T14:00:00Z | opened | impresario |  |  |  |  |  |  | The Critic is taken by a unit from now on. |
```

**Each line has an identity of its own.** The identity of an `accepted` line is the identity of the engagement, which a round's record names.

| Step | Written by | Says | Names |
|---|---|---|---|
| `opened` | the Impresario | the role is open | nothing. Again only after an engagement there has ended, and nobody holds or waits |
| `applied` | the unit | it would like to take the role | the unit and what it may do |
| `accepted` | the Impresario | the unit is taken, waiting for the Owner | the unit and what it may do, and the application if there was one |
| `approved` | the Intendant, or the Impresario, writing down the Owner's approval as it was given | the Owner approves this engagement | the `accepted` line it approves |
| `replaced` | the Impresario | this engagement ends, and another holds the role in its place | the `accepted` line it ends, and its successor |
| `ended` | the Impresario | this engagement ends, with no successor; or a waiting acceptance is withdrawn | the `accepted` line it ends |

- **What a unit may do** is part of its engagement: the unit and its version, web access (`yes` or `no`), the models it may use, and how many agents it may start at once. A change to any of them is a new engagement: accept and approve the new one, and replace the old one by name.
- **An approval names the line it approves.** A second acceptance written before the first is approved changes nothing about the first.
- **A role may have several holders at once,** for double casting or to compare two performances. Each stays until a `replaced` or `ended` names it. A new acceptance ends nobody by itself.
- **A replacement names its successor,** an approved engagement of the same role that holds it at that moment. Without a successor it is `ended`.
- **A role is vacant** while nobody holds it.
- Everything here is public for good. The check refuses mail addresses, accounts, the addresses of sessions and keys.

## Who held a role, and when

**At an event:** name a line by its identity. The lines up to and including it count, in the order they were written, so two changes in the same second stay apart. **At a time:** every line sent at or before it counts, compared as instants, so `2026-12-30T15:00:00+01:00` and `2026-12-30T14:00:00Z` are the same moment.

## The tool

```
git fetch --prune
node delivery/engagements.ts                                   who holds each role now, who waits, what is vacant
node delivery/engagements.ts at 6f0c1a2b                       who held the role at that line
node delivery/engagements.ts at 2026-12-30T15:00:00Z [critic]  who held each role, or one, at that time
node delivery/engagements.ts rounds 7a1d2c3e                   where content and the queues name an engagement
node delivery/engagements.ts next critic applied --by unit --unit "Claude Code 2.1.358" --web no --models claude-opus-5-6,claude-sonnet-5-5 --agents 4 --words "We would like to read."
node delivery/engagements.ts next critic approved --by intendant --line 7a1d2c3e --words "The Owner approves, as recorded today."
node delivery/engagements.ts next critic replaced --by impresario --line 7a1d2c3e --successor 9b8c7d6e --words "Codex takes over."
node delivery/engagements.ts check company/engagements/critic.md
```

`next` writes the line into the file in this clone, on top of what the queue has, and tries it. Commit that one file on top of `queue/engagement` and push it plainly. If somebody was faster, Git refuses: fetch, and write the line again.

**The Postmaster only reads the engagements, to route by them,** and never writes a holder.

## What lands, and what doesn't

Nothing of the queue lands. Every route into the default branch refuses an engagement, and a pull request from `queue/engagement` is refused. If the Owner wants one, a dated record of who held what may land apart from the artistic files, under a route of its own that doesn't exist yet.
