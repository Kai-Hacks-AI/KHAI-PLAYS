# The runner's first step, as it is built

*Item 1698, for the Impresario to raise and Tech Table to check. The Owner has [allowed building and testing](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8178416527): no session with a model, no real login.*

**Part 1 is ready.** It finds an accepted authorization, checks every file and the runner itself, lays out the message, and writes the public page. No program of a model is started, and there is no command to type yet. That comes with part 2.

| | Patch | Route | State |
|---:|---|---|---|
| **0** | [the registration](0-registration.patch), one small file | `commission/session-runner` → `repertoire` | ready |
| **1** | [authorization, files, message, record](1-authorization.patch) | `workshop/opera/session-runner/authorization` → `rehearsal/opera/session-runner` | ready |
| **2** | a reading with Claude Code | next Casting there | being built |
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
