# Edition record · technical format

Return the edition record as one JSON object in a fenced `json` block.

## Captured publication

```json
{
  "source": "<source identifier from raw-performance.md>",
  "target": "captured",
  "passages": [
    {
      "n": 1,
      "edition": "<the exact text of this passage as it appears in the edition>",
      "treatment": "kept | trimmed | reshaped | bridging",
      "from": [ { "message": "m02", "span": "<exact text copied from that message>" } ],
      "note": "<optional: why>"
    }
  ],
  "extent": {
    "decision": "<where the edition ends and why; say “whole record” if nothing is excluded>",
    "excluded": [ { "message": "m07", "reason": "<why this message falls outside the edition>" } ]
  },
  "omissions": [ { "message": "m01", "span": "<exact text omitted>", "kind": "operational | editorial", "reason": "<why>" } ],
  "flags": [ { "message": "m04", "span": "<exact text>", "concern": "<what may be a dramatic failure or needs the Publisher>", "treatment": "<what you did with it>" } ]
}
```

Rules:

- Joining every `passages[].edition` in order, with one blank line between them, must reproduce the edition exactly.
- Each `span` must be copied exactly from the named message, so that it can be found there by search. A span may be a whole message or any part of one.
- Account for every message, in one of three ways:
  - by a passage’s `from`;
  - by an `omissions` entry;
  - as a whole message in `extent.excluded`.

  Spans and omissions must cover every part of any message that is not excluded.
- A `bridging` passage has an empty `from` and must add no event, fact, motive or outcome.
- A `kept` passage keeps the wording of its span. Only the typographic setting may change: emphasis, speaker labels, headings and line breaks.
- **Human participation.** A Human message that takes part in the Performance is dramatic, whether it falls before or after the authored close.
  - Its words must appear in the edition exactly as written. Only its setting may change.
  - It may never be trimmed, reshaped or listed in `omissions`.
  - The one exception is an extent decision. If the edition ends before the message, list it in `extent.excluded` and also add a `flags` entry for it, so that its treatment is explicit.
- **Operational conversation.** This is an exchange outside the Performance about the session itself, such as tooling, navigation or returning to another thread. It may be omitted from the audience edition. List each such message in `omissions` with `kind: "operational"`. If you keep an operational Human message, keep its words exactly.
- `extent.excluded` may name only whole messages after the point where the edition ends. Name every message from that point to the end of the record, Human and Performer alike, except operational messages already listed in `omissions`.

## Live presentation

Return one record for each released Performer message. It covers that Performer message only. Human messages pass to the participant unchanged. The coordinator places them in the combined edition, and they never appear in your records.

```json
{
  "source": "<source identifier>",
  "target": "live",
  "message": "m04",
  "passages": [ { "n": 1, "edition": "<exact released text>", "treatment": "kept | trimmed | reshaped | bridging", "from": [ { "message": "m04", "span": "<exact text>" } ], "note": "<optional>" } ],
  "omissions": [ { "message": "m04", "span": "<exact text omitted>", "kind": "operational | editorial", "reason": "<why>" } ],
  "flags": [ { "message": "m04", "span": "<exact text>", "concern": "<concern>", "treatment": "<what you did>" } ]
}
```

- Joining the `passages[].edition` in order, with one blank line between them, must reproduce the released message exactly. An omitted message has an empty `passages` list and an empty released message.
- Spans come only from the message being released. Together with `omissions`, they must cover the whole message.
- Live presentation has no `extent`. You do not decide where the Performance ends.
