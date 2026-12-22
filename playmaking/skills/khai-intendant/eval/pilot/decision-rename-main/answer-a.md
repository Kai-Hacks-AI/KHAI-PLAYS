# Decision: rename `main` to `repertoire`?

**The question:** should the default branch be called `repertoire`? Nothing has been changed.

## Options

| | A. Keep `main` | B. Rename after the collector names move | C. Rename now |
| --- | --- | --- | --- |
| **Takes** | Nothing | Collectors moved off `repertoire/…`, the checker made name-agnostic, no PR open, then the rename and a probe | Not possible (see fact 1) |
| **Could break** | Nothing; the vocabulary stays mixed | Delivery checks, if fact 2 is not fixed first; clones until they prune | n/a |
| **Undo** | n/a | Rename back; needs the same preconditions | n/a |

## Facts (where I found them)

1. **Ref conflict.** Git cannot hold `refs/heads/repertoire` beside `refs/heads/repertoire/…`. Collectors are named `repertoire/<collection>/<unit>/<commission>` (`delivery/plan-collection-routes.md`, R1 and Branch model). So a rename needs every `repertoire/*` collector renamed or gone first.
2. **The checker hard-codes `main`.** `delivery/check.mjs` contains 5 literal `'main'`, the tests 26, and `.github/workflows/delivery.yml` has `github.base_ref == 'main'`. The workflow is read from the PR, but the checker from the base. Both must read the default branch, and that change must land before the rename, so that both names work during the switch.
3. **History.** More than 150 files mention `main` (`git grep -l -w main`), most of them archived evidence and run records. They stay as written. Rewriting them would break the evidence; old branch links redirect on the web, which needs to be verified.
4. **Open PRs** would be retargeted. Rename only when none is open.
5. **KAAL.** I found no KAAL dependency on House branch names in the repository; GUIDES arrives as a package.

## Cannot be verified from the repository

- Whether the rulesets and branch protection on the default branch follow the rename. They live in GitHub settings. This must be **shown** after a rename, by a refused direct push and a refused force push, before anyone relies on it.
- The stated ruleset IDs (PLAN, R1). These are not checked.

## Recommendation (mine)

**B, not now.** Rename only after the collector names have moved and the checker reads the default branch, with no PR open, and with the Owner taking a recovery ref first. After the rename, a probe must show that protection holds on `repertoire` before any work resumes. If the probe fails, rename back.

## Still open for you

- Whether the vocabulary gain is worth one more Rigging step and a probe.
- When: after R1b at the earliest.
