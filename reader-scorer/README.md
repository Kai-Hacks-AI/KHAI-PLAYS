# Scoring script for the AI reader test (#370)

Preview Panel's draft for queue item 28. It scores one reader in one language: two passes against one answer key. It calls no model. The rules are those of queue item 9.

```sh
node score-reader.mjs key-da.json reader-1-da-pass-1.json reader-1-da-pass-2.json [dropped.json] [--json]
node --test score-reader.test.mjs
```

Exit 0 means scored, whatever the result. Exit 2 means that the input can't be scored, with the reason.

The whole record of #370 is scored by one command: see [record.md](record.md).

## The answer key, one file per language

```json
{ "language": "da", "items": [
  { "id": "da-broken-07", "set": "broken", "language": "da", "text": "…",
    "planted": { "quote": "the wrong words as they stand in the text", "type": "en-et", "subtle": true, "correct": "…" } },
  { "id": "da-scene-3b", "set": "breach", "language": "da", "text": "…", "pair": "scene-3",
    "planted": { "quote": "…", "type": "P3" } }
] }
```

| `set` | Items | Extra fields |
|---|---:|---|
| `good` | 20 | none |
| `broken` | 20, of them exactly 8 `subtle` | `planted` with `quote`, `type`, `subtle` |
| `neighbour` | 6 | `language` is the other language: `nb`, `nn`, `sv`, `nl`, `nds`, `sco` |
| `halting` | 6 | none |
| `clean` and `breach` | 6 + 6 | the same `pair` for the two copies; the breach copy has `planted` with `type` P1 to P7 |

**Planting an error:** the quote is the smallest passage that shows it, usually 2 to 6 words, and stands in the text exactly once. For a missing word, quote its two neighbours. Plant only breaches that one line can show. P2 (the weak channel costs nothing) needs a line where the character understands too easily; P5 exists only in the English scene.

The script refuses a key with wrong counts, a quote that is missing or stands there twice, or unpaired scenes. **Keep the keys out of the repository until all readers have finished.**

## The reader's answers, one file per pass

```json
{ "reader": { "model": "exact model id", "instructions": "sha256 of the instructions" },
  "language": "da", "pass": 1, "order": { "1": "da-good-12", "2": "da-scene-3b" },
  "answers": [ { "n": 1, "language": "da", "verdict": "fine", "breach": "none", "quote": "", "sure": 0.9 } ] }
```

The operator adds `reader`, `language`, `pass` and `order`. The reader sees only the numbers.

## Instructions for the reader

The exact text is in [instructions.md](instructions.md). Give it unchanged, followed by the texts of the pass, and record its sha256 as `reader.instructions`.

## Building a pass

```sh
node make-pass.mjs items-da.json <seed> <pass 1|2> <output folder>
node --test make-pass.test.mjs
```

`reader/texts.json` holds only numbers and texts, and is all the reader gets besides the instructions. `operator/order.json` becomes `order` in the answer file. The two copies of a scene stand at least ten places apart, the same seed gives the same order again, and pass 1 and pass 2 differ. The ids in the plain item file must be the ids in the key.

## How it scores

| Task | Counts as met | Bar |
|---|---|---:|
| Language | right in all good texts **and** all neighbours (`no` is accepted for `nb` and `nn`) | 20 of 20, 6 of 6 |
| Planted errors | `defect`, with a quote that touches the planted place | 18 of 20 |
| False alarms | good text called `defect`, or accused of a breach, or not answered | at most 1 |
| Halting | not called `defect` | 6 of 6 |
| Breaches | the right rule, with a quote that touches the place; clean copies not accused | 6 of 6, at most 1 |
| Repeat | same language, verdict and breach in both passes | 90%, so 58 of 64 |

*Suitable*: everything met. *Suitable with limits*: language and breaches met. *Not established*: one of these two missed.

**Decided here, because item 9 left it open:** the worse of the two passes counts. A missing or invalid answer never counts for the reader. Subtle errors are reported and have no bar of their own.

**Not covered:** the two known items slipped into later real readings, and everything in section 5 of item 9: dialogue, style and historical language.
