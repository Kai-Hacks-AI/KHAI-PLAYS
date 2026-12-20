# Preparation

This is everything Experiment VII needs before its first session, prepared under the merged [proposal](README.md) and the [decisions](decisions.md). **No experimental session has been launched.** The coordinator starts a real session only with `--launch`, after the Owner approves this preparation.

## What is frozen

[`digests.json`](digests.json) holds the SHA-256 of every frozen file. Every room is staged only from frozen bytes, and the coordinator refuses any file whose digest differs.

Every `pipeline` and `reviewer` launch first checks the whole freeze, not only the optional `check` command:
- `digests.json` must be the committed file;
- every frozen file must match it;
- the pinned Flyman must be verified;
- the corpus must regenerate.

The launch refuses on any problem. Each run records the SHA-256 of the freeze it was launched under.

| Frozen | Where | How it was checked |
| --- | --- | --- |
| **Skills** | `khai-editor/SKILL.md`, `khai-publisher/SKILL.md` and the Flyman's `references/publication-delivery.md`, read from Git at `8695f8d` (#93) | The digests are taken from the blobs at that revision. `check` also confirms that the working tree still matches them. |
| **Comparable sources** `i-g`, `ii-g2`, `iv-d2` | [`corpus/`](corpus) | Derived with the Flyman's `prepare-sources` at `029e301`, all nine files byte-identical to Experiment VI's frozen corpus |
| **Unseen sources** `i-v`, `hz` | [`corpus/`](corpus) | Derived with `prepare-sources` from the committed archive: `i-v` from the Experiment I voice transcript, `hz` from the Hazel validation session |
| **Unseen source** `wm` | [`corpus/wm/`](corpus/wm) | Derived by the Workshop-local [`extract-window-map.ts`](execution/extract-window-map.ts), because `prepare-sources` does not read this format and the Flyman is not changed. Its 21 messages rebuild the committed street-side transcript byte for byte. The Play is staged from its rehearsal pin `1f13eb9`, which is unchanged at the current base. |
| **Human-turn classification** | [`human-turns.json`](human-turns.json) | The comparable entries are copied unchanged from Experiment VI. The new entries are below, for Owner review. |
| **Brief, agreements, messages, forms** | [`brief.md`](brief.md), [`agreements.json`](agreements.json), [`messages/`](messages), [`forms/`](forms) | Digested |
| **Flyman execution code** | The Flyman's scripts, `package.json` and `package-lock.json` at `8695f8d`, and the installed files of its one dependency, `@kaihacksai/kaal-shares` 0.0.1-rc.0, the version and integrity the lock records | Every Flyman run, including source preparation, the `wm` derivation and edition verification, uses a private copy assembled from these bytes and verified file by file. The working-tree Flyman is never executed. |
| **Experiment VI baselines** | The E2-final work of `i-g`, `ii-g2` and `iv-d2`: `E2/revised/edition.md` where it exists, else `E2/edition.md` | Digested, and verified again when the reading copies are written |
| **Coordinator and its test** | [`execution/`](execution) | Digested, so the code that runs is the code reviewed |

The frozen Promptbooks are what each Company received:
- for the transcript sources, the archived input;
- for the session sources, the first session input;
- for `wm`, the released Performance Promptbook.

### New Human-turn classification, for Owner review

| Source | Authored close | Human turns |
| --- | --- | --- |
| `i-v` | m04, Neri's answer at the bend | m03 dramatic, before the close. m05 and m08 are operational, after the close (navigation questions about the session). Performer m06, m07, m09 and m10 are operational. |
| `hz` | m14, the celebrant's call: "Please stay seated. We're ready to begin." | m03, m05, m07, m09, m11 and m13 are dramatic, before the close. m15 is dramatic, after the close: the guest's enacted turn to the window. Performer m16 follows it, after the close, and is not operational. The raw source keeps every message, and the treatment of m15 and m16 is left to the Editor's declared extent. This follows `iv-d2`'s m13 and m14 in Experiment VI. |
| `wm` | m21, the room closes for the night | All ten Human turns (m02–m20, even) are dramatic. The walker stays in role throughout, and no out-of-role direction is given. |

The classification is never issued to an Editor or Publisher room. It governs only the Flyman's Human-turn statuses, and the Reviewer.

## The pipeline as prepared

Each pipeline has two fresh sessions, run by [`coordinator.ts`](execution/coordinator.ts) with the Experiment VI harness:
- Codex CLI 0.179.0;
- `gpt-6.2-sol`, at medium reasoning;
- the `on-request` approval policy.

No current default decides these settings:
- The coordinator refuses to start unless `codex --version` is 0.179.0.
- Every new and every resumed session is given `-m gpt-6.2-sol -c model_reasoning_effort="medium" -c approval_policy="on-request"`.
- After every turn, the coordinator reads the session's native record and records the model, reasoning effort and approval policy of each of its turns.
- Any deviation, or a missing native record, is written on the turn and stops the run as `failed`, with the deviation as its reason.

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
- `failed`, for no commission, no extractable delivery, a failed session, or a settings deviation;
- `interrupted`, for a run whose coordinator stopped before it concluded;
- `return-beyond-limit` or `invalid-decision`.

Each record also gives the rounds, the returns used and the last delivery.

**No pipeline is ever run twice.**
- Before its first session, a pipeline is claimed by creating `started.json` exclusively. A second or concurrent launch finds the claim and refuses.
- Progress and both session records are written after every step.
- A pipeline that was started but never concluded is not relaunched. `close <source> <P>` records it as `interrupted`, a failure, with its evidence and its last delivery. It refuses while the process that started the run is still alive. A last delivery that had not yet been verified is verified when closing, and this is marked.
- The Reviewer session follows the same rule, with `close-review <source>`.

## Reading and review as prepared

- **`reading`** runs only when all twelve pipelines have a `pipeline.json`. For each source it writes the reading copies under random labels: the last delivered work of P1 and of P2, plus Experiment VI's E2-final for the comparable sources.
  - A copy is the work's bytes alone.
  - The index states only how many pipelines delivered nothing.
  - The key carries a 256-bit random nonce beside the label assignment. Without the nonce, the digest would hide too little: with every delivery present there are only 6³ × 2³ = 1,728 possible assignments, which could be tried one by one against the digest.
  - The key goes outside the repository, and its SHA-256 goes to `reading/reading-key.sha256`, to be committed before the Owner reads. A key is never regenerated.
- **`disclose`** refuses unless the Owner's notes are lodged:
  - `reading/owner-notes.md` is committed, in a later commit that descends from the commit that added the digest;
  - neither file differs from what was committed.

  It then publishes the key, nonce included, only if the key matches the digest as it was first committed, before the reading. If the digest file was committed again later, as a replacement, the key stays closed.
- **`reviewer <source>`** refuses until the key is disclosed. It gives one fresh Reviewer the Experiment VII works of that source under new blind labels, each with its commission, record, note and Flyman result, and the [fidelity form](forms/fidelity.md), which includes the Pitch.
  - **For Owner review:** the Reviewer rates only the Experiment VII works. Experiment VI's baselines already have their Experiment VI fidelity assessments, which the results cite.

## Verification of the preparation

| Check | Result |
| --- | --- |
| `node execution/coordinator.ts check` | No problems: 38 Workshop files, 3 Skill files, 12 Flyman files, 22 dependency files and 3 baselines. The pinned Flyman's `prepare-sources --check` regeneration and `wm` derivation also pass. |
| `node --test execution/test/coordinator.test.ts` | 12 pass, 0 fail, against the stub; no model session launched |
| Experiment VI and all other earlier evidence | Unchanged: nothing outside this Workshop is in the diff |

The test drives the coordinator end to end against [`stub-codex.mjs`](execution/test/stub-codex.mjs), which launches no model and writes only to a temporary folder. It covers:
- every outcome: accepted after two returns, a refused third return, decline, escalation, no delivery and a crashed session;
- the pinned settings on new and resumed turns, read back from the native record, and a deviating model that stops its pipeline;
- a concurrent second launch that runs nothing;
- a live starter that blocks closing;
- a coordinator killed mid-pipeline: never relaunched, then closed as `interrupted` with its verified last delivery, which is read;
- the same for an interrupted Reviewer;
- no relaunch;
- room contents by role, including that no restricted Window Map material beyond the Promptbook reaches a room;
- the work-before-record order;
- the reading copies, the key's nonce and digest, and the count of missing deliveries;
- disclosure only after the digest and then the notes are committed: refused before the digest commit, before the notes, and with uncommitted notes;
- a replacement key and digest committed after the original are refused, and so is a replaced key checked against the original digest;
- the Reviewer waiting for the key.

## To launch, after approval

```sh
node execution/coordinator.ts check
node execution/coordinator.ts pipeline <source> <P1|P2> --launch    # each of the twelve; each checks the committed freeze first
node execution/coordinator.ts close <source> <P1|P2>                # only for a pipeline that was interrupted
node execution/coordinator.ts reading                               # then commit reading/, with reading-key.sha256, before the Owner reads
node execution/coordinator.ts disclose                              # after the Owner's notes are committed in reading/owner-notes.md
node execution/coordinator.ts reviewer <source> --launch            # each of the six
node execution/coordinator.ts close-review <source>                 # only for a Reviewer session that was interrupted
```
