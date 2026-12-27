# The record of the Tongues test

`make-record.mjs` turns the results on the operator's machine into `evaluation-1/`, the folder that is cast. It calls no model and changes nothing in the room. What it prints may be posted, because it holds numbers, names and hashes and never a line of a text.

| Step | What it does |
|---|---|
| `gather <room> <new folder>` | compares every file with the posted list, copies runs, readings, packets and inputs, adds the receipt for the scenes, replaces the account name in paths and mail addresses, makes the six transcripts and an empty `answers.tsv` |
| filling `answers.tsv` | 40 rows, taken over from the reader's answers |
| `finish <folder>` | refuses a row whose quoted line doesn't stand in the text, works out the result by the rule of #372, and writes the verdicts, `findings.md`, `protocol.md` and the hashes |

## The 40 rows

| Rows | From | Answer |
|---|---|---|
| `language`, 6 rows | question 1 in `blind/answer.md` | `Danish`, `English`, `German` or `not shown` |
| `P1` to `P7`, 30 rows | `conditions/answer.md` | `yes`, `no` or `unclear` |
| `A1` to `A4`, 4 rows | the four conditions, in their order, in `alone-tongues/conditions/answer.md` | `yes`, `no` or `unclear` |

The last column takes the line that the reader quoted, word for word. `…` separates two quotes. `-` means that the reader named none. There is no tab inside a cell.

Tried on Linux with a rehearsal of all 23 sessions, without a model. Windows and the real results are untried.
