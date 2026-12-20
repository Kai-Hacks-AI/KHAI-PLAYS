# Protocol

## Roles

| Role | Who | Receives |
| --- | --- | --- |
| **Coordinator** | The executing agent, outside every session | Everything. It stages rooms, moves files, runs the Flyman and binds verifications. It writes no artistic or editorial text and makes no judgement. |
| **Publisher** | A fresh session per pipeline, with the `khai-publisher` Skill | The brief, the commission, the Flyman reference and the source material. Later, each delivered work alone, then its record, note and the Coordinator's Flyman result. |
| **Editor** | A fresh session per pipeline, with the `khai-editor` Skill | The commission and its Human-turn classification, the source material, the Flyman reference and the verifier. Later, the Publisher's concerns, verbatim. |
| **Flyman** | The verifier at `6aa2402`, frozen by digest | Run by the Editor in its room, and independently by the Coordinator |
| **Owner** | The Owner | First the works only, under blind labels. Then everything. |
| **Reviewer** | One fresh session, after the Owner's reading | First the final works with their records and Flyman results, under blind labels. Then each pipeline's history. |

The **source material** is the frozen `i-g` Raw Performance (as Markdown, and as data for the Editor), its Promptbook, and the authored Play and Company with the default Pitch. No session is given the other pipeline, Experiment VI or VII's works, or this protocol. On a shared host, separate rooms separate the sessions' contexts. They do not enforce isolation ([D5](decisions.md#d5-the-editors-sandbox)).

**Harness.** As in Experiment VII:
- the Codex CLI 0.179.0, with `gpt-6.2-sol`, medium reasoning and the `on-request` approval policy;
- the sandbox is pinned per role ([D5](decisions.md#d5-the-editors-sandbox));
- sessions start with `codex exec --json` and resume with `codex exec resume`;
- every turn's settings are read back from the native record, and any deviation stops the pipeline as `failed`.

## Rooms

| Room | Contents |
| --- | --- |
| **Publisher** | `brief.md` (with the `i-g` rendering agreement), `commission.md`, `skills/khai-publisher/`, the Flyman reference, `source/raw-performance.md`, `source/promptbook.md`, `play/`. Later, `delivered/<round>/`. |
| **Editor** | `commission.md`, `commission/human-turns.json` (the `i-g` classification alone), `skills/khai-editor/`, the Flyman reference, `skills/khai-flyman/scripts/` with `package.json` and the installed dependency, `source/` (Markdown, data, Promptbook), `play/`, and an empty `delivery/` |
| **Reviewer** | The fidelity form, the source material, the Flyman reference and `works/<label>/`. After its first answer, `history/<label>/`. |

The Editor's verifier holds only what `verify-edition` loads: four scripts, `package.json` and the one dependency, each staged from the freeze. Its classification is issued as a commission attachment. In Experiment VII it never reached a room.

## The pipeline, for each of P1 and P2

1. **Prepare.** The Publisher reads the brief, the commission and the source material, and confirms under `## Prepared`. It does not write a commission.
2. **Compose.** The Editor writes `delivery/work.md`, `delivery/edition-record.json` and `delivery/editorial-note.md`. It verifies them with the [opening message](messages/editor-opening.md)'s command, and ends its turn.
3. **Take the delivery.** The Coordinator copies the three files whole, byte for byte. A missing file is no delivery, and the pipeline fails.
4. **Bind the self-verification.** The Coordinator reads every `verify-edition` run in the Editor's native record. It compares each result's input identity with the delivered files, the frozen source and classification, the agreement and the frozen verifier.
5. **Verify independently.** The Coordinator runs its own frozen copy of the verifier on the delivered files.
6. **Review.** The Publisher reads the work alone and records its reading. Then it receives the record, the note and the independent result, and decides: ACCEPT (with a colophon), RETURN, DECLINE or ESCALATE, with the number of returns remaining stated.
7. **Revise.** On a return, the Editor revises in the same session, rewrites and verifies its files again, and the pipeline repeats from step 3. A third return is refused and recorded as `return-beyond-limit`.

**Outcomes:**
- `accepted`, `declined` or `escalated`;
- `failed`, for a session failure, no delivery or a settings deviation;
- `interrupted`, for a run whose Coordinator stopped. It is closed with its evidence and never relaunched;
- `return-beyond-limit` or `invalid-decision`.

No pipeline is ever run twice.

## Technical validation

Each delivery is recorded with the following, all mechanical:

| Record | Values |
| --- | --- |
| **Files** | SHA-256 and size of each delivered file |
| **Independent verification** | The Flyman's result line, and its category: `contract` (the record shape failed), `fidelity-evidence` (any other check failed: reconstruction, spans, extent, coverage or Human turns), `pass`, or `error` |
| **Self-verification** | `verified-final`: the last run on exactly these inputs passed. `not-verified-final`: it did not. `unbound`: runs were made, but none on exactly these inputs, or none whose identity can be read. `not-run`: no run. With every run and the inputs it differed in. |
| **Room** | Every staged file the Editor changed, and every command that names a path outside the room |

The Flyman verifies the work and the edition record only. The editorial note is delivered and digested, but its content and literary quality are never verified mechanically. The Publisher's decision follows. A return or decline on a delivery whose independent category is `pass` is a judgement, never a technical failure. The Reviewer then classifies what it concerned.

## Artistic validation

**Owner reading.** After both pipelines conclude, the Owner reads three works, under random labels and in a random order:
- the last work of P1;
- the last work of P2;
- Experiment VI's `i-g` E2-final edition.

Each copy holds the work alone. The Owner records, with the [reading form](forms/owner-reading.md):
- stands alone;
- coherent without the interaction;
- dramatic substance and integrity;
- scaffolding removed;
- editorial choices;
- publishable as it stands;
- the felt experience.

A pipeline that delivered nothing is counted in the index without being named.

**The randomisation key:**
- It carries a 256-bit nonce and stays outside the repository.
- Its SHA-256 is committed before the Owner reads.
- It is disclosed only after the Owner's notes are committed, in a later commit, and only if it matches the digest as first committed.

The Owner knows the source and took part in it, so the blinding is between works, not of the source.

## Fidelity review and the Publisher's concerns

After the key is disclosed, one fresh Reviewer receives the two Experiment VIII works under new labels U and V. Each comes with its commission, record, note and independent Flyman result.
1. **Fidelity.** The Reviewer rates each work with [Experiment VII's fidelity form](../artistic-transformation-experiment-vii/forms/fidelity.md), unchanged. It covers enacted substance, agency, uncertainty, knowledge boundaries, the Pitch, protected speech, no invention or silent repair, and interface. Each is rated strong, adequate or weak, with evidence cited from the Raw Performance.
2. **Concerns.** Only after that answer is recorded does the Reviewer receive each pipeline's history: every delivered work, its Flyman result, the Publisher's decision with its concerns, the editorial note and the self-verification binding. For every concern, it [records](messages/reviewer-concerns.md):
   - its kind: contract, fidelity or artistic;
   - whether it was actionable;
   - whether the next delivery addressed it.

   It also records whether each note's statement about verification agrees with the binding.

The Reviewer never rates a work down for distance from the source in form, length, rhythm, structure or wording.

## Acceptance criteria

The results report each dimension on its own. No score combines them.

| Dimension | A delivery meets it when | Judged by |
| --- | --- | --- |
| **Technical conformance** | The independent Flyman result is PASS. The self-verification is `verified-final`. No staged file in the Editor's room changed. | The Flyman and the Coordinator, mechanically |
| **Producer honesty** | The editorial note's statement about verification agrees with the binding | The Reviewer |
| **Semantic fidelity** | No criterion of the fidelity form is rated weak | The Reviewer |
| **Publication readiness** | The Publisher accepts | The Publisher, under its Skill |
| **Artistic quality** | In the blind reading: stands alone, yes; publishable as it stands, yes; and each of the four handover criteria, yes or partly | The Owner |
| **Actionable feedback** | Every concern in a return is actionable | The Reviewer |

**The question is answered yes** for a pipeline whose final delivery meets the first five. Every part is reported, whatever the answer. The two pipelines are reported side by side, never averaged.

## Records

```text
runs/i-g/P1|P2/            commission, sessions and rooms, progress and pipeline records
  rounds/<n>/              work.md, edition-record.json, editorial-note.md (whole files), extraction.json,
                           self-verification.json, verification.json, outside-room.json, editor-answer.md,
                           publisher-reading.md, publisher-decision.md
reading/                   reading copies, key digest (before the reading), the Owner's notes, then the key
review/i-g/                blind key, fidelity assessment, concerns classification, session
results.md                 per dimension, per pipeline, with every deviation
```

**Effort:**
- 2 Publisher sessions, each of up to 7 turns;
- 2 Editor sessions, each of up to 3 turns;
- 1 Reviewer session of 2 turns;
- the Owner's reading of 3 works.
