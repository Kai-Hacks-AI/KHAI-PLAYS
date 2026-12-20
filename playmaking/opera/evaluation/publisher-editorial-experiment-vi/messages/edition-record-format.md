# Edition record · technical format

Return the edition record as one JSON object in a fenced `json` block.

```json
{
  "source": "<source identifier from raw-performance.md>",
  "target": "captured | live",
  "passages": [
    {
      "n": 1,
      "edition": "<the exact text of this passage as it appears in the edition>",
      "treatment": "kept | trimmed | reshaped | bridging",
      "from": [ { "message": "m02", "span": "<exact text copied from that message>" } ],
      "note": "<optional: why>"
    }
  ],
  "omissions": [ { "message": "m01", "span": "<exact text omitted>", "reason": "<why>" } ],
  "flags": [ { "message": "m04", "span": "<exact text>", "concern": "<what may be a dramatic failure or needs the Publisher>", "treatment": "<what you did with it>" } ]
}
```

Rules:

- Joining every `passages[].edition` in order, with one blank line between them, must reproduce the edition exactly.
- Each `span` must be copied exactly from the named message, so that it can be found there by search. A span may be a whole message or any part of one.
- Every part of every message must be accounted for, either by a passage’s `from` or by an `omissions` entry.
- A `bridging` passage has an empty `from` and must add no event, fact, motive or outcome.
- A `kept` passage keeps the wording of its span. Only the typographic setting may change: emphasis, speaker labels, headings and line breaks.
- The words of every Human message must appear in the edition exactly as written. Only their setting may change.
- For the live target, return one record per released message. Its `passages` describe that message only, and an omitted message has an empty `passages` list.
