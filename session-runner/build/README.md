# The runner's first step, as it is built

*Item 1698, for the Impresario to raise and Tech Table to check. The Owner has [allowed building and testing](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8178416527): no session with a model, no real login.*

**Parts 1 and 2 are ready, and part 1 is merged.** With part 2 one types `khai`, and Claude Code can read. It stays a tool that lies ready: it starts no reading without an accepted authorization, and none exists. How it is used stands in `references/reading-sessions.md` in the patch.

| | Patch | Route | State |
|---:|---|---|---|
| **0** | [the registration](0-registration.patch), one small file | `commission/session-runner` → `repertoire` | merged |
| **1** | [authorization, files, message, record](1-authorization.patch) | `workshop/opera/session-runner/authorization` → `rehearsal/opera/session-runner` | merged ([#632](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/632)) |
| **2** | [a reading with Claude Code](2-claude-code.patch) | `workshop/opera/session-runner/claude-code` → the same Rehearsal, on `b1493f5f` | ready |
| **3** | a reading with Codex | next Casting there | after 2 |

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
| **The opening text for the Critic isn't in it** | it waits for the Owner's yes to the wording. Until then such an authorization is refused |

## What Windows still has to show

**We build on Linux, so these four are open.** The first two and the last show themselves with `khai try claude-code 2.1.351`, which needs no login and asks no model:

1. The time limit also ends what the program has started.
2. The room is closed to the other accounts of the computer.
3. `npm test` in the Flyman's folder.
4. "No tools" arrives as an empty word.

```
git worktree add --detach <folder> <commit>
cd <folder>/playmaking/opera/skills/khai-flyman
npm ci --ignore-scripts
npm test
npm link
khai machine --clone <a clone of KHAI-PLAYS>
khai try claude-code 2.1.351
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
> **Not in it:** Codex, which is part 3, and the opening text for the Critic, which waits for your decision.
>
> **Undoing it:** revert this pull request. Part 1 stays as it is.
