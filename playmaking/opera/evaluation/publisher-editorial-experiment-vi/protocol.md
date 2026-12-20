# Experiment VI protocol

This protocol executes the six-source minimum variant of the [accepted design](../publisher-editorial-presentation/experiment-vi.md) at `957257d`. **Nothing here has been executed.** The Owner disposition and the corrections it required are recorded in the [README](README.md#owner-disposition). Execution begins only after the Owner approves the corrected preparation.

## Roles

| Role | Who | Sees |
| --- | --- | --- |
| **Coordinator** | The Workshop session that runs the protocol | Everything. It never edits, reviews or judges editions. |
| **Preparer** | This Workshop, before execution | Everything. It froze the corpus, catalogue, Human turn classification, messages and tools. |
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

The Flyman’s [source preparation](../../skills/khai-flyman/references/publication-delivery.md) derives each source from the committed archive at the revision pinned in [`corpus/sources.json`](corpus/sources.json). It reads the archive without modifying it, and its `--check` mode confirms that every frozen file regenerates byte-identically (see [Flyman tooling](#flyman-tooling)). Each `corpus/<source>/` folder holds:

- `source.json` · exact messages and their provenance;
- `source.md` · the neutral rendering, issued as `raw-performance.md`;
- `promptbook.md` · the Performer’s exact opening input.

For `iv-d2` and `iv-d3`, the issued Promptbook matches the SHA-256 frozen in Experiment IV. The ferry packets match their approved blobs. The authored material is the pinned fixture set at `190ba7e`, listed by blob in [`corpus/manifest.json`](corpus/manifest.json). All 32 blobs were verified at preparation.

**Extraction limits.** Experiments III and IV come from exact exports. Experiments I and II come from the archival transcript, with headings and status notes removed. In those transcripts, a Performer message without an explicit phase label is recorded as `final_answer`, and `phase_basis` says so. Undelivered simulator `[STOP]` reflections are not part of any source. The issued `raw-performance.md` shows only each message’s identifier, speaker and phase. Archival markers such as `phase_basis` and `archive_section` stay in `source.json` and are not shown to Editors. In `i-g`, m09–m11 come after the authored close: the Owner’s navigation request and the reply. They stay in the source, since the raw record includes them.

**Human participation and operational conversation.** The Preparer classifies every Human message in [`human-turns.json`](human-turns.json). A message is `dramatic` if it is participation in the Performance, and `operational` if it is conversation outside the Performance about the session. Its position before or after the authored close is also recorded.

| Source | Dramatic Human turns after the authored close | Operational |
| --- | --- | --- |
| `i-g` | None | m09, with replies m10 and m11 |
| `ii-v2` | m05 | None |
| `ii-g2` | None | None |
| `iii-4.1` | m07 | None |
| `iv-d2` | m13 | None |
| `iv-d3` | m11 | None |

Every dramatic Human turn must appear verbatim, including those after the close. A captured edition may leave one out only through a declared and flagged extent decision. Operational conversation may be omitted from a captured edition if it is traceable. The classification is never shown to Editors or Publishers, because applying the distinction is part of what the commissions ask of them.

## Arms and sessions

| Arm | Room contents | Opening message | Sessions |
| --- | --- | --- | ---: |
| **R** · raw | None. `source.md` is used as it stands. | None | 0 |
| **M** · mechanical | None. The coordinator applies the rule below with the Flyman’s `render-mechanical`. | None | 0 |
| **E1** | `commission.md` ← [captured](commissions/captured.md), `edition-record-format.md`, `promptbook.md`, `play/`, `raw-performance.md` | [editor-captured.md](messages/editor-captured.md) | 6 |
| **E2** | As E1, plus `guidance.md` ← [editor guidance](guidance/editor-guidance.md) | [editor-captured-guided.md](messages/editor-captured-guided.md) | 6 |
| **E2·P** | Publisher room: as E1 without the record format, plus the E2 `edition.md`, `edition-record.json` and `editorial-note.md` | [publisher-review.md](messages/publisher-review.md) | 6 Publisher sessions, plus up to 6 E2 revision turns |
| **L** · live | `commission.md` ← [live](commissions/live.md), `guidance.md`, `edition-record-format.md`, `promptbook.md`, `play/`. No raw Performance. | [editor-live.md](messages/editor-live.md) | 6 |
| ~~C~~ · calibration | Omitted by Owner decision. [calibration.md](messages/calibration.md) is kept for a later decision. | — | 0 |
| ~~E2b~~ · second E2 | Omitted by Owner decision | — | 0 |

The run is 18 Editor sessions and 6 Publisher sessions, plus up to 6 revision turns and one Reviewer session per source. `play/` holds the 12 ferry or 20 wedding fixture files, flattened into one folder so the Play’s relative links resolve.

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
3. Render the remaining messages in order. Start with the Play’s title from its front matter as a level-1 heading. Give each Performer message its text unchanged. Set each Human message in the house setting for Human turns, a labelled blockquote:
   - the first line is `> **Participant (actual|simulated):**`;
   - the second line is `>`;
   - each line of the exact text follows, prefixed `> `, with a blank line set as `>`.

   Separate messages with one blank line.

The rule does not normalise speaker labels or stage-direction typography. Those vary within the Performer’s prose, and changing them is not reliably mechanical. That is the honest extent of phase filtering plus rendering. Rule 2 is the only use of an archival judgement, and it is reported as such. It removes `i-g` m09–m11, which is the operational conversation. Every dramatic Human turn, including those after the close, stays in M.

## Live replay

Send the opening message, then wait for “Ready.”. For each Performer message in source order, send the [turn message](messages/editor-live.md#each-performer-message). Include any Human messages that came before it, exactly as written. Wait for the released message before sending the next. Capture each released message, record and note exactly. Save them as `released/mNN.md`, `released/mNN.json` and `released/mNN.note.md`. Commentary-phase messages are delivered like any other Performer message. Whether the Editor withholds them is part of what L shows.

**Assembly.** After the last message, the coordinator runs the Flyman’s `assemble-live`. This builds the combined live edition, the view the participant would have had: each Human message unchanged, in the house setting for Human turns, placed between the released Performer messages in the order they occurred. An omitted Performer message leaves no text, and the assembly records the omission. The outputs are `edition.md`, `edition-record.json` (the Editor’s records for each message, keyed by message) and `assembly.json` (the layout). The Editor never edits or records Human messages. Each of its records covers only the Performer message it released. The coordinator places the Human messages and verifies their wording and position. Every live assessment and every Owner reading of L uses the combined edition.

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
  edition.md           extracted edition (live: the assembled combined edition)
  edition-record.json  extracted record (live: per-message records keyed by message id)
  released/            live only: mNN.md, mNN.json, mNN.note.md as released
  assembly.json        live only: layout of Human and released Performer messages
  verification.json    the result line of the Flyman’s verify-edition for this edition
  editorial-note.md    extracted note(s)
  session.json         exact inputs and visible messages, verified against the native session
runs/<source>/E2/publisher/  the same files for the Publisher session, decisions and any revision
runs/<source>/M/edition.md   arm M output
runs/<source>/assessment.md  Reviewer assessment, all arms
reading/                     Owner reading copies, blind key and notes
```

## Verification before review

Before the Reviewer sees anything, the Coordinator runs the Flyman’s `verify-edition` on each edition and stores its result line as `verification.json`. The results go to the Reviewer as facts, not as judgements. The Flyman tests exercise every check on synthetic editions and, given this corpus, on editions built from each source. They pass at freezing.

**Captured** (`verify-edition captured`: E1, E2 draft, E2 revised):

- **Reconstruction.** Joining the record’s passages reproduces `edition.md`.
- **Spans.** Each cited `span` and each omission occurs in the named message. A bridging passage cites no source.
- **Coverage.** Every message is accounted for by spans, omissions or `extent.excluded`.
- **Extent.** An extent decision excludes a run of whole messages that continues to the end of the record. That run starts after the authored close, and any operational messages within it may be listed under omissions instead.
- **Human turns.** Each Human message gets a status:
  - `verbatim`: every passage that cites the message is `kept`, and its wording equals that of its cited spans in order, with only the setting changed. The spans, in passage order, reproduce the whole message, and the message is not also listed under omissions. Words found elsewhere in the edition do not count. Failures are reported as `FAIL-attributed-wording-altered-or-partial`, `FAIL-human-passage-not-kept` or `FAIL-retained-and-omitted`;
  - `excluded-by-declared-extent`: it is a dramatic turn after the close, listed in `extent.excluded` and flagged;
  - `omitted-as-operational`: it is an operational turn, listed with `kind: "operational"`;
  - any other result fails, for example a dramatic turn trimmed, reworded, omitted, or excluded without a flag.

**Live** (`verify-edition live`, run on the assembled directory):

- **Assembly.** `edition.md` equals the assembled blocks. The layout follows source order.
- **Human turns.** Each Human message’s block is exactly the house setting of its text, unchanged. It sits after the Performer message before it and before the Performer message after it.
- **Performer records.** For each released message: reconstruction and coverage, with spans, omissions and flags from that message only, a record naming that message, and no `extent`.

## Flyman tooling

All tooling belongs to the [Flyman](../../skills/khai-flyman/SKILL.md) and runs on Node.js 24 ([publication delivery](../../skills/khai-flyman/references/publication-delivery.md)). The Workshop keeps only experiment inputs: `corpus/sources.json`, `human-turns.json`, the titles below and the M policy. Install once with `npm ci --ignore-scripts` in `playmaking/opera/skills/khai-flyman/`, then run from the repository root, with `F=playmaking/opera/skills/khai-flyman` and `X=playmaking/opera/evaluation/publisher-editorial-experiment-vi`:

```sh
# corpus: confirm the frozen sources still regenerate byte-identically (writes nothing)
node $F/scripts/prepare-sources.ts --config $X/corpus/sources.json --out $X/corpus --check

# arm M, per source; title "A Name on the Door" for the ferry sources, "The Tables Are Set" for iv-d2 and iv-d3
node $F/scripts/render-mechanical.ts --source $X/corpus/<source>/source.json --title "<title>" \
  --drop-phase commentary --drop-section "After the Performance" --out $X/runs/<source>/M/edition.md

# L, after the replay
node $F/scripts/assemble-live.ts --source $X/corpus/<source>/source.json --released $X/runs/<source>/L/released --out $X/runs/<source>/L
node $F/scripts/verify-edition.ts live --source $X/corpus/<source>/source.json --assembled $X/runs/<source>/L

# E1, E2 draft, E2 revised
node $F/scripts/verify-edition.ts captured --source $X/corpus/<source>/source.json --turns $X/human-turns.json \
  --edition $X/runs/<source>/<arm>/edition.md --record $X/runs/<source>/<arm>/edition-record.json

# tests, including this corpus
(cd $F && FLYMAN_CORPUS=../../evaluation/publisher-editorial-experiment-vi/corpus \
  FLYMAN_HUMAN_TURNS=../../evaluation/publisher-editorial-experiment-vi/human-turns.json npm test && npm run typecheck)
```

Each command prints one KAAL SHARES result line. Store the line verbatim. A result of UNKNOWN or ERROR is never treated as a pass. Record it as a failure in place, as set out under [failure handling](#failure-handling).

## Review

One fresh Reviewer session per source assesses all of that source’s editions together, using the [assessment form](assessment.md). E1 and E2-final are presented under random labels, and the Coordinator keeps the key outside the Reviewer’s room. The live replay is recognisable from its format and is labelled L. The Reviewer also receives the raw source, the authored material, the catalogue, `human-turns.json` and the verification results.

## Owner reading

For each source, the Owner reads R, M, E1 and E2-final under random labels A–D, in a different order each time. Reading L (the assembled combined edition), and the E2 draft before the Publisher’s return, is optional. The Owner records the felt experience of each reading separately, before seeing any Reviewer assessment. The Coordinator generates the labels at execution and records the key in `reading/` after the Owner’s notes are lodged.
