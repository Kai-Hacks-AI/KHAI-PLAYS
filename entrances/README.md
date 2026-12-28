# Doors for people and for agents (1554)

*For the Owner. A proposal of 28 December 2026. No file here is cast.*

**May GitHub Discussions be switched on for this repository, with one conversation for each Playhouse and each Play?** That is the one decision this needs. We recommend yes. The README of a house or a Play then invites people into exactly that conversation, in their own language.

**What it looks like:** [the README of the Grimm Playhouse](example/playhouses/grimm/README.md) and [its AGENTS.md](example/playhouses/grimm/AGENTS.md). The invitation is Scene Shop's (1555), word for word.

## Where people write to you

| | In context? | For people | For us |
|---|---|---|---|
| **Discussions,** one conversation for each house and Play | yes, the README leads there | answers in threads, open for years, everybody can read along | off today. It is a setting of the repository, and we leave that to you |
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

**In which languages:** the language of the house or the Play first, then the other two of German, Danish and English. Everybody may answer in any language.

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

## What has to change first

| | Why | How |
|---|---|---|
| The template check | it takes a README or an AGENTS.md inside a Play or a house for a text without a type, and reports it. It only reports today | a small Rigging change |
| The delivery check | `plays/README.md` and the like belong to no unit, so no route accepts them | the same Rigging change |
| The Dramaturg's index | it lists both files among the works of the house, without a finding. The counts in the acceptances would be wrong | leave out AGENTS.md, and README.md except the overview of a Company |

**The first door** would be that of the Grimm Playhouse, together with its first text. Before that there is nothing behind it.
