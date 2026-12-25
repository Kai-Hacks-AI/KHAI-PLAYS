# Inputs for the exploratory BASS evaluation (#363)

Preview Panel's drafts for the definition PR. The folders have the layout agreed for `playmaking/opera/evaluation/`. Nothing here was run with a model.

| Folder | What it is | Who may see it |
|---|---|---|
| `<skill>/10-intent/` | the promises the task tests | evaluator |
| `<task>/evals.json` | the definition; digests are zeros until they are pinned | evaluator |
| `<task>/files/` | the input files | **the model under test** |
| `<task>/pilot/key.md` | the answer key | scorer only |
| `<task>/pilot/score.mjs` | the mechanical part of the scoring | scorer only |
| `<task>/pilot/reference/`, `poor/` | one good and one deliberately poor solution | scorer only |

The holdings of the Dramaturg's task are built by `pilot/build-holdings.py <holdings folder> <key.json>`. `pilot/check-key.sh` compares the key with the Dramaturg's own tools.

All persons, houses, studies and publications are invented.
