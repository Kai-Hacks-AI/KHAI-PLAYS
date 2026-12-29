# Who holds what

*Commission company/43, for the Owner's review, through the Impresario. A design. Nothing is built, moved or retired by it, and no casting is proposed.*

**We propose one small register in the Company. It says who acts for whom, from which event to which. The check of the post reads it and refuses a letter from a seat that its writer doesn't hold.** Letters and open work belong to the Position and never to the agent. So an agent can leave in the middle of something, and the next one finds everything in its place.

**This morning showed why.** A helper wanted to write to the Impresario, and the only free name it could find was *Postmaster*. So it signed as Postmaster. It said so plainly, but no check noticed, because the check knows only which names exist and not who holds them.

## Three things that are easy to mix up

| | What it is | Where it stands | Who decides |
|---|---|---|---|
| **Position** | a standing in relation to the work. It stays when nobody is there | its page, such as `company/critic.md` | the Owner accepts the page |
| **Persona** | somebody with a voice of their own who holds a Position | the page of the Persona, and **a casting** in the register | the Owner casts |
| **Agent** | who does the work for a time: one running conversation with its memory. A new conversation is a new agent, also with the same model | **an assignment** in the register | the Owner, by approving the line |

**A temporary seat is an address without a Position.** Preview Panel, Scene Shop, Tech Table and Writing Wing have a mailbox and open work, but no page in the Company. So nobody mistakes them for something that is meant to stay.

## The register

**One folder for each address, and one small numbered file for each event.** A change is the next file. Nobody edits one that has arrived.

```
company/register/critic/1.md
company/register/preview-panel/1.md
```

It has the same envelope as a letter or a record, made by a program:

```
---
id: 0c6f3b52-7f0e-4a53-8a1c-52f0f4a0d9b1
address: critic
step: assigned
agent: critic-1
runs-on: "Claude Fable 5.2 in Claude Code"
sent: 2026-12-30T09:12:44Z
---

Takes on the Critic for the final readings of both houses.
```

| Step | Says | Needs |
|---|---|---|
| `opened` | this address exists, as a temporary seat | what it is for, and which event ends it |
| `assigned` | this agent acts here from now on | no other agent is assigned here |
| `handed-over` | this agent takes over from the one before, in one step | names the assignment that ends |
| `ended` | the agent has stopped, and nobody follows yet | names the assignment |
| `cast` | this Persona holds the Position | the Position's page and the Persona's page have both arrived |
| `uncast` | the Persona holds it no longer | names the casting. It ends the assignment too |
| `retired` | this temporary seat is closed | nothing open is left. See [below](#how-a-temporary-seat-retires) |

- **It holds no account, no address of a session, no person's name and no key.** Everything here is public. The agent gets a plain name such as `critic-1`.
- **An event begins and ends an assignment, never a date.** The reason stands in the text: a conversation was closed, a Persona was cast, the Owner gave the seat to somebody else.
- **Each line arrives by a small pull request of its own,** `register/<name>` into `repertoire`, with nothing else in it. **Here the Owner's approval is the decision itself,** unlike with the post, where it only says that a letter may be kept.
- **`node delivery/company.ts` prints the table** of who holds what, worked out from the files. The page of the Company links to it and keeps no list of its own.

## The three forms, side by side

**No file says which form applies. The check works it out from the Company,** so a wrong label can't exist.

| Form | The check finds |
|---|---|
| **Work ← Agent** | an open address without a page of a Position, and an assignment |
| **Work ← Position ← Agent** | the page of the Position on `repertoire`, and an assignment. No casting |
| **Work ← Position ← Persona ← Agent** | the page of the Position, an open casting, the page of the Persona, and an assignment that is younger than the casting |

**Younger, because a Persona changes how one works.** An agent that began before the casting has never met her. So a casting asks for a new assignment, if need be to the same agent, and that agent then gets the Persona's page to act through.

**Each address moves by itself.** The Critic can be held by a Persona while Tech Table is still a temporary seat. A Position can stay without a Persona for ever.

## What the check asks

**Letters and records get one more line, `assignment`,** with the identity of the assignment under which they were written. The program fills it in. For each new one the check asks:

1. Has this assignment arrived on `repertoire`?
2. Is it for the address in `from`?
3. Is it still open? If it has ended: **did the writer know?**

**The third question needs no clock.** Git knows whether the end of the assignment was already in the history from which the letter was written.

| | |
|---|---|
| The end was in it | refused. That agent no longer speaks for this seat |
| The end wasn't in it yet | the letter counts, and the landing names it as *sent across the handover*, so that the new agent looks at it |

**So nothing is lost at a handover,** and an old conversation that somebody opens again can't go on by mistake.

| What can go wrong | How it shows |
|---|---|
| **Nobody holds an address** | *vacant* in the table and on the board. Letters to it wait, and nobody can send from it |
| **Two at once** | can't arrive. The second `assigned` is refused, and only `handed-over` replaces an agent |
| **One agent holds two seats** | allowed and shown, as the Impresario looks after the post today |
| **An agent reviews its own work under another seat** | the board can say *own review*, because it now sees the agent and not only the seat |
| **Somebody without a seat wants to help** | they ask the Owner or the Impresario in person. An address `guest` is possible, if the Owner wants one |

**What it can't do:** all seats push with the same account. So the check finds mistakes, old conversations and empty seats, and it doesn't prove who typed. If that is wanted one day, each agent can sign its commits with a key of its own, and the register holds the public half. That is a step for itself. **The register gives nobody a right on GitHub.** Accounts and approvals stay where they are.

## What survives a change

| | Belongs to | When the agent changes | When a Persona is cast |
|---|---|---|---|
| Letters, sent and unanswered | the address | stay. The new agent sees what waits | stay |
| Commissions, given and held | the address | stay with the seat, in the same state | stay |
| History | the files | each says under which assignment it was written | the same. Older letters aren't hers, and the register shows from when on she speaks |
| What the agent knew and nobody wrote down | nobody | **is lost** | |

**The last line is the real risk.** So a handover asks the leaving agent for one letter to its own address: what it has begun, what it promised, what it would do next. If it has vanished without one, the commissions still say what is open, and only the unwritten part is gone.

## Today, as it would stand there

*From letters in the post. Each seat confirms its own line before it goes to the Owner. A question mark means that we don't know it.*

| Address | Kind | Form today | Who acts |
|---|---|---|---|
| Intendant | Position | Position ← Agent | ? |
| Impresario | Position | Position ← Agent | an agent in Claude Code on Windows |
| Critic | Position | Position ← Agent | an agent, asked only for a finished whole. The final readings are by Fable, each in a new conversation |
| Postmaster | temporary seat | Work ← Agent | **the same agent as the Impresario,** as it wrote today |
| Preview Panel | temporary seat | Work ← Agent | an agent in Claude Code in the cloud |
| Scene Shop | temporary seat | Work ← Agent | an agent in Codex, on trial. An earlier one worked in ChatGPT |
| Tech Table | temporary seat | Work ← Agent | an agent on Linux, program ? |
| Writing Wing | temporary seat | Work ← Agent | an agent in Claude Code. It came this morning as the helper |

Nobody is cast in any of them. The two Playhouses have Companies of their own. If their Positions ever write letters, each house gets its own register in the same form.

## The way there, step by step

**Each step stands by itself, and the Owner can stop after any of them.**

| | Step | What has to be shown first | Whose decision |
|---:|---|---|---|
| 1 | **The new post is in use** | it has landed, and both queues have arrived once (company/34) | the Owner, already set out there |
| 2 | **The register's program and its route,** as Rigging | tests for every step in the table, with what is refused | the Owner, on the pull request |
| 3 | **Today's lines** | each seat has confirmed its own by letter | **the Owner. This is where it is decided who holds what** |
| 4 | **The check only reports.** It names letters without a fitting assignment and lets them through | | none. It comes with step 2 |
| 5 | **The check refuses** | both queues have landed once without a wrong report | the Owner, on a pull request with one line |
| 6 | **The first real handover** | the next agent took up one open commission and one open letter from the board alone, without asking the one before | the Owner approves the line. We learn from it before going on |
| 7 | **One Position gets a Persona** | the Position's page and the Persona's page are accepted, and an agent has shown in a trial that it can act through her | the Owner casts |
| 8 | **The temporary seats retire,** one at a time | [below](#how-a-temporary-seat-retires) | the Owner, for each by itself |

Steps 7 and 8 don't wait for each other. Letters from before step 3 stay as they are, without the new line.

## How a temporary seat retires

**A seat retires when its work has found a new home, and not before.**

1. **Evidence.** One real commission of the kind this seat does was taken, delivered and accepted elsewhere in the Company, without its help.
2. **The list.** The program prints everything open: commissions it holds or has given, and letters that wait for its answer or for which it waits.
3. **Each open thing gets a new address or an end.** The `retired` file names them all, each with the Position that takes it over. From then on the board shows it there. The old records stay word for word.
4. **The check refuses** a retirement that forgets something, or that hands work to an address that nobody holds.
5. **The Owner approves it.** The address is then closed for ever and its name isn't used again. Its letters and its history can still be read under it.

**Which Position takes over what is not ours to say.** It is the question that decides when a seat can go:

| Seat | What the Company would have to be able to do without it |
|---|---|
| Tech Table | check work independently of the one who made it |
| Scene Shop | find sources, read them, and say how sure they are |
| Preview Panel | prepare authors' packages and build tools |
| Writing Wing | draft plays |

## What the Owner decides

1. **May steps 2 and 4 be built as a tested patch,** after the new post is in use?
2. **Is a new conversation a new agent?** We recommend yes. What an agent knows lives in its conversation, so that is the moment when a handover is needed. The price is one small approval each time.
3. **Is the Writing Wing temporary, or does it get a Position?** Both have been said today: it is one of the seats that are to retire, and it is writing a Position page of its own (company/41). A page in the Company stands even when nobody holds it. We recommend to settle this before that page is accepted.

*Words for a yes to the first: "Owner yes to building steps 2 and 4 of register/README.md as a tested patch. Its landing, today's lines and every casting come separately."*
