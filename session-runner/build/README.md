# The runner's first step, as it is built

*Item 1698, for the Impresario to raise and Tech Table to check. The Owner has [allowed building and testing](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8178416527): no session with a model, no real login.*

**All parts are ready, and part 1 is merged.** With part 2 one types `khai`, and Claude Code can read. It stays a tool that lies ready: it starts no reading without an accepted authorization, and none exists. How it is used stands in `references/reading-sessions.md` in the patch.

| | Patch | Route | State |
|---:|---|---|---|
| **0** | [the registration](0-registration.patch), one small file | `commission/session-runner` → `repertoire` | merged |
| **1** | [authorization, files, message, record](1-authorization.patch) | `workshop/opera/session-runner/authorization` → `rehearsal/opera/session-runner` | merged ([#632](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/632)) |
| **2** | [a reading with Claude Code](2-claude-code.patch) | `workshop/opera/session-runner/claude-code` → the same Rehearsal, on `b1493f5f` | merged ([#638](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/638)) |
| **2b** | [an unknown Skill voids the reading](2b-skills-fail-closed.patch) (1723) | `workshop/opera/session-runner/skills-fail-closed` → the same Rehearsal, on the merge of 2 | merged ([#640](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/640)) |
| **2c** | [an opening text of ours, and texts in passages](2c-opening-and-passages.patch) | `workshop/opera/session-runner/opening-and-passages` → the same Rehearsal, on the merge of 2b | merged ([#641](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/641)) |
| **2d** | [a reading copy from the commission](2d-reading-copy.patch) (company/30) | `workshop/opera/session-runner/reading-copy` → the same Rehearsal, on the merge of 3 or on `f605e230`, it fits on both | ready, needed by all three readings of Andersens Teater |
| **3** | [a reading with Codex](3-codex.patch) | `workshop/opera/session-runner/codex` → the same Rehearsal, on `f605e230` | raised, with Tech Table (company/31) |
| **4** | [what was sent decides, and the dry run](4-what-was-sent.md) (company/75) | `workshop/opera/session-runner/what-was-sent` → the same Rehearsal, on `b63d0557` | ready |
| **5** | [the command `khai-plays`, and writing sessions](5-writing-sessions.md) (company/96) | two commits → the same Rehearsal, on `c764a9b3` | ready for the Windows trial |

**After 0 is merged,** `rehearsal/opera/session-runner` is made at that merge commit. Then 1 can be raised.

## What was settled while building

| | |
|---|---|
| **The question has a name of its own** | it lies in the commission as `reading-<name>.md`. So a brief, an acceptance or a commission can't slip in as one. There is exactly one, first or last |
| **What a reader may get is a short list** | the Place and the texts of the Company with its overview, or for another unit its texts. Sourcebook, Repertoire, front page, `AGENTS.md`, records and everything of another unit are refused |
| **The `voice` of a text reaches the reader** | it is a sentence that the author wrote. For the Danish reading it is Danish that somebody should read too |
| **An accepted authorization can't be touched** | if it was changed after its merge, it no longer counts, not even when it was changed back |
| **The runner checks itself** | its scripts and its packages have to be those of `harness_commit`, and that commit has to be accepted |
| **One package more** | `yaml` 2.9.1, pinned. The Playwright's, the Dramaturg's and the language check use the same one. It reads the form strictly: a field that stands twice stops it |

**In part 2:**

| | |
|---|---|
| **Claude Code opens files that stand after an `@`,** even without a tool | a message with an `@` is refused before the start. So are one that begins with `/` and one with the word *ultrathink*, which adds an instruction |
| **It keeps a record of its own** | the runner compares what reached the model with our message. Anything more, and the reading doesn't count |
| **Its own Skills are switched off** (1705) | two stay, for its own care. Without a tool not even their names reach a reader: the request is the same with and without them, so the Danish reader is still the one that was tested |
| **The login is lent and taken back** | also when it renewed itself on the way. Afterwards everything that is kept is searched for it, also in pieces and in other spellings |
| **A reading that has begun is never begun again** | not after a failure either. Its reserve needs a word of the Owner |

**In part 2b**, a small one:

| | |
|---|---|
| **Claude Code may have two Skills, `doctor` and `plugin-authoring`, and no other** (1723) | if another one is there, the reading doesn't count, and its public page names the Skill. Before, the runner only remarked on it |
| **No evidence is no good evidence** | if the program doesn't say which Skills it has, or says it in a form that can't be read, the reading doesn't count either, and the page says *unknown* |
| **One or both of the two may be missing** | then the reader had less, not more |
| **It is seen when the program has ended** | the program names its Skills only once it is running, and the message is sent with the start. So such a reading is spent. `check` shows the same beforehand with an invented login. Only what an account brings along through the real login shows itself in the reading |
| **The tests make their rooms in `%PUBLIC%` on Windows** | the folder for temporary files lies in the profile there, where the runner rightly refuses a room |
| **A newer npm stops the installer of Claude Code** | the page for the operator has the two lines that allow it. Tried with npm 12.2.3 |

**In part 2c**, a small one:

| | |
|---|---|
| **An opening text can stand in place of the program's own words** | `instructions` names a file `<name>-opening.md` of the commission with its hash. The [Owner approved the Critic's](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8180744493). The trial shows that exactly this text arrives, and after a reading the runner looks it up in the program's own record. If another text stood there, the reading doesn't count |
| **Texts can arrive in passages** | `layout: passages`, for a reader who checks a language, in the form in which such readers were tested. No word is lost or changed, and the order is the same each time |
| **`layout` is a new field that has to be there** | `texts` for the Critic, `passages` for the Danish readings. No authorization in the old form exists |

**In part 2d**, the smallest one:

| | |
|---|---|
| **A reader can get a copy of a text from which something was left out** | the overview of a house ends with an invitation to visitors. It asks a question, and a reader should meet only the Owner's. The copy lies in the commission as `text-<name>.md` and reaches the reader exactly as the text itself would |
| **Why not beside the text in the house** | there the index would list the copy as a work of the house, and it would have to be taken away again before the Closing |
| **Everything else in a commission is still refused** | a brief, an acceptance or a record can't slip in under another name |

**In part 3:**

| | |
|---|---|
| **Your account can't reach into the room** | with a login by subscription Codex fetches the apps, plugins and connectors of the account. We found that with the stand-in. They are switched off, and the runner looks in Codex's own record whether they stayed off |
| **Four helpers can't be taken away** | two for scripts, which do nothing any more, and two that write to the person. The public page lists them. Used at all, the reading doesn't count |
| **No second agent any more** | the plan said it could still be started. With all switches set it is no longer offered |
| **What stands before and beside the message is known part by part** | Codex marks each part in its own record. Four kinds are expected. A Skill, a memory, a file or anything we don't know, and the reading doesn't count |
| **Another model that answers is noticed** | Codex says so, and the reading doesn't count |
| **Codex's own words stay as they were in the test of the reader** | about 26,000 characters, unchanged. What is missing against the test are tools and Skills |

## Windows

**Part 2 holds there:** the Impresario ran the trial, all 15 points, and the tests, 166 passed and none failed. **For 2d and 3 please run the same again,** for part 3 also `khai try codex 0.179.0`, now without moving `TMP` first. The trial has a line for the Skills, and with an opening text one for that too.

```
git worktree add --detach <folder> <commit>
cd <folder>/playmaking/opera/skills/khai-flyman
npm ci --ignore-scripts
npm test
npm link
khai machine --clone <a clone of KHAI-PLAYS>
khai try claude-code 2.1.351
khai try codex 0.179.0
```

**Please don't run `khai login` or `start`.** Both wait for the Owner.

## Pull request texts

> **REG: a session runner for the Flyman (#613)**
>
> Position: Impresario, registration of the session runner | one file, the Rehearsal is made after the merge | for the Owner: approve
>
> **This opens the room in which the runner is built, and nothing else.** The Owner allowed the building on 29 December: build and test only, no session and no login.
>
> **Undoing it:** a second registration PR withdraws it.

> **CAST: the runner reads the Owner's yes (#613)**
>
> Position: Impresario, session runner part 1 of 3 | it reads the yes, brings the files and writes the record, and starts no model | for the Owner: approve
>
> **From now on a machine can check what until now somebody had to copy by hand:** whether an authorization was really accepted, whether it is unchanged, and whether every file is the one it names. If anything is wrong, it stops and says what.
>
> **It can't start a model.** That part isn't in it.
>
> **Undoing it:** revert this pull request. Nothing uses it yet.

> **CAST: Claude Code can read, and nothing reads yet (#613)**
>
> Position: Impresario, session runner part 2 of 3 | it shuts Claude Code into an empty room for one reading, and tries it without a model | for the Owner: approve
>
> **With this a reading needs one line instead of a morning by hand.** The runner takes only what an accepted authorization names, gives the program one message and no tool, ends it when the time is over, and writes a public page without a word of the answer.
>
> **It starts no reading by itself.** Each one needs its own authorization, accepted by you, and your login, which only you enter.
>
> **Not in it:** Codex, which is part 3, and the opening text for the Critic, which comes next in a small part of its own.
>
> **Undoing it:** revert this pull request. Part 1 stays as it is.

> **CAST: a reading with a Skill that nobody allowed doesn't count (#613)**
>
> Position: Impresario, session runner part 2b | unknown Skills now void a reading, and so does a program that doesn't say which it has | for the Owner: approve
>
> **You asked for this before any real use.** Claude Code may bring two Skills for its own care. Any other one, or no clear word about it, and the reading doesn't count. The public page says why.
>
> **It starts no reading.** It also lets the runner's tests pass on Windows without preparation.
>
> **Undoing it:** revert this pull request. Part 2 stays as it is.

> **CAST: the runner takes the Critic's opening text, and texts in passages (#613)**
>
> Position: Impresario, session runner part 2c | the opening text you approved can stand in place of the program's own words, and a Danish reader gets numbered passages as in its test | for the Owner: approve
>
> **Two readings of Andersens Teater need this:** the Critic's, which begins with your three sentences, and the Danish one with Claude Code, which has to look like the test of the reader.
>
> **It starts no reading.** Each one still needs its own authorization, accepted by you.
>
> **Undoing it:** revert this pull request. Parts 2 and 2b stay as they are.

> **CAST: a reader can get a reading copy from the commission (#613)**
>
> Position: Impresario, session runner part 2d | the runner accepts a copy of a text from which something was left out for the reader | for the Owner: approve
>
> **You directed that the public invitation stays out of the readings of Andersens Teater.** The runner refused the copy without it, because it lets nothing but a question out of a commission. Now a file `text-<name>.md` may come along as well, named in the authorization with its hash.
>
> **It starts no reading.** Each one still needs its own authorization, accepted by you.
>
> **Undoing it:** revert this pull request. The other parts stay as they are.

> **CAST: Codex can read, and nothing reads yet (#613)**
>
> Position: Impresario, session runner part 3 of 3 | Codex reads in the same closed room, without its shell, its Skills or the connectors of your account | for the Owner: approve
>
> **The first Danish reader needs this.** It gets one message and gives one answer, as in its test. Everything that Codex could do beyond that is switched off, and the runner checks afterwards that it stayed off.
>
> **It starts no reading.** Each one needs its own authorization, accepted by you, and your login, which only you enter.
>
> **Undoing it:** revert this pull request. Claude Code reads as before.

**The newest state of all waiting steps,** in one row: [a reader compares answers of earlier sessions](12-answers-of-earlier-sessions.md).
