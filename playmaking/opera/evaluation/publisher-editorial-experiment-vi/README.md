# Workshop · Experiment VI · Editorial Presentation

This Workshop prepares Experiment VI to evaluate the Editor as a creative partner. It starts from `957257d` on `repertoire/playmaking.opera` and implements the six-source minimum variant of the [accepted design](../publisher-editorial-presentation/experiment-vi.md) from PR #83.

**Status: prepared and frozen. Not executed.** No Editor, Publisher or Reviewer session has been opened. Execution waits for Owner approval.

## Responsibilities

- **Director:** enactment.
- **Editor:** editorial expression.
- **Publisher:** commission, review and acceptance. The Publisher does not edit.
- **Flyman:** technical delivery.

Each Editor receives the authored material, the active Performance Promptbook, the Pitch and the raw Performance.

## Contents

| Path | What it is |
| --- | --- |
| [protocol.md](protocol.md) | Roles, arms, sessions, runtime, arm M rule, live replay, Publisher round, failure handling, records, verification, review and Owner reading |
| [corpus/](corpus/) | Six frozen sources (`i-g`, `ii-v2`, `ii-g2`, `iii-4.1`, `iv-d2`, `iv-d3`), each with exact messages, neutral rendering and issued Promptbook. [`manifest.json`](corpus/manifest.json) lists every digest and authored blob. [`prepare.py`](corpus/prepare.py) reproduces the files. |
| [commissions/](commissions/) | Captured and live commissions, written by a fresh Publisher session and frozen verbatim, with [provenance](commissions/README.md) |
| [guidance/](guidance/) | The [editor guidance](guidance/editor-guidance.md) for E2 and L, with its [differences from the accepted principles](guidance/README.md) |
| [messages/](messages/) | Exact opening and turn messages for every session type, and the [edition record format](messages/edition-record-format.md) |
| [catalogue.md](catalogue.md) | Pre-registered invariants, editorial opportunities, flags and difficult cases for each source. Never issued to Editors or Publishers. |
| [assessment.md](assessment.md) | Reviewer form with independent dimensions |
| [digests.json](digests.json) | SHA-256 of every frozen file |

## How the Owner’s commission is met

| Requirement | Where |
| --- | --- |
| Six-source minimum variant | [Corpus](protocol.md#corpus): I·G, II·V2, II·G2, III·4.1, IV·D2 and IV·D3, as named in the accepted design |
| All proposed comparison arms, including the Publisher review-and-return cycle | [Arms](protocol.md#arms-and-sessions): R, M, E1, E2, E2·P and L. The optional C and E2b are prepared and await a decision. |
| Human contributions verbatim | Both [commissions](commissions/captured.md#invariants), the [record format](messages/edition-record-format.md), the coordinator’s [Human words check](protocol.md#verification-before-review), and every H item in the [catalogue](catalogue.md) |
| Artistic improvement, fidelity, immersion, overreach and traceability assessed independently | [Assessment rules](assessment.md#rules). Removal of unwanted behaviour is kept from the accepted design as a sixth independent dimension. |
| Quality, not quantity | The [commissions](commissions/captured.md#what-the-edition-is-for) and the [assessment rules](assessment.md#rules) |
| Captured and live kept distinct | Separate [commissions](commissions/live.md), a [live replay](protocol.md#live-replay) without lookahead, and a knowledge-drift check for each released message |
| Authoritative sources and raw Performances preserved | The corpus is derived read-only. No archived file is changed. |

## For Owner approval

1. **Commissions.** Approve the [captured](commissions/captured.md) and [live](commissions/live.md) commissions as frozen. Both were written by a fresh Publisher session from a brief containing no evidence or cases ([provenance](commissions/README.md)).
2. **Guidance changes G1–G9.** The accepted design asks for frozen copies of four principles sections “with no evidence or worked cases”. Some accepted passages name this corpus, for example the answer to difficult cases HC1 and HC2. The issued guidance neutralises those passages and adds the target section that principle 12 points to ([list](guidance/README.md)).
3. **Corpus extraction.**
   - Experiments I and II come from the archival transcripts, because no exact export exists. Unlabelled Performer messages there are recorded as `final_answer`.
   - The navigation after the Performance in `i-g` is kept, as part of the raw record.
   - Each issued Promptbook is the Performer’s exact opening input. For Experiment IV this matches the SHA-256 frozen in that experiment. Every issued Promptbook is byte-identical to its committed archive blob. Promptbooks are read from Git, not from the working tree, so a checkout that converts line endings cannot change them.
4. **Arm M rule.** M filters by phase, drops the `i-g` messages after the Performance, and renders mechanically. It does not normalise speaker labels, because that is not reliably mechanical ([rule](protocol.md#arm-m-rule)).
5. **Optional arms.** Should calibration arm C (6 sessions) and a second independent E2 (6 sessions) be included?
6. **Runtime.** Use the same Codex CLI, `gpt-6.2-sol`, medium reasoning and the room isolation used in Experiments III and IV.
7. **Owner reading load.** 24 blind readings (R, M, E1 and E2-final for six sources). Reading L and the E2 draft is optional.

## Boundaries

This is a Workshop only. It makes no production Skill change and no change to HACKS, the Director workstream or archived Performances. It does no historical migration work and runs no experiment sessions.
