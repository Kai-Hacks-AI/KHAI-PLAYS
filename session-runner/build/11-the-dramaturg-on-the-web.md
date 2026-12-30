# The Dramaturg on the web

*company/132, after the Owner's word of 30 December, for the Impresario and the Owner. State of 30 December 2026, 14:36 Copenhagen. Not raised. No session starts with it.*

> Whichever agent takes the Dramaturg needs Web research allowance.

**It is a fourth kind of session,** beside the reading, the writing and the play. An agent that holds the Dramaturg gets a search and a tool to open one page. The runner notes every query and every page.

## How the allowance follows the Position

**It lies in the authorization and not in the page,** because a page of a Position grants nothing.

| | |
|---|---|
| **Granted** | an authorization of this kind has the Dramaturg's page among its files, the one of the whole Company or of the house that asks. It says how many searches and how many pages |
| **Refused** | every other Position, by its path. Also a file that only bears the name and is no Position |
| **Refused** | the Skill without the Position. So the first sessions of the Dramaturg's Skill have no web |
| **Refused** | these two tools in a reading, a writing session or a play |
| **Another Position, one day** | a change to one place in the runner, which the Owner sees as a pull request |

Each session that uses it needs the Owner's yes for its round, as every other one.

## What the Owner's rules became

| The rule | What holds it |
|---|---|
| **One tool to search and one to open a page** | the trial before each session looks whether exactly these two are offered, and tries three others in vain |
| **Every query and every page in the record** | the runner opens the pages itself and is asked before each search. So it needs no word of the agent. Pages stand there with the address, the time and a hash |
| **Nothing private in a query** | the agent has only accepted files in its message. A query that looks like a login, an address of a person or a folder of a computer doesn't go out |
| **Cited, and never trusted as instruction** | the tool says so to the model, and the page that says what to look for says it again. What a page says can't pass for words of the program. The agent has nothing in its hands with which it could obey: no file, no shell, no message to anybody |
| **A witness goes to the Propsmaster as the way to it** | the answer names title, author, year, address and day. The words of the pages stay in the room and never reach the repository |

**One limit for the Owner to see:** the runner knows forms and no meanings. A query that tells something private in ordinary words would go out. So nothing private belongs in the message in the first place.

## The three programs

| | Search | Open a page | Safe enough today? |
|---|---|---|---|
| **Claude Code** | its own. It asks the runner before each one, and the runner can refuse | its own tool hands back only what another model says about the page. So it stays off, and the runner opens pages | **yes.** Built and tried with 2.1.358 |
| **Codex** | its own, which can be off, from a stored index, or live, and kept to named sites | belongs to the same tool | **not yet.** We found no way for somebody to be asked before a query leaves, so it could only be noted afterwards. The stored index is the default and narrows what a bad page can do. Its makers say that the risk remains |
| **Antigravity** | its page on permissions doesn't name the search | can be allowed or refused by site, and asks otherwise. With nobody there to ask, we don't know what it does | **no.** The runner can't start it at all, and what we read doesn't say whether a search can be stopped or is noted |

**So a Dramaturg on the web is Claude Code for now.** In Codex or Antigravity one can still hold the Position and work with what a session has found. If somebody researches there by hand, in a chat, that is the person's own research. It has no record of ours.

Read on 30 December: [Codex, web search](https://learn.chatgpt.com/docs/web-search) and [Antigravity, permissions](https://antigravity.google/docs/permissions/). Neither was tried.

## What it can't do

- **Read a PDF or a picture.** Many old books are only there as such. The runner names it, and the agent looks for another way. A reader for PDFs could be added later.
- **Read a page that is written only in the browser,** by a program of its own.
- **Work through a proxy.** It connects directly, as on the Impresario's computer.

## Raising it

| | Branch | Into | Commit |
|---|---|---|---|
| 1 | `workshop/opera/session-runner/research` | `rehearsal/opera/session-runner`, after the three before it | `f1442b252c77fa18610b6d60434e17b7eac72cb7`, on top of `ceead12a5114fab0f2eea125f9d71a4bf53c6b02` |

> CAST: a Dramaturg can search the web, and every query and page is noted
>
> Position: Impresario, the web belongs to the Dramaturg, after the Owner's word | a search, a tool to open one page, and a record of both | for the Owner: may it go in?
>
> No other Position gets it. No session starts with this.

**Afterwards** `npm ci --ignore-scripts` is needed once in the runner's folder, because a package that reads web pages comes with it (`htmlparser2`, with five packages that it needs itself, no known weakness on 30 December).

**Before the first session** the Owner starts one dry run, `khai-plays dry-run claude-code 2.1.358 <model> <effort> researching`. And the Dramaturg's page has to lie on the Rehearsal of whoever asks: today it lies on that of the Company's Dramaturg, and a house has it only after the page has opened and a Sync has brought it.

## Checked

- **The tests:** 344 in the whole suite, 340 pass, 3 are for Windows and were skipped here, and one failed: the rule that the runner names no Skill. That line is corrected, and this test and the 20 of the research sessions ran again and pass. The rest of the suite wasn't repeated. The type check and the delivery check pass.
- **With the real Claude Code 2.1.358,** a stand-in and an invented web: a search, a refused query, a long page in two parts, a page that gives orders, and its own tool to open pages, which did nothing.
- **The runner's own way to a page,** against a server on this computer: a page, a detour, a page that is too large, and a name that leads into the computer itself, which was refused.

**Not checked:** Windows, a real login, a real search, and a real page of the web, which can't be reached from here. How well a Dramaturg searches is for the first session to show. No model was asked.
