# KAAL / Carbon / Antigravity Orchestration Observations — Run `261215-01`

> **Scope separation:** This record documents execution orchestration, host isolation, instrumentation, and KAAL GUIDES verification behaviour observed during Exploratory BASS Run `261215-01`. It is strictly separate from Playwright artistic, structural, and theatrical-object findings.

---

## 1. Execution Configuration & Owner-Approved Deviations

- **Orchestrator & Worker Model:** Approved design (`setup/protocol.md`) specified `GPT-6.2 Astra / Medium`. `GPT-6.2 Astra` is not available in Google Antigravity (`models.md`). After preflight disclosure, the Owner directed running `Orchestrator (Carbon)` with `invoke_subagent` `Model: "inherit"`, `Workspace: "inherit"`, using a fresh one-shot `eval_author` subagent per session (`enable_write_tools: true`, `enable_mcp_tools: false`, `enable_subagent_tools: false`). Subagent resolved model ID, reasoning budget, backend revision, and token consumption are unexposed by the remote devbox runtime and recorded as `UNKNOWN` / `null`.
- **Authoring Run Order:** Approved PR #49 (`setup/protocol.md`) listed `[bare, agents, script, skill]`. After Checkpoint 1 (`bare`), the Owner explicitly directed executing Slots 2–4 in BASS capability order `["bare", "agents", "skill", "script"]` (Slot 3 = `skill`, Slot 4 = `script`). The override is recorded in `run.json` (`order` and `orderDeviation`).
- **Shared-Host Isolation:** Remote Antigravity VM runs all subagents under OS user `antigravity` (`Workspace: "inherit"` only; `branch`/`share` modes are unsupported). Disposable preflight probes confirmed parent, sibling, repo, token-file, and outbound network reachability at OS-user level. With explicit Owner acceptance, isolation was enforced via sequential single-arm staging at `/tmp/kaal-author-workspace` (only one arm present on disk at a time, then archived and deleted), read-only inputs (`chmod 444` / `a-w`), omission of MCP/subagent/search/browser tools from `eval_author`, identical local/offline instructions, and post-session audit.

---

## 2. Antigravity VM Skill-Resynchronisation Finding & Decontamination Verification

- **Preflight Discovery (`14:09–14:10 UTC`):** Four pre-PR #48 user skills (`khai-playwright`, `khai-director`, `khai-impresario`, `khai-research`) and `.skills-sync-manifest.json` were pre-synced into `/home/antigravity/.gemini/skills/`. Carbon backed them up outside the repository, deleted all four via `delete_skill` and disk cleanup, and verified `0` `khai-*` skills via `list_skills` prior to Slot 1 (`bare`).
- **Continuous Slot 1 (`14:26:28–14:32:48 UTC`):** Slot 1 ran within the same continuous session immediately following decontamination; `khai-*` skills remained absent throughout Slot 1.
- **VM Wake Re-Hydration (`15:09 UTC`):** After a 35-minute idle gap between Checkpoint 1 (`14:34 UTC`) and the Owner's Slot 2 reply (`15:09 UTC`), the Step 0 resume gate (`15:19 UTC`) detected via `list_skills` and disk timestamps (`Dec 15 15:09`) that Antigravity's remote VM automatically re-synced the user's global skills into `/home/antigravity/.gemini/skills/` upon waking from idle.
- **Mitigation & Verification Across Slots 2–4:** Before Slot 2 (`agents`), Carbon re-ran `delete_skill` + filesystem cleanup, verified `0` `khai-*` skills via `list_skills`, and re-verified `0` `khai-*` skills via `list_skills` and `/home/antigravity/.gemini/skills/` inspection before and after Slots 2 (`15:20–15:29`), 3 (`15:30–15:39`), and 4 (`15:40–15:49`). All three slots remained continuously clean.
- **KAAL Methodology Lesson:** Hosted agent VMs that re-sync account-level customizations on idle/resume require an active **pre-slot decontamination check (`list_skills`) immediately before every cell dispatch**, not only at run start, to prevent silent contamination from stale account skills.

---

## 3. Observed `Script` Checker Invocation vs `Skill` Checker Boundary

- **Boundary Verification (`Skill`, Slot 3):** Staged `15` tracked input files (`AGENTS.md`, `source/lenz-1879.txt`, and `13` text files from `fixtures/skill-files.sha256`). Verified `scripts/`, `package.json`, `package-lock.json`, `.gitignore`, and `node_modules/` were absent both before dispatch and after completion (`NON_WORK_FILES=15`).
- **Availability & Observed Execution (`Script`, Slot 4):** Staged `20` tracked input files (`13` text files + `5` package/script files) plus `39` locked npm dependencies (`npm ci --ignore-scripts`, verified via `npm ls --all`, `check-persona.ts` smoke-tested on pilot `faust.md`). Although full turn-by-turn JSONL transcripts were not materialized on disk by the remote host, Antigravity materialized background command log `task-59.log` under `~/.gemini/jetski/brain/ccbafbdb11cadc17a96e5ae025e60e09/.system_generated/tasks/task-59.log` (`15:44 UTC`), preserved verbatim at [script/1/observed-checker-task.txt](script/1/observed-checker-task.txt) (`sha256:1a52106d8b1ca7dcf319875f2ae7b3f6478278f199383756165abfb53f77bb84`). This log directly confirms the `Script` author invoked `check-persona.ts` across all `9` authored Personas (`9/9` passed) and ran `npm test` (`27/27` checker tests passed) inside the session.

---

## 4. Incremental KAAL GUIDES Diagnostic Progression

Instrument: pinned KAAL commit `a59b2d7dcbafbecddf8c7f71d166d4cd850ae6f6` (CLI blob `37715d3ce9b12c932e9c94221ab6d8ad29d2f790`, rules blob `65fd30a2543332531af133d43b8c57992faa91f3`, `@kaihacksai/kaal-shares@0.0.1-rc.0`). Because `kaal-guides` CLI displays `FAIL` diagnostics ahead of `UNKNOWN` diagnostics, both CLI JSON and direct `eval-rules.js` (`judgeEval`) outputs were captured at every checkpoint:

| Stage | Commit | CLI `--definition` & CLI Run | Direct `judgeEval` `fail` | Direct `judgeEval` `unknown` Count & Codes | Artifact |
| --- | --- | --- | --- | ---: | --- |
| Preflight (pre-run) | `208abbd` | `FAIL` (exit `1`), `REPEATS_TOO_FEW` | `REPEATS_TOO_FEW` | `1`: `RUN_MISSING` | `setup/guides-rule-diagnostics.txt` |
| Checkpoint 1 (`bare`) | `c36283c` | `FAIL` (exit `1`), `REPEATS_TOO_FEW` | `REPEATS_TOO_FEW` | `12`: `RUN_INCOMPLETE`, `bare/1/grading.json`, `agents/1` (`grading`, `timing`, `work`), `skill/1` (`grading`, `timing`, `work`), `script/1` (`grading`, `timing`, `work`), `benchmark.json` | [guides-checkpoint-1-bare.txt](guides-checkpoint-1-bare.txt) |
| Checkpoint 2 (`agents`) | `37fb9ac` | `FAIL` (exit `1`), `REPEATS_TOO_FEW` | `REPEATS_TOO_FEW` | `10`: `RUN_INCOMPLETE`, `{bare,agents}/1/grading.json`, `{skill,script}/1` (`grading`, `timing`, `work`), `benchmark.json` | [guides-checkpoint-2-agents.txt](guides-checkpoint-2-agents.txt) |
| Checkpoint 3 (`skill`) | `954b2ac` | `FAIL` (exit `1`), `REPEATS_TOO_FEW` | `REPEATS_TOO_FEW` | `8`: `RUN_INCOMPLETE`, `{bare,agents,skill}/1/grading.json`, `script/1` (`grading`, `timing`, `work`), `benchmark.json` | [guides-checkpoint-3-skill.txt](guides-checkpoint-3-skill.txt) |
| Checkpoint 4 (`script`) | `5a135aa` | `FAIL` (exit `1`), `REPEATS_TOO_FEW` | `REPEATS_TOO_FEW` | `6`: `RUN_INCOMPLETE`, `{bare,agents,skill,script}/1/grading.json`, `benchmark.json` | [guides-checkpoint-4-script.txt](guides-checkpoint-4-script.txt) |
| Phase 5 (structural & masked) | `6ffddf5` + alignment commit | `FAIL` (exit `1`), `REPEATS_TOO_FEW` | `REPEATS_TOO_FEW` | `6`: `RUN_INCOMPLETE`, `{bare,agents,skill,script}/1/grading.json`, `benchmark.json` | [guides-checkpoint-5-structural-and-masked.txt](guides-checkpoint-5-structural-and-masked.txt) |

Across all checkpoints: `0` `RUN_*` failure diagnostics (`RUN_FILE_NAME`, `RUN_SNAPSHOT`, `RUN_DIGEST`, `RUN_COUNTS`, `BINARY_IN_DEFINITION`), confirming clean incremental custody and adherence to GUIDES artifact rules.

---

## 5. Remaining `UNKNOWN`s at Phase 5 Close

1. **Author runtime telemetry (`UNKNOWN` / `null`):** Resolved underlying subagent model ID, reasoning level/effort, backend revision, token consumption, and full turn-by-turn command/tool JSONL transcripts (except Slot 4's materialized background `task-59.log`).
2. **Pre-assessment GUIDES state (`6` `UNKNOWN`s):** `RUN_INCOMPLETE`, the four `<arm>/1/grading.json` files, and `benchmark.json` remain `UNKNOWN` until the Owner-side semantic reader freezes Stage A (`P01`–`P18`) and Stage B (`W1`–`W4`) assessments and the sealed key (`masked/SEAL.txt`) is opened for reconciliation.
3. **Evaluation design boundaries (`evals.json` `expectedUnknown`):** Single exploratory repeat (`kaal.repeats: 1`) leaves within-arm variance and fixed-order position effects unresolved; live production rehearsal / performer outcomes are outside this desk evaluation.
