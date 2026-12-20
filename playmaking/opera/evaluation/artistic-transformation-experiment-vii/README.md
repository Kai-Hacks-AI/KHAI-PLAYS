# Experiment VII · Artistic Transformation

**Status: halted after 2 of 12 pipelines, on a contract defect.** The proposal was merged in #96. The [preparation](preparation.md) froze the sources and Skills, recorded the [decisions](decisions.md), and gave the coordinator. Execution was authorised after the OPERA Opening (#104).

Both `i-g` pipelines ran and were declined. Every delivery failed edition verification because the edition record's format is not explicit between the Editor, Publisher and Flyman. The Owner halted the experiment there. The [findings](findings.md) record what ran, preserved as executed in [`runs/i-g/`](runs/i-g). A Flyman [contract correction](../edition-record-contract/proposal.md) is proposed for Owner review, with a separately identified evaluation to follow under it.

**Question.** Can the refined Editor and Publisher Skills turn a Raw Performance into a polished work that stands on its own as an artistic creation?

> Does the polished work stand on its own as an artistic creation without requiring knowledge of the interaction that produced it?

The pipeline is **Raw Material → Raw Performance → Polished Work**.
- The Raw Performance stays complete, with Human interaction clearly marked.
- The Editor may transform the expression substantially.
- The Publisher judges the work from its audience's perspective.
- The Flyman verifies mechanical traceability and protected speech.

| File | Contents |
| --- | --- |
| [protocol.md](protocol.md) | Roles, pipeline, verification, the Owner's reading, fidelity review and records |
| [sources.md](sources.md) | Three comparable sources from Experiment VI and three previously unseen Performances, with the reasons for each and for every exclusion |
| [decisions.md](decisions.md) | D1–D5, all decided |
| [preparation.md](preparation.md) | What is frozen, the pipeline and reading as prepared, the verification and how to launch |
| [findings.md](findings.md) | The execution halted after `i-g`: what ran, the edition record contract defect and the deviations |

## Design in brief

| | |
| --- | --- |
| **Skills under test** | `khai-editor`, `khai-publisher` and `khai-flyman` exactly as merged in #93 (`8695f8d`), pinned by digest and not changed during the experiment |
| **Sources** | Six. Three are comparable with Experiment VI: `i-g`, `ii-g2` and `iv-d2`. Three are previously unseen: `i-v` (ferry, actual Human), `hz` (wedding, simulated Human, Director validation) and `wm` (*The Window Map*, a new Play, actual Human). See [sources](sources.md). |
| **Pipeline** | Two independent pipelines per source, P1 and P2. Each has a fresh Publisher session that writes the commission from one shared publication brief, and a fresh Editor session. The Publisher reviews, then returns, accepts or declines within the revision limits the commission sets. |
| **Works** | Up to 12 polished works, one last delivery per pipeline. A pipeline that delivers nothing is recorded by name, never dropped. Experiment VI's three E2-final editions of the comparable sources are added to the Owner's blind reading as the earlier baseline. They are read, never re-run. |
| **Owner reading** | Works only, under random labels, before any record, note, colophon or Publisher decision is seen. The key's digest is committed before the reading, and the key is disclosed after the notes are lodged. |
| **Fidelity review** | One fresh Reviewer per source, after the Owner's reading. It works from the Raw Performance, the authored material, the works, their records and the Flyman's results. |
| **Not in scope** | Live presentation, which is unchanged since Experiment VI. No Skill, Director or HACKS change. |

## What is measured

1. **The central question**, for each work, in the Owner's blind reading: does it stand on its own as an artistic creation? Is it publishable as it stands?
2. **Fidelity**, judged and never inferred from similarity:
   - enacted substance, agency, uncertainty, knowledge boundaries and the Pitch;
   - the Human's enacted part, and protected speech;
   - no invention and no silently repaired failure.
3. **The Publisher's judgement**: whether its decisions match the Owner's reading.
4. **Generalisation**: whether the answers for the unseen sources differ from those for the comparable ones.
5. **Change since Experiment VI**, for the comparable sources: the Owner's blind reading of the new works beside the E2-final editions.

**Not measured.** Textual similarity, the size of the editorial delta, word counts and compression ratios are not computed or reported as results. A Flyman PASS is reported as mechanical traceability only, never as evidence of quality or fidelity.

## Boundaries

- All previous evidence is preserved. Experiment VI is read, never modified. Its baseline editions are copied into the reading set under new labels.
- The Skills are not refined during the experiment. A defect found during execution is recorded as a finding, not fixed.
- The six sources are fixed. No new Play or Performance is commissioned for this experiment. *The Last Tölt* is a separate Playwright commission and no part of it.
- Restricted material in the Owner's custody is used only as [D4](decisions.md#d4-the-window-map-promptbook) decides.
