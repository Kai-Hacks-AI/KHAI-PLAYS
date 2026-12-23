# Calls

Not yet in use. Until the pilot, work is still dispatched through the stream issues.

A call is one piece of work for one position. Each call is a folder `calls/<number>-<name>/` and grows by envelopes:

| File | Sent by | Content |
|---|---|---|
| `brief.md` | the Impresario | the position addressed, the pinned commit, the scope, exclusions and order ("first", "after <call>") |
| `delivery.md` | the position's holder | the result |
| `ruling.md` | the Impresario | accepted or not, with any rulings |

A call is closed when its ruling is on record.
