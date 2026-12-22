# Review of PLAN #214 at head 7ab0937, for the Owner

**Revision reviewed:** `7ab093720c687e6098e8e19f900e2780af27b8f4`, against `main` at `18f39da`. One file: `delivery/plan-collection-routes.md`.
**Recommendation:** do not approve as it stands. Approve once the four blocking items below are in the PLAN.

Legend: **[V]** verified by me in the repository · **[P]** taken from the PLAN, not verifiable here.

## What would block approval

**1. The route check can be tampered with by the PR it judges.** [V] `.github/workflows/delivery.yml` triggers on `pull_request`. For that event GitHub runs the workflow file as it is in the PR, so a PR can edit the steps, the condition, or replace `node "$RUNNER_TEMP/check.mjs"` with anything. Loading `check.mjs` from `BASE_SHA` does not help if the step that loads it is itself PR-controlled. The `Test delivery policy` step also runs the PR's own `delivery/check.test.mjs` on `rigging/*`. The PLAN adds more relocation checks to this same CI (R1, R2, "CI runs check.mjs … on every rigging/* PR") without closing that.
*Ask:* an R0 that runs the route check from the base workflow (for example `pull_request_target`), checks out no PR code to execute, and binds its verdict to the exact head, base and merge commits.

**2. A stale baseline is not refused.** [V] The manifest records "the baseline SHA", but the acceptance rule is only that "its base holds the manifest", and the single-use rule checks that `from` paths exist and `to` paths are absent. Nothing refuses a relocation whose base has moved past the baseline, so content changed on `main` after the manifest was written can be moved without anyone re-checking it.
*Ask:* refuse when the base differs from the manifest baseline (or re-verify every moved blob against the baseline), and verify digests.

**3. Records can be edited during a move.** [V] "Moved blobs are byte-identical, except in listed files", and listed files take prefix substitutions. Nothing stops a manifest from listing archived run evidence or captured records.
*Ask:* historical evidence and raw records move byte-identical, with no edits, listed explicitly as frozen.

**4. Protection is asserted, not demonstrated.** [P] The probe covers the effective rules, a refused direct push and a refused out-of-scope PR.
*Ask:* also show a refused force push, that approval is invalidated by a later push (last-push approval), and that a PR tampering with the check is refused.

## What I could not verify

- [P] "ruleset 27847925 (`refs/heads/repertoire/**/*`) already covers four-segment names": rulesets live in GitHub settings, not in the repository. Unverified; the probe should show it.

## Sound as proposed

- [V] One unit per PR, the reserved collection slugs, and the strict-superset transition with R1b after the probe are consistent with the checker's current forms.
