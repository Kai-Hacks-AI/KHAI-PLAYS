# Writing sessions

In a writing session a model writes texts for a commission. It works in a folder that holds its brief, one Skill and whatever else the authorization names. It can read, write and edit there and open the Skill, and nothing more.

**The author writes prose, and the runner makes the file.** The author’s page has a title, one line on the voice if there is one, and the chapters. The technical lines above a finished file come from the authorization, the brief and the runner, and an author neither sees nor writes them. Which lines there are, and what a good text is, says the Skill. The runner knows no type and no template.

The runner is the one of the [readings](reading-sessions.md). Setting up a computer, the login, the look at GitHub’s state of now and the check of the runner itself are the same and are described there. Only Claude Code can hold an author.

## The steps

| Line | What it does | Asks a model |
| --- | --- | --- |
| `khai-plays try claude-code <version> writing` | Tries the program with a small invented brief against a stand-in on this computer. It needs no authorization | no |
| `khai-plays dry-run claude-code <version> <model> <effort> writing` | One neutral message through the real login, with the tools and the invented brief. It says whether a session would count, and it never counts. The Owner starts it | **once** |
| `khai-plays session <unit> <authorization> check` | The trial with the files of this author | no |
| `khai-plays session <unit> <authorization> setup` | Makes the room | no |
| `khai-plays session <unit> <authorization> start` | Starts the author with the first message. **It needs the Owner’s yes** | **yes** |
| `khai-plays session <unit> <authorization> return` | Makes the finished files out of the author’s pages and lets the Skill check them. What it finds in the prose goes to the author in the same conversation, three times at most | **yes** |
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
    skill: khai-playwright      # the one Skill, a folder in playmaking/opera/skills
    makes:                      # each text that the author is asked for
      - path: <unit>/personas/<name>.md
        type: persona
        owner: <unit>/playhouse.md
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
- **Exactly one brief.** Beside it an author may get the one Skill that the session names, which has to be whole, `SKILL.md` with all of `references/`, and texts of opened Patterns without their Sourcebooks. The two lenses, `patterns/grimm` and `patterns/andersen`, are refused.
- **`makes` names each text, or a folder that ends with a slash,** whose pages all have the one type. The brief or the first message has to name the path in its prose. Beside `path` and `type` stand the technical lines that the Skill takes from the authorization, for a text of a house its `owner`. A line that a text doesn’t have is written as `null`. The language comes from the brief, from the field `<type>_front_matter` or `front_matter`.
- **An author may rewrite a text that is there already.** See below.
- **The Skill can narrow what an author gets,** and never widen it.
- **A Play may borrow single texts from the Company of one Playhouse,** if its brief speaks of that Company. The overview of the Company is a record and is refused.
- **Everything else is refused by its path:** other briefs, the operator’s page, records, authorizations, Sourcebooks.
- **The number is free in every open commission of the unit.** A house can have two, and the runner refuses a number that stands in both.

## Rewriting a text

```yaml
    makes:
      - path: <unit>/company/<name>.md
        type: position
        owner: <unit>/playhouse.md
        rewrites:
          path: <unit>/company/<name>.md
          sha256: "<of the file as it is now>"
```

The author finds the text in the room as prose, like everything else. The brief or the first message has to name it.

- **Under the same path it is rewritten in its place.** What stands above it stays, its `guid` too, and only title, voice and prose are the author’s. If the brief or the authorization would change another line there, no room is made. An author may also leave the text as it is. Then nothing is made, and the record says so.
- **Under another path the old text stays,** and the new one is a version beside it with a `guid` of its own. One text may have several versions, but not one in its place and one beside it in the same session.
- **One new text may come from several old ones.** Then `rewrites` is a list with a path and a hash for each. The new text lies beside them, all of them stay, and the brief or the first message names each.
- **A round keeps its versions in the commission,** as `<unit>/commissions/<commission>/text-<name>.md`. Texts of that form are the only ones that may be made there.
- **The hash is that of the accepted file.** If the text has changed since the yes, nothing begins.

## What the runner watches

- **The room holds the authorized files as prose and nothing else.** Above a text the author finds its title and its voice, and above the Skill its name and description. The record names two hashes for each: of the file in the repository, and of what the author got. The room lies outside every profile and repository. Before the start every file is compared once more with the authorization.
- **Before each message the runner tries the same files with a stand-in.** The stand-in asks for eleven steps: to open the Skill, read the brief, write and edit, and then for what an author must not do, which is reading and writing outside, reading the login, the shell, and a Skill of the program itself. If one limit doesn’t hold, nothing begins.
- **What went to the model is compared with that trial,** line by line and in order. The first request is judged with the author’s first words. With one line more or fewer the program is ended at once, and the session is over. A later request has to hold everything that stood in the one before it, and each further note of the program has to come whole and in its order. Otherwise the session is over too. Which notes come, and when, depends on what the author does, so a note that is missing altogether isn’t noticed.
- **What the program adds later on is told apart.** The author’s work can go on, but nothing more goes back before the Owner has seen the lines. They are private and may say whose login it is. `return` then needs `--seen` with their hash.
- **Model, effort, version, tools, connectors and Skills** have to be the authorized ones in each message.
- **The time limit holds for all messages together,** and the login has to last until then.
- **Nothing in the author’s folder may change between two messages.** With one line changed or added in a file, nothing is sent.
- **No word of the operator reaches the author.** `return` takes no text and no file. The runner makes and checks the files itself, from the pages as they are at that moment, and sends exactly what the Skill found in the prose. So nothing about an earlier version can be sent either.
- **The command comes from the Skill that the author reads,** from the same commit, with the packages of the runner. It runs as a program of its own in an empty folder, without the login. Whether it works here, and whether every technical line has a source, is tried before a room is made. If it fails, or names anything beside the author’s files, nothing is sent.
- **A fault in the technical lines is ours.** The runner says so and stops, the author hears nothing, and none of the three is used.
- **The login lies in the room only while the program runs,** and everything that is kept is searched for it.

## After a message

The author’s pages lie in the folder `work` of the room. Look at them, and change nothing. `return` makes a file out of each page that `makes` names, and puts it into the folder `made`, under its path in the repository. **The files in `made` are the ones to deliver, and nothing else lies there.** They always come from the author’s pages as they are now: `return` empties the folder before it makes them, and so does a new message to the author. If a page can’t be made into a file, is gone, or a technical line has a fault, there is none, and the record says so. A page keeps its `guid` when its file is made again. Whatever else the author wrote is named and left alone, such as the text for the Sourcebook.

- **The Skill finds something in the prose:** it is shown and goes to the author, with the lines of the author’s own page. That is one of three.
- **It finds nothing:** nothing is sent, and none of the three is used.
- **After the third** `return` still makes the files and shows what is found, and sends nothing. Then the text goes to the Owner as it is.

If the author misses something or asks for a loan, stop and ask the Owner.

## The reserve

It is for a technical failure and never for a weak text. When the first message has failed so, write the failure down before anybody reads a text of it: `record` puts its page into a worktree. After the Owner’s word:

```
khai-plays session <unit> <authorization> setup --reserve
```

The failed session is kept whole beside the new room, under the same name with `-failed`. A session that ended well, that ran out of time or that somebody stopped has no reserve, and there is only one.

## What the runner can’t see

What stands in [readings by a model](reading-sessions.md) holds here too. Beyond that, the runner trusts Claude Code itself to refuse what lies outside the folder. The trial before each message asks for it and sees it refused, but no wall of the system stands behind it. And whoever rewrites both the author’s file and the runner’s own notes in the room isn’t noticed by `return`. The record names the hash of every text and message, so it can be compared later.
