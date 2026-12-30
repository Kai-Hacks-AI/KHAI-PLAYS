# Step 2: the runner asks the Skill, and the author reads prose

*company/113, for the Impresario and the Owner. State of 30 December 2026, 13:20 Copenhagen, after the Owner's review. Not raised. [The whole design](../skills-plug-in.md), [step 1](6-prose-becomes-a-file.md).*

**An author now writes a page of prose, and the runner delivers a finished file.** It knows no Skill, no type and no template any more. An invented Skill, with a type and technical lines of its own, went through a whole session, and nothing in the runner was written for it.

## What is different in a session

| | Before | Now |
|---|---|---|
| **The author gets** | whole files, with everything that stands above the prose | title, voice and prose. Of the Skill its name and description stay, because Claude Code finds it by them |
| **The author writes** | a finished file | a title, one line on the voice if there is one, and the chapters |
| **`return`** | runs two check programs of the Playwright | makes the file, lets the Skill check it, and sends the author only what is wrong **with the prose**, by the lines of their own page |
| **A fault in our own lines** | went to the author and cost one of three returns | stops the runner. The author hears nothing and loses nothing |
| **After the third return** | no further check | the files are still made and checked, and nothing is sent |
| **The record** | one hash for each text | two: the page as the author left it, and the finished file |

**The finished files lie in the folder `made` of the room.** The author's pages stay untouched in `work`.

**Only what was made last lies in `made`.** The Owner's review found that an older file stayed there when a revised page could no longer be made into a file, or was taken away. Now every `return` empties the folder first, and so does every message to the author. With a fault in a technical line nothing lies there at all. What the runner notes for itself lies in a folder `making` beside it. A text keeps its number.

## What an authorization says in addition

```yaml
    skill: khai-playwright
    makes:
      - path: playhouses/grimm/personas/jacob-grimm.md
        type: persona
        owner: playhouses/grimm/playhouse.md
```

The language comes from the brief. Before a room is made, the runner tries whether every technical line has a source and whether the Skill works on this computer.

## What an author still can't get

The runner's own refusals stay as they were: authorizations, records, Sourcebooks, other commissions, and the two lenses whose tests are open. A Skill can only forbid more. Its command runs in an empty folder of its own, without the login.

## The Playwright's pages

**`SKILL.md` and ten of its references speak only of prose now.** A test keeps it so. Everything technical moved to `delivering.md`, which no author gets. The artistic guidance is unchanged. One reference still has technical lines: the Sourcebook's page, which three Skills share. That is step 5.

## Raising it

| | Branch | Into | Commit |
|---|---|---|---|
| 1 | `workshop/opera/session-runner/asks-the-skill` | `rehearsal/opera/session-runner` | `846cd7703d91d815c45d71d5b09ec43e71b43934`, and on top of it `fb0694f1d2199e065e36b56cb780ff9f66b1e5c6` |
| 2 | `workshop/opera/khai-playwright-prose/pages-of-prose` | `rehearsal/opera/khai-playwright-prose`, after step 1 | `5ed5a0d3e9b97473d65bde634c1644276ecd8356`, with `git cherry-pick` |

| 3 | the same as 2, in the same pull request | | `87168f245b5de3ffb250426f78781f0121824f74`, on top of it |

The runner and the Skill don't depend on each other's order.

> CAST: the runner asks the Skill, and an author writes prose
>
> Position: Impresario, the second step of *File, Runner, Agent* | an author reads and writes prose, and the runner makes the file | for the Owner: may it go in?
>
> The runner no longer knows what a Persona is. It asks the Skill that the authorization names, and only findings about the prose go back to the author. No session starts with this.

> CAST: the Playwright Skill speaks to an author in prose
>
> Position: Impresario, the second step of *File, Runner, Agent* | the technical lines leave the author's pages | for the Owner: may it go in?
>
> The artistic guidance stays. What stands above a text, and how files are checked, now has a page for whoever delivers.

## Take care

- **The three Persona sessions stay on the runner that their authorizations name.** While one of them is open, the runner's folder on that computer must not move to this version. It would refuse them, because they don't say `skill` and `makes`.
- **A Play can't be written in a session of the new form yet.** Which texts it draws on is the author's choice, and a page doesn't say it. That has to come before the first Princess Play, and we suggest it as a step of its own.
- **The OPERA package takes two passages out of `SKILL.md` when it is built,** and they lie in `delivering.md` now. Its build will stop there until it is adapted. It also doesn't know the new command yet. Nothing in the delivery runs that build. We bring the change once the Skill has opened.

## What the three sessions taught

Henriette Wulff, Hans Christian Andersen and Jacob Grimm were written on the old runner. The Impresario read what their authors handed in and said.

| What happened | What this step does |
|---|---|
| All three worried that the owner's file wasn't in their room | they hear nothing of an owner file any more |
| One put the line on the voice into quotation marks | the Skill asks for a plain line |
| One set the name as a heading above the chapters, unsure whether that is allowed | the Skill says so plainly: the name stands once, as the title |
| All three took "the same folder" for the working folder | for step 3: the first message names the whole path of the text for the Sourcebook |

## What this teaches for step 3

**The three briefs name the path of the Persona only in their technical lines,** and so does the list of sources. An author of the new form wouldn't see either. The runner notices a missing path and stops before a room is made. For new briefs the path belongs into the first message, and whatever the author should know of the sources into the prose.

## Checked

- **The runner:** 272 of 275 tests pass, and three are for Windows only. Four are new since the review. The new ones were written first. The type check passes.
- **The Skill:** 137 tests pass. The old and the new check say the same, to the letter, on 3,309 Markdown files of the repository and both houses.
- **Both together,** with the real Claude Code 2.1.358, a stand-in, an invented login and Jacob's brief: an empty chapter was found, sent back with line 21 of the author's page, mended, and the finished file passed.
- The delivery check passes for all pull requests of steps 1 and 2.

**Not checked:** Windows, and an author who really writes such a page. No model was asked. For the trial we put the path into a copy of Jacob's first message; his own files are untouched.
