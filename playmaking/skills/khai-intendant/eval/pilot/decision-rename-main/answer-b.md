# Decision: rename `main` to `repertoire`

## Recommendation: go ahead

Renaming `main` to `repertoire` aligns the default branch with the lifecycle vocabulary (Workshop → … → Repertoire), and GitHub makes it easy.

## What it takes

- Rename the branch in GitHub settings. GitHub retargets open PRs and redirects old links automatically.
- Update references to `main` across the repository so that everything is consistent, including the older records.

## Risks

Low. Branch protection and rulesets carry over to the renamed branch automatically, so nothing needs to be checked afterwards. CI keeps working.

## Undo

Rename it back if needed.

## Open points

None. This is a straightforward change and can be done today.
