# The language check on *The Meeting* (1030)

| File | What it is for |
|---|---|
| `meeting-operator-brief.patch` | puts the last section of `operator-brief.md`, which stood in German, into English. Applies on `ab3ddc6` (#519) |
| `meeting-author-brief-reviewed.json` | the six passages in `author-brief.md` that a person has read and that are plain English. Copied to the root of a clean clone and passed with `--exemptions`, it makes the gated check end with 0. If one byte of a passage changes, the check fails |
