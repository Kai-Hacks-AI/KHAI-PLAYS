# A reader compares answers of earlier sessions

*company/136, for the Impresario and the Owner. State of 30 December 2026, 16:20 Copenhagen. Not raised. No session starts with it. How it is used stands in the Skill's own page, `references/reading-sessions.md`.*

**A reader can now get what others have answered, without knowing whose it is, and without any of it going through the repository.** Until now a reader got only files that were cast, and those are public.

```yaml
    answers:
      of: [auth-012, auth-017]
      under: ["The first", "The second"]
```

- **They come from the rooms on the same computer.** Each has to be a session of the same commission that is over and counts, and its answer has to have the hash that its record names. If one is missing, failed or changed, nothing begins.
- **The order comes from the hashes.** Nobody chooses it, and neither the reader nor whoever starts the reading is told which is which. The record names the hashes, so it can be told afterwards.
- **Two equal answers are refused.** There would be nothing to compare.
- **At most four.**

**It also makes a round simpler.** Where one session reads what another has said, its authorization can be finished on the first day, because no hash of an answer has to be filled in.

## What it can't do

**See whether an answer gives itself away.** If a teller says their own name, the reader knows it. Whoever writes the question has to think of that.

**Hand an answer to an author or into a play.** Only readings have it.

## Raising it

| | Branch | Into | Commit |
|---|---|---|---|
| 1 | `workshop/opera/session-runner/earlier-answers` | `rehearsal/opera/session-runner`, after the web research | `cc62971d890b76df5ff2b649f1c6aea315535dbe`, on top of `f1442b252c77fa18610b6d60434e17b7eac72cb7` |

It doesn't touch the files of the play in turns, so the fix of company/137 beneath it changes nothing here.

## Checked

- **The tests:** 344, of which 341 pass and 3 are for Windows only. The new ones were written first. The type check passes.
- **With answers of small programs in place of a model.** Rooms that the runner of `auth-012` makes have the same places and the same line in their record; that was checked by reading the code.

**Not checked:** Windows, and a real login. No model was asked.
