# Casting the test records

For the Impresario, on the operator's machine. Both programs call no model, commit nothing and push nothing. They print names, numbers and hashes, never a line of a text.

| File | What it does |
|---|---|
| `bass-record.mjs` | makes the record of the four Playwright runs from the two rooms, with `grading.json` for each run and `findings.md` |
| `cast.mjs` | looks through a finished record for logins, mail addresses and the account's folder, puts it into a clean clone byte for byte, stages it, and compares what Git holds with the files |
| `pr-lens.md` | the description for the record of a lens, see [`lens-record`](../lens-record) |
| `pr-tongues.md`, `pr-bass.md` | the descriptions of the two pull requests |
| `tongues-cause.md` | six questions for whoever reads the Tongues scenes for the cause. No longer needed: the scenes were read for [#438](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/438#issuecomment-8129501852), and we recommend a new design instead of a revision |

The two records are two pull requests, each into its own rehearsal branch. Use a clone of its own, for example `C:\khai-cast`, and a short path.

Tried on Linux with stand-in records: the good way, a changed file, a file too many, a planted key, a clone that isn't clean, `core.autocrlf` switched on. The real records went through on Windows: [#527](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/527) and [#528](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/528).
