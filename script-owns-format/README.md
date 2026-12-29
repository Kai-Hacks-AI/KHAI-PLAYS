# Only scripts read and write strict formats

Proposals of Preview Panel (1374) for the [Owner's direction](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8148954104), on Tech Table's [survey of 26 places](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8149289415). The Owner approved moves 1 and 2 on 28 December ([#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8150641437)). They are built and wait for review in [`patches/`](patches). Moves 3 to 7 each wait for a decision of their own, and the KAAL draft isn't filed.

- This page: which script takes over which format, and in which order
- [`kaal-feedback.md`](kaal-feedback.md): a draft for the Owner, to be filed with KAAL or not

## What an author would write

Today an author copies a header like this and has to get every key right:

```yaml
---
title: Wer weitererzählt
type: position
language: de
owner: patterns/grimm/play.md
voice: ...
uses:
  required:
    - patterns/grimm/process/telling.md
---
```

Then the author would write only this, and the script would put the header above it:

```markdown
# Wer weitererzählt

*One line on how this file sounds, if it needs one.*

## <the first chapter>
```

## Where each line of the header comes from

We compared the headers of all 38 authored files in the four Patterns under rehearsal (Language, Tongues, Grimm, Andersen) with their place and their text.

| Header line | Comes from | How often it already agrees |
|---|---|---|
| `type` | the folder | 38 of 38 |
| `owner` | the unit's `play.md` | 36 of 36 that name one. The two that name none are the `play.md` of their own unit |
| `kind` | the page of the folder above | 23 of 26. The other three are the three tongues, whose general page is called `tongue.md` |
| `uses` | the links the author has set in the text | each of the 42 links to an authored file already stands in the header, and they cover 42 of 60 entries. The other 18 are one list of optional files in `patterns/language/play.md` |
| `language`, `lenders` | the commission | they are decided there, not by the author |
| `title`, `voice` | the two lines at the top | the author's own words |
| `description` | one English sentence, asked for on `play.md` only | the author's or the commissioner's words |

**The rule that a link only navigates stays.** The finished file still says in its header what it uses, and only the header counts. While a file is being written, the script takes the links as a first proposal and answers in a sentence: *"This Position needs* Das Erzählen*. It offers nothing else. Is that right?"* The person or the author says yes, or names what is only offered.

## The moves, in order

| | Move | What the model then reads or writes | Survey rows | When |
|---|---|---|---|---|
| 0 | **Done:** performers answer in plain text (1371), and seats are written from the casting (1380) | speech, thought, a word to end | 19 | in use from the third Language start |
| 1, corrected | `1c-packing-list-corrected.patch` | the three findings of the review, [explained here](correction.md) | the Impresario pushes it |
| 1 | **Answers in prose.** `query-lore`, the index and `lang-check` get `--prose` | "Two files use this passage. One of them has changed since." | 12, 13, 16, 24 | any time. It adds an option and changes no result |
| 2 | **Packing lists by script.** One command prints the folded part of a letter: files, commits, hashes | nothing. The author of a letter names the files | 18, and #572 | any time, outside the Skills |
| 3 | **Headers by script,** as above, in the Playwright Skill. Its ten references lose their YAML and gain a line of prose | a title, a line on the voice, and the text | 1 to 10, 15 | a commission of its own, after rename step 5 |
| 4 | **Sources by script.** The author writes a heading and a full citation with its link. The script takes the identifier from the link and the anchor from the heading | a citation as in a book | 11 | with move 3. The language of a source and an undated witness still need a person's word |
| 5 | **Briefs without YAML** for every session that hasn't begun: the Playhouses, *The Meeting*, a culture | the brief, with no form to copy | 21, 22 | after moves 3 and 4 |
| 6 | **Flyman's settings and hashes** by script | which edition, for whom | 14 | with Flyman's next commission |
| 7 | **Tests that keep writing and packing apart** | the task, in prose | 20 | new tests only |

Rows 17, 25 and 26, and the origin of row 18, belong to KAAL and stand in the feedback.

## What stays as it is

- **Everything frozen:** `evaluation-1` of Tongues with its `seat.txt`, the two lens tests, `evaluation-2`, the BASS test of the Playwright, and the slice in room-13. They keep their formats, because a changed instruction would be a different test.
- **The two Princess Plays (row 23).** Their briefs and start pages are ready. We recommend not to hold them up: their form is checked by a script already, and the author gets the finding in words. If the Owner prefers, they can wait for moves 3 to 5.
- **Finished files.** Their headers stay. Moves 3 and 4 produce the same header as today, so no checker changes.

## What we haven't settled

- **Three Skills name YAML rules in their own text.** Move 3 removes them from the Playwright. Whether the Director's and the Dramaturg's Skills then need any, shows only once it is written.
- **A wrong link would become a wrong proposal.** That is why the script asks.
