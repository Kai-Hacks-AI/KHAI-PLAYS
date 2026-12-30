# Readings by a model

In a reading a model gets one message and gives one answer. It has no tool, no connector and no settings of anybody. A Critic’s look at a finished house and the check of a language by a reader are readings. For an author, see [writing sessions](writing-sessions.md), for a scene between several, see [plays in turns](playing-sessions.md), and for a Dramaturg on the web, see [research sessions](research-sessions.md).

**The runner carries out a decision and makes none.** What is read, by which model and with which question stands in an authorization, and the Owner has accepted it through its pull request. The Flyman looks after the runner and has no say in the texts.

## The steps

`<program>` is `claude-code` or `codex`.

| Line | What it does | Asks a model |
| --- | --- | --- |
| `khai-plays machine --clone <folder>` | Writes where the clone, the rooms and the programs lie, and shows what is missing. On Windows the last two lie in `%PUBLIC%\khai-plays` unless `--rooms` and `--programs` say otherwise | no |
| `khai-plays try <program> <version>` | Runs the real program against a stand-in on this computer | no |
| `khai-plays login <program>` | Logs in with the subscription, in the browser | no |
| `khai-plays dry-run <program> <version> <model> <effort>` | One neutral message through the real login. It shows what the login adds, and it never counts. The Owner starts it | **once** |
| `khai-plays session <unit> <authorization> check` | The same trial with the message of this reading | no |
| `khai-plays session <unit> <authorization> setup` | Makes the room with the message | no |
| `khai-plays session <unit> <authorization> start` | The reading | **once** |
| `khai-plays session <unit> <authorization> record <worktree>` | Puts the public page about the reading into a worktree | no |

Each step looks at GitHub’s state of now. If something is wrong, it stops, names the reason and changes nothing.

## The dry run

A trial with a stand-in can't show what a real login adds. So the Owner can start a dry run before a reading, with the same program, version, model and effort:

```
khai-plays dry-run claude-code 2.1.351 claude-sonnet-5-6 medium
```

It sends *Please answer with this one word: ready*, with the program’s own words before it. Then it says which notes the program made only because of the login, whether the model got anything beside the message that it doesn’t get without a login, and whether a reading like this would count. It covers addresses and numbers on the screen. **Its room is private,** because the program’s own notes there may hold whose login it is.

**It also renews a login that has run out.** Claude Code learns with the renewal whose login it is, and may then put the account’s address before the message. So a reading doesn’t start with a login that runs out before its time limit and a quarter of an hour more. Nothing is used up by that. A dry run just before a reading is the simplest way to have a fresh one.

## Setting up a computer

It needs Node 24, Git and the exact version of the program that the authorization names. The runner is a checkout at the commit that the authorization names as `harness_commit`:

```
git worktree add --detach <folder> <harness_commit>
cd <folder>/playmaking/opera/skills/khai-flyman
npm ci --ignore-scripts
npm link
```

`npm link` makes the word `khai-plays` known. Several versions of a program can lie side by side, each in a folder of its own:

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
- **Answers of earlier sessions** can reach a reader without passing through the repository. See below.
- **An authorization that was changed after it was accepted no longer counts.** A new one replaces it.
- **Claude Code takes some signs for more than text.** After an `@` it would open the file of that name and send it along, although the reader has no tool. So a message with an `@`, one that begins with `/`, and one with the word *ultrathink* are refused.
- **Claude Code brings Skills of its own.** They are switched off. Two stay, for its own care, and a reader has no tool to open them, so not even their names reach the model. If any other Skill is there, or if the program doesn’t say which it has, the reading doesn’t count, and the public page names the Skill.

## Answers of earlier sessions

A reader can compare what others have answered, without being told who they were. Beside `layout: texts` the session then has:

```yaml
    answers:
      of: [auth-012, auth-014]
      under: ["The first", "The second"]
```

- **They come from the rooms of this computer.** Each session has to be a reading of the same commission, over, and one that counts. Its answer has to have the hash that its record names. Until then `check` and `setup` say what is missing.
- **They stand under the names of the authorization, in the order of their hashes.** So nobody chooses the order, and neither the reader nor whoever starts the reading is told which is which. The record names the hash of each, and with it anybody can tell afterwards.
- **They stand beside the question,** after the other texts if the question comes last. A reading may also have no text but them.
- **Nothing of them becomes public.** The runner can’t see whether an answer gives away by its own words where it comes from. Who writes the question has to think of that.

## Scenes of earlier plays

A reader can also get what was played in [turns](playing-sessions.md). Beside `layout: texts` the session then has:

```yaml
    scenes:
      of: [auth-014, auth-017]
      under: ["The long page, played", "The short page, played"]
```

- **They come from the rooms of this computer,** as the answers do. Each play has to be of the same commission and played to the end, and its scene has to have the hash that its record names. If the reserve was played, its scene counts.
- **They stand in the order and under the names of the authorization,** because this reader has to know which is which. That is the difference to answers. Who wants a blind reader of scenes can’t have one this way.
- **They come after the texts and the answers,** beside the question. Nothing of them becomes public.

## What decides whether a reading counts

**What was sent to the model decides, and not what the program notes for itself.** Claude Code keeps a record of each request, with a hash for each part. The runner puts the request together from it and works out every hash again. A reading only counts if all of this holds:

- Our message went out once, by itself, in a part of its own. The note that Claude Code makes of our message isn’t enough, because it stays the same when more is sent with it.
- No tool was offered, and the request has no field and no setting that the runner doesn’t know.
- What stood around the message is the same, line for line and in the same order, as in a trial without anybody’s account. `start` makes that trial itself, just before the reading begins. Only the name of the room and the day may differ.
- An opening text of ours, if there is one, stands there word for word, after the one line in which the program names itself.
- No second request about something else was sent.

If the records don’t show the whole request, the reading doesn’t count. A note that never reaches the model, such as the number of an organization, changes nothing.

**Claude Code doesn’t ask its maker for anything but the answer.** The runner switches the rest off, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`. Otherwise it would fetch settings for the account that change its own words, and the trial would no longer show what the reading gets.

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
- Settings that an organization gives to an account through its login, if they change neither the request nor what the program says about itself.
- What the maker adds after the request has arrived there.
- Who sat at the keyboard. An accepted pull request proves the account and not the person.
