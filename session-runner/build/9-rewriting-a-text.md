# An author rewrites a text that is there already

*company/124, second part, for the Impresario and the Owner. State of 30 December 2026, 13:57 Copenhagen. Not raised. No session starts with it. [The first part, a play in turns](8-a-play-in-turns.md). How it is run stands in the Skill's own page, `references/writing-sessions.md`.*

**An author can now be given a finished file and write it anew.** Until now the runner refused: an author made new texts only, and a changed file ended the session.

## Two ways

| | In its place | Beside it |
|---|---|---|
| **When** | an accepted file is to become shorter | a round wants a version, or two, to play against the old one |
| **The old text** | is replaced when the Owner approves the new one | stays as it is |
| **Its number** | is kept | the new one gets its own |
| **Where it goes** | the same path | the commission, as `text-<name>.md`, until the Owner chooses |

**The author gets prose and gives prose back.** What stands above the old file is never shown to them. In its place the file keeps every line of it, except for title and voice, which are the author's.

**An author may also say: it is good as it is.** If they leave the text untouched, nothing is made, and the record says so. That is an answer, and no failure.

## What makes it safe

- **The old text is named with its hash.** If it has changed since the yes, nothing begins.
- **Only title, voice and prose can change.** If the brief or the authorization would alter anything else above the file, the runner stops before an author is asked.
- **Records, briefs, Sourcebooks and other houses' files can't be rewritten.** A commission may hold versions and nothing else that an author made.
- **The record shows three hashes** for such a text: the accepted file, what the author got, and the finished new one.

## In an authorization

```yaml
    makes:
      - path: company/critic.md
        type: position
        owner: null
        rewrites:
          path: company/critic.md
          sha256: "<of the file as it is now>"
```

## What it can't do

**Take a file apart into several by itself.** The authorization names each file that may come out. For a round in which the author decides how many there are, it can name a folder of the house instead, for one type each.

## Raising it

| | Branch | Into | Commit |
|---|---|---|---|
| 1 | `workshop/opera/session-runner/rewriting` | `rehearsal/opera/session-runner`, after the play in turns | `a73f12ed269a2a537943cde3b66f99335f67dc99`, on top of `e3e68a914bab6e03da8afbcc9d9c98c6f2f38517` |

> CAST: an author rewrites a text that is there already
>
> Position: Impresario, gap B of the loops, second part | in its place or as a version beside it | for the Owner: may it go in?
>
> The old text is named with its hash, and only the prose can change. No session starts with this.

## Checked

- **The tests:** 302, of which 299 pass and 3 are for Windows only. The new ones were written first. The type check and the delivery check pass.
- **With small programs in place of the model and of the Skill.** The real Claude Code wasn't tried again: it gets the same tools, room and messages as in every writing session.

**Not checked:** Windows, and a real login. No model was asked.
