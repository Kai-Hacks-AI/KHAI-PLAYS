# PLAN — Enable KAAL GUIDES in KHAI PLAYS

Enable KHAI PLAYS to use the delivered KAAL GUIDES Skill to author, review and verify Agent Skills during ongoing development. Human approval of this PLAN comes before the DO work.

## Repository fit

On `main`, [Delivery](README.md) governs repository infrastructure and [`kaal/`](../kaal/README.md) holds observations. OPERA's Skills live under `playmaking/opera/skills/` on [its repertoire branch](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/tree/repertoire/playmaking.opera/playmaking/opera/skills). That Solution unit owns its delivery contents. The proposed `.kaal/` is a private npm consumer project at the repository root, available to work on Skills across Solution units. It is Rigging under the current delivery routes.

The [Delivery workflow](../.github/workflows/delivery.yml) evaluates scope using the checker from the PR's **base**. That checker currently rejects new `.kaal/` and root `AGENTS.md` paths. Land route support before adding either path.

## Artifact to consume

| Field | Pin |
| --- | --- |
| Package | `@kaihacksai/kaal-guides@0.0.1-rc.0` |
| Distribution | [npmjs tarball](https://registry.npmjs.org/@kaihacksai/kaal-guides/-/kaal-guides-0.0.1-rc.0.tgz) |
| KAAL source commit | `62cfef8dac556cdffaee5dbdf0353d1ef449441a` |
| Content integrity | `sha512-48TxGCokz/wRcRQEECPYv1EDmcu04BKmhSoGWM2dCJow6d1pXzWSoq1iQMPS7YXHX0YDsP0JSIVm4T/7WpCZnw==` |
| Tarball integrity | `sha512-+Z0+WzHGaCoF/e+zBMnelbDIKmlaJ8f5NRkWGRVSQoNYxDXPms0tVI+lp6UWpjJ67DzjZhhy4PXmcT48JebJzw==` |
| Evidence | [KAAL #5113](https://github.com/Kai-Hacks-AI/KAAL/pull/5113), RH3 run `261213-01` at evidence head `296148de8bc82d682c9cca5613a802a0cca5dec5` |

[Delivery evidence](https://github.com/Kai-Hacks-AI/KAAL/blob/296148de8bc82d682c9cca5613a802a0cca5dec5/packages/kaal-guides/20-learnings/rehearsals/RH3/runs/261213-01/delivery.json) records an independent tarball install, matching file inventories and `verify self` PASS (4/4). The PR head stores the evidence and its evaluation instrument has a separate pin.

A KHAI PLAYS consumer smoke test on 13 December 2026 downloaded the npmjs tarball (25,129 bytes) and independently matched its SHA-512 to the pin above. A fresh-cache `npm ci` installed GUIDES and SHARES with Node 24.24.0 and npm 11.21.3. The first self-check returned 2/4 because both Skill validation cases reported `VALIDATOR_UNAVAILABLE` (`agentskills` absent from `PATH`). With the pinned validator installed in a local virtual environment and exposed on `PATH`, `kaal-guides verify self` returned PASS (4/4). This was a scratch consumer test. The DO still verifies the committed consumer setup and agent discovery.

## DO sequence after Human approval

1. **Enable the Rigging route.** In a first `rigging/*` PR to `main`, add `.kaal/**` and the root `AGENTS.md` entry to the existing Rigging scope. Preserve the checker’s existing rejection of mixed Rigging and Solution changes and add cases to its existing tests for the new paths and the mixed-scope rejection. Update Delivery’s scope documentation and cover the new maintained paths with the existing Rigging code owner. Land this PR before opening the consumer DO against the updated base. The existing Delivery workflow provides the route check.
2. **Pin and install from npmjs under `.kaal/`.** In a second Rigging PR, commit a private npm manifest, its lockfile and a provenance record. Declare the exact dependency `@kaihacksai/kaal-guides@0.0.1-rc.0` and lock its npmjs URL and SHA-512. Lock the transitive `@kaihacksai/kaal-shares@0.0.1-rc.0` to its npmjs origin and integrity, as in the delivery evidence. Record the KAAL source commit, content digest, tarball hash and upstream evidence. npmjs supplies the tarball and its bundled licence.
3. **Document the validator prerequisite.** Document Node 24, the tested Node/npm pair, and setup of `agentskills` from `skills-ref==0.1.1` in a local virtual environment using the [pinned upstream requirement set](https://github.com/Kai-Hacks-AI/KAAL/blob/62cfef8dac556cdffaee5dbdf0353d1ef449441a/engineering/.kaal/ci/agentskills-requirements.txt) with hashes. Put the virtual environment’s executable directory on `PATH` for the self-check and document how to check for `agentskills` if it is missing. Ignore generated installs and the virtual environment within `.kaal/`.
4. **Expose the installed Skill.** Add a short root `AGENTS.md` entry for Agent Skill authoring and review that points to `.kaal/node_modules/@kaihacksai/kaal-guides/AGENTS.md` and the consumer setup instructions. The delivered `AGENTS.md` leads to `skills/kaal-guides/SKILL.md` inside the package. Agents read the installed Skill with its own relative references and scripts. Keep one authoritative package payload and use the repository entry only for discovery.
5. **Record acceptance evidence.** From a clean checkout with the documented runtime and validator, confirm the locked GUIDES tarball URL and integrity against the provenance record, then run `npm ci --ignore-scripts` from `.kaal/` with a fresh npm cache. Confirm npm verifies the locked integrity, the lockfile is unchanged and registry SHARES matches the delivery evidence. With `agentskills` on PATH, run `npm exec --offline -- kaal-guides verify self` from `.kaal/`. Capture the invoked local version, PASS and exit 0. Repeat from a second clean checkout. In a fresh repository agent session that reads `AGENTS.md`, request a read-only Skill review and confirm the agent locates and follows the delivered Skill and can invoke the local CLI. Inspect the DO diff and package boundaries to confirm that `.kaal/` sits outside `playmaking/opera/`, OPERA has no dependency on GUIDES, and the repository carries no extracted copies of GUIDES instructions, references or scripts.

## Future GUIDES updates

Use an exact npmjs version in each dependency update. Refresh the lockfile and provenance, and repeat the clean install, self-check and agent discovery checks using the same `.kaal/` consumer.

This PLAN covers consumer enablement. Theatrical Skill edits, BASS runs, PACKAGES adoption, new CI workflows and OPERA publication are outside the DO scope.
