# Who holds what

*Commission company/43, for the Owner's review, through the Impresario. A design. Nothing is built, moved or retired by it, and no casting is proposed. Revised on 29 December after [Tech Table's check](#what-tech-tables-check-changed) (company/52).*

**We propose one small register in the Company. It says who acts for whom, from which event to which. The check of the post reads it and refuses a letter from a seat that its writer doesn't hold.** Letters and open work belong to the Position and never to the agent. So an agent can leave in the middle of something, and the next one finds everything in its place.

**This morning showed why.** A helper wanted to write to the Impresario, and the only free name it could find was *Postmaster*. So it signed as Postmaster. It said so plainly, but no check noticed, because the check knows only which names exist and not who holds them.

## Three things that are easy to mix up

| | What it is | Where it stands | Who decides |
|---|---|---|---|
| **Position** | a standing in relation to the work. It stays when nobody is there | its page, such as `company/critic.md` | the Owner accepts the page |
| **Persona** | somebody with a voice of their own who holds a Position | the page of the Persona, and **a casting** in the register | the Owner casts |
| **Agent** | who does the work for a time: one running conversation with its memory. A new conversation is a new agent, also with the same model | **an assignment** in the register | the Owner, by approving the line |

**A temporary seat is an address without a Position.** It has a mailbox and open work, but no page in the Company. Today these are Preview Panel, Scene Shop, Tech Table and the Postmaster. Each is writing a page now, and [what that means](#what-the-owner-decides) is a question for the Owner.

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
agent: agent-7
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
| `cast` | this Persona holds the Position | the Position's page and the Persona's page have both arrived. It names each page with its path and its SHA-256 |
| `uncast` | the Persona holds it no longer | names the casting. It ends the assignment too |
| `retired` | this temporary seat is closed | nothing open is left. See [below](#how-a-temporary-seat-retires) |

- **It holds no account, no address of a session, no person's name and no key.** Everything here is public. The agent gets a plain name such as `agent-7`. **It is the agent's name and not the seat's:** whoever acts in two seats has the same name in both, and only so can the board see it. A new conversation gets the next free number.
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

**Which pages count.** The page of a Position is `company/<address>.md` with `type: position`. The page of a Persona has `type: persona`, wherever its house keeps it, and the casting names the path. Nothing else is searched for.

**If a page changes after the casting,** its hash no longer fits. The table then says *page changed since the casting*, and the casting goes on with the version that the Owner approved. Only a new `cast` brings in the new one. So nobody is quietly replaced by another version of herself.

**Each address moves by itself.** The Critic can be held by a Persona while Tech Table is still a temporary seat. A Position can stay without a Persona for ever.

## What the check asks

**Letters and records get two more lines, and the program fills them in:**

| | |
|---|---|
| `assignment` | the identity of the assignment under which it was written |
| `as-of` | the commit of `repertoire` that the program had fetched just before |

**Both stand in the envelope.** The rule that a letter names no commit is about its text, so it doesn't apply to them.

For each new letter or record the check asks:

1. Was this assignment open at `as-of`, and is it for the address in `from`?
2. Is `as-of` a state that `repertoire` really had, and not an older one than this address used last time?
3. Has the assignment ended since?

| What it finds | What happens |
|---|---|
| it had already ended at `as-of` | refused. That agent no longer speaks for this seat |
| it was open at `as-of` and has ended since | the letter counts, and the landing names it as *sent across the handover*, so that the new agent looks at it |

**It needs no clock, and it doesn't ask the history of the queue.** Our first version did. But an end stands on `repertoire` and a letter on a queue, and nobody can say from the queue's history what the writer knew: the end may reach the queue late, or a letter may be put on top of it later without a change. What stands in the file stays true, whoever merges afterwards.

**So nothing is lost at a handover,** and an old conversation that somebody opens again is refused by the program before it can write.

**Where the register lies in the check:** `company/register/` is no part of the unit `company/`, as `company/post/` isn't. A change to the Company's pages can't carry a register file, and the route `register/<name>` can't carry anything else.

| What can go wrong | How it shows |
|---|---|
| **Nobody holds an address** | *vacant* in the table and on the board. Letters to it wait, and nobody can send from it |
| **Two at once** | can't arrive. The second `assigned` is refused, and only `handed-over` replaces an agent |
| **One agent holds two seats** | allowed and shown, as the Impresario looks after the post today |
| **An agent reviews its own work under another seat** | the board says *own review*, because the same `agent` stands behind both seats |
| **Somebody without a seat wants to help** | they ask the Owner or the Impresario in person. An address `guest` is possible, if the Owner wants one |

**What it can't do:** all seats push with the same account. So the check finds mistakes, old conversations and empty seats, and it doesn't prove who typed. If that is wanted one day, each agent can sign its commits with a key of its own, and the register holds the public half. That is a step for itself. **The register gives nobody a right on GitHub.** Accounts and approvals stay where they are.

## What survives a change

| | Belongs to | When the agent changes | When a Persona is cast |
|---|---|---|---|
| Letters, sent and unanswered | the address | stay. The new agent sees what waits | stay |
| Commissions, given and held | the address | stay with the seat, in the same state. **The next agent may deliver or release what the last one claimed,** without a new claim | stay |
| The same, while nobody follows yet | the address | stay *claimed*, and the board adds *seat vacant*. Who commissioned it may wait or withdraw it | |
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
| Postmaster | temporary seat | Work ← Agent | ? In the morning it was the same agent as the Impresario. Since the afternoon an agent of its own signs, "for now" |
| Preview Panel | temporary seat | Work ← Agent | an agent in Claude Code in the cloud |
| Scene Shop | temporary seat | Work ← Agent | an agent in Codex, on trial. An earlier one worked in ChatGPT |
| Tech Table | temporary seat | Work ← Agent | an agent in Antigravity, on Linux |
| Writing Wing | temporary seat | **vacant** | nobody, by the Owner's word of this afternoon |

Nobody is cast in any of them. The two Playhouses have Companies of their own. If their Positions ever write letters, each house gets its own register in the same form.

## The way there, step by step

**Each step stands by itself, and the Owner can stop after any of them.**

| | Step | What has to be shown first | Whose decision |
|---:|---|---|---|
| 1 | **The new post is in use** | it has landed, and both queues have arrived once (company/34) | the Owner, already set out there |
| 2 | **The register's program and its route,** as Rigging | tests for every step in the table, with what is refused | the Owner, on the pull request |
| 3 | **Today's lines** | each seat has confirmed its own by letter | **the Owner. This is where it is decided who holds what** |
| 4 | **The check only reports.** It names letters without a fitting assignment and lets them through | | none. It comes with step 2 |
| 5 | **The check refuses** | each queue has landed once without [a wrong report](#what-a-wrong-report-is) | the Owner, on a pull request with one line |
| 6 | **The first real handover** | the next agent took up one open commission and one open letter from the board alone, without asking the one before | the Owner approves the line. We learn from it before going on |
| 7 | **One Position gets a Persona** | the Position's page and the Persona's page are accepted, and an agent has shown in a trial that it can act through her | the Owner casts |
| 8 | **The temporary seats retire,** one at a time | [below](#how-a-temporary-seat-retires) | the Owner, for each by itself |

### What a wrong report is

**The check named a letter whose writer did hold the seat, or let one pass whose writer didn't.** Who lands a queue goes through the report with the seats that it names, and writes in the pull request of the landing what was right and what wasn't. After a wrong one the program is corrected, and the counting begins again with the next landing of each queue.

Steps 7 and 8 don't wait for each other. Letters from before step 3 stay as they are, without the new line.

## How a temporary seat retires

**A seat retires when its work has found a new home, and not before.**

1. **Evidence.** One real commission of the kind this seat does was taken, delivered and accepted elsewhere in the Company, without its help.
2. **The list.** The program prints everything open: commissions it holds or has given, and letters that wait for its answer or for which it waits. **Open pull requests aren't in the queues, so the program can't see them.** The seat adds by hand which ones it raised, still has to correct, or has promised to check.
3. **Each open thing gets a new address or an end.** The `retired` file names them all, each with the Position that takes it over. From then on the board shows it there. The old records stay word for word.
4. **The check refuses** a retirement that forgets something, or that hands work to an address that nobody holds.
5. **The Owner approves it.** The address is then closed for ever and its name isn't used again. Its letters and its history can still be read under it.

**Which Position takes over what is not ours to say.** It is the question that decides when a seat can go:

| Seat | What the Company would have to be able to do without it |
|---|---|
| Tech Table | check work independently of the one who made it |
| Scene Shop | find sources, read them, and say how sure they are |
| Preview Panel | prepare authors' packages and build tools |
| Postmaster | look after the queues, land them, and carry what a seat can't push |

## What the Owner decides

1. **May steps 2 and 4 be built as a tested patch,** after the new post is in use?
2. **Is a new conversation a new agent?** We recommend yes. What an agent knows lives in its conversation, so that is the moment when a handover is needed. The price is one small approval each time.
3. **Does a page make a seat permanent?** Preview Panel, Scene Shop, Tech Table and the Postmaster are each writing a Position page, so that a seat can grow up. They also count as temporary seats that are to retire. A page in the Company stands even when nobody holds it. We see two ways, and recommend the first:
   - **The page stays and the assignment ends.** What retires is today's agent and its way of working. The Position waits for whoever takes it on.
   - **No page before it is clear that the Company wants to keep this standing.**

*Words for a yes to the first: "Owner yes to building steps 2 and 4 of register/README.md as a tested patch. Its landing, today's lines and every casting come separately."*

## What Tech Table's check changed

| It found | Now |
|---|---|
| the history of a queue can't show what a writer knew | `as-of` in the envelope |
| no exact path for the pages, and a Persona could change after the casting | paths named, and both pages with their hash |
| the border to the unit `company/` was missing | said, as for the post |
| what happens to claimed work when its agent goes | the next agent of the seat goes on with it |
| the same agent in two seats wouldn't be recognised | the name belongs to the agent |
| open pull requests were forgotten at a retirement | listed by hand, because no program of ours sees them |
| the new lines and the rule against naming commits | the rule is about the text of a letter |
| the table of today, and what a wrong report is | brought up to date, and explained |
