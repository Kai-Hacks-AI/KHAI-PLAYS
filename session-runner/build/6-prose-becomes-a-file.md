# Step 1: the Playwright's Skill makes the file, and checks it

*company/113, for the Impresario and the Owner. State of 30 December 2026, 09:44 Copenhagen, on `repertoire` at `41f6d212`. Not raised. [The whole design](../skills-plug-in.md).*

**An author's page goes in, a finished file comes out.** The page has a title, one line on the voice if the author wants it, and the chapters. Nothing in the prose changes.

| | |
|---|---|
| `runner.json` | which types this Skill is responsible for, and the one command to call |
| `templates/element.json` | the technical lines and where each comes from. All eight elements have the same, so it is one file |
| `compose` | makes the file, and says which line of it belongs to which line of the page |
| `check` | says what is wrong with a file, and whether it is **the author's prose or our technical lines** |

- **Nothing is guessed.** If the runner doesn't know the language, the owner or the new `guid`, that is an error and not a finding.
- **What an author reads names no technical word.** A page that begins with technical lines gets: *"Begin with the title. The technical lines above it are not yours to write."*
- **A Play can be checked and not made yet.** Which texts it draws on is the author's choice, and a page doesn't say it.

## What we changed in the design

**`SKILL.md` and the references stay as they are in this step.** The design put their reduction to prose here. But the runner of today still expects whole files, so an author would be told nothing about the technical lines and be asked for them all the same. The reduction now travels with step 2, when the runner calls this command.

**So nothing changes for anybody yet.** The three Persona sessions, the delivery check and everyone who writes by hand go on as before.

## Raising it

| | Branch | Into | Commit |
|---|---|---|---|
| 1 | `commission/khai-playwright-prose` | `repertoire` | `7e93cf9c848485073317125159cde7643747aff6` |
| 2 | `workshop/opera/khai-playwright-prose/compose-and-check` | `rehearsal/opera/khai-playwright-prose` | `58e62d6f12195db2c16e241b98a78b433e05ec04`, with `git cherry-pick` |

**This Rehearsal should stay open for step 2,** so that the Skill opens once and whole. And while one of the three Persona sessions is open, its Rehearsal must not get a Sync with a changed Skill: the authorization names the Skill's files by their hashes and would no longer hold.

> CAST: the Playwright Skill makes a file from a page of prose, and checks it for the runner
>
> Position: Impresario, the first step of *File, Runner, Agent* | authors write prose, and the Skill makes the file | for the Owner: may it go in?
>
> The Skill can now make a finished file out of a title, a voice and chapters. Nobody calls it yet, so nothing changes for a session or a text. The runner follows as the second step.

## Checked

- **Test-first:** 15 new tests, all red before the code. All 139 of the Skill pass, and so does the type check.
- **The old check and the new one say the same, to the letter,** on 8,653 texts. They are every page of the repertoire and of four Rehearsals, and six broken variants of each of the 885 objects among them.
- **All 13 finished texts were made again** from their prose: the same chapters, the same values, and a `guid` on top.
- The delivery check passes for both pull requests.

**Not checked:** Windows, and an author who really writes such a page. No model was asked.
