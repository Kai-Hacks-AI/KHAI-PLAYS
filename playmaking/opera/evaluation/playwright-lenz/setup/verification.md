# Design verification

| Check | Result |
| --- | --- |
| KHAI PLAYS source baseline | Target resolved to PR #48 merge `21d52f4bf76774e78168015ac4f66dde1f70fddd`. The production Persona reference matched the PR #47 evaluated candidate byte for byte. All 13 text and five package files matched the manifests. |
| Source integrity | Wikisource revision 3071239, full narrative page sequence 207–239, three verse blocks, closing sentence and UTF-8 bytes verified. See [provenance](../source/provenance.md). |
| Pilot | Fresh copies of the reference and negative control read against the commission, 4/4 and 0/4. Production checker passed PR #47's three archived pilot Personas. See [assessment](assessment.md). |
| Production package | Node 24.24.0, npm 11.21.3, `npm ci --ignore-scripts`, 27/27 checker tests and typecheck passed. |
| Delivery | 50/50 policy tests passed locally. The PR's Delivery route check is the live verdict. |
| GUIDES definition | [FAIL, exit 1](guides-definition.txt), solely `REPEATS_TOO_FEW`. |
| GUIDES before any run | [FAIL, exit 1](guides-before-run.txt), `REPEATS_TOO_FEW`. The unmodified rules also report `RUN_MISSING` as UNKNOWN. |
| GUIDES checkpoint probe | [FAIL, exit 1](guides-checkpoint-probe.txt), `REPEATS_TOO_FEW`. A disposable Linux copy held the exact snapshot, linked definition, observed digests and one calibration file with synthetic timing at `bare/1/`. The unmodified rules also report `RUN_INCOMPLETE`, `RUN_CELL_MISSING` and `RUN_WORK_MISSING`. The probe contributes zero sessions or grades. |

## Contract and scope decisions

The instrument is KAAL main at `a59b2d7dcbafbecddf8c7f71d166d4cd850ae6f6`. The CLI blob is `37715d3ce9b12c932e9c94221ab6d8ad29d2f790` and the rules blob is `65fd30a2543332531af133d43b8c57992faa91f3`. Both ran from that checkout with published SHARES `0.0.1-rc.0`. Reproduce with Node 24+ and the pinned CLI, running `kaal-guides verify eval <folder> --definition` then `kaal-guides verify eval <folder>`. Observe the nearest enclosing `10-intent/`. Keep exact result output and exit status. GUIDES separately judges consistency of run evidence and structure of the definition. The CLI displays the failing repeat diagnostic ahead of UNKNOWN diagnostics. The [direct rule output](guides-rule-diagnostics.txt) retains both diagnostic sets from the same unmodified instrument.

- [REQ10](https://github.com/Kai-Hacks-AI/KAAL/blob/a59b2d7dcbafbecddf8c7f71d166d4cd850ae6f6/packages/kaal-guides/11-requirements/req10.md) requires at least three repeats for an authoring evaluation. [The Owner's review direction](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/49#pullrequestreview-6352243302) requests one exploratory repeat covering all four BASS arms and accepts the deviation in principle, subject to approval of the amended design. GUIDES records it as FAIL. [REQ19](https://github.com/Kai-Hacks-AI/KAAL/blob/a59b2d7dcbafbecddf8c7f71d166d4cd850ae6f6/packages/kaal-guides/11-requirements/req19.md)'s targeted rehearsal exception is unused.
- KHAI PLAYS supplies a scoped author AGENTS fixture in place of a distributed package AGENTS file. The current Skill folder has no shipped AGENTS file. The Script arm reconstructs the exact Git-tracked package and locked install. Release qualification would require binding run evidence to the exact packed publication artifact and is outside this evaluation.
- The model-agnostic definition holds tasks, pins and rubrics. The budget and operator protocol are pinned separately. The study adds the Owner's explicit isolation gate for shared-host execution. Execution preflight has not run, and the design environment gives no evidence that the author runtime enforces those boundaries.
- The preferred blind second grader is outside the authorised budget. One designated assessor uses masked readings. A run with observable arm clues reports them. The protocol reads and checks work files and runs the trusted checker where applicable, with no production trial.
- The previous Windows `RUN_FILE_NAME` observation is relevant on resume. The pinned rule extracts names using forward slashes. The Linux probe emitted no filename diagnostic. Use a Linux verification environment and preserve any diagnostics encountered on any execution host.
- The npm launcher emitted an `Unknown env config "http-proxy"` warning, with successful install, tests and typecheck. The amended definition retains all four BASS arms and returns the same repeat diagnostic as the original exploratory Faust I evaluation.

## KAAL GUIDES learning point

Tie sampling requirements to the declared evaluation objective and the claims the evidence can support. Allow exploratory discovery to declare a bounded budget and report observations with their limits. An evaluation of repeatability needs repeat observations, and formal qualification can require its own evidence threshold. Keep the chosen sample, evidence provenance, definition pins, diagnostics and Owner acceptance visible for all designs. This run's four observations can identify questions worth pursuing. They provide no estimate of within-arm variation or qualification evidence.

Owner decisions pending are approval of the amended design and its repeat deviation, merge of this PR, and explicit acceptance if preflight finds instruction-based shared-host isolation. The Owner designates the semantic reader. The authorised allocation includes no additional grading agents. Authoring quota used at design time is zero.
