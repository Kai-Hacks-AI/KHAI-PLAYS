# File, Runner, Agent: what is common, and what each Skill brings

*company/113, a design for the Owner, through the Impresario. State of 30 December 2026, 09:11 Copenhagen. The runner it speaks of is `9932639f`.*

**Accepted on 30 December, and built in parallel with the artistic work.** The three Persona sessions run on today's runner, and what they teach goes into the steps. [Step 1](build/6-prose-becomes-a-file.md) is delivered, and [step 2](build/7-the-runner-asks-the-skill.md) is built. The two decisions at the end are settled: the sessions don't wait, and their briefs stay as they are.

**An Agent reads and writes prose. The runner fills in the technical lines, and the Skill says which ones and checks them.** The runner knows no type, no template and no chapter any more. Each Skill brings its own, through one small command that the runner and the delivery check both call.

## What happens to a text

| | Who | What |
|---|---|---|
| 1 | Runner | reads the whole files, compares them with the authorization, and gives the author their prose |
| 2 | Author | writes one page: the title, one line on the voice if there is one, the chapters |
| 3 | Skill, called by the runner | makes the file out of it: title and voice from the page, type and owner from the authorization, language from the brief, and a new `guid` |
| 4 | Skill, called by the runner | checks the finished file |
| 5 | Runner | sends the author only what was found in the prose, with the line numbers of the author's own page |

**A fault in the technical lines is ours.** The author hears nothing of it and loses none of the three returns. Making the file asks no model, so it can be done again after a repair. The author's page is never touched: the finished file lies outside the author's room, and the public record names the hash of both.

**This works for every text we have.** We took all 13 finished texts of the repertoire and both houses. Above their chapters they hold title, type, language, voice and owner, and nothing else. As plain pages, each was read back into the same title, voice and chapters.

## The boundary

| The runner keeps | The Skill brings |
|---|---|
| rooms, logins, isolation, time limits, the trial with a stand-in | the types it is responsible for |
| the authorization, hashes and public records | for each type a template in two parts: the prose for the author, the technical lines for the runner |
| laying prose out for a reader or an author | how a page becomes a file |
| running a Skill's command, and stopping when it fails | the verifier of each type |
| **what nobody may ever get:** authorizations, records, Sourcebooks, other commissions, tests that are still open | which other files an author of this Skill may get |

**A Skill can narrow what an author gets and never widen it.** The runner's list of refusals comes first.

**A Skill's code never runs inside the runner,** because the runner holds the login. It runs as a program of its own, in an empty folder, without the login and with the few variables that the format checks get today. It comes from the commit that the authorization names, like the Skill that the author reads.

## The contract

Each Skill that takes part has one file, `runner.json`:

```json
{
  "contract": 1,
  "command": "scripts/for-the-runner.ts",
  "types": {
    "persona": { "prose": "references/persona.md", "lines": "templates/element.json" }
  }
}
```

What an author of this Skill may get joins it in step 2, when the runner asks for it. The command knows two words. Both answer in the result form of KAAL SHARES, which the runner already uses, so we build no form of our own.

| | Gets | Answers |
|---|---|---|
| `compose` | the page, the type, and what is known: owner, language, `guid` | the finished file or what is wrong with the page, and which of its lines belongs to which line of the page |
| `check` | one or more finished files | passed, or findings: file, line, **prose or technical**, and a sentence |

- **An error isn't a finding.** If the command fails, nothing goes to the author.
- **Two Skills for one type** is an error. So is a type that nobody claims.
- **The lines of a template say where each value comes from:** the page, the authorization, the brief, or new. Whatever has no source stops the runner before an author begins.

## The Playwright's Skill becomes the first

**What moves out of the runner:** the name and the folder of the Skill, its two check programs, the rule which files are to be checked, and the list of what an author may borrow. The name then stands in the authorization.

**What changes in the Skill:**

- **The nine templates are split.** The prose stays in `references/`. The technical lines go to `templates/`, which no author gets.
- **`SKILL.md` and the references are reduced to prose.** The passages on front matter, checks and commands go to a page for those who deliver.
- **The same command serves those who write without the runner,** so nobody has to type technical lines by hand.

**Two exceptions stay.** Claude Code finds a Skill by a name and a description at the top of `SKILL.md`, so these two remain. And the Sourcebook's page is shared by three Skills and speaks of its own technical lines throughout. It is split in a step of its own.

**A Play asks for more.** Which texts it draws on and its one-sentence description are the author's choices, and the runner can't know them. The author would write them as two plain sections before the chapters, and `compose` moves them. That comes with the first Play, not now.

## What changes in the delivery check

**Today the template check has the nine types, their folders and the paths of three Skills written into it.** Then it reads each `runner.json` and calls the Skill that a file's type belongs to. The Skills still come from the default branch and never from the pull request that is being checked.

**It keeps** which files changed, what counts as history, and that a file nobody knows fails. Letters, meetings and the register keep the verifiers they have. The Promptbook has none today, and the Director's Skill can bring one later.

## What it means for the work that is prepared

| | |
|---|---|
| **Jette and Ludwig** | stay as written. `guid` is asked of new files only |
| **The Critic's readings, and Jette's first rehearsal** | **not touched.** Reading already works this way: a text arrives with its title, its voice and its chapters. They can run with today's runner, and the new one has to lay out the same messages to the letter |
| **Andersen, Jacob and Wilhelm** | **each draft is renewed,** because the Skill, the runner and the form of the authorization change. In each brief two sentences speak of technical lines. The new Skill also has to open first and reach their Rehearsals by a Sync |

The two sentences, the same in all three briefs:

| Now | Then |
|---|---|
| "The line `voice` in the front matter names it in a few words." | "One line under the title names it in a few words." |
| "That it belongs to this Playhouse stands only in its first lines." | left out |

**An authorization to write then says what is made:** the path, the type and the owner of each text. The language is the one that the brief names for the text, and not the brief's own, which is English.

## How we would build it

Each step is a delivery of its own, test-first, in TypeScript.

1. **The Skill:** `runner.json`, the technical templates, `compose` and `check`. *The test: all 13 finished texts get the same verdict as before, and each can be made again from its prose.*
2. **The runner** calls the contract, and the Playwright's name is gone from it. In the same step `SKILL.md` and the references are reduced to prose, because until then an author still has to write whole files. *The test: a second, invented Skill with a type of its own goes through a whole session with a stand-in, and no line of the runner is changed for it.*
3. **The three drafts and briefs are renewed.**
4. **The delivery check** finds its verifiers through `runner.json`. *The test: the same verdict as today on every file of the repertoire, and on broken ones.*
5. **The Sourcebook's page.**

Steps 1 and 2 touch two Skills. Step 1 therefore needs a Rehearsal for the Playwright's Skill, and step 4 is Rigging. Only step 2 lies on the runner's own Rehearsal.

## Two decisions

1. **Do the three Persona sessions wait for steps 1 to 3?** *We recommend yes.* Otherwise their authors write technical lines, which you have just ruled out. It costs them the time of those steps and one Opening of the Skill. The Critic's readings and Jette's rehearsal don't wait for any of this. The other choice is one exception for these three, written as Jette and Ludwig were.
2. **May we change the two sentences in the three briefs?** Nothing else in them changes.

## What we checked, and what not

We read the runner, the Playwright's Skill and the template check as they are now. We tried reading prose back on the 13 finished texts, with a script that isn't part of the design. **Not tried:** the split templates, the contract itself, and whether an author finds the plain page easier. No model was asked.
