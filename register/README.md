# Who holds what

*Commission company/43, for the Owner's review, through the Impresario. A design. Nothing is built, moved or retired by it, and no casting is proposed. Revised on 29 December after [Tech Table's check](#what-tech-tables-check-changed) (company/52), for [the fourth form](#the-four-forms-side-by-side), and for [the target and the Owner's grants](#what-the-target-and-the-grants-changed). How to find out what each form adds is a page of its own: [Does a Persona contribute more than flavour?](four-forms.md)*

*Since 30 December [Who is engaged for what](engagements.md) goes further: agents subscribe to roles, and the Impresario keeps the register. Where the two differ, that page is the newer proposal.*

**We propose one small register in the Company. It says who acts for whom, from which event to which. The check of the post reads it and refuses a letter from a seat that its writer doesn't hold.** Letters and open work belong to the Position and never to the agent. So an agent can leave in the middle of something, and the next one finds everything in its place.

**This morning showed why.** A helper wanted to write to the Impresario, and the only free name it could find was *Postmaster*. So it signed as Postmaster. It said so plainly, but no check noticed, because the check knows only which names exist and not who holds them.

## The target

> **Work comes from a Position, held by a Persona, taken on by an Agent.**

**That is where the Company is going, by the Owner's word of 29 December.** The other three forms stay usable beside it: on the way there, and as a fallback when a Persona or a Position is missing. They need no excuse, and no work waits for the target. They are not three more targets either.

**Each part brings one thing, and none of them lends it to another:**

| | Brings | Doesn't bring |
|---|---|---|
| **Position** | a standing remit: what somebody here is answerable for, also tomorrow | a voice, or leave to do whatever the remit would need |
| **Persona** | a voice and a judgement of her own | a remit or a permission. She can't widen one by being who she is |
| **Agent** | the work itself, and its own judgement in it | anything that lasts after its conversation |
| **The Owner's grant** | what can be done | how it is done. That is left to whoever acts |

**The seats of today are there to learn from.** Preview Panel, Scene Shop, Tech Table and the Writing Wing are experiments, and the pages that they write about themselves are learning material: they show which work the Company needs and how it is done. They aren't raised as pages of the Company, and none of them makes a seat permanent. **Which standing Positions the Company adopts, and whom to cast, the Owner decides separately.**

## Three things that are easy to mix up

| | What it is | Where it stands | Who decides |
|---|---|---|---|
| **Position** | a standing in relation to the work. It stays when nobody is there | its page, such as `company/critic.md` | the Owner accepts the page |
| **Persona** | somebody with a voice and a view of their own. She can hold a Position, or do one piece of work without holding any | the page of the Persona, and in the register either **a casting** or a line in **an assignment** | the Owner, by a casting or by approving the line |
| **Agent** | who does the work for a time: one running conversation with its memory. A new conversation is a new agent, also with the same model | **an assignment** in the register | the Owner, by approving the line |

**A temporary seat is an address without a Position.** It has a mailbox and open work, but no page in the Company. Today these are Preview Panel, Scene Shop, Tech Table, the Writing Wing and the Postmaster. A page that such a seat writes about itself doesn't change that.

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
| `assigned` | this agent acts here from now on, and **for what**. If it is to act through a Persona who holds no Position, it names her | no other agent is assigned here. See [the remit](#the-remit) |
| `handed-over` | this agent takes over from the one before, in one step | names the assignment that ends |
| `ended` | the agent has stopped, and nobody follows yet | names the assignment |
| `cast` | this Persona holds the Position | the Position's page and the Persona's page have both arrived. It names each page with its path, its SHA-256 and the commit of `repertoire` where that version lies |
| `uncast` | the Persona holds it no longer | names the casting. It ends the assignment too |
| `remit-changed` | the same agent goes on, for something else from now on | names the assignment that it replaces, and says the whole new remit. [How it works](#if-the-remit-changes) |
| `granted` | the Owner allows this address, or the agent in it, something that otherwise only the Owner decides | what exactly, whether it goes with the address or with the assignment, and what ends it. See [grants](#where-the-authority-comes-from) |
| `withdrawn` | the Owner ends a grant | names the grant |
| `used` | a grant for one act is spent | names the grant and the act, also if the act went wrong |
| `retired` | this temporary seat is closed | nothing open is left. See [below](#how-a-temporary-seat-retires) |

- **It holds no account, no address of a session, no person's name and no key.** Everything here is public. The agent gets a plain name such as `agent-7`. **It is the agent's name and not the seat's:** whoever acts in two seats has the same name in both, and only so can the board see it. A new conversation gets the next free number. **The same name with another `runs-on` is refused,** as long as an assignment under that name is open. So a number can't be used twice by mistake.
- **An event begins and ends an assignment, never a date.** The reason stands in the text: a conversation was closed, a Persona was cast, the Owner gave the seat to somebody else.
- **Each line arrives by a small pull request of its own,** `register/<name>` into `repertoire`, with nothing else in it. **Here the Owner's approval is the decision itself,** unlike with the post, where it only says that a letter may be kept.
- **`node delivery/company.ts` prints the table** of who holds what, worked out from the files. The page of the Company links to it and keeps no list of its own.

## The four forms, side by side

**Side by side means that all four are valid, not that they are equal.** The last one is [the target](#the-target).

**No file says which form applies. The check works it out from the Company,** so a wrong label can't exist.

| Form | The check finds | The remit comes from |
|---|---|---|
| **Work ← Agent** | an open address without a page of a Position, and an assignment | the assignment |
| **Work ← Position ← Agent** | the page of the Position on `repertoire`, and an assignment. No casting | the page of the Position |
| **Work ← Persona ← Agent** | an open address without a page of a Position, and an assignment that names the page of a Persona under `through` | the assignment. **Her own page never gives her one** |
| **Work ← Position ← Persona ← Agent,** the target | the page of the Position, an open casting, the page of the Persona, and an assignment that is younger than the casting | the page of the Position |

**Younger, because a Persona changes how one works.** An agent that began before the casting has never met her. So a casting asks for a new assignment, if need be to the same agent, and that agent then gets the Persona's page to act through.

**Nobody comes into a Position by the side door.** `through` is refused at an address with the page of a Position. There a Persona arrives only by the Owner's casting. If a temporary seat gets such a page while a Persona works there, **her assignment stays open and her letters and records still count.** The landing names each one as *a Position has come, and she isn't cast*. The Owner then casts her, or a new assignment goes on without her. Until one of the two arrives, nobody else can be assigned there through a Persona.

**The same Persona may be at work in two places.** The table shows both. Each assignment names her page with its SHA-256, so it is always clear which version of her was meant.

## Where the authority comes from

**In every form it comes from the Owner, and it arrives by a line that the Owner approved.** Only the way differs:

| Form | What the agent is there for | Who judges within it | What the agent may do beyond that |
|---|---|---|---|
| **Work ← Agent** | the assignment says it | the agent, as itself | what a grant says |
| **Work ← Position ← Agent** | the page of the Position, which the Owner accepted. The assignment puts the agent there | the agent, for the Position | the same, and what was granted to the Position |
| **Work ← Persona ← Agent** | the assignment says it. The Persona holds nothing | the agent, through her eyes | what a grant says. **None goes to her** |
| **Work ← Position ← Persona ← Agent** | the page of the Position. The casting puts her there, the assignment the agent | the agent, through her eyes, for the Position | what was granted to the Position or to this assignment |

**What nobody needs a grant for:** writing letters, claiming and delivering what the remit covers, saying no, asking, and deciding how the work is done.

**What always needs one:** whatever is the Owner's to decide. A session that asks a model, a casting, an Opening, a publication, landing something on `repertoire`, commissioning others, closing a seat, a change to a protection.

**A grant is a line of its own in the register:**

```
---
id: 51c0e7a2-…
address: impresario
step: granted
goes-with: address
post: [commissioned, withdrawn]
ends: the Owner withdraws it
sent: 2027-01-04T10:31:00Z
---

May commission work from every seat, and take it back.
```

| Field | Says | The check |
|---|---|---|
| `goes-with` | `address` or `assignment` | without it, `assignment` counts |
| `assignment` | the identity of the one assignment that the grant belongs to | must be there with `goes-with: assignment`, and that assignment must be open at this address. Refused beside `goes-with: address` |
| `post` | which kinds of records in the post it allows, by their names there. `[]` if it is about something outside the post | a record of that kind needs an open grant that lists it. The text says what the list can't, and people read that |
| `for` | the commissions that it is limited to, if it is | a record on another commission isn't covered |
| `once` | `true` for one act | the first record that needs the grant spends it |
| `ends` | the event that ends it | shown on the board. A person decides whether it has happened |

- **It covers what it says, and nothing that would follow from it.** Leave to prepare a session isn't leave to start one. What isn't said isn't granted. If the words leave room, the agent asks before the step and not after it.
- **Within a grant the agent uses its own judgement,** also when it was assigned the work directly and has no Position. Nobody has to ask again for each step that the grant covers.
- **It is as wide as the Owner says:** one act, one commission, or a kind of act for as long as it lasts. A grant with `once: true` is used up by that act, also when it goes wrong. So a reserve has to be in the grant. **`used` closes it.** For an act in the post the check counts it as spent from the first record on, and the line follows with the next change to the register. For an act outside the post only the line can say it, so it is due with the delivery, and until then the board shows the grant as open.
- **An authorization that the Owner has already approved in its own file,** as for each writing session, is such a grant. The register doesn't repeat it.
- **It can't be handed on.** Who holds a grant may ask others for work, but gives them no part of the grant.

### What ends, and what passes on

| At | The work and the letters | A grant with `goes-with: address` | A grant with `goes-with: assignment` |
|---|---|---|---|
| **a handover to the next agent** | stay with the address | **passes on, and has to be named.** The new line lists it under `grants`, so the Owner sees it once more when approving | **ends.** The successor asks anew |
| **a changed remit** | stay | stays, and is named again | ends, because the assignment ends |
| **a casting, or its end** | stay | stays with the Position. It was never hers | ends, because a new assignment follows |
| **a vacant address** | wait | rests. Nobody can use it | has ended |
| **the end of a temporary seat** | each gets a new address | **ends. It never moves to the Position that takes the work over** | ends |

**An open grant of the address can't be forgotten.** If a new line, be it `handed-over`, `assigned` or `remit-changed`, doesn't list it, and no `withdrawn` for it arrives in the same pull request, the check refuses the line and names the grant. So it neither ends nor goes on in silence. This is the one thing where silence doesn't mean *gone*.

**If the Owner says nothing about it, a grant goes with the assignment.** Then the worst that can happen is one question too many.

**Something begun under a grant that ends** is written down where it stands and stops, unless stopping is what does the damage, as with a session that is already running. It then ends by itself, and the letter at the handover says so.

**What the check can see:** a record in the post whose kind needs a grant, and no open one lists that kind in `post` or covers its commission in `for`. **What it can't see** are acts outside the post: a session on somebody's machine, a click on GitHub. There the line only makes it possible to ask *who said so?* and get an answer.

## The remit

**Whoever acts can be asked: for what, and who said so?** The register answers with one line, and the check can follow it.

```
---
id: 7d1f0a35-…
address: danish-ear
step: assigned
agent: agent-12
through: company/persona/<name>.md
through-sha256: "…"
through-commit: "…"
for: [company/81, company/84]
sent: 2027-01-04T10:20:00Z
---

Listens to the Danish of two finished texts and says where it stumbles.
```

| | At an address without a Position | For a Position |
|---|---|---|
| **What it is for** | the sentence in the assignment | the page of the Position, named with its SHA-256 |
| **Which work** | `for` names the commissions, or says `open` for a seat that takes what is sent to it | whatever the page covers |
| **What it may do in the post** | write letters, claim and deliver. **This needs no line.** More than that, such as commissioning or concluding a meeting, is [a grant](#where-the-authority-comes-from) | the same, and what was granted to the Position |
| **Where it comes from** | the pull request with the Owner's approval | the same, and the page that the Owner accepted |

### If the remit changes

**`remit-changed` ends one assignment and begins another, for the same agent.**

- **It has an identity of its own.** From then on the old one counts as ended, and the check treats it like any other end. So a conversation that still writes under the old one is refused, or named as *sent across the handover* if it couldn't know yet.
- **It says everything again:** what it is for, `for`, `through`, and the grants that go on with the address. What isn't said is gone, except that [a grant of the address](#what-ends-and-what-passes-on) has to be named or withdrawn. **Without `through` the Persona goes.** Nothing is carried over in silence.
- **It is checked like `assigned`.** If the address has a Position's page by now, `through` is refused here too.

**If something changes:**

| | What happens |
|---|---|
| **The remit changes** | a new line, `remit-changed`. What was claimed under the old one stays claimed, and the board marks what no longer fits. Somebody decides about each: go on, release, or give it to another |
| **The page of the Position changes** | the table says *page changed since the assignment*. Nothing stops. The next assignment names the new page |
| **The work is done** | `ended`. If `for` names commissions and all are closed, the board says *nothing left to do here*, and nobody has to remember it |
| **The Persona goes, and the work stays** | a new assignment without `through`. The remit doesn't change with her |
| **The agent goes** | `handed-over` or `ended`, as before. In the third form the next agent gets the same Persona page, or the line says that she goes too |

**Which pages count.** The page of a Position is `company/<address>.md` with `type: position`. The page of a Persona has `type: persona`, wherever its house keeps it, and the casting names the path. Nothing else is searched for.

**If a page changes after the casting,** its hash no longer fits. The table then says *page changed since the casting*, and the casting goes on with the version that the Owner approved. The program reads that version at the commit named in the casting. Only a new `cast` brings in the new one. So nobody is quietly replaced by another version of herself.

**Each address moves by itself.** The Critic can be held by a Persona while Tech Table is still a temporary seat. A Position can stay without a Persona for ever.

## What the check asks

**Letters and records get two more lines, and the program fills them in:**

| | |
|---|---|
| `assignment` | the identity of the assignment under which it was written |
| `as-of` | the commit of `repertoire` that the program had fetched just before |

**Both stand in the envelope,** and the program that checks the text for commits and numbers doesn't read either of them there. The rule that a letter names no commit is about its text.

For each new letter or record the check asks:

1. Was this assignment open at `as-of`, and is it for the address in `from`?
2. Is `as-of` a state that `repertoire` really had? And does it follow from the one in this address's letter or record before, or is it the same? *Follow* means that the earlier commit is an ancestor of the later one, and *before* goes by `sent`, never by the order in which the files arrived.
3. Has the assignment ended since?
4. Does its remit or an open grant allow this kind of file, and is the commission one of those under `for`? **This is asked of commission records only, and of no letter.** Whoever holds an open assignment may write any letter for that address, whatever it is about. So the last word after finished work can still be sent.

| What it finds | What happens |
|---|---|
| `repertoire` never had that state | refused |
| the state is older than the one before it | the file counts, and the landing names it as *written from an older state*. Two files that arrive in the wrong order are no fault, because `sent` puts them right |
| it had already ended at `as-of` | refused. That agent no longer speaks for this seat |
| the remit doesn't cover it | refused, with the line of the remit in the message. The seat can ask for a wider one |
| it was open at `as-of` and has ended since | the letter counts, and the landing names it as *sent across the handover*, so that the new agent looks at it |

**What it can't see:** whether a letter keeps to the sense of the remit, and whether an agent really acted through the Persona. It knows that her page was named, and in a session of the runner also that the page lay in the room. The rest is for people to read.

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
| The remit | the assignment, or the page of the Position | is said again in the next assignment. It never goes on by itself | comes from the Position from then on |
| Grants | the address or the assignment, as each one says | [pass on or end](#what-ends-and-what-passes-on) | the same |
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

**Nobody is cast in any of them, so none has reached the target yet.** Which grants they work under today isn't written down in one place. For step 3 each seat lists what it believes it may do and where the Owner said so, with a question mark where it can't say. The two Playhouses have Companies of their own. If their Positions ever write letters, each house gets its own register in the same form.

## The way there, step by step

**Each step stands by itself, and the Owner can stop after any of them.**

| | Step | What has to be shown first | Whose decision |
|---:|---|---|---|
| 1 | **The new post is in use** | it has landed, and both queues have arrived once (company/34) | the Owner, already set out there |
| 2 | **The register's program and its route,** as Rigging | tests for every step in the table, with what is refused | the Owner, on the pull request |
| 3 | **Today's lines,** and today's grants with them | each seat has confirmed its own by letter | **the Owner. This is where it is decided who holds what** |
| 4 | **The check only reports.** It names letters **and commission records** without a fitting assignment and lets them through | | none. It comes with step 2 |
| 5 | **The check refuses** | each queue has landed once without [a wrong report](#what-a-wrong-report-is) | the Owner, on a pull request with one line |
| 6 | **The first real handover** | the next agent took up one open commission and one open letter from the board alone, without asking the one before | the Owner approves the line. We learn from it before going on |
| 7 | **One piece of work through a Persona, without a Position** | her page is accepted. Writing it was a yes of its own, also if she was written for [the comparison](four-forms.md). The Owner has seen its result, or wants to go on without it | the Owner approves the line |
| 8 | **One Position gets a Persona, and the target stands for the first time** | the Position's page and the Persona's page are accepted, and an agent has shown in a trial that it can act through her | the Owner casts |
| 9 | **The temporary seats retire,** one at a time | [below](#how-a-temporary-seat-retires) | the Owner, for each by itself |

### What a wrong report is

**The check named a letter or a commission record whose writer did hold the seat, or let one pass whose writer didn't.** The same goes for the remit. Who lands a queue goes through the report with the seats that it names, and writes in the pull request of the landing what was right and what wasn't. After a wrong one the program is corrected, and the counting begins again with the next landing of each queue.

Steps 7, 8 and 9 don't wait for each other. Letters from before step 3 stay as they are, without the new line.

## How a temporary seat retires

**A seat retires when its work has found a new home, and not before.**

1. **Evidence.** One real commission of the kind this seat does was taken, delivered and accepted elsewhere in the Company, without its help.
2. **The list.** The program prints everything open: commissions it holds or has given, and letters that wait for its answer or for which it waits. **Open pull requests aren't in the queues, so the program can't see them.** The seat adds by hand which ones it raised, still has to correct, or has promised to check. No program can say whether that part is complete. **The Owner's approval in step 5 of this list is what settles it.**
3. **Each open thing gets a new address or an end.** The `retired` file names them all, each with the Position that takes it over. From then on the board shows it there. The old records stay word for word.
4. **The check refuses** a retirement that forgets something, or that hands work to an address that nobody holds.
5. **The Owner approves it.** The address is then closed for ever and its name isn't used again. Its letters and its history can still be read under it.

**Which Position takes over what is not ours to say.** The seat's own page is material for whoever writes that Position, and the Owner decides whether the Company adopts it. This is the question that decides when a seat can go:

| Seat | What the Company would have to be able to do without it |
|---|---|
| Tech Table | check work independently of the one who made it |
| Scene Shop | find sources, read them, and say how sure they are |
| Preview Panel | prepare authors' packages and build tools |
| Postmaster | look after the queues, land them, and carry what a seat can't push |
| Writing Wing | draft Plays. It is vacant, so it can retire as soon as the Owner says so |

## What the Owner decides

1. **May steps 2 and 4 be built as a tested patch,** after the new post is in use?
2. **Is a new conversation a new agent?** We recommend yes. What an agent knows lives in its conversation, so that is the moment when a handover is needed. The price is one small approval each time.
3. **Does a grant end with the assignment unless the Owner says otherwise?** We recommend yes. A seat that changes hands often then asks more often, and nobody inherits a permission unnoticed.

**Answered since the last version:** a page doesn't make a seat permanent. **Decided by the Owner separately, and not by this page:** which standing Positions the Company adopts, whom to cast, and every single grant.

*Words for a yes to the first: "Owner yes to building steps 2 and 4 of register/README.md as a tested patch. Its landing, today's lines and every casting come separately."*

## What the target and the grants changed

*The Owner's direction of 29 December, company/73.*

| Asked for | Now |
|---|---|
| the target | [said first](#the-target). The other three forms are valid on the way and as a fallback, and not its equals |
| the pages of the seats | learning material, not pages of the Company. Our third question is answered and gone |
| where the authority comes from | [a table for the four forms](#where-the-authority-comes-from) |
| what a grant covers | a line of its own, `granted`. It covers what it says. Within it the agent judges for itself, also when assigned directly |
| what ends or passes on | [a table](#what-ends-and-what-passes-on). A grant belongs to the address or to the assignment, and without a word to the assignment |
| the meanings of Position, Persona and grant | kept apart in the first table. `may` is gone, because a wider right is a grant |

**Tech Table's look at this (company/80) found three things in this page:**

| It found | Now |
|---|---|
| nothing tied a grant to its assignment, and the check had no field to read what it covers | `assignment`, `post` and `for`, [in a table](#where-the-authority-comes-from) |
| no step closed a grant for one act | `used`, and in the post the first record spends it |
| what if a handover forgets a grant of the address | the line is refused until the grant is named or withdrawn |
| *left from company/77:* which letters does the remit bind | none. It binds commission records only |

## What the fourth form changed

| Before | Now |
|---|---|
| three forms, and a Persona only by a casting | four. A Persona can be named in an assignment, for work that has no Position |
| the text said what an assignment is for | the remit has fields, so the check can refuse what lies outside it |
| the check asked whether the writer still held the seat | it also asks whether the remit covers what is written |
| a changed task was a matter between two letters | an event of its own, and the board shows what no longer fits |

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

**Its second look (company/68) found seven of the eight answered, and four small things more:**

| It found | Now |
|---|---|
| "not older" could be read in two ways, and two files can arrive out of order | an ancestor in the history of `repertoire`, ordered by `sent`. An older state is named and not refused |
| an approved page had a hash, and nothing said where to find that version | the commit stands beside the hash |
| the same agent name could be used twice by mistake | refused if `runs-on` differs |
| the reporting step spoke only of letters, and the list of open proposals had no gate | letters and records. The Owner's approval of the retirement settles the list |

**Its look at the four forms (company/74) found three things in this page:**

| It found | Now |
|---|---|
| does `remit-changed` make a new assignment, and what of the Persona | a new identity, everything is said again, and without `through` she goes |
| what counts while a Position's page has come and she isn't cast | her work still counts and is named, and nobody new can be assigned through a Persona |
| "a letter" where records are meant, the yes for writing her, and the last letter after the work | said in all three places |
