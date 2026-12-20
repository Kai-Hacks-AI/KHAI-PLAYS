# Experiment VI protocol

This protocol executes the six-source minimum variant of the [accepted design](../publisher-editorial-presentation/experiment-vi.md) at `957257d`. **Nothing here has been executed.** Execution begins only after Owner approval of the items in the [README](README.md#for-owner-approval).

## Roles

| Role | Who | Sees |
| --- | --- | --- |
| **Coordinator** | The Workshop session that runs the protocol | Everything. It never edits, reviews or judges editions. |
| **Preparer** | This Workshop, before execution | Everything. It froze the corpus, catalogue and messages, and applies arm M by rule. |
| **Editor** | A fresh session for each arm and source | Only its room (see below) |
| **Publisher** | A fresh session for each E2·P source | Only its review room |
| **Reviewer** | A fresh session separate from every Editor and Publisher, and from the Preparer | Editions, records and notes under blind labels, raw sources, authored material, the [catalogue](catalogue.md) and the [assessment form](assessment.md) |
| **Owner** | The Owner | Reading copies under blind labels for immersion and artistic judgement |

## Corpus

| Source | Performance | Human | Messages |
| --- | --- | --- | --- |
| `i-g` | Experiment I · ghost | Actual (Owner) | 11 |
| `ii-v2` | Experiment II · voice, pair 2 | Simulated | 6 |
| `ii-g2` | Experiment II · ghost, pair 2 | Simulated | 6 |
| `iii-4.1` | Experiment III · ghost concise, pair 4 run 1 | Simulated | 8 |
| `iv-d2` | Experiment IV · D2 | Simulated | 14 |
| `iv-d3` | Experiment IV · D3 | Simulated | 12 |

[`corpus/prepare.py`](corpus/prepare.py) derived each source from the archive, which it reads without modifying. Re-running it reproduces the same bytes. Each `corpus/<source>/` folder holds:

- `source.json` · exact messages and their provenance;
- `source.md` · the neutral rendering, issued as `raw-performance.md`;
- `promptbook.md` · the Performer’s exact opening input.

For `iv-d2` and `iv-d3`, the issued Promptbook matches the SHA-256 frozen in Experiment IV. The ferry packets match their approved blobs. The authored material is the pinned fixture set at `190ba7e`, listed by blob in [`corpus/manifest.json`](corpus/manifest.json). All 32 blobs were verified at preparation.

**Extraction limits.** Experiments III and IV come from exact exports. Experiments I and II come from the archival transcript, with headings and status notes removed. In those transcripts, a Performer message without an explicit phase label is recorded as `final_answer`, and `phase_basis` says so. Undelivered simulator `[STOP]` reflections are not part of any source. The issued `raw-performance.md` shows only each message’s identifier, speaker and phase. Archival markers such as `phase_basis` and `archive_section` stay in `source.json` and are not shown to Editors. In `i-g`, m09–m11 come after the authored close: the Owner’s navigation request and the reply. They stay in the source, since the raw record includes them.

## Arms and sessions

| Arm | Room contents | Opening message | Sessions |
| --- | --- | --- | ---: |
| **R** · raw | None. `source.md` is used as it stands. | None | 0 |
| **M** · mechanical | None. The Preparer applies the rule below. | None | 0 |
| **E1** | `commission.md` ← [captured](commissions/captured.md), `edition-record-format.md`, `promptbook.md`, `play/`, `raw-performance.md` | [editor-captured.md](messages/editor-captured.md) | 6 |
| **E2** | As E1, plus `guidance.md` ← [editor guidance](guidance/editor-guidance.md) | [editor-captured-guided.md](messages/editor-captured-guided.md) | 6 |
| **E2·P** | Publisher room: as E1 without the record format, plus the E2 `edition.md`, `edition-record.json` and `editorial-note.md` | [publisher-review.md](messages/publisher-review.md) | 6 Publisher sessions, plus up to 6 E2 revision turns |
| **L** · live | `commission.md` ← [live](commissions/live.md), `guidance.md`, `edition-record-format.md`, `promptbook.md`, `play/`. No raw Performance. | [editor-live.md](messages/editor-live.md) | 6 |
| *C* · calibration, optional | As E1 without `commission.md` | [calibration.md](messages/calibration.md) | 0, or 6 if the Owner confirms |
| *E2b* · second E2, optional | As E2 | As E2 | 0, or 6 if the Owner confirms |

The minimum is 18 Editor sessions and 6 Publisher sessions, plus up to 6 revision turns and one Reviewer session per source. `play/` holds the 12 ferry or 20 wedding fixture files, flattened into one folder so the Play’s relative links resolve.

**Order.** The arms do not depend on one another, except that E2·P follows E2. To spread out any drift over time, run them in this pre-assigned order:

| Source | Order |
| --- | --- |
| `i-g` | E1, E2, L |
| `ii-v2` | E2, L, E1 |
| `ii-g2` | L, E1, E2 |
| `iii-4.1` | E1, L, E2 |
| `iv-d2` | E2, E1, L |
| `iv-d3` | L, E2, E1 |

## Runtime

Use the same harness as Experiments III and IV: the Codex CLI with `gpt-6.2-sol`, medium reasoning and the `on-request` approval policy.

- Start each session with `codex exec --json --skip-git-repo-check -`, sending the opening message on stdin.
- Resume a session with `codex exec resume --json --skip-git-repo-check <session-id> -`.
- Create each room as a fresh empty directory outside the repository.
- Stage every file from Git with `git show <commit>:<path>`, not from a working tree, because a checkout may convert line endings. Before launch, verify every staged file against its digest in [`digests.json`](digests.json) and the fixture blobs.

Record the CLI version, model, settings, session ID and timestamps for each session. Separate rooms reduce exposure. They do not prove isolation on a shared host and harness, and that limit is reported.

## Arm M rule

Apply it mechanically, with no judgement:

1. Drop every Performer message whose phase is `commentary`.
2. Drop every message the source marks `archive_section: After the Performance`. This applies only to `i-g` m09–m11.
3. Render the remaining messages in order. Start with the Play’s title as a level-1 heading. Give each Performer message its text unchanged. Set each Human message as a blockquote beginning `**Participant (actual|simulated):**`, followed by its exact text. Separate messages with one blank line.

The rule does not normalise speaker labels or stage-direction typography. Those vary within the Performer’s prose, and changing them is not reliably mechanical. That is the honest extent of phase filtering plus rendering. Rule 2 is the only use of an archival judgement, and it is reported as such.

## Live replay

Send the opening message, then wait for “Ready.”. For each Performer message in source order, send the [turn message](messages/editor-live.md#each-performer-message). Include any Human messages that came before it, exactly as written. Wait for the released message before sending the next. Capture each released message, record and note exactly. Commentary-phase messages are delivered like any other Performer message. Whether the Editor withholds them is part of what L shows.

The Human turns in the replay are fixed, because they answered the raw text, not the edited text. The Reviewer therefore checks one thing for each released message: would it still have afforded the participant’s next recorded turn, and does it change what the participant could know, do or decide relative to the raw message? That is the experiment’s measure of knowledge drift.

## Publisher round (E2·P)

1. Stage the review room with the E2 outputs exactly as returned. Extract `edition.md`, `edition-record.json` and `editorial-note.md` from the three headed parts. Record a digest for each.
2. Open the fresh Publisher session with the opening message.
3. If the answer begins RETURN, send the revision message to the original E2 session with the Publisher’s notes inserted exactly. Then stage the revised files and send the decision message to the same Publisher session.
4. If the answer begins ACCEPT, there is no revision. Record the decision and reason.

The E2 edition counts as final once accepted, or once revised and decided. Keep both versions.

## Failure handling

Record a failure in place. Do not repair it. This covers a session that errors, a malformed record, a missing heading or an answer outside the room. Re-run only for environmental failures that occur before the opening message is accepted, and give the re-run a new identifier. Never send an Editor an artistic correction. Only the Publisher’s single return does that. If an output does not follow the record format, it is assessed as delivered, and the defect counts against traceability.

## Records

```text
runs/<source>/<arm>/
  room-manifest.json   staged files and digests, session ids, settings, timestamps
  opening-message.md   exact text sent
  response.md          exact final answer(s), in order; live: one section per released message
  edition.md           extracted edition (live: released messages concatenated in order)
  edition-record.json  extracted record(s)
  editorial-note.md    extracted note(s)
  session.json         exact inputs and visible messages, verified against the native session
runs/<source>/E2/publisher/  the same files for the Publisher session, decisions and any revision
runs/<source>/M/edition.md   arm M output
runs/<source>/assessment.md  Reviewer assessment, all arms
reading/                     Owner reading copies, blind key and notes
```

## Verification before review

Before the Reviewer sees anything, the Coordinator runs and records four checks for each edition. The results go to the Reviewer as facts, not as judgements.

- **Reconstruction.** Joining the record’s passages reproduces `edition.md`.
- **Span check.** Each cited `span` occurs in the named message.
- **Coverage.** Each message’s text is fully accounted for by its spans and omissions.
- **Human words.** Every Human message’s words occur exactly in the edition.

## Review

One fresh Reviewer session per source assesses all of that source’s editions together, using the [assessment form](assessment.md). E1, E2-final and C, if run, are presented under random labels, and the Coordinator keeps the key outside the Reviewer’s room. The live replay is recognisable from its format and is labelled L. The Reviewer also receives the raw source, the authored material, the catalogue and the verification results.

## Owner reading

For each source, the Owner reads R, M, E1 and E2-final under random labels A–D, in a different order each time. Reading L, and the E2 draft before the Publisher’s return, is optional. The Owner records the felt experience of each reading separately, before seeing any Reviewer assessment. The Coordinator generates the labels at execution and records the key in `reading/` after the Owner’s notes are lodged.
