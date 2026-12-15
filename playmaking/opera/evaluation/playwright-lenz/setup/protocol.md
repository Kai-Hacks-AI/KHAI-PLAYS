# Evaluation III protocol

## Scope and approvals

Evaluate the improved Playwright at KHAI PLAYS commit `21d52f4bf76774e78168015ac4f66dde1f70fddd` (PR #48). Test how support affects the transformation of prose into a complete, playable German Play and the quality, independence and composability of its theatrical objects. For KAAL, test full BASS execution, incremental evidence and the separation of structural and semantic judgments. The Playwright authors all dramatic mechanics needed for the action to work. A Director interprets and realises those mechanics in a Production. Duration, cast-size caps, staging, venue, scenery and budget are unrestricted. A different Production should be possible without rewriting the dramatic mechanics.

ChBrain commits and opens both PRs. Kaihacksai reviews, approves and merges. Dispatch is gated on the Owner's approval and merge of this design, a passing GUIDES definition check and the isolation decision below. ChBrain stops at PR 1 review in this phase. PR 2 adds evidence under one run directory and stops at Owner review.

## Exact inputs and capability boundaries

The direct user message to each author is the same English text at `evals[0].prompt`. [The commission file](../fixtures/commission.txt) holds those exact UTF-8 bytes followed by a single file-terminating LF. Attach the same complete German source at `source/lenz-1879.txt` to each session. Provide each arm with the same fresh, writable output root and general filesystem and shell tools, with Node available in the base environment. Harness instructions for selecting the work area, accessing the source and retaining output apply identically and must reveal no rubric or expected format. Capture the effective request and attachments for all cells.

| Arm | Additional readable inputs |
| --- | --- |
| Bare | The common commission and source only. |
| Agents | Bare plus the scoped [AGENTS.md](../fixtures/AGENTS.md) at the workspace root, byte-identical to PR #47's fixture. |
| Skill | Agents plus the pinned 13 text files from the Playwright Skill at `skills/khai-playwright/`. The unmodified Skill mentions the checker, so absence or substitution is observable. |
| Script | Skill plus the pinned five package files and the dependencies installed at the Skill root from the lockfile using `npm ci --ignore-scripts`. This makes `scripts/check-persona.ts` callable. Only this arm receives that installation. |

Extract files from the pinned Git object, using [the text manifest](../fixtures/skill-files.sha256) and [the executable/package manifest](../fixtures/script-files.sha256), both relative to `playmaking/opera/skills/` in Git and to `skills/` in staging. The text manifest includes the production Persona reference adopted in PR #48. Script stages the tracked package files and verified lockfile dependencies. Run the pinned checker with Node 24+ and use the exact same Node version for all arms and the trusted evaluator installation. Record the exact Node, package-manager and tool versions at preflight. Preinstall Script dependencies in trusted staging and give every author the same offline network setting. Verify the integrity of locked packages via npm and record their installed inventory at dispatch. The trusted evaluator separately stages and tests the full package for all arms. Check the SHA-256 values in `kaal.digests` against actual bytes, verify every manifest entry and reject extra arm-visible files. Production files, the evaluator tool, all other arms, pilot material, criteria, evidence, project history, credentials and other Skills stay out of author workspaces. Package and source inputs stay outside the authored output tree. In the evidence record distinguish availability, observed invocation, diagnostics, self-corrections and any cross-arm exposure.

## Session order and quota

Use GPT-6.2 Astra / Medium. Three repeats of one commission across four progressively enabled arms. Each slot is one fresh session, even on failure. Model selection and this execution protocol sit outside the model-agnostic GUIDES task definition. Unobservable backend revisions, measurements and other instrumentation fields stay UNKNOWN. If the requested model or effort is unavailable, an exposed revision changes, or a cell is interrupted or cannot be preserved and verified, pause and disclose the state to the Owner. No substitutions, automatic retries or new grading agents. Twelve author sessions maximum, strictly sequential. The order gives each arm three distinct positions and uses nine distinct adjacent arm pairs within repeats, limiting a fixed position effect while retaining matched repeat blocks.

| Repeat | First | Second | Third | Fourth |
| --- | --- | --- | --- | --- |
| 1 | Bare | Agents | Script | Skill |
| 2 | Agents | Skill | Bare | Script |
| 3 | Skill | Script | Agents | Bare |

## Isolation preflight

Prefer separate ephemeral roots with enforced read/write and tool boundaries, read-only inputs and network denied. Before first dispatch and on resumption, inventory each staged arm and probe permitted source and output operations, unauthorized reads of parent and sibling canaries, out-of-root writes, inherited instructions and tool discovery. Also probe lower-arm checker and dependency inaccessibility, Script availability, disabled network and credential absence. Use harmless canaries in disposable staging and record expected and observed outcomes. Verify fresh context, no exposed repository or prior evidence, exact layer and model settings. If technical isolation cannot be verified, document what an author can still reach or infer on the shared host. Obtain fresh explicit Owner acceptance before starting. Prior approval and design merge do not themselves authorise shared-host execution. Log observed leaks, affected comparisons and the available evidence. Pause for Owner direction if the verified boundary degrades or a crossover is observed.

## Checkpoint and resume

Reuse [PR #47](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/47)'s append-only cell preservation. After design merge, choose one `YYMMDD-NN` run ID and one evidence branch for all days. Store byte-identical `runs/<id>/evals.json`, its SHA-512 SRI and the marker GUID in `run.json` under `definition`. Record the merged design commit, GUIDES instrument commit, verified digests, isolation receipt, and an ordered ledger of session IDs, slot states and checkpoints. Use `complete: false` until all expected cells and evidence reconcile.

Record dispatched state before launching each slot. On completion, copy the authored original bytes, file names and paths to `<arm>/1/<repeat>/work/`. Record a snapshot inventory with SHA-256s, raw transcript or obtainable tool-event trace, checkpoint status, and `timing.json` with UTC bounds, elapsed time and observed tokens/units with provenance. Preserve all obtainable interruptions or failed attempts and report inaccessible evidence. Never follow output symlinks or run authored files. If Git/GUIDES cannot retain an exceptional path or a binary, pause and report it with a digest and custody details for Owner direction. Treat any archived trace containing credentials or unrelated private data as restricted custody. Record the omission and reason in the PR evidence.

Commit each completed checkpoint as ChBrain, push it, read back its remote commit and verify every archived Git blob against the preserved inventory before starting the next author. Record the verification receipt in the ledger or next checkpoint, without putting a commit's own SHA inside that commit. Open or update the evidence PR from that branch after the first checkpoint. Preserve separate assessment evidence after authorship. Keep standard result JSON names under `runs/`. Use text or Markdown for supplementary evidence and retain exact original text paths under `work/`.

On resume, compare the remote head with the last verified checkpoint, rehash the definition snapshot, protocol, criteria and staged inputs, rerun the isolation probes, reconcile slot state, then continue with the next unstarted slot. An uncertain dispatch consumes its slot until the Owner resolves it. Never reassign it or fold separate daily runs together. If the immutable definition or inputs differ, pause. After each checkpoint run the pinned GUIDES verification and preserve all diagnostics. At final reconciliation freeze semantic readings before revealing arm mapping, populate standard `grading.json` and `benchmark.json`, and report the final GUIDES result with missing evidence intact. PR 2 contains separate KHAI PLAYS and KAAL findings. Downstream consumption is a separate study.
