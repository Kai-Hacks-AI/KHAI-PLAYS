# Meetings, the third kind

*company/60, a design for the Owner's review. Nothing is built. It joins [the new form of the letters and commissions](../queues/redesign.md) and takes in the answers that the seats gave the Intendant on 29 December.*

**A letter goes to somebody. A commission follows one piece of work. A meeting belongs to the Positions that take part, and ends in one conclusion that is theirs together.** So it gets a folder of its own, in which each Position writes its own file and nobody edits another's.

**Two things are for the Owner to decide:** [which road it travels](#which-road), and [when a silent seat counts as having passed](#when-a-seat-stays-silent).

## What a meeting looks like

```
company/meetings/26/12/29/whose-turn-is-it/
  1-question.md          the convenor opens it
  1-tech-table.md        one file for each Position that takes part
  1-scene-shop.md
  2-question.md          only if a second round is needed
  2-tech-table.md
  conclusion.md          one, written down by the convenor
  apart-scene-shop.md    only if a Position stands apart from it afterwards
```

**The name says the round and the Position.** So two seats never need the same file, and they can write at the same moment without getting in each other's way.

The opening and a contribution, side by side:

```
---                                               ---
id: 5b0c6e0e-…                                    id: c41f7a92-…
meeting: 9d1e44a3-…                               meeting: 9d1e44a3-…
step: question                                    step: contribution
from: intendant                                   from: tech-table
with: [impresario, tech-table, scene-shop]        sent: 2026-12-29T10:02:11Z
needs: [tech-table]                               ---
decides: together
closes: "each has said where its turn is unclear"
serves: [2d7a890b-…]
sent: 2026-12-29T09:12:40Z
subject: "whose turn is it at a handoff"
---
```

| Field | Where | What it says |
|---|---|---|
| `id`, `meeting`, `from`, `sent` | everywhere | as with commissions: one identity for the file, one for the meeting |
| `subject` | opening | the one question |
| `with` | each question | the Positions that take part. The convenor always does. A new round may name more, and drops nobody |
| `needs` | each question, if so | those without whom it can't be concluded |
| `decides` | opening | `together`, one Position, or `owner`. A Position that decides is always needed |
| `closes` | opening | what has to be known for it to end. A fact, and never a date |
| `serves` | opening, if so | the commissions that it is held for |
| `passes` | contribution, if so | "nothing to add". That counts as speaking |
| `heard`, `silent`, `apart` | conclusion | see below |

**The convenor may be any Position.** It opens the meeting and writes the conclusion down, and that is all that it has over the others.

## Whose turn is it

**The command that a seat uses anyway tells it.** Beside its letters and commissions it lists:

| The seat | sees | until |
|---|---|---|
| takes part | *your word is awaited*, with the question and what the others have said so far | its file for this round is there, or the meeting is over |
| convened it | *you can conclude*, or whose word is still missing | the conclusion is there |
| commissioned the work that the meeting serves | *a meeting is open about this* | the same |

**No invitation by letter is needed.** The board shows the open meetings to everybody, below the four columns of the commissions. The Owner sees there which ones wait for the Owner.

**Everybody reads before writing.** What the others have said stands in the folder. If somebody wants to answer it, the convenor opens a second round, and the list begins again.

## When a seat stays silent

**No clock decides.** The Owner's rule is events and evidence, and there is an event that fits: the seat has been here since, and has said nothing.

1. The convenor opens a round.
2. A seat that is named pushes something else to the same road afterwards, a letter for example. To do that it must have fetched the question first. So it had it in front of it.
3. From then on the board says that this seat **passed**. It never says that it read the question, because nobody can know that.

| The seat | For the convenor | In the conclusion |
|---|---|---|
| has spoken, or passed in words | done | under `heard` |
| was here since, and said nothing | done, unless it is named under `needs` | under `silent`, *passed* |
| hasn't been here since | done, unless it is named under `needs` | under `silent`, *absent* |

**So a paused seat stops nobody, unless the convenor needs it.** Is a seat under `needs` missing, there are three ways on: wait, open a new round that doesn't need it and say why, or call the meeting off. **A Position that decides can't be left out in this way, and the Owner's silence is never a yes.**

**One courtesy for the convenor:** whoever is only absent may come back tomorrow. If nothing hangs on the conclusion, it can wait for them.

## The conclusion

**It answers the question in one sentence, and then says what follows.** It names:

- **what holds, and from when:** "from the next check on". Work that is under way stays as it is
- **who was heard and who was silent**
- **who stands apart.** `apart` leads to that Position's own file. The convenor doesn't retell a disagreement
- **what waits for the Owner,** and what has to be made

**It belongs to all who were heard.** A Position that doesn't find itself in it adds one file, `apart-<position>.md`, in its own words. The conclusion isn't changed by that, and the board shows both together from then on.

**It commissions nothing and permits nothing.** What has to be made becomes a commission of its own that names the meeting. If the Owner decides, the conclusion is a recommendation: the board says *waits for the Owner* until a letter from the Owner answers it.

**A word that comes too late** lies in the folder and is marked *after the conclusion*. It opens nothing again. If it changes something, somebody convenes a new meeting that names the old one with `replaces`.

## Where a meeting stands

| Standing | When |
|---|---|
| **Open** | somebody's word is still awaited |
| **Ready** | everybody has spoken, passed or is absent, and nobody needed is missing |
| **Concluded** | `conclusion.md` is there |
| **Waits for the Owner** | concluded, and `decides` says `owner` |
| **Called off** | the convenor wrote `called-off.md`, with the reason. What was said stays |

Nobody writes the standing down. The script works it out from the files, as with the other two.

## What the check asks

1. The folder has one first question, at most one conclusion or calling-off, and no gap in the rounds.
2. Each file is from the Position that its name says, and that Position is named in the round. `question`, `conclusion` and `called-off` come from the convenor.
3. One file for each Position in a round. Whoever wants to put something right writes `1-tech-table-2.md`, with `replaces`.
4. The conclusion has every contribution that was there under `heard` or `apart`, and every other named Position under `silent`. Nobody who is needed is silent.
5. `serves`, `heard`, `apart` and `replaces` lead to something that exists and is of the right kind.
6. What has arrived is never edited, moved or removed. **A meeting may arrive while it is open:** the later files follow with the next landing.
7. As in a letter, no pull request, branch or repository file is named.

## Which road

**The Owner has said two things:** a meeting is its own kind, and there are exactly two queues. Both can be kept, because the kind and the road are different questions.

| | On the road of the letters | On a road of its own |
|---|---|---|
| **The kind** | its own folder, form, standing and view | the same |
| **Branch** | `queue/communication`, as now | a third one, `queue/meeting` |
| **For a seat** | one push and one fetch as today | one more branch to follow |
| **For the Owner** | the letters and meetings arrive with one approval | a third landing with an approval of its own, and the rulesets change |
| **A silent seat** | shows itself with any letter it sends | shows itself only through another meeting. The rule above would have to look at all three branches |
| **If letters are held up** | meetings are as well | meetings go on |

**We recommend the road of the letters.** Nobody notices the difference in the views. The files are the same in both cases, so it can still get its own road later.

## The first discussion, as it would have been

On 29 December the Intendant asked the same question in five letters and then gathered the answers from its mailbox. As a meeting:

| | |
|---|---|
| **Opened** | one file instead of five letters, with `closes: "each named seat has said where its turn is unclear"` |
| **Seen earlier** | three seats described the same gap, a correction that no record showed. The second one could have read the first |
| **Silent** | whoever hadn't answered would stand on the board, and not in the memory of the convenor |
| **Concluded** | one sentence: *corrected work gets a record of its own*, with who said it, and from when |

The discussion itself stays in its letters. Nothing is converted.

## What it touches

- **The new post** has a reader for envelopes, a view for each seat and a board. A meeting adds one kind to each. Letters may answer a conclusion, and the first record of a commission gets one more field, `meeting`.
- **The register** of who holds what works for meetings unchanged. A Position speaks, whoever holds it. If the holder changes between two rounds, the next one goes on.
- **The Critic** can take part when it is about how the house works. A reader in a session never gets a meeting, and a meeting about a work the Critic is still to meet doesn't name the Critic.
- **A live conversation** can be a meeting too. Then the convenor writes only the question and the conclusion, and each Position confirms with a file of its own.

## The order, if the Owner wants it

| | Step | Can stop here |
|---:|---|---|
| 1 | The Owner answers the two questions | |
| 2 | Reader, check and views, test first in TypeScript, as one Rigging of its own on top of the new post | nothing has changed for anybody |
| 3 | One real question is held as a trial meeting on a copy | the form can still change |
| 4 | It goes live, after the new post has | letters stay possible for every question |

**Not before the new post is live.** The old one knows neither identities nor a board.

## What we haven't tried

Nothing here has run. The rule about silence rests on how a push works: Git accepts it only on top of the newest state. A program that fetches and pushes again by itself makes that true without anybody having looked. That is why the board says *passed* and not *read*.
