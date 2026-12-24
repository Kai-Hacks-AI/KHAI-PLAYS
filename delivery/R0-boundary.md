# Delivery route enforcement boundary

The Owner chose proportionate code-owner enforcement in issue #225. The tamper-resistance boundary is the Owner's independent code-owner review of changes to `.github/` and `delivery/`. Both paths are owned by `@kaihacksai`. Rulesets 27846980 and 27847925 require code-owner review and independent last-push approval on their protected targets. Both rulesets have no bypass actors.

The `Delivery route` check is forgeable from any writer-pushed branch. A same-name result can appear on a protected PR's head without that PR touching a code-owned path. Independent Owner review and the read-only detector are the controls. Both collaborators are admins who can edit the rulesets. The Actions setting `can_approve_pull_request_reviews` was set to `false` by Owner decision #226, so workflows cannot approve pull requests. Option A is deferred.

Before relying on a passing check, run `node delivery/verify-verdict.mjs <pr-number>` from the trusted clone with `gh` read access. The detector requires a unique head check, a matching native job and PR event, matching workflow blobs, and current evidence in the job log. A workflow-changing PR or unavailable evidence fails verification and requires review. This is a point-in-time check and does not change GitHub merge permissions.

The workflow assumes a public repository for its credential-free Git fetch. It logs the exact event head, base, test merge, ordered parents, and checker blob. Reruns retain the original commit evidence, and the detector rejects it once the PR changes. The workflow refreshes remote branch refs and logs the observed default tip. It loads the checker and registry blobs from that tip, and the checker reads registrations there. The detector verifies the checker blob against the current default tip and rereads the tip before it reports success.

The current checker refuses `repertoire/*` sources and targets. A Rehearsal created from an older revision can still carry an earlier `pull_request` workflow. Its verdict fails verification if its log lacks current default-tip evidence. A default-tip advance can invalidate verdict evidence on a PR targeting a Rehearsal even when GitHub has kept its head and base fixed.

## Live demonstrations still to run

1. Open a PR adding a workflow that reports a passing `Delivery route`. Verify that it cannot merge without independent `@kaihacksai` approval.
2. Retarget a PR involving a base that carries a forging workflow. If the head does not contain that forging change and the retargeted diff has no code-owned change, code-owner approval is not required on account of the forging workflow. Record the retargeted diff, actual approvals required, and detector result.
3. Push after approval and verify that the old approval is dismissed and the new push cannot merge until independently approved.
4. Open a non-Rigging PR that changes `.github/CODEOWNERS` or another non-workflow file under `.github/`. Verify the default-tip checker refuses it and record the evidence.
5. On a disposable PR, report a second same-name result from another workflow or via the API. Record which result the merge box honours and confirm the detector refuses the head.
6. Advance the PR head, then repeat with the base advanced. Rerun the old job in each case and confirm the detector fails closed on the current PR.
7. When a protected registered Rehearsal is available, run a valid Sync. Record the checker blob from the default tip, the event SHAs, and the detector result.
