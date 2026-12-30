# Plays in turns

In a play in turns several talks answer each other. The Director brings something in, the performers answer, and so it goes round as often as the authorization says. It is for trying files: somebody plays a Persona, a Position or a Place, and meets what the file doesn’t know.

**How the files are given to agents is the Director’s choice, for each play.** One performer can hold them all, each file can have a performer of its own, or anything in between. One can also hold the Places and Pieces while each Persona has an agent. The authorization says who holds what, and the record repeats it.

**Each is a talk of its own,** in a room of its own, with a page that says what to do. Nobody can see another’s room, page or files. No word of the operator stands between them.

- **With one performer** each hears exactly what the other said.
- **With several** the Director says for whom something is, and everybody hears only that. What one performer says reaches another only if the Director passes it on. So the Director can speak with each alone, ask for something, and be refused.

The runner is the one of the [readings](reading-sessions.md). Setting up a computer, the login, the look at GitHub’s state of now and the check of the runner itself are the same and are described there. Only Claude Code can play in turns.

## The steps

| Line | What it does | Asks a model |
| --- | --- | --- |
| `khai-plays try claude-code <version> playing` | Plays two turns with two performers and a stand-in on this computer. It needs no authorization | no |
| `khai-plays dry-run claude-code <version> <model> <effort> playing` | One neutral message through the real login, and once more in the same talk. It says whether a play would count, and it never counts. The Owner starts it | **twice** |
| `khai-plays session <unit> <authorization> check` | Plays all the turns of this play with a stand-in and its real texts | no |
| `khai-plays session <unit> <authorization> setup` | Makes the rooms | no |
| `khai-plays session <unit> <authorization> start` | Plays it to the end. **It needs the Owner’s yes** | **each turn once for the Director and once for each performer who is spoken to** |
| `khai-plays session <unit> <authorization> record <worktree>` | Puts the public page about the play into a worktree | no |

## The authorization

It has the fields of a reading, and its session looks like this:

```yaml
sessions:
  - id: P1
    role: playing
    model: <the exact name>
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 60                 # for all turns together
    turns: 6                    # how often it goes round, from 1 to 20
    director:
      instructions: null        # the program’s own words, or path and sha256 of an opening text of ours
      message:
        - path: <unit>/commissions/<commission>/director-<name>.md
          sha256: "<of the file>"
        - path: <unit>/personas/<name>.md
          sha256: "<of the file>"
    performers:                 # from 1 to 12
      - name: Nan               # how the Director calls them
        instructions: null
        message:
          - path: <unit>/personas/<name>.md
            sha256: "<of the file>"
          - path: <unit>/commissions/<commission>/performer-<name>.md
            sha256: "<of the file>"
      - name: The street        # one who holds several files
        instructions: null
        message:
          - path: <unit>/places/<name>.md
            sha256: "<of the file>"
          - path: <unit>/pieces/<name>.md
            sha256: "<of the file>"
          - path: <unit>/commissions/<commission>/performer-<name>.md
            sha256: "<of the file>"
reserve:
  playing: 1                    # or 0
ceiling: 2                      # the play and its reserve
```

- **Everybody has exactly one page that says what to do,** `director-<name>.md` or `performer-<name>.md` of the commission. Several performers may have the same one. It stands first or last and arrives without a heading. Everything else is a text of the same unit and arrives as in a reading, under its title and with its voice.
- **A performer gets at least one text to play,** and gets it whole. No text is held by two performers. The Director may get any of them too, or invent without them.
- **No performer may get the Director’s page,** and the Director none of theirs. The runner refuses it by its path, and with it records, authorizations and Sourcebooks.
- **The Director begins.** The first scene follows directly after everything else that a performer hears first.
- **It goes round exactly as often as `turns` says.** The runner stops no scene early and tells nobody how much is left. If the Director should know, it stands in the Director’s page.
- **With one performer everything that the Director says reaches them.** The Director’s page has to say so, because a remark beside the scene would be heard too.
- **With several the Director’s page has to name them and show how they are called.** See below.
- **Say in every page that no `@` may be written.** Claude Code would open the file of that name. A message with one, or one that begins with `/`, isn’t handed on, and the play is over.

## Calling the performers

With several performers the Director writes a line with one name or more, and under it what those hear:

```
I leave Abel alone for now.

To Nan:

It has begun to snow. Behind one window somebody coughs.

To Abel, The street:

The lamp goes out.
```

- **Everybody hears what is under their name,** word for word and without the line that calls them. The others don’t learn that something was said.
- **What stands before the first name goes to nobody.** It stays in the scene, so the Director can write a reason there.
- **Whoever isn’t called keeps silent in that turn.** Whoever is called for the first time hears their page and their files first.
- **The Director hears the answers one under the other,** each after a line `From <name>:`. These lines and nothing else come from the runner.
- **If no name is called, or one that isn’t there, nobody hears anything,** and the play is over. A misspelt name would otherwise send the words to somebody else.

**The Director’s choice and its reason** belong in the record of the round, so that somebody can compare later which way of giving out the files was good for what.

## What the runner watches

- **Before the play it is played once with a stand-in,** all turns and everybody in it, with the real texts. Every message has to arrive sign for sign, no tool may be offered, and a tool that is asked for may do nothing. If one of these doesn’t hold, nothing begins.
- **What went to the model is compared with that trial in every turn,** line by line and in order. Each turn has its own lines there. If the program adds one, leaves one out or puts one in another place, the play is over.
- **The whole talk has to be there.** Each request must hold every message and every answer before it. If the program has shortened a talk, the play is over.
- **Model, effort, version, tools, connectors and Skills** have to be the authorized ones in each turn.
- **The time limit holds for all turns together,** and the login has to last until then.
- **The login lies in one room only, and only while one of them speaks.** Everything that is kept is searched for it after each message.

## What is kept

The room holds `scene.md`, the scene as it was spoken, unedited. It is private, and so is everything else that was said. The public page beside the authorization holds the hash of the scene, the hash and the time of each message, what really ran and how it ended. It is written before every message and after it, so one remains whatever happens.

**A play that is over is never continued.** What was spoken until then is kept.

## The reserve

It is for a technical failure and never for a weak play, whatever the turn. Write the failure down with `record`. After the Owner’s word:

```
khai-plays session <unit> <authorization> setup --reserve
```

The play that failed is kept whole beside the new rooms, under the same name with `-failed`. A play that went to the end, ran out of time, that somebody stopped, in which one of them said nothing, or in which the Director called nobody, has no reserve, and there is only one.

## What the runner can’t see

**Whether one agent knows too much.** Who holds several files knows them all. It can’t be surprised by what it holds itself, and what happens between its own files counts for less than what happens between two agents. The Director may choose it all the same, and says why.

Whether the Director says what the person does, feels or knows. The runner hands on every word. Whoever reads the scene afterwards has to look for it.
