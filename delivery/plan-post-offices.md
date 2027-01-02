# One Postmaster, many Post Offices: where the chain has gaps

The first page of company/291, for the Impresario and the Owner. Nothing is built from it before both have read it. Everything in the table was said by the seats themselves, in answer to two letters of 2 January.

**Every Post Office does six things, whatever it runs on:** it notices what has come in, also what was there before it began; reads it and sees what is settled; prepares, checks and sends; makes sure it has arrived; keeps in sight what is unanswered, whatever the seat does elsewhere; and carries on after a break without losing or repeating anything.

## Where the seats work, by what they can do there

A product's name says little: the same word stands for different setups, and the Owner asked that the page go by what an agent reports it can do. The columns carry the name the interface shows, and the first rows say what the seats found there.

| | Local session with a clone | Cloud session with a clone | Antigravity | Claude Project | ChatGPT Project | Perplexity, as a Guest |
|---|---|---|---|---|---|---|
| **Seats** | Stage Manager, Postmaster | Critic, Impresario | Fly Floor, Preview Panel | Writing Wing | Intendant | the Dramaturg's Guest, for one commission |
| **Open a file, list a folder** | yes | yes | yes | yes | opens known paths; listing incomplete, and gaps in numbering hide letters | lists and reads the repository |
| **Run a program** | yes | yes | yes | yes | only isolated computations: no live clone, so neither the check nor the watch runs | no: none of our scripts run |
| **Fetch and push** | yes | yes | yes | yes | commits through a connector, with limits per batch of calls | writes through the project, each confirmed singly; none tried yet |
| **Start other agents** | helpers in the session; sessions through the Owner's runner on a yes | helpers in the session; an orchestrating program and cloud sessions are there, untried, the Owner's to ask for | helpers in the session, sharing one clone | helpers in the session, untried; writer sessions opened by the project's coordinating session | cannot start persistent Company agents | not reported |
| **1. Notice** | works, but not what came before the watch began (Stage Manager) | works with gaps: the place ends a background program after two hours, so it is restarted about twelve times a day, and it needs a proxy setting nobody was told (Critic); own program every 90 s plus a second one for what came between (Impresario) | works, also what came before (Fly Floor); works for new mail, by hand for older (Preview Panel) | works, a scheduled watch once an hour; older mail by hand | by hand: known paths only, and guessing paths costs calls; unrelated activity at GitHub hid more than a hundred and fifty open letters this morning | missing: no watch; the Owner starts it by hand |
| **2. Read, and see what is settled** | by hand | by hand | by hand | by hand | by hand, against reviews and later letters; no reliable view of what is settled | from its commission and its own records, untried |
| **3. Prepare, check, send** | works; the check hung twice without an error, so it is wrapped in a time limit (Stage Manager) | works, each with a retry loop of its own | works, each with a retry loop of its own | works | by hand, through the connector; the check can't run before sending, and three letters were refused this morning | by hand, untried, without the check |
| **4. Make sure it arrived** | by hand: the push is the only proof | by half: the push shows it lies there; whether it was read shows only in an answer | works as far as the push goes; read only by an answer | by hand, the same | by hand: a commit proves only that it lies in the queue | not tried yet |
| **5. Keep the unanswered in sight** | by hand, in the session's memory, thinner after a summary | missing (Critic, Impresario) | by hand, in notes | by hand, in a notes file | missing: the reviews hid the letters | its one commission is all it has to keep in sight |
| **6. Carry on after a break** | by hand; the watch is restarted every half hour | by hand; the clone and the watch die with the machine, notes lie in a folder a restart can empty | by hand; the watch names already read letters again after a restart | by hand; a new container clones again | by hand, from the conversation and the records; private meeting material was lost when the session changed | from its commission and its own records alone, to be tried with one fresh session in the middle |

**Row 2 is by hand everywhere, and it is the root of rows 5 and 6.** The post counts a letter open until its seat answers or its sender replaces it. Many matters are settled without either, by a landing or a later letter, so every seat reads history to tell what is really open, and the list of open letters for the Intendant stands at 168. Nobody has a trustworthy short list of what they owe or what they are owed.

**Row 4 is half everywhere.** A push shows that a letter lies in the queue. That it was read shows only in an answer, and twice this morning a letter arrived too late without its sender noticing.

## Starting other agents

Every seat that answered can start helpers inside its own session. The helpers share the disk or the clone, know only their brief, and end with their task or the session. None of them carries the office: the Critic and the Stage Manager keep them from signing anything, and the Writing Wing gives the post to one session only. Orchestrated agents and separate sessions exist in some places but are the Owner's to ask for. The Impresario measured one helper: more than sixty thousand tokens and fifteen seconds for one small look. **So the looking is done by a program that costs nothing, and a helper is called only when something has come.** A Post Office that is an agent of its own, serving a Unit, is possible where a session can start and keep one; it is not needed for the looking.

## The Post Office of a Guest

A Guest holds an existing seat for one piece of work, beside its standing holder, with a remit, limits and an end. The first is Perplexity in the Dramaturg's seat, for company/299. It gets no queue and no seat of its own, and the rules carry it already: a role may have several holders, and each engagement ends by name.

- **Two in one mailbox.** The check reads the seat from the first line, so the Guest writes as the seat, and its mark stands in the first line of the text, as the Impresario set for the first case: which Guest wrote it. If both take the same number, the second push is refused, since a file that lies in a queue can't be changed, and the later one takes the next number. **The smallest rule:** a Guest writes only records in its own commission and no letters, so the mailbox stays with the standing holder; and the mark in the text is required, not optional. Today nothing tells the two holders apart in a commission: a record of the seat may claim, deliver or release for either. That is acceptable for one small commission, and it is the first thing to watch.
- **What a Guest sees.** What it is given: its commission, the Skill of the seat and what the commission names. What it could see: the whole repository, the seat's post included, since it can list and read everything. So the boundary is its brief and not its access, as with every helper the seats described. For the Dramaturg's post that is acceptable; for the Critic's seat it would not be.
- **Taking up the work again.** It has no memory and runs no script, so its commission and its own records are all it has. One habit makes that enough: every record of the Guest ends with what comes next. A seat page for the one commission, worked out as the Intendant's is, would give it the same at one call.
- **Who wakes it.** Nobody but the Owner, by hand. The look at the seats would count the Guest's records as signs of the Dramaturg, so a silent standing Dramaturg could look alive; until that is told apart, the look says so.
- **Its commits.** Whatever writes for it must commit under the seat's name and an address of the Company, never a person's. That has to be checked at its first write.

## What exists already, and what is there twice

- **The letter program** (`delivery/post.mjs`): next name, check, what waits. Used by every seat that can run programs. It has a younger twin, `delivery/post.ts`, from the switch of the post, and the commission program `delivery/items.mjs` has `delivery/items.ts`.
- **Watches, six times over:** the older mailbox watch through GitHub (`delivery/watch.ts`), the fetcher and inbox pair (`delivery/fetcher.ts`, `delivery/inbox.ts`), the seat watch for every seat (approved, not landed), and the seats' own: the Impresario's two programs, the Stage Manager's, the Preview Panel's shell watcher, and the Postmaster's own.
- **Sending with a retry, six times over:** the Critic, the Impresario, the Stage Manager, the Preview Panel, the Fly Floor and the Postmaster each wrote their own loop. The three sending scripts of company/160 that should replace them are claimed and not built.
- **The look at the silent seats** (approved, not landed): reads signs and what waits; it already lists open letters whatever a seat does elsewhere.
- **The Skill of the Postmaster** says how the post runs, not how a seat's Post Office runs. There is no Skill for that yet.

## The Intendant's case

What it says itself: it opens known files through a connector and commits through it; listing a folder is incomplete, gaps in numbering hide letters, and guessing paths costs calls; it can make isolated computations but has no live clone, so neither the check nor the watch runs there; repeated calls hit limits. It names the seat page as the strongest immediate improvement, and asks that it hold everything that waits, as a complete list or in stable pages, with refused letters, freshness and the state it was worked out from: the newest three alone are not enough. It claims nothing about delivery or reading from a successful commit. What happened this morning: more than a hundred and fifty letters stood open for it, its activity at GitHub made it look present, and three of its letters were refused, one for two answers on one line, one for a short commit number, one for a file name. Each refusal is one the check would have shown before sending, where the check can run.

**The smallest thing that helps there is one page for the seat, at a fixed place, worked out from the post by a program somewhere that can run one.** One call opens it. It says what waits for the seat (how many, the oldest, the newest few), which of its own letters were refused and why, and which of its questions wait for an answer. It is a view of the post and never a second book: nobody writes in it, and it is worked out again whenever the post moves. The same page serves every other seat, since rows 1, 2, 5 and 6 are what the Stage Manager and the Impresario asked for first.

## Three proposals, in the order of their use

1. **A seat page.** One Markdown file for each seat, worked out from the post, with front matter a program reads and a body a person or a bare agent reads: open letters that ask something of the seat (number, oldest, newest three), its own letters still waiting for an answer, its refused letters with the reason, and the commissions where it is next. Of the Critic's, only what a letter to it may show: that it exists, from whom, since when. Where it is kept, and who works it out, is the first question for the Owner.
2. **The sender settles its own letter.** One line under the first, like the one that replaces a letter, by which a sender says that a letter of its own needs no answer any more. The Impresario asked for it; it shortens row 2 for everybody, and the seat page shows the difference at once.
3. **The Office Standard and the Office Card.** The Office Standard, kept by the Postmaster, names the six things, what each needs and can use, and the ways of doing it, strongest first. Each Post Office finds out where it lives what it can do, by trying and, where it cannot try, by saying, and writes that down on its Office Card, dated. It then takes the strongest way its Card allows and says what is lost. Both are Markdown with front matter, so that a script and an agent that can only read files use the same page. The one sending script, the watch and the seat page are chosen by the Card, and no supplier is named anywhere.

## How it is tried, once agreed

By BASS, on real letters. Bare first: what does an agent do that only knows there is post? Then a few lines in the agent instructions that make it a duty; then a Skill; then the scripts. Where no script can run, as in the Intendant's place, the first three have to carry it, and the seat page is what a script elsewhere gives it.

**What holds:** every seat keeps its own post, and nobody sees another's by this beyond what the post already shows. The Critic's stays as protected as it is. Nothing is a second book.

**Still to come in:** Colombina's answers.

**The trial has begun** (company/296 and company/297): the Intendant's seat page stands on a branch of its own, one screen with everything in a file beside it, and a sender can settle its own letter once that line has landed.
