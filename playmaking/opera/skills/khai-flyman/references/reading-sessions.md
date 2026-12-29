# Readings by a model

In a reading a model gets one message and gives one answer. It has no tool, no connector and no settings of anybody. A Critic’s look at a finished house and the check of a language by a reader are readings. Writing is not covered here.

**The runner carries out a decision and makes none.** What is read, by which model and with which question stands in an authorization, and the Owner has accepted it through its pull request. The Flyman looks after the runner and has no say in the texts.

## The steps

`<program>` is `claude-code` or `codex`.

| Line | What it does | Asks a model |
| --- | --- | --- |
| `khai machine --clone <folder>` | Writes where the clone, the rooms and the programs lie, and shows what is missing. On Windows the last two lie in `%PUBLIC%\khai-plays` unless `--rooms` and `--programs` say otherwise | no |
| `khai try <program> <version>` | Runs the real program against a stand-in on this computer | no |
| `khai login <program>` | Logs in with the subscription, in the browser | no |
| `khai session <unit> <authorization> check` | The same trial with the message of this reading | no |
| `khai session <unit> <authorization> setup` | Makes the room with the message | no |
| `khai session <unit> <authorization> start` | The reading | **once** |
| `khai session <unit> <authorization> record <worktree>` | Puts the public page about the reading into a worktree | no |

Each step looks at GitHub’s state of now. If something is wrong, it stops, names the reason and changes nothing.

## Setting up a computer

It needs Node 24, Git and the exact version of the program that the authorization names. The runner is a checkout at the commit that the authorization names as `harness_commit`:

```
git worktree add --detach <folder> <harness_commit>
cd <folder>/playmaking/opera/skills/khai-flyman
npm ci --ignore-scripts
npm link
```

`npm link` makes the word `khai` known. Several versions of a program can lie side by side, each in a folder of its own:

```
npm install --prefix <programs>/claude-code-2.1.351 @anthropic-ai/claude-code@2.1.351
```

Its installer has to run, because it puts the real program in the place of a placeholder. A newer npm stops it and says so. Then allow it for this one package:

```
npm install-scripts approve --prefix <programs>/claude-code-2.1.351 @anthropic-ai/claude-code
npm rebuild --prefix <programs>/claude-code-2.1.351
```

## The authorization of a reading

It lies at `<unit>/commissions/<commission>/authorizations/auth-<three digits>.md`. Its front matter holds exactly these fields:

```yaml
title: <in words>
language: en
type: run-authorization
id: auth-006
guid: "<a UUID>"
commission: playhouses-andersen
unit: playhouses/andersen
supersedes: null               # or the authorization that it replaces
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "<the commit whose texts are read>"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "<the commit of the runner>"
sessions:
  - id: R1
    role: reading
    model: <the exact name>
    effort: medium
    program: Claude Code 2.1.351 # or Codex and its version
    tools: []
    minutes: 30
    instructions: null          # the program’s own words, or path and sha256 of an opening text of ours
    layout: texts               # or passages
    message:
      - path: <unit>/commissions/<commission>/reading-<name>.md
        sha256: "<of the file>"
      - path: <the first text>
        sha256: "<of the file>"
reserve:
  reading: 1                    # or 0
ceiling: 2                      # the reading and its reserve
stop_rules:
  - <in words>
cost_ceiling: null
```

- **The question is the one file `reading-<name>.md`,** and it stands first or last. It reaches the reader without a heading.
- **The texts belong to the same unit.** Each arrives under its title and with its `voice`, and without the rest of its front matter. Sourcebook, Repertoire, front page, records and authorizations are refused.
- **A reading copy is a text of the unit from which something was left out for the reader,** such as an invitation to visitors. It lies in the commission as `text-<name>.md`, stands in the place of the text itself, and reaches the reader in the same way. The text in the house stays as it is. The authorization names the copy with its hash and says what is left out.
- **An opening text stands in place of the program’s own words.** It is a file `<name>-opening.md` of the same commission, and the Owner has accepted its wording. Without its front matter it is what the model hears before the message. The program still adds one line about itself and a note on the day and the surroundings, which it can’t leave out.
- **`layout: texts` is for a reader who meets a whole work.** The texts arrive one after the other and unbroken.
- **`layout: passages` is for a reader who checks a language,** in the form in which such readers were tested. The runner cuts the texts at their sentences into numbered passages of at least 50 words, except where a section is shorter, and puts them in an order that comes from the authorization. Headings are left out. The question stands first and names the number of passages in its first line. If the number isn’t right, the runner stops and says the right one.
- **An authorization that was changed after it was accepted no longer counts.** A new one replaces it.
- **Claude Code takes some signs for more than text.** After an `@` it would open the file of that name and send it along, although the reader has no tool. So a message with an `@`, one that begins with `/`, and one with the word *ultrathink* are refused.
- **Claude Code brings Skills of its own.** They are switched off. Two stay, for its own care, and a reader has no tool to open them, so not even their names reach the model. If any other Skill is there, or if the program doesn’t say which it has, the reading doesn’t count, and the public page names the Skill.

## What is different with Codex

- **Install it the same way,** in a folder of its own: `npm install --prefix <programs>/codex-0.179.0 @openai/codex@0.179.0`. It has no installer that has to run.
- **It can’t be started without any tool.** Its shell, scripts, second agents, Skills, web search, hooks and everything that your account brings along, such as apps and plugins, are switched off. Four helpers are offered all the same: two for scripts, which do nothing any more, and two that write to the person. The public page lists them. If one is used at all, the reading doesn’t count.
- **It keeps a record of everything that stood before and beside the message.** The runner knows the four parts that Codex always adds: who it is, what it may do, its helpers, and the date with the folder. Anything else, and the reading doesn’t count.
- **It tells openly when another model answers.** Then the reading doesn’t count.
- **A `$` directly before a word is refused.** Codex would take it for the name of a Skill.

## What is kept

The room keeps everything that was said, and `answer.md` holds the answer unedited. They are private. The public page beside the authorization holds the hashes, the times, what really ran and how it ended. It is written for a reading that failed as well.

**A reading that has begun is never begun again.** Its reserve needs a word of the Owner.

The login lies in the runner’s own folder in the profile and is lent to the room while the program runs. If the runner itself is ended, a lock stays behind, and the next start names it. If the login is ever found in something that is kept, the runner says where. Then revoke it before anything else.

## What the runner can’t see

- Whether the subscription may bill extra usage. That is a setting of the account. The runner only reports it afterwards.
- Settings that an organization gives to an account through its login.
- Who sat at the keyboard. An accepted pull request proves the account and not the person.
