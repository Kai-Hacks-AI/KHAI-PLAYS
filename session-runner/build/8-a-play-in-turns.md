# A play in turns

*company/124, first part, for the Impresario and the Owner. State of 30 December 2026, 13:48 Copenhagen. Not raised. No session starts with it. The way it is run stands in the Skill's own page, `references/playing-sessions.md`.*

**The runner can now let a file be played.** The Director brings something in, the performer answers, and it goes round as often as the authorization says. Until now a performer got one message and answered once.

## How it goes

| | |
|---|---|
| **Two talks, two rooms** | Director and performer know nothing of each other but what the other says. Neither can see the other's page of what to do |
| **Word for word** | what the one says is the next message to the other, unchanged. No word of the operator stands between them, and none of ours |
| **The Director begins** | the performer first hears the file and their page, and directly after it the first scene |
| **As often as authorized** | from 1 to 20 turns, and exactly so many. The scene isn't cut short |
| **One time limit** | for all turns together |
| **What remains** | the whole scene, private, and a public page with the hash of the scene and of every message |

**The Owner's caution is built in.** "If the same agent plays both it has its limits": here it never is the same one.

## What makes it safe

- **Before each play the whole play is run with a stand-in,** all turns, both parts, with the real texts. Only then does the real one begin.
- **In every turn, what went to the model is compared with that trial,** line by line. The talk also has to be whole: every earlier message and every earlier answer must be there. If the program had quietly shortened a long scene, the performer would have forgotten something, and nobody would know. Now the play is over instead.
- **No tool, no Skill, no memory, no web,** in either talk.
- **It fails closed.** A play that is over is never continued. Its reserve is for a technical failure only, in whatever turn, and needs the Owner's word.

## A kind of session is now a plugin

**What all sessions share stands once:** finding what the Owner accepted, checking the runner itself, the login, the rooms, starting a program and stopping it, one message in a longer talk, and the comparison. **Each kind brings its own part:** its fields and rules in the authorization, its trial, its steps and its public page. The command knows only a table of the three kinds. The next one is a new line there, with its files beside it.

Readings and writing sessions do exactly what they did before. Their tests are unchanged and pass.

## What it can't do

- **Two performers in one scene.** *That has come since: [who holds which file](10-who-holds-which-file.md).*
- **Codex.** Only Claude Code goes on with a talk here.
- **See whether the Director keeps the limit.** The runner hands on every word. Whoever reads the scene has to look for it.
- **An `@` in a scene.** Claude Code would open a file of that name, so the play is over there. Both pages should say that none may be written.

## Raising it

| | Branch | Into | Commit |
|---|---|---|---|
| 1 | `workshop/opera/session-runner/plays-in-turns` | `rehearsal/opera/session-runner`, after step 2 of company/113 has landed there | `e3e68a914bab6e03da8afbcc9d9c98c6f2f38517`, on top of `fb0694f1d2199e065e36b56cb780ff9f66b1e5c6` |

> CAST: the runner plays in turns
>
> Position: Impresario, gap B of the loops, first part | the Director brings something in, and the performer answers | for the Owner: may it go in?
>
> Two talks that hear nothing but each other. No session starts with this.

**The runner's folder on your computer stays where Wilhelm's authorization pins it,** as you said.

## Checked

- **The tests:** 296, of which 293 pass and 3 are for Windows only. The new ones were written first. The type check passes.
- **With the real Claude Code 2.1.358,** a stand-in and an invented login: eight turns with both parts, 16 messages, every one as in the trial. Two more turns with an opening text of ours before the performer, which stood there in the last turn too.
- **What goes wrong was tried in 16 ways,** with a small program that behaves like Claude Code: another model, a Skill, a shell, a word too many, a forgotten beginning, an empty answer, a login left behind. Each ends the play and says where.
- The delivery check passes.

**Not checked:** Windows, and a real login. No model was asked.
