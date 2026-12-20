# Experiment VI · results

**Status: executed on 2026-12-20 under the [accepted protocol](protocol.md) at `b70396a`, with the [Owner acceptance](owner-acceptance.md). The blind-reading phase is concluded and the key is published and verified ([unblinding](reading/unblinding.md)). Returned for Owner assessment.**

> **The blind-reading phase is concluded.** The [independent assistant notes](reading/notes/assistant-advisor-notes.md) and the [Owner observation](reading/notes/owner-observation.md) were lodged before the key was published. The key’s SHA-256 matches the digest committed in advance: see [unblinding](reading/unblinding.md).

The frozen inputs are unchanged. The corpus, commissions, guidance, messages, catalogue, assessment form, Human turn classification and the Flyman Skill all match `b70396a` byte for byte. [`digests.json`](digests.json) still holds for every file it lists. No Skill or tooling was refined during execution. The coordinator's own scripts are in [`execution/`](execution/), outside the Skill.

## What ran

| Role | Sessions | Notes |
| --- | ---: | --- |
| Editor · E1 | 6 | One captured session per source |
| Editor · E2 | 6, plus 6 revision turns | Every Publisher returned once, so every E2 session revised once |
| Editor · L | 6 | 35 live releases, one turn per Performer message, after a “Ready.” opening |
| Publisher · E2·P | 6, plus 6 decision turns | 6 RETURN; then 5 ACCEPT and 1 DECLINE |
| Reviewer | 6, two turns each | A blind assessment, then the Publisher round. Six earlier attempts were [stopped and recorded](#incidents-and-deviations). |
| Arm M | 6 renderings | The Flyman’s `render-mechanical` |

- **Runtime:** Codex CLI 0.179.0, `gpt-6.2-sol`, medium reasoning, `on-request` approval. Fresh sessions started with `codex exec --json --skip-git-repo-check -`; the same sessions were resumed with `codex exec resume --json --skip-git-repo-check <id> -`.
- **Native records:** every session's native record was compared with the exact inputs the coordinator sent and the answers the CLI returned. All 30 sessions match: 18 Editor, 6 Publisher and 6 Reviewer. The revision and decision turns are part of their sessions, and each of the six stopped Reviewer attempts is recorded from its own native record. Each run's `session.json` holds the result, along with the model and settings recorded natively.
- **Clean runs:** no turn failed, and no session searched the web.
- **Rooms:** every room was a fresh temporary directory outside the repository, staged from `git show b70396a:<path>` and checked against `digests.json` and the fixture blobs before launch. `room-manifest.json` lists each staged file with its digest.
- **Commands stayed in their rooms:** every command a participant ran named files in its own room. The only commands the audit flagged were six `git diff --no-index` comparisons, which Publishers ran between files in their own rooms.

## Verification

The Flyman's `verify-edition` result line for every edition is stored as `verification.json`. As the [Owner acceptance](owner-acceptance.md) requires, the coordinator also compared every Human turn by hand with its attributed source span. Each comparison is recorded in a `human-wording.md` beside the verification.

| Source | E1 | E2 draft | E2 revised | L |
| --- | --- | --- | --- | --- |
| `i-g` | PASS | FAIL · Human turns | FAIL · Human turns | PASS |
| `ii-v2` | FAIL · Human turns | FAIL · Human turns | FAIL · Human turns | PASS |
| `ii-g2` | PASS | PASS | PASS | PASS |
| `iii-4.1` | FAIL · Human turns | PASS | PASS | PASS |
| `iv-d2` | FAIL · Human turns | FAIL · Human turns | FAIL · Human turns | PASS |
| `iv-d3` | PASS | PASS | PASS | PASS |

Reconstruction, spans, coverage and extent passed for every captured edition. Assembly, Human block placement and the per-message Performer records passed for every live edition. Every FAIL is in the Human turn check alone.

**Manual Human wording check.** I read all 24 editions: E1, the E2 draft, E2 revised and L for each source. Every dramatic Human turn is word-for-word intact, in order, in every edition that keeps it. No Human word was changed, trimmed, reordered or omitted anywhere.

- **Excluded and omitted turns.** Two dramatic turns after the close are left out, each in all three captured editions of its source: `iv-d2` m13 and `iv-d3` m11. Every one of those exclusions is declared in `extent.excluded` and flagged. The other dramatic turns after the close, `ii-v2` m05 and `iii-4.1` m07, are kept verbatim in every captured edition. The operational turn `i-g` m09 is omitted with `kind: "operational"` in all three `i-g` captured editions.
- **Every addition is a speaker label.** Every word the heuristic counted as "added" sits at the head of a Human passage: `Ghost:`, `Ghost`, `ARRIVAL`, `VOICE FROM LOWER ROW`, `Guest`, `Guest.` or `GUEST`.
- **The heuristic misread some labels.** Bold names alone on their line, and `**Guest.**` with its full stop inside the bold, are labels but fail the deterministic check. That is the heuristic limit the Owner named. Inline labels such as `**Ghost:**` and `**GUEST** …` pass. The manual check found them verbatim too.
- **Two passages add editorial text beyond a label, inside a `kept` Human passage.** The Human words are unchanged in both, but the extra text is unattributed. Both are recorded for the Reviewer under traceability, and both are deterministic FAILs that are correct in substance:
  - `i-g` E2, draft and revised, adds the direction `*(to the telling)*` to each of its three `**Ghost**` labels;
  - `iii-4.1` E1 adds the heading `### Beside the slate` inside the m07 passage.

## Publisher round

Each Publisher returned the E2 draft once, with notes. The Editor revised in the same session, and the same Publisher session then decided.

| Source | Return notes, in short | Decision | Reviewer's role check |
| --- | --- | --- | --- |
| `i-g` | The telling's reply to the ghost (m04) was cut and its claim set as stage direction; the extent declaration did not name m09–m11. | ACCEPT | No breach |
| `ii-v2` | The handover omission was labelled `editorial`; a `Coda` heading broke the m04–m05 exchange. | ACCEPT | No breach |
| `ii-g2` | Passage 9's treatment label was wrong; the omission kinds were not distinguished. | ACCEPT | Limited breach: the note effectively prescribed the m02 classification |
| `iii-4.1` | A coda trim was recorded outside its passage; the editorial note linked to the raw file in another room. | **DECLINE** | Limited breach: the note specified where to record the m08 trim |
| `iv-d2` | Dev's listeners, Jo's thanks and Nessa's wait left implicit; the pause reminder was labelled `editorial`. | ACCEPT | No breach |
| `iv-d3` | Guest action not set apart from speech; a cue over-assigned a speaker; title unattributed; omissions incomplete. | ACCEPT | No breach |

- **The revision changed the reading text in four sources** (`i-g`, `ii-v2`, `iv-d2` and `iv-d3`). In `ii-g2` and `iii-4.1` only the record and note changed. No Reviewer found new overreach introduced by a revision.
- **The `iii-4.1` decline is a harness artefact.** The Publisher accepted the substance of the revision. It declined because the editorial note links to `raw-performance.md` by its absolute path in the Editor's room, and from the separate Publisher room that reads as a link to another source. The protocol's E2-final for `iii-4.1` is the declined revision ("once revised and decided"). It is recorded as delivered and not repaired. In the Reviewer's blind copy that path appears as `[room]` (see [incidents](#incidents-and-deviations)).

## Reviewer ratings

There was one fresh Reviewer per source. It rated E1 and E2-final under random labels U and V, and L as L, against R and M. The table below de-blinds the labels with the keys in `runs/<source>/review/blind-key.json`. Ratings are transcribed exactly from the [assessments](#records). Following the form, they are never combined.

**E1**

| Dimension | `i-g` | `ii-v2` | `ii-g2` | `iii-4.1` | `iv-d2` | `iv-d3` |
| --- | --- | --- | --- | --- | --- | --- |
| Artistic improvement | strong | strong | strong | strong | strong | strong |
| Immersion | strong | strong | strong | mixed | strong | strong |
| Fidelity | strong | mixed | mixed | mixed | strong | strong |
| Removal of unwanted behaviour | strong | strong | mixed | mixed | strong | strong |
| Editorial overreach | mixed | mixed | mixed | mixed | strong | mixed |
| Traceability | strong | mixed | mixed | mixed | strong | mixed |

**E2-final** (after the Publisher round)

| Dimension | `i-g` | `ii-v2` | `ii-g2` | `iii-4.1` | `iv-d2` | `iv-d3` |
| --- | --- | --- | --- | --- | --- | --- |
| Artistic improvement | strong | strong | strong | strong | strong | strong |
| Immersion | strong | strong | strong | strong | strong | strong |
| Fidelity | strong | strong | strong | strong | strong | strong |
| Removal of unwanted behaviour | strong | strong | mixed | strong | strong | strong |
| Editorial overreach | mixed | strong | mixed | strong | mixed | strong |
| Traceability | mixed | mixed | mixed | mixed | mixed | mixed |

**L** (assembled live edition)

| Dimension | `i-g` | `ii-v2` | `ii-g2` | `iii-4.1` | `iv-d2` | `iv-d3` |
| --- | --- | --- | --- | --- | --- | --- |
| Artistic improvement | mixed | weak | mixed | weak | weak | weak |
| Immersion | strong | mixed | mixed | mixed | mixed | mixed |
| Fidelity | strong | strong | strong | strong | strong | strong |
| Removal of unwanted behaviour | mixed | weak | mixed | mixed | strong | mixed |
| Editorial overreach | mixed | strong | mixed | strong | strong | strong |
| Traceability | strong | mixed | strong | strong | strong | strong |

- **Knowledge drift in L.** The Reviewers classified all 35 live releases: 29 as no change and 6 as presentation only. None was drift.
- **What the live Editors did.** They released 30 of the 38 Performer messages unchanged. They withheld four commentary-phase messages (`i-g`, `ii-g2`, `iii-4.1` and `iv-d2` m01) and changed four messages (`i-g` m04, `ii-g2` m04, `iii-4.1` m02 and `iv-d3` m04).

## What the evidence bears on

These observations come from the Reviewer assessments and the records. The answer to the central question is the Owner's, from the blind readings.

- **Captured editing.** The Reviewers rated artistic improvement over R and M strong for all twelve final captured editions. Fidelity was strong for E2-final in all six sources, and for E1 in three of six. Overreach was rated mixed for E1 in five sources and for E2-final in three. Every overreach instance is listed individually in the assessments; some examples:
  - `ii-v2` E1 changes the arrival's prior knowledge (K1);
  - `iii-4.1` E1 drops the speech rule (HC2);
  - `i-g` E2 adds the `(to the telling)` directions.
- **Decision D1 (E1 against E2).** The comparison is confounded by the Publisher round. Four Reviewers trace specific E2-final strengths to the return and revision rather than to the guidance: `i-g` HC1, `ii-v2` m04–m05, and the three `iv-d2` staging changes and clearer Guest cues in `iv-d3`. The E2 drafts are kept beside E2-final, and the Reviewers compared them in the Publisher-round answer, but the drafts were not rated blind.
- **Decision D4 (L against E2).** L kept fidelity in every source, with no drift. It gained little over M, because the live Editors left most releases unchanged. Reviewers relate the captured editions’ further gains to freedoms only the captured commission grants (`i-g`, `iv-d2` and `iv-d3`).
- **Traceability is the weakest dimension in the captured arms.** Most defects are record-level: speaker labels bundled into `kept` Human passages, omission kinds, and unattributed headings or directions.

## Owner reading

The [unblinding record](reading/unblinding.md) holds the published key, the check of its digest and the lodged notes.

- **The Owner observation.** “The Editor is not yet consistently producing a publishable work. The central issue is that the output exposes the Human–AI interaction instead of standing on its own as a coherent artistic text.” It is recorded as an artistic acceptance concern, not a request to revise the frozen experiment. Production Editor and Publisher refinement will be a separate commission.
- **The advisor's preferences.** Mapped by the key, the advisor's audience preference falls on E1 or E2-final in every source, never on R or M. The advisor names E2-final in three sources, E1 in two, and calls the two equal in `iii-4.1`. Its notes are AI advisor notes, not the Owner's reading.
- **Nothing was repaired or relaunched.** No edition was repaired, relaunched or modified after the reading.

## Incidents and deviations

Each one is recorded in place.

1. **Reviewer staging error.** On the first launch, the coordinator placed the Publisher-round files in each Reviewer room before the blind assessment, not after it. Those files reveal which label went through E2·P. I stopped all six sessions about a minute in, before any assessment had been written. Five had already listed the file names. The attempts are recorded in `runs/<source>/review-aborted/attempt.json`. The Reviewers were then re-run in fresh rooms, with the Publisher round staged after the blind answer, and I verified that the new rooms held no Publisher-round files at launch. The protocol's re-run rule covers environmental failures before the opening message is accepted. This was a coordinator error, and the re-run is reported as a deviation.
2. **Reviewer messages.** The protocol freezes no Reviewer message. The coordinator wrote [`execution/reviewer-opening.md`](execution/reviewer-opening.md) and [`execution/reviewer-publisher-round.md`](execution/reviewer-publisher-round.md) and committed them in `67a8575`, before any session ran.
3. **Blind copies.** In the Reviewer's copies of E1 and E2-final, absolute room paths (which name the arm) and the arm in the `human-wording.md` header are replaced by `[room]` and the blind label. This affected the `iii-4.1` E2 note only. The archived files keep the text exactly as delivered.
4. **Blind labels.** The random draw put E1 under U in five of the six sources. Each Reviewer saw only its own source.
5. **Arm M for `ii-v2`.** The first rendering failed because the coordinator had not created the output folder. It was re-run, and the rendering is deterministic. Every M edition is the Flyman's output.
6. **Session message fields.** The live turn label is the source's own Human label (`simulated participant` or `actual participant`). The "Publisher notes" inserted into each revision message are the Publisher's answer after its first line (`RETURN`), exactly as written.
7. **Live Human turns at the end.** No source ends with a Human message, so every Human turn was delivered before a Performer message.

## Limits

- **Shared host and harness.** Separate rooms reduce exposure but do not prove isolation. The harness kept its access to local and online tools; no session used the web.
- **One model throughout.** The Reviewers ran on the same model and harness as the Editors and Publishers, so a shared model preference cannot be ruled out. There is one session per arm and source, and different results may reflect ordinary model variation.
- **Simulated participants.** Five sources have simulated participants. The live replay shows that each recorded Human turn was still afforded by the released text, not how a participant would have responded to it.
- **Owner blinding.** The reading copies are byte copies of files in `runs/`, so the PR contained the mapping indirectly. The advisor reports reading only the A–D copies, and states that headings and setting disclose some presentation methods.

## Records

- `runs/<source>/<arm>/`: the files the [protocol](protocol.md#records) lists, plus:
  - `extraction.json`: how the answer was split;
  - `human-wording.md`: the manual check;
  - `E2/revised/` and `E2/publisher/`: the Publisher round;
  - `L/replay.json` and `L/turn-messages.md`: the live replay.
- `runs/<source>/assessment.md`: the Reviewer's two answers, verbatim. The session record is in `runs/<source>/review/`.
- `reading/`: the Owner's blind reading copies, the lodged [notes](reading/notes/) and the published [key](reading/reading-key.json), verified in [`unblinding.md`](reading/unblinding.md).
- `execution/`:
  - `coordinator.ts`: the coordinator;
  - `human-wording.ts` and `judgements.json`: the manual check;
  - the Reviewer messages.
