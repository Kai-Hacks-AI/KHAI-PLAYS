# delivery/I1 Move one Solution folder

Deliver each Solution unit independently, while giving agents feedback early and keeping the merge decision on GitHub.

## Requirements

- A Solution change stays within one registered unit in `patterns`, `plays`, `playhouses` (`houses` until the registry takes the new name), `productions`, `performances`, `publications`, `playmaking`, or in `company` once the registry names it. The [units registry](../units.json) defines their depths, including the OPERA groups `skills`, `shared`, `company` and `evaluation`. Changes to a new unit require a registry change before commission registration. Any npm manifest and lockfile travel with its unit.
- Each independently deliverable commission has its own Rehearsal, bound to its unit through its registration on the default tip. The checker derives ownership from paths. Casting, Sync and Opening use it so commissions in one unit can deliver independently. Delivery infrastructure moves through Rigging.
- GitHub requires the Delivery route verdict and approval for merges into protected targets. Missing merge evidence cannot pass the check.

## Architecture

The [route definitions](../README.md#routes) state the ownership rules. The [checker](../check.mjs) evaluates the folder and route. The [pre-push hook](../hooks/pre-push) gives local guidance, and the [Delivery workflow](../../.github/workflows/delivery.yml) checks GitHub's proposed merge using the default tip's checker, registry and commission records. The existing GitHub rulesets enforce the verdict and approval. The [fixture cases](../check.test.mjs) exercise the shared scope logic.
