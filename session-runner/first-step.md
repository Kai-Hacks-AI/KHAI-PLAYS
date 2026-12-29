# The first step: readings, on this computer

*Item 1685, for the Flyman to build from. **[The Owner said yes to the building](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8178416527) on 29 December: build and test only,** no session with a model and no real login. What is ready stands in [the delivery](build/README.md). It carries out steps 1 and 2 of [the design](README.md#the-order), on place A of [the comparison](options.md).*

**Three pull requests of code, and the runner can read.** The first starts no model's program at all. The second lets Claude Code read, the third Codex. After that the Critic can meet a house and two models can read the Danish, each when you say yes to that reading.

**What you do in the end is one line,** and before it one login for each program, in the browser:

```
khai session playhouses/andersen auth-006 start
```

## Whom it serves first

| Reading | Who reads | What it gets | How often |
|---|---|---|---|
| **The Danish of the Andersen house** | the two tested readers: `gpt-6.2-astra` in Codex, `claude-sonnet-5-6` in Claude Code | the instructions, then the finished Danish texts | once each |
| **The Critic meets a house** | one model, named in its authorization | the finished Company in one order, then your question | once for each house |

**All of them are the same kind of session:** one message goes in, one answer comes out, and no tool is used. This plan builds exactly that and nothing for later. Writing, returns, scenes and Antigravity are not in it.

## The three pull requests

**Each is a Casting into one Rehearsal of OPERA,** `rehearsal/opera/session-runner`, registered once at the start. So you review four times: the registration and three times code. Closing and Opening come later, when OPERA is worked on anyway. A reading names the commit of its runner, so it can begin once the part it needs is accepted there. It doesn't wait for OPERA to open.

| | What it can do | Proof that it is done |
|---:|---|---|
| **1** | **Read the yes and lay out the message.** It finds the accepted authorization, checks every file against it, puts the message together, and writes the public record. No model's program is started | every line under [the yes, files and record](#the-tests-before-the-code) has a test that failed first. Two runs give the same message, byte for byte |
| **2** | **Let Claude Code read.** The room, the login, the time limit, and `check` with a stand-in for the model | `check` passes on the Owner's Windows. Tech Table has tried to break each stop |
| **3** | **Let Codex read** | the same proofs. Only the small part for Codex and its stand-in are new, and the frame hasn't changed |

**If 3 shows that the frame has to change,** we say so in that pull request. It is the honest test of whether the frame is right.

## The parts

Everything lies in `playmaking/opera/skills/khai-flyman/scripts/session/`. Each file has its test beside it.

| File | What it does | In |
|---|---|---|
| `authorization.ts` | reads an authorization and says what is wrong with it. It touches nothing else | 1 |
| `accepted.ts` | fetches, then finds the authorization on its Rehearsal, looks whether it still counts, and reads the files at their commit | 1 |
| `message.ts` | puts the files into one message, in the order of the authorization | 1 |
| `record.ts` | writes the public page, and refuses if a login or a path of this computer would stand in it. It grows out of [`session-record.ts`](../house-records/session-record.ts) | 1 |
| `machine.ts` | the one settings file of this computer, and the search for programs | 2 |
| `room.ts` | makes the room, looks whether it is still what it was, takes it away if it wasn't finished | 2 |
| `run.ts` | starts one program with a short list of variables, watches the time, ends it with everything it started | 2 |
| `login.ts` | lends the login to the room and takes it back, and searches everything that is kept for it | 2 |
| `claude-code.ts` | the answers of Claude Code to [the five questions](README.md#one-frame-and-a-small-part-for-each-program) | 2 |
| `stand-in.ts` | answers on this computer in place of a model, for `check` and for the tests | 2 and 3 |
| `command.ts` | the lines one types, and nothing of the rules | 2 |
| `codex.ts` | the answers of Codex | 3 |

**An adapter gives five answers and no more:**

```ts
type Adapter = {
  find(machine: Machine, version: string): Program;             // the exact version, and no placeholder
  shutIn(room: Room): Record<string, string>;                   // its home, settings and temporary files
  words(session: Session, room: Room): string[];                // how it is started, without tools
  login: { file: string; refused: string[] };                   // what is lent, and which keys are refused
  read(output: string, room: Room): { answer: string; ran: Ran }; // the answer, and what really ran
};
```

**The frame compares `ran` with the authorization.** An adapter only reports, and it never decides whether a session counts.

**From KAAL** come starting short programs such as Git, looking at paths and links, temporary folders, and the lock (`@kaihacksai/kaal-hosts`, pinned with its hash). **It has to be `0.0.1-rc.1`.** The design named `rc.0`. That one can run a line of commands, but it can't pass separate arguments, variables or input to a program, and it refuses links in a path without being able to say what lies there. `rc.1` can, and is published as `next`. It waits for a program to end and has no time limit, so `run.ts` starts the model's program itself. That is one of the two parts we offer to KAAL afterwards.

**The texts are read out of Git one by one, as they lie there.** KAAL can export a whole commit, but on a computer where Git turns line ends into those of Windows, the exported texts change and no hash fits (tried). A reading has few texts and needs no export.

## What an authorization of a reading says

**The form of today, with two additions.** `message` names the files in the order in which they are read. `harness_commit` has been there and empty, and now it is filled.

```yaml
evidence_pins:
  harness_commit: <the commit of the runner in OPERA's Rehearsal>
sessions:
  - id: R1
    role: reading
    model: claude-sonnet-5-6
    effort: medium
    program: Claude Code 2.1.351
    tools: []
    minutes: 30
    instructions: null   # the program's own words. Anything else waits for the Owner
    message:
      - path: <the question or the instructions>
        sha256: …
      - path: <the first text>
        sha256: …
```

**Each text stands under its title, followed by its `voice`,** the one line in the front matter that its author wrote for readers. The rest of the front matter stays out, because its paths would tell the reader how our folders are built. The question comes first or last and has no title. The runner writes how long the message is before it starts, in characters.

**Each reading needs its own authorization and its own yes.** This page asks for none.

## One thing we found, and it needs a decision

**A program speaks to the model before you do.** Without a word from us, Claude Code sends about 7,000 characters ahead: that the model is an agent, how to treat tools, how to handle security work. Codex sends about 26,000, for somebody who writes software. **The Critic would read your house after that.**

Both let us put a short text of our own in that place. We tried it with a stand-in, and it works in both. A little stays each time: the date, the folder, the name of the model, and with Codex also a list of skills and helpers it can't lose.

| | The program's own words | A short text of ours |
|---|---|---|
| **For the Danish readings** | **we recommend this.** The readers were tested this way, and another way would be another reader | |
| **For the Critic** | | **we recommend this,** one or two sentences that say only that somebody reads. The words go into the Critic's authorization, so you read them before you say yes |

The Owner decides this separately. Until then the runner takes only the program's own words. **So this holds up no code.**

## The tests, before the code

**Every line is first a test that fails.** Those marked with a T come from [Tech Table's six points](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8167769278). Together with [the list of what must not be lost](README.md#for-tech-table-what-must-not-be-lost) this is what a reading needs of it.

| | It stops, or proves | In |
|---|---|---|
| **The yes** | **T1** On a fresh clone it fetches first and looks afterwards | 1 |
| | The authorization isn't on the Rehearsal, was changed after it was accepted, or a later one replaces it | 1 |
| | A field is missing, stands twice or is unknown. A reading with a tool. A model or a program without an exact version | 1 |
| | The runner that runs isn't the one of `harness_commit` | 1 |
| **Files** | A file is missing, has another hash, is a link, stands twice, or has changed on the Rehearsal since its pin | 1 |
| | A Critic's message with a brief, a Sourcebook, a record, an authorization or a text of another house | 1 |
| | **T3** A Git that turns line ends into those of Windows changes nothing in the message. Every call of Git carries `core.autocrlf=false`, because KAAL's package doesn't set it. Nothing is unpacked, so no `tar` is needed | 1 |
| **Record** | It has every hash, the time, what ran and how it ended, also after a failure. No login, no path of this computer, no number of the session, no word of what was said | 1 |
| **Room** | It lies in a user's profile or in a repository. `.git`, `.claude`, `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`, `.codex` or `.mcp.json` lies in a folder above it | 2 |
| | Something was added to it, taken out or changed since `setup`. A link lies in it | 2 |
| | `setup` breaks off: the room goes away. A session has begun: the room stays | 2 |
| **Program** | **T5** Another version, or a file of 102,400 bytes or less. A Node other than 24, because the Flyman's package and KAAL's ask for it | 2 |
| | The administrator of this computer has given Claude Code settings of its own | 2 |
| | **T3** Only the named variables arrive. Proxies, `NO_PROXY` and `NODE_EXTRA_CA_CERTS` don't. `SYSTEMDRIVE` is one of the few that Windows needs. It says which it kept | 2 |
| | Its first message names another model or version, any tool, or any connector | 2 |
| **Time** | The program and one that it started are both gone after the limit, on Windows and on Linux | 2 |
| **Login** | A key that is billed by use, in the login or in the environment | 2 |
| | The login stands in anything that is kept, also in pieces in JSON. The search is tried with an invented one | 2 |
| | The login goes back also when the session fails. Two sessions can't borrow it at once. If the runner itself is killed, KAAL's lock stays behind: the next start says so and gives nothing away by itself | 2 |
| **Once** | `start` twice, or after a failure. It never repeats and never takes the reserve | 2 |
| | The answer is empty, or the program says that it was cut off | 2 |
| **Codex** | **T4** `config.toml`, `config.json` or `.mcp.json` in its home. The person or the computer in `USERNAME`, `USERDOMAIN`, `USERDOMAIN_ROAMINGPROFILE` or `LOGONSERVER`. `HOMEDRIVE` and `HOMEPATH` point into the room, and `NO_COLOR=1` is set | 3 |
| | Its shell is off, and a command it asks for doesn't run | 3 |
| | Any use of a tool, also a second agent: the reading doesn't count, and the record says so | 3 |

**T2,** the four guards for a returned message, and the look at every file of a Skill from **T5** belong to writing and come with step 3 of the design. **T6** is the pin of KAAL's package: its version and hash are checked, and its look for links is tried on Windows in 1 with every kind that Windows has, symbolic link, junction and the placeholder of a cloud folder, before anything relies on it. The hash of `0.0.1-rc.1` is `sha512-I/Z5rc6/9YkPB7VqAPPBk8KoHShUlpyDRhnPLv5l8FyybdSGz759GYtAyMfuQ2KLJddkZStnCkulxjuHo5cSAw==`.

**The tests start no model and need no login.** GitHub doesn't run the tests of the Flyman's package today, neither these nor the older ones. Tech Table and the Impresario run them, on Linux and on Windows. What only Windows can show runs in `check`, on the Owner's computer, and Tech Table reads the result.

## What we have tried already

Linux, 29 December, the real programs, invented keys and a stand-in on the same machine. No model was reached.

| | Claude Code 2.1.358 | Codex 0.179.0 |
|---|---|---|
| **Starts without any tool** | **yes.** It reports none, and the request offers none | no. A few helpers always stay |
| **Its shell** | gone | **can be switched off after all** (`--disable shell_tool`). The stand-in asked for a command, and it didn't run. The design said this couldn't be done, and that is corrected |
| **A second agent** | gone | can still be started, also with the setting for it switched off. So the runner looks for it, and such a reading doesn't count |
| **A short text in place of its own words** | yes | yes |
| **What really ran** | model, version, tools and connectors stand in its first message, the effort in its own session file | stands in its own session file: model, effort, sandbox |

**Not tried, and each has its place in the plan:**

| | Where it is settled | If it fails |
|---|---|---|
| ending a program with its children on Windows | the first test of 2 | we use another way that Windows has. Without a working limit nothing starts |
| an empty word as an argument on Windows, which is how Claude Code is told "no tools" | the first test of 2 | a file with settings says the same |
| **lending a login that renews itself during a run** | with an invented login in 2. **With a real one only at the first reading** | the reading stops with an error, and the login is made again in the browser. For Claude Code there is also a login for a year |
| Claude Code `2.1.351`, the version of the tested reader | `check` with that version | the newer version, and the reading says that it differs from the test |

## Who does what

| | |
|---|---|
| **The Flyman's chair** | owns the code and decides about it. Preview Panel writes it, if you agree, and Tech Table checks every pull request on Windows |
| **The Impresario** | raises the pull requests and runs `check` on the Owner's computer |
| **The Owner** | reviews, logs in once for each program, and types `start` for each reading |
| **Nobody** | gets a new right at GitHub, handles the Owner's login, or starts a reading without an accepted authorization |

**The seven families of old scripts stay as they are.** None is changed or removed by this step, and the writing sessions keep theirs.

## What we ask

| | Question for the Owner | We recommend |
|---:|---|---|
| **1** | May we build this step, as three pull requests into one Rehearsal of OPERA? | yes |
| **2** | Shall the Critic meet the house with a short text in place of the program's own words? | yes. You see the words before your yes to the reading |

**A yes to 1 allows the building and nothing else.** No reading, no login and no change to a script of today comes with it.
