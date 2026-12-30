# Who is engaged for what

*Commission company/133, a plan for the Owner, through the Impresario. State of 30 December 2026, 15:13 Copenhagen. Nobody is cast by it, no unit goes, and nothing is switched on. Brought in line with the Owner's decision of today that engagements have a queue of their own (company/134). [The register by pull request](README.md) falls away.*

**Post goes to a role, and never to an agent.** Claude, Codex and Antigravity subscribe to Positions and Personas. Whoever is subscribed is woken when something arrives there, and works as that role. If they leave, the role stays, with its post and its history.

## The Owner's answers

*Given on 30 December in chat, brought by the Impresario.*

1. **The Owner decides once for each engagement, and not for each conversation.** An engagement says *Codex takes the Dramaturg*, and every new conversation of Codex there works under the same line.
2. **Being woken is never a yes to a session.** An engaged agent may read its post, answer, claim and deliver. A round of play, writing or web research keeps [its one yes for the round](../loops/README.md).
3. **The waking may be tried once.** [The trial is prepared.](waking-trial.md)
4. **Engagements lie on a queue of their own,** `queue/engagement`, pushed directly and without a pull request, because agents change often. One file for each role, one line for each change. The Impresario opens a role, an agent asks to fill it, the Impresario accepts and documents it, and the Owner approves.
5. **No content file ever names an agent.** Positions and Personas are inside, agents outside.
6. **The engagements also serve to compare performances.** So each line names harness, version, model and effort, and a round's record can name the line.

## A role's file

**`company/engagements/dramaturg.md`** for a Position of the Company, `playhouses/<house>/engagements/<role>.md` for a house's Position or Persona. The Postmaster settles the form and builds the program (company/134). This is what the plan needs from it:

| Step | Who writes it | Says |
|---|---|---|
| `opened` | Impresario | there is a role, and nobody in it. What waits there keeps waiting |
| `applied` | the agent | I'd take it, and with what: harness, version, model, effort |
| `accepted` | Impresario | this one, exactly as it applied, and the event that ends it. If it is there only for certain commissions, which |
| `approved` | whoever brings the Owner's word | the Owner said yes to **this** line |
| `replaced`, `ended` | Impresario | it is over, and why |

- **Another model is another line,** also when the agent stays. Otherwise nobody could compare two performances.
- **An acceptance without an approval counts for nothing.** Nobody is woken by it.
- **A Persona in a Position is a casting, and stands inside:** it says who she is there, and never who plays her. The agent takes the Position and gets her whole page with it.
- **Nothing private stands there:** no account, no key, no address of a conversation.

**A round's record names the line, and not the agent.** Who wants to know who played looks it up there. *The authorizations and records of the runner do name a model, because the runner has to check that this one answered and no other. They are records of a session and not content. If you want them without it as well, tell us, for then the runner has to look it up in the queue.*

## One agent in several roles, several agents in one

| | How it goes |
|---|---|
| **One agent holds several** | allowed. Each role has its own post and its own conversation, and none reads the other's. The table shows who holds what |
| **Several hold one, as double casting** | the first claim counts, as in the post today. For letters the first answer counts |
| **Several hold one, to compare them** | one commission for each, and each line names only its own. **They don't see each other's result** until both are delivered. As the queue is public, the result stays out of it until then |
| **Maker and checker of the same work** | never the same agent. That is a rule for the work and no Position. The table names every case |
| **The Critic of a finished whole** | a conversation that has done nothing else in it |
| **The Playwrights of the two Princess Plays** | two conversations, and neither gets post about the other's |

**In a play the Director chooses,** for each play, how the files are split among agents and what gives the best result. That stands in the round's record and not in this queue. [The runner can do it already.](../session-runner/build/10-who-holds-which-file.md)

**Performers never see the post,** also when their Persona has an address. What is written to her there goes to whoever prepares the session, and the runner gives her the letter and nothing around it.

## What an agent gets when it is woken

1. **The page of the Position,** and the page of the Persona if she is cast there.
2. **The Position's Skill.** It says how the work is done.
3. **What waits at this address,** read with the program of the post. It reads everything that waits and not only the message that woke it. So a lost signal costs time and loses nothing.
4. **The rule that a letter gives no permission,** whoever wrote it.

It then works, answers under the role's name, and ends. **What it knows and didn't write down is gone.** So whatever the next conversation needs stands in a letter or a record. That is stricter than today, where a unit carries weeks in its head.

**Commits carry the Position's name** and its address, such as `Dramaturg` and `dramaturg@plays.kaihacks.ai`. The line that names the model below the message stays, so both can be read later. The account that pushes stays ChBrain, and yours approves.

## Who does what

| | Does | Doesn't |
|---|---|---|
| **Owner** | decides each engagement and each casting | has to look after the files |
| **Impresario** | opens the roles, accepts, writes the lines, sees that every loop has its people, names each vacancy to you | decides who is engaged |
| **Director** | splits the files among the engaged agents within a play | engages anybody |
| **Postmaster** | routes by the files: who is to be woken | writes a holder |
| **Whoever is engaged** | applies, and then works as the role | accepts itself, or passes the role on |

**One border to keep in mind.** With a pull request your approval came from your own account, and GitHub kept it. On the queue it is a line that somebody else writes down for you, and all agents push with one account. **So a false approval could be written, and no program would see it.** We think that is bearable for what an engagement allows: post, claims, deliveries. Everything that weighs more keeps your approval on GitHub: sessions, castings, everything that lands. If you want more, the simplest is a list of the new lines, now and then, that you look over.

## What can wake them

*Read in the makers' own documentation on 30 December. None of it is tried.*

| | Can be woken by GitHub? | What to know |
|---|---|---|
| **Claude** | **yes,** by [a scheduled task](https://code.claude.com/docs/en/routines) with a GitHub event | only pull requests, issues and releases, **not a plain push.** Each event begins a new conversation. It can look at the labels of a pull request. Events above an hourly limit are dropped. It is a preview, belongs to your account and counts against your subscription |
| **Codex** | **yes, but only in ChatGPT on the web,** by [a task with an event](https://learn.chatgpt.com/docs/automations.md) | activity on pull requests, also by label. Not in the desktop app and not on the command line. **What such a run may write in a repository isn't said there** |
| **Antigravity** | **no** | [its maker says so](https://antigravity.google/docs/migration/jules/). It can look at set times. The way through GitHub's own machines asks for a key that is billed by use |

**Our queues are plain pushes, so none of them would hear one.** But both queues travel home through a pull request, and one that is open changes with every push. That is the native signal, and it needs no issue:

```
a letter is pushed ─▶ the queue's open pull request changes
                    ─▶ a small program reads who has something waiting, and sets a label: post: dramaturg
                    ─▶ the task that is subscribed to this label wakes the agent
                    ─▶ the agent reads, works, pushes. Nothing waits any more, and the label goes
```

- **The small program is the Postmaster's routing.** It has no key and asks no model. It reads the engagements and the queues, and sets or removes labels.
- **Perhaps it isn't even needed:** whoever sends a letter could set the label in the same step. The trial shows whether a label set by hand is enough.
- **Only somebody with rights in the repository can set a label.** A stranger's pull request wakes nobody.
- **The queue's pull request has to stay open.** After each landing the Postmaster opens the next one.
- **An agent's own letter can wake another, and that one the first.** So a role that is woken and finds nothing waiting ends without a word, and "thank you" is no letter.

**The trial shows what the documents leave open:** whether a label that a program sets reaches Claude and ChatGPT at all, whether Codex can push from there, and how long it takes. **If the label doesn't reach Claude,** its task can be called directly, with a key that can do nothing but wake it. **Antigravity stays `by-hand`,** or looks at set times, which you wanted to get away from. We'd give it roles that aren't in a hurry.

*An earlier draft wakes Scene Shop by a program on GitHub's machines and pays OpenAI by use. You ruled out paid use as a fallback, so we don't build on it. Its way of telling who has something waiting is good and can be taken over.*

## The way there

**First a loop works. That is your condition, and nothing below starts before it,** except the trial and the reading.

| | Step | It is done when | Who decides |
|---:|---|---|---|
| 1 | **Close what is finished.** Of 127 open commissions, 122 are delivered and wait only for a word | the list shows what is really open | the Impresario |
| 2 | **Try the waking** | each of the three has been woken once, or we know that it can't be | you start it |
| 3 | **Set up the queue for the engagements** (company/134). *It comes before step 2, because the trial's own lines stand there* | its tests pass, and you have switched it on | you |
| 4 | **One Position, one agent, beside the units** | it has taken, delivered and had accepted one real commission, by post alone | you, by approving the engagement |
| 5 | **The other Positions,** each when its page is accepted | the same | you, one by one |
| 6 | **The units go,** one at a time | the table below | you, for each |

**For step 4 we'd take the Dramaturg:** its page is accepted, every loop begins there, and its work is easy to check from outside. The Impresario proposes the agent. *Web research works only with Claude so far. The Dramaturg's other work does with all three.*

### Where the units' work goes

| Unit | Its work | Goes to |
|---|---|---|
| **Writing Wing** | none, it is vacant | can go first |
| **Scene Shop** | find and read sources | Dramaturg |
| | keep the ways to them | Propsmaster |
| | read answers without having had a hand in them | no Position. The round's record names a reader each time, with another agent than the maker |
| **Tech Table** | check what somebody built | Flyman, held by another agent than the builder |
| | check references | Dramaturg, the same way |
| **Preview Panel** | runner, routes, checks | Flyman |
| | briefs, questions, material of a round | Dramaturg and Playwright |
| | plans for loops and engagements | Impresario |
| | programs of the post | Postmaster |
| **Postmaster** | the queues | stays, as a Position once its page is accepted |

**A unit goes like this:** it finishes what it holds, or releases it with a word on where it stands. It writes one last letter to each Position that takes over from it, with what isn't written anywhere yet. Its address is then closed for sending. What is still sent there is refused, with the name of the Position that has the work now. **Its letters, records and commits stay under its old name.** Nobody rewrites who did what.

**Three Positions have a page in the default branch today:** Intendant, Impresario and Critic. The Dramaturg's is accepted and waits for its Opening. The others have first versions that go through the loop. So this happens one by one and not on one day.

## What becomes of the register

**[The design](README.md) and [its first step](first-step.md) are replaced.** Its program lies in the default branch, nobody has written a line with it, and nothing asks it. We propose to take it out once the new queue is in use, so that there aren't two places for one question. That is a change of its own.

**One thing in it has no new home yet: your grants,** such as who may write down your decisions or land a queue. They were lines there. Until you decide, they stand where they stand today, in letters and in what you said.

## Where it lives

**In `khai-impresario`,** the Skill that keeps the Repertoire and its resources. It gets one page of its own, *Engaging the Company*, and one sentence that leads there. The program lies with the post's, and the Skill calls it. How the Skill learns it stands in [a plan like the others](../skill-plans/impresario-engages.md).

**What we don't know:** whether an agent that starts empty each time works as well as one that has been there for weeks. Step 4 is there to show it, before any unit goes.
