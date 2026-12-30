# Plays in turns

In a play in turns two talks answer each other. The Director brings something in, and the performer answers, and so it goes round as often as the authorization says. It is for trying a file: somebody plays a Persona, a Position or a Place, and meets what the file doesn’t know.

**The two are never one.** Each is a talk of its own, in a room of its own, with a page of its own that says what to do. Neither can see the other’s page or room. Each hears exactly what the other said, and no word of the operator stands between them.

The runner is the one of the [readings](reading-sessions.md). Setting up a computer, the login, the look at GitHub’s state of now and the check of the runner itself are the same and are described there. Only Claude Code can play in turns.

## The steps

| Line | What it does | Asks a model |
| --- | --- | --- |
| `khai-plays try claude-code <version> playing` | Plays two turns with a stand-in on this computer. It needs no authorization | no |
| `khai-plays dry-run claude-code <version> <model> <effort> playing` | One neutral message through the real login, and once more in the same talk. It says whether a play would count, and it never counts. The Owner starts it | **twice** |
| `khai-plays session <unit> <authorization> check` | Plays all the turns of this play with a stand-in and its real texts | no |
| `khai-plays session <unit> <authorization> setup` | Makes the two rooms | no |
| `khai-plays session <unit> <authorization> start` | Plays it to the end. **It needs the Owner’s yes** | **two times each turn** |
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
    performer:
      instructions: null
      message:
        - path: <unit>/personas/<name>.md
          sha256: "<of the file>"
        - path: <unit>/commissions/<commission>/performer-<name>.md
          sha256: "<of the file>"
reserve:
  playing: 1                    # or 0
ceiling: 2                      # the play and its reserve
```

- **Each of the two has exactly one page that says what to do,** `director-<name>.md` and `performer-<name>.md` of the commission. It stands first or last and arrives without a heading. Everything else is a text of the same unit and arrives as in a reading, under its title and with its voice.
- **The performer gets at least one text to play,** and gets it whole. The Director may get it too, or invent without it.
- **Neither may get the other’s page.** The runner refuses it by its path, and with it records, authorizations and Sourcebooks.
- **The Director begins.** The first scene follows directly after everything else that the performer hears first.
- **It goes round exactly as often as `turns` says.** The runner stops no scene early and tells neither of them how much is left. If the Director should know, it stands in the Director’s page.
- **Everything that the Director says reaches the performer.** The Director’s page has to say so, because a remark beside the scene would be heard too.
- **Say in both pages that no `@` may be written.** Claude Code would open the file of that name. A message with one, or one that begins with `/`, isn’t handed on, and the play is over.

## What the runner watches

- **Before the play it is played once with a stand-in,** all turns and both parts, with the real texts. Every message has to arrive sign for sign, no tool may be offered, and a tool that is asked for may do nothing. If one of these doesn’t hold, nothing begins.
- **What went to the model is compared with that trial in every turn,** line by line and in order. Each turn has its own lines there. If the program adds one, leaves one out or puts one in another place, the play is over.
- **The whole talk has to be there.** Each request must hold every message and every answer before it. If the program has shortened a talk, the play is over.
- **Model, effort, version, tools, connectors and Skills** have to be the authorized ones in each turn.
- **The time limit holds for all turns together,** and the login has to last until then.
- **The login lies in one room only, and only while one of the two speaks.** Everything that is kept is searched for it after each message.

## What is kept

The room holds `scene.md`, the scene as it was spoken, unedited. It is private, and so is everything else that was said. The public page beside the authorization holds the hash of the scene, the hash and the time of each message, what really ran and how it ended. It is written before every message and after it, so one remains whatever happens.

**A play that is over is never continued.** What was spoken until then is kept.

## The reserve

It is for a technical failure and never for a weak play, whatever the turn. Write the failure down with `record`. After the Owner’s word:

```
khai-plays session <unit> <authorization> setup --reserve
```

The play that failed is kept whole beside the new rooms, under the same name with `-failed`. A play that went to the end, ran out of time, that somebody stopped, or in which one of the two said nothing, has no reserve, and there is only one.

## What the runner can’t see

Whether the Director says what the person does, feels or knows. The runner hands on every word. Whoever reads the scene afterwards has to look for it.
