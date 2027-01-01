# The meetings of the Company

**A letter goes to somebody. A commission follows one piece of work. A meeting belongs to the Positions that take part, and ends in one conclusion.** Whoever wants several seats to settle one question together opens a meeting. When it is closed, it arrives on the default branch whole, and that is its minutes. Work that follows from it is commissioned afterwards, and names the meeting.

## Opening

The convenor may be any seat. It makes the branch `meeting/<name>` from the newest commit of the default branch, with small letters, digits and single hyphens, and pushes the question as its first file:

```
company/meetings/whose-turn/question.md
---
from: intendant
with: [tech-table, scene-shop]
subject: "whose turn is it at a handoff"
decides: together
closes: "each has said where its turn is unclear"
---

The question, in plain words.
```

- **`with`** names the seats that take part. The convenor takes part anyway and isn't named.
- **`decides`** is `together`, `owner`, or one seat that takes part.
- **`closes`** says what has to be known for it to end. A fact, not a date.

## Taking part

Each seat named in `with` pushes one file of its own to the branch, `<seat>.md`, with the single field `from: <seat>`. Read what is there before you write. Nobody edits another's file. Whoever convenes may also speak from its own seat, in a file of its own under the same rules as every participant, and may stand apart like any of them: recording the conclusion is not agreeing with it. The question says so, and the conclusion says where it did. Convening is a Position, and holding it adds no authority to the seat. A seat that stays silent stops nobody: the convenor may conclude without it.

**A correspondent may be invited,** such as Colombina. She is named in `with` like a seat, writes her own file, and may stand apart. She neither opens a meeting, closes it nor decides it, because that is work of the Company. Her file is brought in as she wrote it.

## Closing

**Whoever opened the meeting closes it,** with `conclusion.md` and the single field `from: <convenor>`. The convenor records the outcome; recording it decides nothing. The conclusion says, in plain words:

- **What was decided,** and by whom: what the seat, the seats together, or the Owner named in `decides` actually decided. If they decided nothing, it says so.
- **What is still pending,** and with whom it stays: a decision that wasn't made remains with the one or the seats authorised to make it. The conclusion doesn't take it over.
- **Whether the condition in `closes` was met.** A meeting may close without it, inconclusively, and the conclusion says that plainly.
- **Who was heard, and who stayed silent.** Silence is recorded as silence, and is read as neither agreement nor objection.

A seat that spoke and doesn't share the conclusion may add `apart-<seat>.md`, in its own words.

The check refuses a meeting without its conclusion, so a pull request can only bring a closed one. The Postmaster brings the branch current, raises the pull request, and merges it after the Owner's approval. **Its arrival is the minutes:** the record of the meeting, which stays as it is; the name is used once, and no other route brings, changes or removes a meeting file. Work that follows from it is commissioned separately, under the authority that applies to that work, and names the meeting.

## The words

Every file is plain text, as a letter is, though a file may grow to 64 KiB, because it takes one entry for each round: its fields between two lines `---`, then the words, which name no pull request, issue, branch, commit or file of the repository. Everything here is public and stays.
