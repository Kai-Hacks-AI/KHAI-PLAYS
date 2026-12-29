# One runner for every session with a model

*Items 1655 and 1672, for the Owner's decision on [#613](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/613). A design and nothing more. Nothing is built, and nothing changes under the sessions that are authorized today.*

**The local way stays first, and it becomes one short line.** The runner finds the rest. Where else a session could run, what each way needs and what it costs stands in [the comparison](options.md). The other ways are additions, and none replaces this one. It is written in TypeScript with the tests first, it belongs to the Flyman, and it lives in OPERA. No path into a scratch folder, no commit to copy, no login to paste.

```
khai session playhouses/andersen auth-006 check
```

## The steps

**On this computer the Owner types them.** Where a stage starts by itself, they follow each other:

| One types | What happens | A model? |
|---|---|---|
| `khai machine` | once for each computer: it asks where the clone and the rooms shall be, looks for the programs and shows what is missing | no |
| `khai login <program>` | once, in the browser, and again only when the login has run out | no |
| `khai session <unit> <authorization> check` | tries everything with a stand-in for the model, and takes its own room away again | no |
| `… setup` | makes the room with exactly the authorized files | no |
| `… start` | **the only step that costs something.** First it shows model, time and files in a few lines | **yes** |
| `… return` | gives the author the result of the format checks and nothing else, up to three times | yes |
| `… record` | writes the public page about the session, ready for its pull request | no |

**Each step ends with one line that says what comes next.** If something is wrong, it stops, says what, and changes nothing.

**You don't copy a commit.** The runner looks for the authorization on its Rehearsal at GitHub. If it hasn't been accepted there, there is no session. Your yes is the accepted pull request, as today.

## Two kinds of session first

| | **Reading** | **Writing** |
|---|---|---|
| **For example** | the Critic meets a finished house. Two models read the Danish | an author writes the first texts of a house |
| **Gets** | a finished whole and one question | a brief, a Skill, a few chosen texts |
| **May use** | **no tool at all.** Everything stands in the message, in the order that the authorization gives | reading and writing in its own folder, and its Skill |
| **How often** | one message, one answer | up to three returns |
| **Gives back** | its letter, unedited | its files |

**Reading comes first, because no house can close without it.** It is also the smaller of the two: a reader without tools can reach nothing on the machine that it wasn't given.

Scenes with several performers, and readings in two steps, come later in the same frame.

## One frame, and a small part for each program

**Program, place and start are three separate parts.** An adapter knows nothing of the machine it runs on or of who gave the word. So a new place needs no new adapter, and a new program works in every place that its maker allows.

**The rules stand once, in the frame:** the room, the pins, the stops, the time limit, the record. Each program then gets a small part of its own, an adapter, that answers five questions. **An adapter can't loosen a rule.** If it can't answer one of the five, the session doesn't start.

| | Claude Code | Codex |
|---|---|---|
| **How is it pinned?** | exact version, installed once, and the real program instead of a placeholder | the same |
| **How is it shut in?** | it gets a new home, no settings of yours, no connectors, and only a handful of variables | the same, and its own read-only sandbox |
| **How are tools denied?** | it starts with exactly the tools of the authorization. For a reading that is none | its shell, the network and the web search are switched off. A few helpers always stay, so **if it uses any tool, the reading doesn't count** |
| **How does it log in without a paste?** | it keeps a login of its own for the stage, made once in the browser. The runner lends it to the room for the run and takes it back | the same |
| **How do we know what really ran?** | its first message names model, version, tools and connectors | its log doesn't, but its own session file does |

**Both are needed for the first readings,** because one of the two tested Danish readers is `gpt-6.2-astra`. **Antigravity gets an adapter when a session needs it.** We don't build it ahead.

## The login

- **Each program keeps its own login,** made once in the browser, in a folder that only the stage uses. Nobody pastes anything.
- **On this computer, under your own Windows account,** a seat that runs there could read it. That is why you give the word there yourself. [With an account for the stage](options.md#the-places) that ends.
- **It never stands** in a room, a log, the repository or a lasting variable. After each step the runner looks through everything it keeps. If the login stands there, it stops and tells you to revoke it.
- **Only your two subscriptions are used.** The runner refuses a key that is billed by use.

## Where it lives

| | |
|---|---|
| **Code and tests** | `playmaking/opera/skills/khai-flyman/scripts/session/`. The Flyman's package is TypeScript on Node 24 already |
| **What a session is** | its authorization, in the commission. It names model, effort, program, tools, minutes, every file with its hash, and the first message. **No session has a script of its own any more** |
| **Which runner it was** | also the authorization. The field `harness_commit` is there already and is empty today |
| **This computer** | one file, `%LOCALAPPDATA%\khai-plays\machine.json`, with the places of clone, programs and rooms. No secret stands in it |
| **What is left of a session** | the public page beside the authorization, as in [the way to the openings](../road-to-opening/README.md#the-record-of-a-session). The words stay private, at your discretion |

**What the Flyman doesn't get by this:** a say in what is asked, who reads or whether a text is good. It looks after the machine.

## What comes from KAAL

You said: *"Then use KAAL packages and don't build our own."* We looked into [`@kaihacksai/kaal-hosts`](https://www.npmjs.com/package/@kaihacksai/kaal-hosts) `0.0.1-rc.1`, which is published as `next`. Its latest version, `rc.0`, has only a small part of this.

| | |
|---|---|
| **KAAL has it, and we take it** | starting a program without a shell, folders, reading files out of Git at one commit, unpacking archives, locks, looking for links |
| **KAAL doesn't have it yet** | a time limit that ends a program with everything it started, a store for logins, a room that is shut off |

**We recommend to build the time limit and the shut-off room here, each behind its own small door, and to offer them to KAAL.** The programs keep their own logins, so no store is needed. When KAAL has them, ours go. Waiting for KAAL would hold up the readings, and with them both houses.

## The order

**Nobody has to wait for all of it, and each step shows by itself that it works.**

| | What | Done when |
|---:|---|---|
| **1** | the frame, and **reading with Claude Code** on this computer | `check` passes on Windows, and a stop is proven for each rule below |
| **2** | **reading with Codex,** on this computer | the same proofs |
| **3** | **writing** | the runner makes the room of a session that is over, and it is the same file by file as the one of the old script. Only then do the old scripts for writing retire |
| **4** | **the account for the stage,** so that approved sessions run while you are away | Tech Table hasn't been able to take an invented login from the normal account |
| **5** | scenes and readings in two steps | when a new evaluation needs them |

**Steps 1 and 2 are what the houses need,** and [this is the plan for them](first-step.md). An authorization names the exact commit of its runner. So a reading can use it as soon as you have accepted it in OPERA's Rehearsal, and doesn't wait for the Opening of OPERA.

**What happens to today's scripts:**

- **The writing sessions keep theirs until step 3.** No text has to wait for the runner. Nobody extends the old script.
- **The scripts for lenses, Language and Tongues** belong to runs that are over or frozen. They stay as they were, as part of the record.
- **The four coordinators in OPERA's evaluations** are protected evidence. Nobody changes them, and nobody runs them again. A new evaluation uses the runner.
- **On `repertoire` nothing has to be removed.** The PowerShell lies only on our working branch.

## What we ask

| | Question | We recommend |
|---:|---|---|
| **1** | May the Flyman own this runner in OPERA, with this frame and one adapter for each program? | yes |
| **2** | May we build the two parts that KAAL lacks here, and offer them to KAAL? | yes |
| **3** | May we build it for this computer first, and prepare the account for the stage after it? [The comparison](options.md#what-we-recommend) | yes |

With these three answers we begin with step 1. The readings themselves get their own questions, each with its own authorization.

---

## For Tech Table: what must not be lost

*Every line stands in a runner of today and becomes a test before it becomes code. The [inventory](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8166594042) and the [map of what Windows needs](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8166319953) are Tech Table's.*

| | The rule | From |
|---|---|---|
| **Yes** | The authorization is on its Rehearsal at GitHub now, unchanged since it was accepted, and no other one supersedes it | `write-session.ps1` |
| | Unit, commission, model, effort, program and minutes stand in it. No text of the session comes from anywhere else | same |
| | No file in it has changed on the Rehearsal since its pin | same |
| | **It fetches first and looks afterwards.** Today's script asks for the commit before it has fetched, and fails on a fresh clone | Tech Table 1671 |
| **Files** | Every file is an ordinary one with a plain path, stands once, and has its hash. The room holds these files and no other | same |
| | Overview, Sourcebook, records and the texts of another house never reach an author. For the Critic also no brief, no earlier reading and no authorization | same, and [the Critic's page](../road-to-opening/README.md) |
| | Nothing in the room has changed between two steps. No link lies in it | same |
| **Room** | It is outside the user's profile and outside every repository. No `.git`, `.claude`, `CLAUDE.md` or `CLAUDE.local.md` lies in any folder above it. The same goes for `AGENTS.md` with Codex | same, `check-host-isolation.mjs` |
| | No settings that the machine's administrator gives to Claude Code apply to it | `check-host-isolation.mjs` |
| | The program sees a few named variables and nothing else of the environment. Its home, settings and temporary files are new | both |
| **Windows** | Git reads with `core.autocrlf=false` every time. Archives are unpacked without `tar`, because two of them may stand on the path. Node 24 and no other, because the Flyman's package and KAAL's ask for it | Tech Table 1671 |
| | The variables that are taken away stand in one list: proxies, `NO_PROXY`, `NODE_EXTRA_CA_CERTS` and the like. `SYSTEMDRIVE` and the few that Windows needs stand in another. The runner says which it kept | same |
| **Codex** | No `config.toml`, `config.json` or `.mcp.json` lies in its home. `USERNAME`, `USERDOMAIN`, `USERDOMAIN_ROAMINGPROFILE` and `LOGONSERVER` say nothing about the person. `HOMEDRIVE` and `HOMEPATH` point into the room. `NO_COLOR=1` | `bass-run/check-host-isolation.mjs` |
| **Program** | The version is exact, the file is larger than 102,400 bytes and so no placeholder, and what ran is compared with what was authorized: model, version, tools, connectors, Skill | both |
| | A tool that isn't allowed, or any tool in a reading, ends it | `check-host-isolation.mjs` |
| | A returned message continues the same session. There are at most four messages | `write-session.ps1` |
| | **A return is refused** when the last message failed or ran out of time, when the text to return is empty or lies in the room, or when a file of the author has changed since the last message | `write-session.ps1` |
| | Every file of the Skill at its commit is there and has its hash | same |
| | `kaal-hosts` is pinned to its exact version and integrity. Its look for links and its reading out of Git, which changes line ends where Git is set to do so, are proven on Windows before anything relies on them | Tech Table 1671 |
| **Time** | All messages together have one limit. When it is reached, the program ends with everything it started | same |
| **Login** | It is in no file that is kept. A key that is billed by use is refused, also one in the environment | same, `start-slice.ps1`, `lenses.mjs` |
| **Failure** | A failed session stays as it is and gets its record. The runner never starts it again and never takes the reserve by itself | same |
| | A room that wasn't finished in `setup` goes away whole. A room with a session never does | same |
| **Trying** | `check` runs the real program against a stand-in on this machine. It proves that reading and writing outside, the shell and an extra file are refused, and that the time limit works | same |

**What changes compared with today:**

- **Limits that differ between scripts become one:** the size below which a program counts as a placeholder, the cleared variables, the folder for the programs. The stricter one wins each time.
- **The first message lies in the commission,** as a file that the authorization names with its hash. Today its hash stands in a script.
- **Nothing is copied by hand** into `%PUBLIC%`. The runner is read out of the clone at the commit that the authorization names.
- **The whole tree of a program is ended with `taskkill /T`,** which every Windows has. Node alone ends only the first process.

**We haven't tried yet, and each is a test of step 1 or 2 on Windows:** `taskkill` on a program with children, the lending of a login that renews itself during a run, for both programs. Starting Claude Code with no tool at all works on Linux with a stand-in, and Windows is still to be tried.
