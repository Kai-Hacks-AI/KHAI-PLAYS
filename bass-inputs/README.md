# Inputs for the exploratory BASS evaluation (#363)

Preview Panel's drafts for the definition Castings, in the layout of PLAN section 12. Each Skill's part can be copied to `repertoire` as it is:

- `playmaking/opera/skills/khai-playwright/evaluation/bass-1/`
- `playmaking/opera/skills/khai-dramaturg/evaluation/bass-1/`
- `playmaking/opera/skills/khai-director/evaluation/bass-1/`

Nothing here was run with a model.

## Steps for each Skill

The definition freezes at its first Casting. Steps 1 to 5 must therefore be finished before it.

1. **Wait** until no other commission on this Skill is open, and until PLAN section 12, both evidence patches and the Opera Package are open.
2. **Build the package** from the tip of `repertoire`. Keep this one `.tgz` unchanged until the results are cast.
3. **Register** the evaluation and copy the Skill's `bass-1/` folder, including its `.gitattributes`. Without that file, a Windows checkout changes the line endings and the `inputs` digest no longer matches.
4. **Pin and score:** `sh bass-inputs/pin-and-score.sh <task folder> <package.tgz> <bass-runner.mjs> <kaal-guides command file>`. It writes the five digests into `evals.json`, verifies the definition, and scores both pilots.
5. **Compare with the table below.** If a pilot scores differently, stop: the Skill or its checker has changed what counts as right, and the task needs a look first.
6. **Cast the definition.** Then the run authorization, the runs, and the results as new files under `runs/`.

| Task | Good pilot, checked by script | Poor pilot: assertions that must fail |
|---|---|---|
| `laundry-booking-danish` | 1 to 4 pass | 3 |
| `narrowed-claim-impact` | 1 to 5 pass | 1, 2, 3, 5 |
| `german-play-with-interventions` | 1 and 2 pass | 1, 2 |

The remaining assertions are judged with `pilot/key.md`.

`verify eval --definition` passes for the Dramaturg. For the Playwright and the Director it reports only `REPEATS_TOO_FEW`, because one run per level was decided for this exploratory round.

## What the folders hold

| Folder | What it is | Who may see it |
|---|---|---|
| `bass-1/10-intent/` | the promises the task tests | evaluator |
| `<task>/evals.json` | the definition; digests are zeros until they are pinned | evaluator |
| `<task>/files/` | the input files | **the model under test** |
| `<task>/pilot/key.md` | the answer key | scorer only |
| `<task>/pilot/score.mjs` | the mechanical part of the scoring | scorer only |
| `<task>/pilot/reference/`, `poor/` | one good and one deliberately poor solution | scorer only |

The holdings of the Dramaturg's task are built by `pilot/build-holdings.py <holdings folder> <key.json>`. `pilot/check-key.sh` compares the key with the Dramaturg's own tools.

All persons, houses, studies and publications are invented.
