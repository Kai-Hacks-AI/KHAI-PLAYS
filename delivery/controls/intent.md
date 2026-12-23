# delivery/I1 Move one Solution folder

Deliver each Solution unit independently, while giving agents feedback early and keeping the merge decision on GitHub.

## Requirements

- A Solution change stays within one registered unit in `patterns`, `plays`, `houses`, `productions`, `performances`, `publications`, or `playmaking`. The [units registry](../units.json) defines their depths and the `playmaking` groups `skills`, `foundations`, `evidence`, and `architecture`. OPERA and other transitional Playmaking folders have no delivery route until their registry entry is decided (#260). Any npm manifest and lockfile travel with its unit.
- Each independently deliverable commission has its own Rehearsal, bound to its registered unit by its branch name. Casting, Sync and Opening use it so commissions in one unit can deliver independently. Delivery infrastructure moves through Rigging.
- GitHub requires the Delivery route verdict and approval for merges into protected targets. Missing merge evidence cannot pass the check.

## Architecture

The [route definitions](../README.md#routes) state the ownership rules. The [checker](../check.mjs) evaluates the folder and route. The [pre-push hook](../hooks/pre-push) gives local guidance, and the [Delivery workflow](../../.github/workflows/delivery.yml) checks GitHub's proposed merge using the accepted target checker. The existing GitHub rulesets enforce the verdict and approval. The [fixture cases](../check.test.mjs) exercise the shared scope logic.
