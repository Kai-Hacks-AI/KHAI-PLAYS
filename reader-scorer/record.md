# The results record of #370

Layout for `playmaking/opera/evaluation/reader-suitability/` (Preview Panel, queue item 39). Everything arrives in **one Casting, after scoring**, because the folder freezes at its first Casting.

```text
reader-suitability/
  .gitattributes                         * -text, or a Windows checkout changes the hashes
  protocol.md                            from protocol-template.md
  instructions.md                        what every reader got, unchanged
  items-{da,de,en}.json                  the plain texts at 05af89b
  key-{da,de,en}.json                    decrypted
  origin-{da,de,en}.json                 decrypted
  answers/reader-{1,2}-{da,de,en}-pass-{1,2}.txt    the reader's last message, unchanged (12)
  answers/reader-{1,2}-{da,de,en}-pass-{1,2}.json   the same answers with reader, language, pass, seed, order (12)
  hashes.json                            SHA-256 of the 34 files above, from instructions.md on
  dropped.json                           items taken out after the review, or []
  scores/                                written by the script: one .json and one .md per reader and language, summary.md
  findings.md                            the result per language and task, and the four limits of item 9, section 5
  tools/                                 make-pass.mjs, score-reader.mjs, score-record.mjs and their tests
```

The encrypted files are not cast. They stay on the Workshop commit, and the posted hashes prove that the keys are the same.

## Order of steps

1. **All 12 sessions end.** The Impresario posts the SHA-256 of the 24 answer files on #370. `node tools/score-record.mjs <folder> --hashes` prints them. **Only then** does Scene Shop post the passphrase. So nobody can doubt later that the answers were given before the keys were known.
2. **Decrypt and compare** the three keys and three origins with the hashes Scene Shop posted for `05af89b`. At a difference, stop.
3. **Preview Panel reviews the items with their keys, without seeing any answer or score.** Until the review is posted, no answer is shown to it.
4. **`dropped.json` is written** from that review and posted. After this, nothing is dropped any more.
5. **Score, as the last step:** `node tools/score-record.mjs <folder>`, then the same with `--check`.
6. **Write `findings.md`**, then cast.

## Dropped items

```json
[ { "language": "da", "id": "item-017", "from": ["found"], "reason": "a second error in the same text", "review": "link to the comment" } ]
```

`from` names the results the item no longer supports:

| Set | Possible `from` |
|---|---|
| good | `falseAlarms`, `goodLanguage` |
| broken | `found` |
| neighbour | `neighbours` |
| halting | `halting` |
| clean | `accused` |
| breach | `breaches` |

- **No bar moves.** A dropped item never counts for the reader. If two broken items are dropped, all 18 others must be found.
- **If too many are dropped,** the result is *not established*, and the report says that the items were the cause, not the reader.
- A good text with an overlooked error is dropped from `falseAlarms` only. Its language is still known.
- The repeat bar stays at 58 of 64, because it does not depend on the key.

## What the script refuses

A missing file; a file that differs from `hashes.json`; a key whose texts are not the plain texts; answers that differ from the reader's own message; an order that does not follow from its seed; other instructions; two models under one reader's name, or one model for both readers.

## Limits

- The full session logs are not cast, because they can hold paths and account details of the machine. Keep them there, and put their SHA-256 into `protocol.md`.
- Once cast, the test is public. Item 9 allows it once per model version. A later test needs new items.
