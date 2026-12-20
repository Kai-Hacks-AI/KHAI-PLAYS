# Preparation

This is everything Experiment VII needs before its first session, prepared under the merged [proposal](README.md) and the [decisions](decisions.md). **No experimental session has been launched.** The coordinator starts a real session only with `--launch`, after the Owner approves this preparation.

## What is frozen

[`digests.json`](digests.json) holds the SHA-256 of every frozen file. Every room is staged only from frozen bytes, and the coordinator refuses any file whose digest differs.

| Frozen | Where | How it was checked |
| --- | --- | --- |
| **Skills** | `khai-editor/SKILL.md`, `khai-publisher/SKILL.md` and the Flyman's `references/publication-delivery.md`, read from Git at `8695f8d` (#93) | The digests are taken from the blobs at that revision. `check` also confirms that the working tree still matches them. |
| **Comparable sources** `i-g`, `ii-g2`, `iv-d2` | [`corpus/`](corpus) | Derived with the Flyman's `prepare-sources` at `029e301`, all nine files byte-identical to Experiment VI's frozen corpus |
| **Unseen sources** `i-v`, `hz` | [`corpus/`](corpus) | Derived with `prepare-sources` from the committed archive: `i-v` from the Experiment I voice transcript, `hz` from the Hazel validation session |
| **Unseen source** `wm` | [`corpus/wm/`](corpus/wm) | Derived by the Workshop-local [`extract-window-map.ts`](execution/extract-window-map.ts), because `prepare-sources` does not read this format and the Flyman is not changed. Its 21 messages rebuild the committed street-side transcript byte for byte. The Play is staged from its rehearsal pin `1f13eb9`, which is unchanged at the current base. |
| **Human-turn classification** | [`human-turns.json`](human-turns.json) | The comparable entries are copied unchanged from Experiment VI. The new entries are below, for Owner review. |
| **Brief, agreements, messages, forms** | [`brief.md`](brief.md), [`agreements.json`](agreements.json), [`messages/`](messages), [`forms/`](forms) | Digested |
| **Coordinator and its test** | [`execution/`](execution) | Digested, so the code that runs is the code reviewed |

The frozen Promptbooks are what each Company received:
- for the transcript sources, the archived input;
- for the session sources, the first session input;
- for `wm`, the released Performance Promptbook.

### New Human-turn classification, for Owner review

| Source | Authored close | Human turns |
| --- | --- | --- |
| `i-v` | m04, Neri's answer at the bend | m03 dramatic, before the close. m05 and m08 are operational, after the close (navigation questions about the session). Performer m06, m07, m09 and m10 are operational. |
| `hz` | m16, the telling ends on the celebrant's call | m03, m05, m07, m09, m11, m13 and m15 are all dramatic, before or at the close |
| `wm` | m21, the room closes for the night | All ten Human turns (m02–m20, even) are dramatic. The walker stays in role throughout, and no out-of-role direction is given. |

The classification is never issued to an Editor or Publisher room. It governs only the Flyman's Human-turn statuses, and the Reviewer.

## The pipeline as prepared

Each pipeline has two fresh sessions, run by [`coordinator.ts`](execution/coordinator.ts) with the Experiment VI harness:
- Codex CLI 0.179.0;
- `gpt-6.2-sol`, at medium reasoning;
- the `on-request` approval policy.

| Room | Receives |
| --- | --- |
| **Publisher** | The brief, filled with that source's rendering agreement, and the Publisher Skill and the Flyman reference. Also the Raw Performance, the Promptbook and the Play. Later, each delivery in two steps: the work alone first, then the record, note and Flyman result. |
| **Editor** | The Editor Skill and the Flyman reference, the Publisher's commission, the Raw Performance (as Markdown and as `source.json`), the Promptbook and the Play. Later, the Publisher's concerns, verbatim. |

The steps:
1. The Publisher writes the commission.
2. The Editor delivers the work, the record and the note.
3. The Flyman verifies the delivery.
4. The Publisher records its reading of the work alone.
5. Then the Publisher decides, with the number of returns remaining stated: ACCEPT (with the colophon), RETURN, DECLINE or ESCALATE.
6. Up to two returns follow. A third RETURN is refused and recorded as `return-beyond-limit`.

Every pipeline ends in a `pipeline.json` with one of these outcomes:
- `accepted`, `declined` or `escalated`;
- `failed`, for no commission, no extractable delivery, or a failed session;
- `return-beyond-limit` or `invalid-decision`.

Each record also gives the rounds, the returns used and the last delivery. A completed pipeline is never relaunched.

## Reading and review as prepared

- **`reading`** runs only when all twelve pipelines have a `pipeline.json`. For each source it writes the reading copies under random labels: the last delivered work of P1 and of P2, plus Experiment VI's E2-final for the comparable sources.
  - A copy is the work's bytes alone.
  - The index states only how many pipelines delivered nothing.
  - The key goes outside the repository, and its SHA-256 goes to `reading/reading-key.sha256`, to be committed before the Owner reads. A key is never regenerated.
- **`disclose`** refuses until `reading/owner-notes.md` exists. It publishes the key only if the key matches the committed digest.
- **`reviewer <source>`** refuses until the key is disclosed. It gives one fresh Reviewer the Experiment VII works of that source under new blind labels, each with its commission, record, note and Flyman result, and the [fidelity form](forms/fidelity.md), which includes the Pitch.
  - **For Owner review:** the Reviewer rates only the Experiment VII works. Experiment VI's baselines already have their Experiment VI fidelity assessments, which the results cite.

## Verification of the preparation

| Check | Result |
| --- | --- |
| `node execution/coordinator.ts check` | No problems: every Workshop and Skill digest, the `prepare-sources --check` regeneration and the `wm` derivation |
| `node --test execution/test/coordinator.test.ts` | 8 pass, 0 fail, against the stub; no model session launched |
| Experiment VI and all other earlier evidence | Unchanged: nothing outside this Workshop is in the diff |

The test drives the coordinator end to end against [`stub-codex.mjs`](execution/test/stub-codex.mjs), which launches no model and writes only to a temporary folder. It covers:
- every outcome: accepted after two returns, a refused third return, decline, escalation, no delivery and a crashed session;
- no relaunch;
- room contents by role, including that no restricted Window Map material beyond the Promptbook reaches a room;
- the work-before-record order;
- the reading copies, the key digest and the count of missing deliveries;
- disclosure only after notes;
- the Reviewer waiting for the key.

## To launch, after approval

```sh
node execution/coordinator.ts check
node execution/coordinator.ts pipeline <source> <P1|P2> --launch    # each of the twelve
node execution/coordinator.ts reading                               # commit reading/ with reading-key.sha256 before the Owner reads
node execution/coordinator.ts disclose                              # after reading/owner-notes.md is lodged
node execution/coordinator.ts reviewer <source> --launch            # each of the six
```
