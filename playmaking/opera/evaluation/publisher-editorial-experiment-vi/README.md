# Workshop · Experiment VI · Editorial Presentation

This Workshop prepares Experiment VI to evaluate the Editor as a creative partner. It started from `957257d` on `repertoire/playmaking.opera` and is synchronised with the current repertoire tip. It implements the six-source minimum variant of the [accepted design](../publisher-editorial-presentation/experiment-vi.md) from PR #83.

**Status: re-reviewed. The editorial corrections are accepted, and the tooling has moved to the Flyman. Frozen again and not executed.** No Editor, Publisher or Reviewer session has been opened. Returned for Owner review before execution.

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
| [corpus/](corpus/) | Six frozen sources (`i-g`, `ii-v2`, `ii-g2`, `iii-4.1`, `iv-d2`, `iv-d3`), each with exact messages, neutral rendering and issued Promptbook. [`manifest.json`](corpus/manifest.json) lists every digest and authored blob. [`sources.json`](corpus/sources.json) configures the Flyman’s source preparation, which regenerates every file byte-identically ([record](corpus/regeneration.json)). |
| [commissions/](commissions/) | Captured and live commissions, written by a fresh Publisher session and frozen verbatim, with [provenance](commissions/README.md) |
| [guidance/](guidance/) | The [editor guidance](guidance/editor-guidance.md) for E2 and L, with its [differences from the accepted principles](guidance/README.md) |
| [messages/](messages/) | Exact opening and turn messages for every session type, and the [edition record format](messages/edition-record-format.md) |
| [catalogue.md](catalogue.md) | Pre-registered invariants, editorial opportunities, flags and difficult cases for each source. Never issued to Editors or Publishers. |
| [human-turns.json](human-turns.json) | Every Human message classified as dramatic or operational, and as before or after the authored close. For the coordinator and the Reviewer only. |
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

**Owner re-review (2026-12-20).** The two editorial corrections are accepted. One architectural correction followed: Python is not wanted in OPERA tooling.

- **Migration.** Corpus preparation, mechanical rendering, live assembly and deterministic verification are Flyman capabilities.
  - They now live as TypeScript on Node.js 24 in [`skills/khai-flyman/scripts/`](../../skills/khai-flyman/), with their tests, strict type checking and a narrow Skill extension, [publication delivery](../../skills/khai-flyman/references/publication-delivery.md).
  - Each command reports one KAAL SHARES result line.
  - `corpus/prepare.py` and `tools/verify.py` are removed, along with their Python runtime assumptions.
- **Workshop inputs.** The Workshop keeps only the experiment’s inputs:
  - the sources configuration [`corpus/sources.json`](corpus/sources.json);
  - the classification in [`human-turns.json`](human-turns.json);
  - the protocol, catalogue, commissions and messages.

  They are passed to the scripts by path ([invocations](protocol.md#flyman-tooling)).
- **Regeneration.** All 19 frozen corpus files regenerate byte-identically from the committed archive at the pinned revision: six sources with three files each, plus the manifest. The [check result](corpus/regeneration.json) is PASS, and none of the frozen data changed. A [`.gitattributes`](corpus/.gitattributes) rule makes Git check the corpus out byte-for-byte, so the check also passes on a fresh Windows checkout. This was confirmed in a fresh worktree on this host.
- **Human wording.** Human wording is now checked against its *attributed source span*. Every passage that cites a Human message must carry each cited span’s words, and those spans must cover the whole message. Human words found elsewhere in the edition no longer count, and a test shows the earlier check would have been fooled.
- **Tests.**
  - `npm test` runs 36 synthetic tests, including the five regressions from the Owner-side review, and 2 corpus suites. The corpus suites are skipped unless the corpus paths are given.
  - With this corpus they run byte-identical regeneration and every earlier verification case, positive and negative, on each of the six sources: 44 pass.
  - `npm run typecheck` passes under `--strict --erasableSyntaxOnly`.
- **Validity.**
  - The Skill passes the Agent Skills validator and all seven KAAL GUIDES rules when the rule suite is run directly.
  - The packaged `kaal-guides verify skill` wrapper returns ERROR on this Windows host, even for the unchanged Skill. Its own self-check also fails there, and the consumer is documented as tested on Linux.

## Boundaries

This is a Workshop. By the Owner’s re-review, its only Skill change is the Flyman ownership of the publication tooling. There is no Editor, Publisher, Director or HACKS change, and no change to the Director workstream or archived Performances. It does no historical migration work and runs no experiment sessions.
