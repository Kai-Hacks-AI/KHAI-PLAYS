# Design verification

| Check | Result |
| --- | --- |
| KHAI PLAYS source baseline | Target resolved to PR #48 merge `21d52f4bf76774e78168015ac4f66dde1f70fddd`. The production Persona reference matched the PR #47 evaluated candidate byte for byte. All 13 text and five package files matched the manifests. |
| Source integrity | Wikisource revision 3071239, full narrative page sequence 207–239, three verse blocks, closing sentence and UTF-8 bytes verified. See [provenance](../source/provenance.md). |
| Pilot | Fresh copies of the reference and negative control read against the commission, 4/4 and 0/4. Production checker passed PR #47's three archived pilot Personas. See [assessment](assessment.md). |
| Production package | Node 24.24.0, npm 11.21.3, `npm ci --ignore-scripts`, 27/27 checker tests and typecheck passed. |
| Delivery | 50/50 policy tests passed locally. The PR's Delivery route check is the live verdict. |
| GUIDES definition | [PASS, exit 0](guides-definition.txt), zero diagnostics. |
| GUIDES before any run | [UNKNOWN, exit 2](guides-before-run.txt), `RUN_MISSING`. |
| GUIDES checkpoint probe | [UNKNOWN, exit 2](guides-checkpoint-probe.txt). A disposable Linux copy held the exact snapshot, linked definition, observed digests and one calibration file with synthetic timing. Incomplete-run, missing-cell and missing-work diagnostics were preserved. The probe contributes zero sessions or grades. |

## Contract and scope decisions

The instrument is KAAL main at `a59b2d7dcbafbecddf8c7f71d166d4cd850ae6f6`. The CLI blob is `37715d3ce9b12c932e9c94221ab6d8ad29d2f790` and the rules blob is `65fd30a2543332531af133d43b8c57992faa91f3`. Both ran from that checkout with published SHARES `0.0.1-rc.0`. Reproduce with Node 24+ and the pinned CLI, running `kaal-guides verify eval <folder> --definition` then `kaal-guides verify eval <folder>`. Observe the nearest enclosing `10-intent/`. Keep exact result output and exit status; GUIDES separately judges consistency of run evidence and structure of the definition.

- [REQ10](https://github.com/Kai-Hacks-AI/KAAL/blob/a59b2d7dcbafbecddf8c7f71d166d4cd850ae6f6/packages/kaal-guides/11-requirements/req10.md) applies. This is full BASS with three repeats. [REQ19](https://github.com/Kai-Hacks-AI/KAAL/blob/a59b2d7dcbafbecddf8c7f71d166d4cd850ae6f6/packages/kaal-guides/11-requirements/req19.md)'s targeted rehearsal exception is unused.
- KHAI PLAYS supplies a scoped author AGENTS fixture in place of a distributed package AGENTS file. The current Skill folder has no shipped AGENTS file. The Script arm reconstructs the exact Git-tracked package and locked install. Release qualification would require binding run evidence to the exact packed publication artifact and is outside this evaluation.
- The model-agnostic definition holds tasks, pins and rubrics. The budget and operator protocol are pinned separately. The study adds the Owner's explicit isolation gate for shared-host execution. Execution preflight has not run, and the design environment gives no evidence that the author runtime enforces those boundaries.
- The preferred blind second grader is outside the authorised budget. One designated assessor uses masked readings. A run with observable arm clues reports them. The protocol reads and checks work files and runs the trusted checker where applicable, with no production trial.
- The previous Windows `RUN_FILE_NAME` observation is relevant on resume. The pinned rule extracts names using forward slashes. The Linux probe emitted no filename diagnostic. Use a Linux verification environment and preserve any diagnostics encountered on any execution host.
- The npm launcher emitted an `Unknown env config "http-proxy"` warning, with successful install, tests and typecheck. The prior exploratory A/B `ARMS_BASS` failure and the original Faust I `REPEATS_TOO_FEW` deviation do not recur here.

Owner decisions pending are review and merge of this PR, and explicit acceptance only if preflight finds instruction-based shared-host isolation. The Owner designates the semantic reader; the authorised allocation includes no additional grading agents. Authoring quota used at design time is zero.
