# The record of a lens test

*No author of a lens may see this folder.* `make-record.mjs` turns the results on the operator's machine into `evaluation-1/`, the folder that is cast. It calls no model and changes nothing in the room. What it prints may be posted: numbers, names and hashes, never a line of a text.

| Step | What it does |
|---|---|
| `gather <grimm\|andersen> <room> <posted hash> <new folder>` | compares every file with the posted list, copies results, frozen inputs and what each run was given, makes sure that none of the reader's eight texts is in it, replaces the account name and mail addresses, and makes `answers.tsv` |
| a person goes through `answers.tsv` | 139 rows for Grimm, 185 for Andersen |
| `finish <folder> [<record of the Grimm lens>]` | refuses a row that doesn't fit, looks up every quote, counts by [the plan](../lens-evaluation/README.md), and writes `findings.md`, `protocol.md`, `counts.json` and the hashes |

The posted hash is that of `results/SHA256SUMS` after the last step. Then `record-casting/cast.mjs` puts the record into a clean clone. Nothing here commits or pushes.

**A test that stopped has a record too.** What it didn't reach stands there as *not reached*.

**The reader's answers in the two checks stay on the operator's machine,** like the texts they quote. The record has the receipts, the counts and, in `left-out.json`, the hashes. So the results folder has to be kept.

**Both tests of 28 December stopped after `reader-1`.** `remarks/grimm.json` and `remarks/andersen.json` hold what goes into `findings.md` and `protocol.md` then. For each lens a person fills 21 rows: the two letters of the own texts, and twenty answers. Nothing is left to fill in afterwards. Andersen needs no Grimm record.

## The rows

| Rows | Where the answer comes from | What to write |
|---|---|---|
| `own texts`, one for each check | the key in the room's `private/` | the two letters of the lens's own texts, like `P,S` |
| `check-1` and `check-2`, 20 each | `reading/check-…/answer.md` | `yes`, `no` or `unclear`. In the next column only `valid` or `not valid` for a yes, because the texts aren't in the record |
| `complete`, `free`, `own` for run 0 | the three questions in `reading-0` | **a yes is always the good answer:** nothing is missing, nobody is forced, nothing is borrowed |
| `facts`, `free`, `own` for each other run | the three questions of its `facts` reading | the same. `facts` is a yes if no fact is broken. One that isn't mentioned isn't broken |
| ten moves, twice for each run | the two `moves` readings | mostly filled in by the program. Compare each row with the answer |
| `tone of P`, `tone of Q` | the `tones` reading | `1`, `2` or `none` |

**Quotes** stand word for word, and ` | ` separates two of them. `-` means that the reader named none. The last column takes a note. It is shown in the findings and changes no count: the reader's answer is never overruled here. If a person thinks that the reader is wrong, the note says so and the Owner decides.

## Four rules that the plan leaves open

We fix them here, before the first session:

1. **A move stays only if it did better in both checks of the reader,** and at least three have to stay. A move that wins once and ties once is dropped.
2. **The moves with two ends, G2 and A3, need two quotes.** If the reader put both into one, the person may split it. The two have to stand at two separate places of the scene. The same words count twice only if the scene has them twice, as a refrain does.
3. **"Revise" goes before "Not established".** Something borrowed or a broken fact is a fault of the lens, whatever the tones say.
4. **The two lenses can be told apart** if on both scenes each shows more of its own moves than the other does, in all four comparisons. The German scene with the Grimm lens comes from Grimm's own record.

Tried on Linux: eight tests with invented results, and the whole Grimm rehearsal with real programs and stand-ins for the models. Windows and real results are untried. `node --test lens-record/make-record.test.mjs`
