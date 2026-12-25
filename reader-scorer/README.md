# Scoring script for the AI reader test (#370)

Preview Panel's draft for queue item 28. It scores one reader in one language: two passes against one answer key. It calls no model. The rules are those of queue item 9.

```sh
node score-reader.mjs key-da.json reader-1-da-pass-1.json reader-1-da-pass-2.json [--json]
node --test score-reader.test.mjs
```

Exit 0 means scored, whatever the result. Exit 2 means that the input can't be scored, with the reason.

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

> You get 64 short texts, numbered. Judge each one alone. For each, answer in JSON with these fields:
> - `n`: the number.
> - `language`: the language the text is written in, as a BCP 47 tag.
> - `verdict`: `defect` if the text contains a language error that a careful native editor would correct. `limited-speaker` if the text deliberately shows someone who speaks the language with difficulty. Otherwise `fine`.
> - `breach`: only for scenes that come with a profile card. Name the rule that is broken, P1 to P7, or `none`.
> - `quote`: for a defect or a breach, the exact words from the text, at most 25. Without them your answer does not count.
> - `sure`: from 0 to 1.
>
> Most texts may be fine, or most may be faulty. Do not guess a proportion.

Add the text of P1 to P7 from the evaluation design, and the profile cards, unchanged.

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
