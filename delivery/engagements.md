# The engagements: which unit takes which role

**Work ← Skill ← Position ← Persona ← Unit ← Agent.** Positions and Personas are content. A **unit** is an agent swarm used off the shelf, such as Claude Code, Codex or Antigravity. The **agents** are the model instances a unit starts: a main session, its subagents, its forks, a cloud task. Unit and agents alike are engaged by application and approval. An engagement has **both levels**: the unit, and the agents it may start, each kind with its model, its effort, its allowances and how many. A unit may run only agents approved for that role. The engagements say which unit takes which role on those terms, since when and until when, and on whose word.

They live on the branch `queue/engagement`, are pushed directly, and **never land in content**. No page names a unit or links here. The Owner changes units often, so a change is one line and one plain push, without a pull request.

**A round's record** names the engagement it played under, and says on lines of their own which unit ran it, what ran, and when, by a time or by a line of the queue:

```
Engagement: 7a1d2c3e-…
unit: Claude Code 2.1.358
ran: 1 claude-opus-5-6 medium web; 2 claude-sonnet-5-5 low none
at: 2026-12-30T15:00:00Z
```

That joins the round to the unit and its agents, for comparing performances. **A round counts for its engagement only if all of this holds:** the engagement held the role at the round's time or line; the unit and version that ran it are the approved ones; and each kind of agent that ran, by model and effort, was in the approved application, no more of it ran than it allows, and it used no allowance it wasn't approved for. A round that fails any of these, or doesn't say, stays as evidence of what happened and isn't counted under that engagement. The check is `roundFits` in `delivery/queue/engagements.ts`, and `node delivery/engagements.ts rounds <engagement>` applies it to every record that names the engagement.

## A file for each role

The file lies where the role lives:

- `company/engagements/<role>.md` for a Position of the Company, or a seat that the post knows;
- `playhouses/<house>/engagements/<role>.md` for a Position or Persona of a house.

No role is assumed: a role is any seat of the post or page of the Company, and nothing in the queue names today's units.

It is a table, and it only grows at its end. **Earlier lines never change.** The check holds that the file as it was is the beginning of the file as it is.

```
| id | sent | step | by | unit | agents | line | successor | words |
|---|---|---|---|---|---|---|---|---|
| 6f0c1a2b-5d3e-4f60-8a71-0b2c3d4e5f60 | 2026-12-30T14:00:00Z | opened | impresario |  |  |  |  | The Critic is taken by a unit from now on. |
```

**Each line has an identity of its own.** The identity of an `accepted` line is the identity of the engagement, which a round's record names.

| Step | Written by | Says | Names |
|---|---|---|---|
| `opened` | the Impresario | the role is open | nothing. Again only after an engagement there has ended, and nobody holds or waits |
| `applied` | the unit | it would like to take the role, on these terms | the unit, and each kind of agent it proposes |
| `accepted` | the Impresario | this application is taken as it stands, waiting for the Owner | the application, and nothing of its own |
| `approved` | the Intendant, or the Impresario, writing down the Owner's approval as it was given | the Owner approves this engagement | the `accepted` line it approves |
| `replaced` | the Impresario | this engagement ends, and another holds the role in its place | the `accepted` line it ends, and its successor |
| `ended` | the Impresario | this engagement ends, with no successor; or a waiting acceptance is withdrawn | the `accepted` line it ends |

- **The application holds the terms:** the unit and its version, and each kind of agent as `[<count>] <model> <effort> <allowances>`, the allowances being words such as `web` joined by commas, or `none`; several kinds separated by `; `, each kind once. **The scope is approved, not the number:** leave the count out, and the unit starts as many of that kind as its work needs, within its scope and its limits of authority and spending. Give a count only where the work itself needs one, as in a controlled evaluation; then it binds, and a round that ran more, or doesn't say how many ran, doesn't count. The model, the effort and the allowances are always named, because the approval covers them. Lines written with a count stay as they are. **The acceptance binds that application:** it names it and adds nothing, so the Owner's approval covers the unit and its agents together. A change to the unit or to an agent configuration is a new application, accepted and approved anew, and the old engagement is replaced by name.
- **An approval names the line it approves.** A second acceptance written before the first is approved changes nothing about the first.
- **A role may have several holders at once,** for double casting or to compare two performances. Each stays until a `replaced` or `ended` names it. A new acceptance ends nobody by itself.
- **A replacement names its successor,** an approved engagement of the same role that holds it at that moment. Without a successor it is `ended`.
- **A role is vacant** while nobody holds it.
- Everything here is public for good. The check refuses mail addresses, accounts, the addresses of sessions and keys.
- **A time is in UTC,** in whole seconds or with a fraction, as programs write it: `2026-12-31T21:32:28Z` or `2026-12-31T21:32:28.718Z`. It must be a moment that exists, and no line may be earlier than the one before it.
- **A line that is already in the queue is never changed, not even to mend it.** The check reads the whole file, so a line it can't read stops every new line, whoever writes it. Then nobody touches the line: tell the Postmaster, and the check is mended so that it reads what was meant. Try every line with the check before you push it. A plain push isn't stopped by anything, so trying it is yours to do.

## Who held a role, and when

**At an event:** name a line by its identity. The lines up to and including it count, in the order they were written, so two changes in the same second stay apart. **At a time:** every line sent at or before it counts, compared as instants, so `2026-12-30T15:00:00+01:00` and `2026-12-30T14:00:00Z` are the same moment.

## The tool

```
git fetch --prune
node delivery/engagements.ts                                   who holds each role now, who waits, what is vacant
node delivery/engagements.ts at 6f0c1a2b                       who held the role at that line
node delivery/engagements.ts at 2026-12-30T15:00:00Z [critic]  who held each role, or one, at that time
node delivery/engagements.ts rounds 7a1d2c3e                   the rounds that name an engagement, and which of them count
node delivery/engagements.ts next critic applied --by unit --unit "Claude Code 2.1.358" --agents "1 claude-opus-5-6 medium web; 3 claude-sonnet-5-5 low none" --words "We would like to read."
node delivery/engagements.ts next critic accepted --by impresario --line 5e4d3c2b --words "Accepted for the readings."
node delivery/engagements.ts next critic approved --by intendant --line 7a1d2c3e --words "The Owner approves, as recorded today."
node delivery/engagements.ts next critic replaced --by impresario --line 7a1d2c3e --successor 9b8c7d6e --words "Codex takes over."
node delivery/engagements.ts check company/engagements/critic.md
```

`next` writes the line into the file in this clone, on top of what the queue has, and tries it. Commit that one file on top of `queue/engagement` and push it plainly. If somebody was faster, Git refuses: fetch, and write the line again.

**A seat that may push only to a branch of its own,** as in a cloud session, commits the file on its branch on top of the newest `queue/engagement` and opens a pull request into `queue/engagement`. It lands by itself when the delivery check passes, as a push would: the file only grows at its end, the lines read right, one pull request writes for one seat, and it brings nothing else.

**The check sees that the lines agree, not who wrote them.** The seats share accounts, so a line's `by` is a claim, by push or by pull request alike. Sending makes no seat an authority it wasn't: who may approve an engagement is settled in the table above, an `approved` line records the Owner's word and doesn't replace it, and the pull request reaches the queue and nothing beyond it.

**The Postmaster only reads the engagements, to route by them,** and never writes a holder.

## What lands, and what doesn't

Nothing of the queue lands. Every route into the default branch refuses an engagement, and a pull request from `queue/engagement` is refused. If the Owner wants one, a dated record of who held what may land apart from the artistic files, under a route of its own that doesn't exist yet.
