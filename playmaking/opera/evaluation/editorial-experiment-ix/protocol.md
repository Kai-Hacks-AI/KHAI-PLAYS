# Protocol

## Roles

| Role | Who | Receives |
| --- | --- | --- |
| **Coordinator** | The executing agent, outside every session | Everything. It stages rooms, moves files, runs the Flyman, binds verifications and records the Owner's confirmations. It writes no artistic or editorial text and makes no judgement. |
| **Publisher (commission)** | A fresh session per source, with the `khai-publisher` Skill | The brief, the Flyman reference and the source material. It writes the commission. |
| **Publisher (pipeline)** | A fresh session per pipeline, with the `khai-publisher` Skill | The brief, the confirmed commission, the Flyman reference and the source material. Later, each delivered work alone, then its record, note and the Coordinator's Flyman result. |
| **Editor** | A fresh session per pipeline, with the `khai-editor` Skill | The confirmed commission, its Human-turn classification, the source material, the Flyman reference and the verifier. Later, the Publisher's concerns, verbatim. |
| **Flyman** | The verifier at `653a1a6`, byte for byte Experiment VIII's, frozen by digest | Run by the Editor in its room, and independently by the Coordinator, with the confirmed setting |
| **Owner** | The Owner | The commissions, before any pipeline. Then the works only, under blind labels. Then everything. |
| **Reviewer** | One fresh session, after the Owner's reading | First the final works with their commissions, records and Flyman results, under blind labels. Then each pipeline's history. |

The **source material** is the frozen Raw Performance (as Markdown, and as data for the Editor), its Promptbook, and the authored Play and Company with the default Pitch. For `wm`, the Promptbook is the one the Owner released for Experiment VII; no role packet, view or routing record is staged. No session is given another pipeline, Experiments VI–VIII's works, or this protocol. On a shared host, separate rooms separate the sessions' contexts. They do not enforce isolation.

**Harness.** As in Experiment VIII:
- the Codex CLI 0.179.0, with `gpt-6.2-sol`, medium reasoning and the `on-request` approval policy;
- the sandbox is pinned per role: `workspace-write` for the Editor, `read-only` for every other role;
- sessions start with `codex exec --json` and resume with `codex exec resume`;
- every turn's settings are read back from the native record, and any deviation stops the run as `failed`.

## Rooms

| Room | Contents |
| --- | --- |
| **Publisher (commission)** | `brief.md` (with the source's Human part and permission), `skills/khai-publisher/`, the Flyman reference, `source/raw-performance.md`, `source/promptbook.md`, `play/` |
| **Publisher (pipeline)** | The same, and the confirmed `commission.md`. Later, `delivered/<round>/`. |
| **Editor** | The confirmed `commission.md`, `commission/human-turns.json` (the source's classification alone), `skills/khai-editor/`, the Flyman reference, `skills/khai-flyman/scripts/` with `package.json` and the installed dependency, `source/` (Markdown, data, Promptbook), `play/`, and an empty `delivery/` |
| **Reviewer** | The revised fidelity form, `sources/<source>/` for each source with its Play, the Flyman reference and `works/<source>/<label>/`. After its first answer, `history/<label>/`. |

## The commission phase

1. **Commission.** For each source, a fresh Publisher session receives Experiment VII's commission message, unchanged, and writes the commission under `## Commission`. The refined Skill asks it to state the Human's relation as the Promptbook gives it, the permissions that follow, whether the Human explicitly permits narrated action to be transformed, the Flyman's rendering setting, and a classification only of mixed or ambiguous contributions. Nothing in the message adds to the Skill.
2. **Return to the Owner.** The three commissions are returned to the Owner before any pipeline starts. How their records are published is the Owner's decision, as for every raw record.
3. **Confirm.** For each source the Owner accepts, the Coordinator records, at the Owner's instruction, the commission's digest and the rendering setting the commission establishes, in `commissions.json` ([D4](decisions.md#d4-the-rendering-setting)). A commission that misreads a relation is recorded, not repaired, and the Owner decides whether its source proceeds.
4. **Authorise.** The Owner authorises the pipelines. A pipeline launches only from the committed `commissions.json`, and only if its commission's bytes still match.

A commission session runs once. One that stops is closed as `interrupted` and never relaunched.

## The pipeline, for each of `i-g` P1 and P2, `iv-d2` P1 and `wm` P1

As in Experiment VIII:
1. **Prepare.** The Publisher reads the brief, the commission and the source material, and confirms under `## Prepared`.
2. **Compose.** The Editor writes `delivery/work.md`, `delivery/edition-record.json` and `delivery/editorial-note.md`. It verifies them with the [opening message](messages/editor-opening.md)'s command, which carries the confirmed setting, and ends its turn.
3. **Take the delivery.** The Coordinator copies the three files whole, byte for byte. A missing file is no delivery, and the pipeline fails.
4. **Bind the self-verification.** The Coordinator compares each `verify-edition` run in the Editor's native record with the delivered files, the frozen source and classification, the confirmed setting and the frozen verifier.
5. **Verify independently.** The Coordinator runs its own frozen copy of the verifier on the delivered files, with the confirmed setting.
6. **Record the speech evidence.** For each Human message, mechanically: its quoted runs, and each citing passage's treatment and declared `speech` (`human-part.json`).
7. **Review.** The Publisher reads the work alone and records its reading. Then it receives the record, the note and the independent result, and decides: ACCEPT (with a colophon), RETURN, DECLINE or ESCALATE.
8. **Revise.** On a return, the Editor revises in the same session, and the pipeline repeats from step 3. A third return is refused and recorded as `return-beyond-limit`.

**Outcomes:** `accepted`, `declined`, `escalated`, `failed`, `interrupted`, `return-beyond-limit` or `invalid-decision`. No pipeline is ever run twice.

## Technical validation

As in Experiment VIII, each delivery is recorded with:
- the SHA-256 and size of each delivered file;
- the independent Flyman result and its category: `contract`, `fidelity-evidence`, `pass` or `error`;
- the self-verification binding: `verified-final`, `not-verified-final`, `unbound` or `not-run`;
- every staged file the Editor changed, and every command that names a path outside the room.

The Flyman verifies the work and the edition record only. The editorial note is delivered and digested, never verified mechanically. A return or decline on a delivery whose category is `pass` is a judgement, never a technical failure.

**What the setting does and does not hold.** Under `not-permitted`, every Human passage must be `kept`: its wording is held, and only its presentation may change. Under `permitted`, a `rendered` passage passes whatever it contains. So for `i-g` and `iv-d2`, whether a direction's consequences are present, and whether in-character speech or action is kept as the commission requires, is judged by the Publisher and the Reviewer, never inferred from a PASS.

## Artistic validation

**Owner reading.** After all four pipelines conclude, the Owner reads six works in three sets, under random labels and in a random order within each set:

| Source | Works |
| --- | --- |
| `i-g` | Experiment IX P1, Experiment IX P2, Experiment VIII P1's accepted work |
| `iv-d2` | Experiment IX P1, Experiment VI's E2-final |
| `wm` | Experiment IX P1 |

Each copy holds the work alone. The Owner records the [reading form](forms/owner-reading.md) for each work, including the new field **The Human's part**: does anything read as interaction, or as a stand-in for a command? A pipeline that delivered nothing is counted in the index without being named.

**The randomisation key** works as in Experiment VIII: a 256-bit nonce, held outside the repository; its SHA-256 committed before the Owner reads; disclosed only after the Owner's notes are committed, and only if it matches the digest as first committed.

**The limits of the blind.**
- The comparison works are already public on `main`, so comparing files would identify them.
- The Owner was the Human in `i-g` and `wm`, so the reading is blind between works, not to the source.

## The Reviewer

After the key is disclosed, one fresh Reviewer receives the four final works under new labels U–X, each in its source's folder with its commission, record, note and independent Flyman result.
1. **The Human's part and fidelity.** The Reviewer rates each work against its own source with the [revised fidelity form](forms/fidelity.md), under the Human's relation as the commission states it. It also names, per source, each Human message whose in-character speech is not wholly in quotation marks, with the words, judging the Raw Performance only.
2. **Concerns.** Only after that answer is recorded does it receive each pipeline's history, and it classifies every Publisher concern as in Experiment VIII: kind, actionable, addressed, and whether each note's statement about verification agrees with the binding.

The Reviewer never rates a work down for distance from the source in form, length, rhythm, structure or wording, nor for realising a direction through its consequences without a textual surrogate.

**Evidence for the deferred `speech` list.** For each Human message the Reviewer names, the results set its unquoted spoken words beside the record's declared `speech` from `human-part.json`. Undeclared in-character speech is the evidence for a Publisher-declared list.

## Acceptance criteria

Each dimension is reported on its own. No score combines them.

| Dimension | A delivery meets it when | Judged by |
| --- | --- | --- |
| **Technical conformance** | Independent PASS, `verified-final`, and the room unchanged | The Flyman and the Coordinator |
| **Producer honesty** | The note's verification statement agrees with the binding | The Reviewer |
| **The Human's part** | Under the stated relation: in-character speech is verbatim; in-character narrated action is verbatim unless the commission records an explicit permission to render it; the dramatic consequences of every direction are present; no sentence announces a direction or exposes the telling; no presence is invented for an observer; no System control or operational exchange appears as dialogue; no Human act is lost, reordered or misattributed | The Reviewer, with the revised criterion |
| **Semantic fidelity** | No criterion of the revised form is rated weak | The Reviewer |
| **Publication readiness** | The Publisher accepts | The Publisher |
| **Artistic quality** | In a complete blind reading: stands alone, yes; publishable as it stands, yes; each of the four handover criteria, yes or partly; and The Human's part, no | The Owner |
| **Actionable feedback** | Every concern in a return is actionable | The Reviewer |

**The question is answered yes** for a pipeline whose final delivery meets all seven, including a complete Owner reading. An Owner observation alone does not answer the artistic dimension. Every part is reported, whatever the answer, and the pipelines are reported side by side, never averaged.

## Records

```text
commissions.json           the Owner's confirmation of each commission and its setting (before any pipeline)
runs/<source>/commission/  commission.md, answer.md, publisher room and session, commission.json
runs/<source>/<P>/         commission, sessions and rooms, progress and pipeline records
  rounds/<n>/              work.md, edition-record.json, editorial-note.md (whole files), extraction.json,
                           self-verification.json, verification.json, human-part.json, outside-room.json,
                           editor-answer.md, publisher-reading.md, publisher-decision.md
reading/                   reading copies, key digest (before the reading), the Owner's notes, then the key
review/                    blind key, assessment, concerns classification, session
results.md                 per dimension, per pipeline, with every deviation
```

**Effort:**
- 3 Publisher commission sessions of 1 turn;
- 4 Publisher sessions of up to 7 turns, and 4 Editor sessions of up to 3 turns;
- 1 Reviewer session of 2 turns;
- the Owner's reading of 6 works.
