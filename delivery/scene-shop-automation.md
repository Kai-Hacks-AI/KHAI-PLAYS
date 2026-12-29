# Scene Shop commission automation

A push that adds a first record under `delivery/items/company/` can wake the Scene Shop worker. The worker runs from the default branch and checks the pushed revision against the live queue. It selects only valid, unclaimed commissions explicitly addressed to Scene Shop. Appending a claim or delivery does not match the first-record trigger. If two runs see the same item, only one can append its claim.

The worker makes two ordinary, non-force pushes to `queue/commission`, one to claim and one to deliver or release. Both commits use the Scene Shop author identity. Codex produces a prose record in a read-only sandbox with live web search. The workflow validates the record, then sends it through the queue. Work that requires repository edits, unavailable access or separate approval is released with the reason. The commissioning seat still decides whether to accept a delivery.

## Activate

1. Merge both workflow files and the worker through the Rigging route. Bring the resulting default-branch commit into `queue/commission` through the usual queue sync so the push event workflow is present there.
2. In GitHub, create an Actions environment named `scene-shop`. Under deployment branches, allow only the default branch `repertoire`. Keep the credentials in this environment, so a workflow running from a queue branch cannot use them.
3. Add two environment secrets. Use `SCENE_SHOP_GITHUB_TOKEN` for a fine-grained token issued as `ChBrain` with access to this repository only and Contents read and write. Use `OPENAI_API_KEY` for a project API key authorized for Codex usage. The OpenAI API is billed separately. The GitHub token is passed to the claim and delivery steps, with no credential passed to the model step.
4. Set the repository variable `SCENE_SHOP_AUTOMATION` to `enabled` when ready to start receiving new commissions. Existing items do not start an automatic run. Unset the variable to pause future work.

If a run is cancelled or times out after claiming, the claim remains visible in the queue. Inspect the run and record before manually continuing or releasing it. A duplicate or rerun will leave an existing claim alone.
