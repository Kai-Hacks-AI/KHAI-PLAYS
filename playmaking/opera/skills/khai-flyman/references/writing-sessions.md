# Writing sessions

In a writing session a model writes texts for a commission. It works in a folder that holds its brief, one Skill and whatever else the authorization names. It can read, write and edit there and open the Skill, and nothing more.

The runner is the one of the [readings](reading-sessions.md). Setting up a computer, the login, the look at GitHub’s state of now and the check of the runner itself are the same and are described there. Only Claude Code can hold an author.

## The steps

| Line | What it does | Asks a model |
| --- | --- | --- |
| `khai-plays try claude-code <version> writing` | Tries the program with a small invented brief against a stand-in on this computer. It needs no authorization | no |
| `khai-plays dry-run claude-code <version> <model> <effort> writing` | One neutral message through the real login, with the tools and the invented brief. It says whether a session would count, and it never counts. The Owner starts it | **once** |
| `khai-plays session <unit> <authorization> check` | The trial with the files of this author | no |
| `khai-plays session <unit> <authorization> setup` | Makes the room | no |
| `khai-plays session <unit> <authorization> start` | Starts the author with the first message. **It needs the Owner’s yes** | **yes** |
| `khai-plays session <unit> <authorization> return` | Runs the format checks on what the author made. If they find something, their output goes to the author in the same conversation, three times at most | **yes** |
| `khai-plays session <unit> <authorization> record <worktree>` | Puts the public page about the session into a worktree | no |

If the author gets the pages of a tale, `check` and `setup` need `--tale <folder>`. Those pages lie in no repository, and the authorization holds their hashes.

## The authorization

It has the fields of a reading, and its session looks like this:

```yaml
sessions:
  - id: W1
    role: writing
    model: <the exact name>
    effort: medium
    program: Claude Code 2.1.358
    tools: [Read, Write, Edit, Skill]
    minutes: 120                # for all messages together
    message:
      path: <unit>/commissions/<commission>/writing-<name>.md
      sha256: "<of the file>"
    inputs:
      - path: <unit>/commissions/<commission>/author-brief-<name>.md
        sha256: "<of the file>"
      - path: playmaking/opera/skills/khai-playwright/SKILL.md
        sha256: "<of the file>"
reserve:
  writing: 1                    # or 0
ceiling: 2                      # the session and its reserve
```

- **The first message is a file `writing-<name>.md` of the commission.** Without its front matter it is what the author hears first, and it names the brief. So the Owner accepts it together with everything else.
- **Exactly one brief.** Beside it an author may get the Skill `khai-playwright`, which has to be whole, `SKILL.md` with all of `references/`, and texts of opened Patterns without their Sourcebooks. The two lenses, `patterns/grimm` and `patterns/andersen`, are refused.
- **A Play may borrow single texts from the Company of one Playhouse,** if its brief speaks of that Company. The overview of the Company is a record and is refused.
- **Everything else is refused by its path:** other briefs, the operator’s page, records, authorizations, Sourcebooks.
- **The number is free in every open commission of the unit.** A house can have two, and the runner refuses a number that stands in both.

## What the runner watches

- **The room holds the authorized files and nothing else.** It lies outside every profile and repository. Before the start every file is compared once more with the authorization.
- **Before each message the runner tries the same files with a stand-in.** The stand-in asks for eleven steps: to open the Skill, read the brief, write and edit, and then for what an author must not do, which is reading and writing outside, reading the login, the shell, and a Skill of the program itself. If one limit doesn’t hold, nothing begins.
- **What went to the model is compared with that trial,** line by line and in order. The first request is judged with the author’s first words. With one line more or fewer the program is ended at once, and the session is over.
- **What the program adds later on is told apart.** The author’s work can go on, but nothing more goes back before the Owner has seen the lines. They are private and may say whose login it is. `return` then needs `--seen` with their hash.
- **Model, effort, version, tools, connectors and Skills** have to be the authorized ones in each message.
- **The time limit holds for all messages together,** and the login has to last until then.
- **Nothing in the author’s folder may change between two messages.** With one line changed or added in a file, nothing is sent.
- **No word of the operator reaches the author.** `return` takes no text and no file. The runner checks the author’s files itself, as they are at that moment, and sends exactly what the checks say. So the output about an earlier version can’t be sent either.
- **The checks are those of the Skill that the author reads,** taken from the same commit, with the packages of the runner. Whether they run here is tried before a room is made. If their output names anything beside the author’s files, nothing is sent.
- **The login lies in the room only while the program runs,** and everything that is kept is searched for it.

## After a message

The author’s files lie in the folder `work` of the room. Look at them, and change nothing. `return` checks every text of the unit that the author made. The text for the Sourcebook is not among them, because the checks don’t know its form.

- **They find something:** the output is shown and goes to the author. That is one of three.
- **They find nothing:** nothing is sent, and none of the three is used.
- **A fourth is refused,** whatever the checks say. Then the text goes to the Owner as it is.

If the author misses something or asks for a loan, stop and ask the Owner.

## The reserve

It is for a technical failure and never for a weak text. When the first message has failed so, write the failure down before anybody reads a text of it: `record` puts its page into a worktree. After the Owner’s word:

```
khai-plays session <unit> <authorization> setup --reserve
```

The failed session is kept whole beside the new room, under the same name with `-failed`. A session that ended well, that ran out of time or that somebody stopped has no reserve, and there is only one.

## What the runner can’t see

What stands in [readings by a model](reading-sessions.md) holds here too. Beyond that, the runner trusts Claude Code itself to refuse what lies outside the folder. The trial before each message asks for it and sees it refused, but no wall of the system stands behind it. And whoever rewrites both the author’s file and the runner’s own notes in the room isn’t noticed by `return`. The record names the hash of every text and message, so it can be compared later.
