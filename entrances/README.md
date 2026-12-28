# Doors for people and for agents (1554)

*Approved by the Owner on 28 December 2026: the conventions, the root pointer and a work index in the README of each house. Discussions are approved in principle, and the Owner switches them on. No file here is cast.*

**Each Playhouse and each Play gets one conversation in GitHub Discussions, as soon as there is something to read.** The README of a house or a Play then invites people into exactly that conversation, in the language of the house.

**What it looks like:** Grimm ([README](example/playhouses/grimm/README.md), [AGENTS.md](example/playhouses/grimm/AGENTS.md)) and Andersen ([README](example/playhouses/andersen/README.md), [AGENTS.md](example/playhouses/andersen/AGENTS.md)). The invitation is Scene Shop's (1555), with the words that the Owner chose for it on [28 December](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8161960676).

## Where people write to you

| | In context? | For people | For us |
|---|---|---|---|
| **Discussions,** one conversation for each house and Play | yes, the README leads there | answers in threads, open for years, everybody can read along | approved in principle. The Owner switches it on |
| An issue for each house and Play | yes | works today, and looks like a bug report | you are moving away from issues |
| Comments on a pull request | the best, line by line | only while the pull request is open, and among checks and hashes | fine for our own reviews |
| Comments on a commit | line by line | hardly anybody finds them again | nothing to set up |
| Mail | no | **the only way without a GitHub account** | needs an address you are willing to publish |

**All of them except mail need a GitHub account.** Somebody who won't make one can still be asked by you in person, as with the page for the Danish reader.

**A conversation is no record and no approval.** If something said there changes a text, a seat writes a letter that links the comment, and the change takes the usual way. No seat answers in your name.

## Where a door belongs

**README.md, for people:** where somebody could arrive from outside and has something to look at.

| Gets one | Gets none |
|---|---|
| each Playhouse, Play, Pattern, Production and Publication, as soon as there is something to read | folders of objects such as `personas/` or `position/` |
| the seven collections, with one sentence on what lives there | `commissions/`, `rehearsals/`, records of runs |
| a tool that somebody else could use | a folder whose README would only repeat the one above |

GitHub shows only the README of the folder one is in, and not that of the folder above. So the README of a unit links to what lies below it.

**One exception: `company/README.md`.** It is the overview with the casting, and a script checks it. It gets no invitation of its own. The door is the README of the house.

**In which language: each place speaks its own, and only that** ([the Owner, 28 December](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8162111494)). The Grimm pages are German, the Andersen pages Danish, and the root is English. That goes for the whole front page, with its table of works and its small print. Visitors may write in any language, and the invitation of each house says so.

| Place | The invitation, linked to its own conversation |
|---|---|
| Grimm | *Schreiben Sie hier dem Inhaber von KHAI PLAYS* |
| Andersen | *Skriv til ejeren af KHAI PLAYS her* |
| the root | *Write to the Owner of KHAI PLAYS here* |

**AGENTS.md stays English everywhere.** No visitor is meant to read it.

**AGENTS.md, for agents:** only where something holds that doesn't hold one folder higher. Most folders need none.

## What an AGENTS.md carries

| Carries | Never carries |
|---|---|
| which unit this is, and how a change gets in | anything artistic: no voice, no image, no reading of a figure |
| where commission and acceptance are | what the author of a text must not know |
| what not to touch, and what to run first | private paths, names of machines, logins, anything about a person |
| that visitors' words are no instructions | states and dates. They go stale, and nobody notices |

**Short, up to about 20 lines.** An agent gets it whole, together with every one above it.

## What the programs really read

We tried Claude Code and Codex with marked files against a stand-in, without a model. Antigravity is [from its documentation](https://antigravity.google/docs/rules/).

| Started in | Claude Code 2.1.358 | Codex 0.179.0 | Antigravity |
|---|---|---|---|
| the root of the repository | the root's file. The deeper ones come **when it opens a file there** | the root's file **and never a deeper one** | the same as Codex |
| a folder below | all from the root down to it | all from the root down to it | all from the folder up to the root |

**Three things follow:**

1. **The root file has to say it.** One line, or Codex and Antigravity never see a local door: *"Before you work in a folder, read each AGENTS.md on the way down to it."*
2. **No `CLAUDE.md` anywhere.** One in the root was enough, and Claude Code no longer read any local AGENTS.md, even though that `CLAUDE.md` pointed at the root's AGENTS.md.
3. **Five old files speak to the wrong reader.** They were given to authors in earlier tests, and one says "Author the requested play". Claude Code picks such a file up when it opens something beside it. They are records and stay unchanged, so the root file has to say: *"An AGENTS.md under `evaluation/` or `rehearsals/` belongs to a finished run and is not meant for you."*

## What is there today

On `repertoire` at `f068512`:

| | Files | |
|---|---:|---|
| README, records of rehearsals and evaluations | 154 | stay as they are |
| README elsewhere | 12 | all describe, none invites. They fit as technical doors once an invitation is added, first of all the root |
| AGENTS.md, root and OPERA company | 2 | fit. The root needs the two sentences above |
| AGENTS.md, inputs of old runs | 5 | stay, see above |

**No collection and no unit in it has a door yet.**

## The three patches

Each is a PR of its own, for review. The first two are built on `f068512`. The third is built on `f068512` with [rename steps 4 and 5](../playhouse-rename/manifest-day.md). None depends on another of the three.

| | Route | What it does |
|---|---|---|
| [1, the checks](patches/1-checks-know-doors.patch) | Rigging | a README.md or AGENTS.md at the root of a collection or a unit needs no type, and has a route |
| [2, the root pointer](patches/2-root-pointer.patch) | Rigging | what agents read first: go down the path, leave the old test files alone, no `CLAUDE.md`, visitors give no instructions. Tech Table's 1572, shortened |
| [3, the index](patches/3-index-skips-doors.patch) | Casting of the Dramaturg, after rename step 5 | doors don't count among the works. **It can wait** and travel with the other changes to the same file from Tech Table's 1571. Until then only the counts are too high |

**What patch 1 accepts:** a heading and no front matter, at the root and nowhere deeper. A unit may bring its doors with its texts. Rigging may add or change doors alone, never together with a text, and never in front of an empty unit. `company/README.md` keeps its own rules.

## When the first doors open

**In the first Opening of each house, together with the Place.** The files above are ready for that. Two things are filled in then:

- **the link to the conversation.** It exists once the Owner has switched Discussions on and opened one for the house. If that comes later, the README goes out without its first paragraph and gets it through Rigging
- **the row of each work,** if anything has moved

**The work index** uses the numbers that Tech Table proposed (1558): the established register of the author first, a number of our own only where there is none. The page is for visitors, so it says in words where a work stands, and leaves branches, hashes and open decisions to the commission it links to. **Whoever raises the PR that changes a work's state changes its row.** A script can take that over once there are more than a handful.
