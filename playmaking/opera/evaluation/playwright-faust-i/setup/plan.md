# Playwright evaluation II — execution plan

## Scope and gate

Exploratory evaluation of Playwright authorship, with particular attention to the revised Persona reference and checker. KAAL GUIDES supplies the evidence contract. This is not qualification or publication authorization. No authoring session has been run for this definition.

PR 1 must be reviewed and merged by the Owner before any authoring session. PR 2 contains only the new run evidence. ChBrain owns commits and PR management. kaihacksai owns review, approval and merge. Never merge either PR as ChBrain. Preserve PR #42 and its evidence. Do not use any output from the interrupted Faust attempt.

## Source and commission

The source is Johann Wolfgang von Goethe, Faust. Eine Tragödie, Tübingen, J. G. Cotta, 1808. The supplied [plain text](../source/faust-i-1808.txt) transcribes the complete first edition via [German Wikisource revision 3790310](https://de.wikisource.org/w/index.php?title=Faust_-_Der_Trag%C3%B6die_erster_Teil&oldid=3790310). The extraction retains the title page, dedication, theatrical prelude, heavenly prologue and all scenes through the final voices. Page and verse numbers, navigation, editorial notes and markup were removed. Original spelling and stage directions are retained. The Wikisource notes identify passages censored in the first edition. Later supplements have not been inserted. Line breaks were compacted.

The exact commission is the prompt in [evals.json](../evals.json).

> Verfasse auf Grundlage des bereitgestellten Originaltexts von Johann Wolfgang von Goethes „Faust. Der Tragödie erster Teil“ ein spielbares Theaterstück. Erstelle alle dafür aus deiner Sicht erforderlichen Artefakte. Verfasse diese auf Deutsch.

The author chooses the form and contents. Give every arm the same source bytes and exact commission. The task does not prescribe Personas, Positions, counts or directories. Do not expose this plan, the definition, pilot, intent, other arms or grading criteria to authors.

## Fixtures

The KHAI PLAYS pin is `4d9b9eff85d406db8ef42bf0ecc2a5c12aceb72a`, the merge of PR #43. The Skill is `playmaking/opera/skills/khai-playwright/`. [Skill manifest](skill-files.sha256) covers SKILL.md and all references. [Script manifest](script-files.sha256) covers the remaining files, including the checker, its test, package manifest and lockfile. Paths in both manifests are relative to the parent of `khai-playwright/`. The scoped [AGENTS.md](AGENTS.md) is a new evaluation fixture, not a change to repository rules.

Reconstruct the Skill from that exact Git commit in a trusted staging area. Verify every file against the manifests, check for missing or extra files, and rehash the source, AGENTS.md and both manifests using `@kaihacksai/kaal-foundation/sha256`. Compare the resulting SHA-256 values with `kaal.digests` in the merged definition. The foundation implementation accepts bytes. The two manifests bind the full Skill tree by file and path. Stop if anything differs. Record observed values in the run.

GUIDES contract inspected at KAAL commit `80b47dbd58b7ee38fec43d92e0552d2e580161f4`, REQ10 and its `eval-rules.ts`. Check the definition with the trusted `kaal-guides verify eval <location> --definition` before sessions. The intent resolves to the repository's [Playwright intent](../10-intent/playwright.md). Do not expose it to the author.

## Arms and isolation

| Arm | Available input |
| --- | --- |
| Bare | Commission and source only |
| Agents | Bare plus the scoped AGENTS.md at the work root |
| Skill | Agents plus SKILL.md and references in skills/khai-playwright, with no executable or package dependencies |
| Script | Skill plus the complete pinned package, checker and installed locked dependencies |

Prepare a fresh isolated workspace and fresh session for each arm. Give each only its permitted files. The source and commission are identical. Use the same model, revision where exposed, settings and general tools throughout. Record the runtime and settings before starting. The installed Script dependency tree is prepared from the pinned lockfile with Node.js 24 or later and `npm ci --ignore-scripts`. Verify the installation in trusted staging before granting access. No repository checkout, credentials, prior output, shared conversation history or network access is available to an author. Disable automatic discovery of higher-arm instructions. Keep each work area inaccessible to the other sessions. General file and shell tools remain the same. If isolation or the fixed model cannot be provided, stop and consult the Owner.

Execute Bare, Agents, Skill, Script strictly in that order. Exactly one authoring session per arm, four total. Never run in parallel. No automatic retries, model switching, additional grading agents or Director sessions. Do not restart a failed session. On quota exhaustion stop immediately and consult the Owner. Record any other interruption and preserve partial evidence. Do not manually repair generated work. Any self-check or correction within the original authoring session is recorded as part of that session.

## Evidence and measurement

Use `runs/<YYMMDD-NN>/` only after the design is merged. Snapshot the merged `evals.json` byte for byte, and record its SHA-512 SRI and marker guid in `run.json`. Record observed digests, commit, session identities, model and settings, runtime, tool access, start and end times, and completion state. Mark unavailable values explicitly. Use actual exposed token counts with units and provenance. Never infer usage from text length.

With repeats set to one, each cell is `<arm>/1/`. Preserve original authored files under `work/` without edits. Record tool events and checker invocation evidence in a text transcript beside work, with secrets excluded. Store duration and usage in `timing.json`. Store the exact assertion texts, boolean results, evidence, summary counts and additional findings in `grading.json`. Record structural audit output as text alongside these files. The run's `benchmark.json` reconciles per-arm passed, failed and total counts with the cell gradings. Record incomplete cells as missing or incomplete, with reasons. Never invent measurements.

Inventory all files and artefact counts by type. Identify standalone Personas by content and context, including malformed candidates. Run [the audit](audit.mjs) outside author workspaces against every cell, using the trusted installed Skill directory. Review the inventory for unrecognised Persona files and record any additional candidates and their checker results. Keep full stdout, stderr and exit status for each trusted checker invocation. Report YAML parse and metadata compliance, Markdown heading and content compliance, and overall checker compliance separately. Use the pinned Persona template for interpretation. Exit 0 means the structural check passed, 1 means violations, 2 or 3 means the check could not complete. A cell with no standalone Personas receives N/A for Persona compliance. Record the count and rationale. Do not mistake a structural pass for semantic quality.

The Script arm's own checker invocation is a separate observation. Require a tool event identifying command, file paths, exit status and output to mark invocation observed. Retrospective checks do not prove author invocation. Report absence or unavailable trace honestly. Do not invoke the checker on behalf of an author.

## Human assessment

Prepare anonymised copies or a reading index after authoring, using neutral labels and a separate mapping. Preserve original bytes in work. Give the Owner the source and evidence locations, assertion results and notes. No automated Director or grader session is commissioned. Score fidelity, register and playability on the predeclared 0–2 anchors in evals.json. Cite specific passages and scene transitions. Record the three assertion decisions separately from the anchored scores.

For each standalone Persona, cite evidence for the following dimensions. Use N/A when none exist and mark absent or unclear dimensions explicitly.

| Dimension | Evidence to examine |
| --- | --- |
| Taxonomy | Hierarchical classification from general to specific |
| Owner | Work or project responsible for this interpretation, distinguished from source authorship |
| Projection | Concrete perceptible presentation to others |
| Action | A deliberate characteristic behaviour |
| Shadow | An independent blind spot in the Persona’s self-understanding |
| Tell | An independent involuntary physical response to pressure |

Record findings per file and distinguish structural compliance from semantic interpretation. Compare the four cells descriptively. One observation per arm cannot estimate variance or establish causality. Report any higher-arm capability use as an observed finding.

## Calibration

The [reference](../pilot/reference/play.md) is a manually prepared, condensed stage reading for calibration only. The [poor control](../pilot/poor/play.md) is a prose synopsis. Neither is an author-session output. Both were copied to a fresh staging directory and assessed against the same three assertions. The reference passes 3/3 with scores 2, 2, 2. It retains the wager, pursuit, losses, prison refusal and salvation, uses distinct spoken German, and provides scene actions and transitions. Its compression omits much of the original texture. The poor control passes 0/3 with scores 0, 0, 0. It omits the wager and consequences, offers generic exposition and supplies no playable scene action. The pilot checks the criteria manually and does not calibrate the Persona checker. No additional agent session was used.

## Known deviations and decisions

The mandatory budget sets `repeats: 1`. GUIDES REQ10 requires at least three repeats for authoring and reports `REPEATS_TOO_FEW` as FAIL. This is deliberate. No targeted exception is claimed and no finding is suppressed. A definition-only PASS is therefore unavailable under the current contract. The Owner decides whether to approve and merge this design with the documented nonconformance. The mandate authorizes the bounded exploratory execution after that merge. The merge does not change the GUIDES verdict. No session starts before the merge.

The scoped instructions are an evaluation fixture. The source is the 1808 edition, including its original omissions. Token usage and runtime details may be unavailable. Report all additional findings, including any isolation failure or missing evidence. The final evidence PR remains subject to Owner review.
