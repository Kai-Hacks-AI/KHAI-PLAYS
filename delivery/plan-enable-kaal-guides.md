# PLAN — Enable KAAL GUIDES in KHAI PLAYS

Enable KHAI PLAYS to use the delivered KAAL GUIDES Skill to author, review and verify Agent Skills during ongoing development. Human approval of this PLAN comes before the DO work.

## Repository fit

On `main`, [Delivery](README.md) governs repository infrastructure and [`kaal/`](../kaal/README.md) holds observations. OPERA's Skills live under `playmaking/opera/skills/` on [its repertoire branch](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/tree/repertoire/playmaking.opera/playmaking/opera/skills). That Solution unit owns its delivery contents. The proposed `.kaal/` is a private npm consumer project at the repository root, available to work on Skills across Solution units. It is Rigging under the current delivery routes.

The [Delivery workflow](../.github/workflows/delivery.yml) evaluates scope using the checker from the PR's **base**. That checker currently rejects new `.kaal/` and root `AGENTS.md` paths. Land route support before adding either path.

## Artifact to consume

| Field | Pin |
| --- | --- |
| Package | `@kaihacksai/kaal-guides@0.0.1-rc.0` |
| KAAL source commit | `62cfef8dac556cdffaee5dbdf0353d1ef449441a` |
| Content integrity | `sha512-48TxGCokz/wRcRQEECPYv1EDmcu04BKmhSoGWM2dCJow6d1pXzWSoq1iQMPS7YXHX0YDsP0JSIVm4T/7WpCZnw==` |
| Tarball integrity | `sha512-+Z0+WzHGaCoF/e+zBMnelbDIKmlaJ8f5NRkWGRVSQoNYxDXPms0tVI+lp6UWpjJ67DzjZhhy4PXmcT48JebJzw==` |
| Evidence | [KAAL #5113](https://github.com/Kai-Hacks-AI/KAAL/pull/5113), RH3 run `261213-01` at evidence head `296148de8bc82d682c9cca5613a802a0cca5dec5` |

[Delivery evidence](https://github.com/Kai-Hacks-AI/KAAL/blob/296148de8bc82d682c9cca5613a802a0cca5dec5/packages/kaal-guides/20-learnings/rehearsals/RH3/runs/261213-01/delivery.json) records an independent tarball install, matching file inventories and `verify self` PASS (4/4). Use the target source commit above for acquisition. The PR head stores the evidence and its evaluation instrument has a separate pin. KHAI PLAYS will record its own install and verification results. [Run record](https://github.com/Kai-Hacks-AI/KAAL/blob/296148de8bc82d682c9cca5613a802a0cca5dec5/packages/kaal-guides/20-learnings/rehearsals/RH3/runs/261213-01/run.json)

## DO sequence after Human approval

1. **Enable the Rigging route.** In a first `rigging/*` PR to `main`, add `.kaal/**` and the root `AGENTS.md` entry to the existing Rigging scope. Preserve the checker’s existing rejection of mixed Rigging and Solution changes and add cases to its existing tests for the new paths and the mixed-scope rejection. Update Delivery’s scope documentation and cover the new maintained paths with the existing Rigging code owner. Land this PR before opening the consumer DO against the updated base. The existing Delivery workflow provides the route check.
2. **Acquire and pin the artifact.** Obtain the exact tarball from the KAAL GUIDES release producer. If it needs reproducing, ask the producer to repeat the recorded Pick and Pack at the pinned source with the toolchain recorded by RH3. Check upstream content integrity against the Pack result or verifier and independently hash the tarball before accepting it. Verify the package name, version and source identity, and retain the Pack evidence reference, both digests, the original tarball and its bundled licence. Stop on missing or mismatched evidence and resolve it with KAAL before continuing. Source reproduction stays on the supplier side.
3. **Install under `.kaal/`.** In a second Rigging PR, commit a private npm manifest, its lockfile, a provenance record and the unchanged tarball under `.kaal/artifacts/`. Use the relative `file:` dependency pointing to that tarball. Lock the transitive `@kaihacksai/kaal-shares@0.0.1-rc.0` to its npmjs origin and integrity, as in the delivery evidence. Document Node 24, the known-good Node/npm pair from RH3, and setup of `agentskills` from `skills-ref==0.1.1` in a local virtual environment using the [pinned upstream requirement set](https://github.com/Kai-Hacks-AI/KAAL/blob/62cfef8dac556cdffaee5dbdf0353d1ef449441a/engineering/.kaal/ci/agentskills-requirements.txt) with hashes. Ignore generated installs and the virtual environment within `.kaal/`. Keep the dependency source and lockfile as the install interface.
4. **Expose the installed Skill.** Add a short root `AGENTS.md` entry for Agent Skill authoring and review that points to `.kaal/node_modules/@kaihacksai/kaal-guides/AGENTS.md` and the consumer setup instructions. The delivered `AGENTS.md` leads to `skills/kaal-guides/SKILL.md` inside the package. Agents read the installed Skill with its own relative references and scripts. Keep one authoritative package payload and use the repository entry only for discovery.
5. **Record acceptance evidence.** From a clean checkout with the documented runtime and validator, check the tarball hash against the provenance record, then run `npm ci --ignore-scripts` from `.kaal/`. Confirm the lockfile is unchanged and the resolved GUIDES tarball and registry SHARES match the pins. With `agentskills` on PATH, run `npm exec --offline -- kaal-guides verify self` from `.kaal/`. Capture the invoked local version, PASS and exit 0. Repeat from a second clean checkout. In a fresh repository agent session that reads `AGENTS.md`, request a read-only Skill review and confirm the agent locates and follows the delivered Skill and can invoke the local CLI. Inspect the DO diff and package boundaries to confirm that `.kaal/` sits outside `playmaking/opera/`, OPERA has no dependency on GUIDES, and the repository carries no extracted copies of GUIDES instructions, references or scripts.

## npmjs migration

Once KAAL publishes the intended GUIDES version, a follow-up Rigging PR can switch the relative dependency to an exact npmjs version, regenerate the consumer lockfile, and record registry origin and integrity. For the same rc.0 artifact, reconcile the published tarball and content digests with the pins before switching. Treat a mismatch as a distinct artifact that needs explicit review. Retire the local tarball only after the registry install passes the same clean-install, self-check and discovery checks. `.kaal/`, the delivered Skill path and the verification command keep the same roles.

This PLAN covers consumer enablement. Theatrical Skill edits, BASS runs, PACKAGES adoption, new CI workflows and OPERA publication are outside the DO scope.
