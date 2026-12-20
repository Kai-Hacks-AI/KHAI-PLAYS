# Workshop · Experiment VI · Editorial Presentation

This Workshop prepares Experiment VI to evaluate the Editor as a creative partner. It started from `957257d` on `repertoire/playmaking.opera` and is synchronised with the current repertoire tip. It implements the six-source minimum variant of the [accepted design](../publisher-editorial-presentation/experiment-vi.md) from PR #83.

**Status: corrected after the Owner’s review, frozen again and not executed.** No Editor, Publisher or Reviewer session has been opened. The corrected preparation is returned for Owner re-review before execution.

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
| [human-turns.json](human-turns.json) | Every Human message classified as dramatic or operational, and as before or after the authored close. For the coordinator and the Reviewer only. |
| [tools/verify.py](tools/verify.py) | Coordinator tooling: arm M rendering, live assembly, captured and live verification, and a self-test |
| [assessment.md](assessment.md) | Reviewer form with independent dimensions |
| [digests.json](digests.json) | SHA-256 of every frozen file |

## How the Owner’s commission is met

| Requirement | Where |
| --- | --- |
| Six-source minimum variant | [Corpus](protocol.md#corpus): I·G, II·V2, II·G2, III·4.1, IV·D2 and IV·D3, as named in the accepted design |
| All proposed comparison arms, including the Publisher review-and-return cycle | [Arms](protocol.md#arms-and-sessions): R, M, E1, E2, E2·P and L. The Owner omitted the optional C and E2b. |
| Human contributions verbatim | Both [commissions](commissions/captured.md#invariants), the [record format](messages/edition-record-format.md), the [Human turn classification](protocol.md#corpus), the coordinator’s [Human turn checks](protocol.md#verification-before-review), and every H item in the [catalogue](catalogue.md) |
| Artistic improvement, fidelity, immersion, overreach and traceability assessed independently | [Assessment rules](assessment.md#rules). Removal of unwanted behaviour is kept from the accepted design as a sixth independent dimension. |
| Quality, not quantity | The [commissions](commissions/captured.md#what-the-edition-is-for) and the [assessment rules](assessment.md#rules) |
| Captured and live kept distinct | Separate [commissions](commissions/live.md), a [live replay](protocol.md#live-replay) without lookahead and assembled with the unchanged Human turns, and a knowledge-drift check for each released message |
| Authoritative sources and raw Performances preserved | The corpus is derived read-only. No archived file is changed. |

## Owner disposition

The Owner reviewed PR #84 on 2026-12-20.

**Accepted:**

- the captured and live commissions;
- guidance changes G1–G9, including the target section (G6);
- the corpus extraction limitations;
- the mechanical baseline;
- the proposed runtime.

**Scope:**

- Use the six-source minimum with R, M, E1, E2, E2·P and L.
- Omit the optional C and E2b for now. The calibration message is kept and marked as not issued.
- Keep the 24 blind readings (R, M, E1 and E2-final for six sources) for Owner assessment.

**Corrections required before execution, and what changed:**

1. **Human participation versus operational conversation.**
   - The Preparer classifies every Human message in [`human-turns.json`](human-turns.json):
     - `ii-v2` m05, `iii-4.1` m07, `iv-d2` m13 and `iv-d3` m11 are dramatic turns after the authored close;
     - `i-g` m09 is operational, with m10 and m11 as its replies.
   - A fresh Publisher session revised both [commissions](commissions/README.md#revision-after-owner-review). Dramatic Human turns are verbatim, including after the close. Operational conversation may be omitted traceably. Ending at the close is an explicit, flagged *extent decision* and never a silent loss.
   - The [record format](messages/edition-record-format.md) adds `extent` and an omission `kind`.
   - The [catalogue](catalogue.md) adds Q items and the position of each H item.
   - The [verification](protocol.md#verification-before-review) assigns each Human turn a pass status (`verbatim`, `excluded-by-declared-extent` or `omitted-as-operational`). Anything else fails.
2. **Live assembly.**
   - The coordinator assembles the live edition from the unchanged Human turns, interleaved in source order with the released Performer messages ([protocol](protocol.md#live-replay)).
   - Each Editor record covers only its own Performer message.
   - The coordinator verifies each Human turn’s wording and position.
   - Assessment and Owner reading of L use the combined edition.

**Verification tooling.** [`tools/verify.py`](tools/verify.py) turns these checks into code and also renders arm M. `python -I tools/verify.py selftest` passes on all six sources. It confirms three things:

- identity editions pass;
- a reworded post-close Human turn fails, and so do a dramatic turn listed as an omission, an extent exclusion without a flag, an undeclared operational loss and a displaced Human turn in the live assembly;
- a flagged extent exclusion and a declared operational omission pass.

**For Owner re-review:** the revised commissions, the classification in `human-turns.json`, and the corrected record format, protocol and verification.

## Boundaries

This is a Workshop only. It makes no production Skill change and no change to HACKS, the Director workstream or archived Performances. It does no historical migration work and runs no experiment sessions.
