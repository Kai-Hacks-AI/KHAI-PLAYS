# Protocol

## Roles

| Role | Who | Receives |
| --- | --- | --- |
| **Coordinator** | The executing agent, outside every session | Everything. It runs the Flyman and moves files between rooms. It writes no artistic or editorial text. |
| **Publisher** | A fresh session per pipeline, with the `khai-publisher` Skill | The publication brief, the source material and the Skills' references. Later, each delivered work, its record and the Flyman's result. |
| **Editor** | A fresh session per pipeline, with the `khai-editor` Skill | The Publisher's commission and the source material. Later, the Publisher's returns. |
| **Flyman** | The `khai-flyman` scripts, run by the Coordinator | The Raw Performance, the Human-turn classification, the work, its record and the commission's rendering agreement |
| **Owner** | The Owner | First the works only, under blind labels. Then everything. |
| **Reviewer** | A fresh session per source, after the Owner's reading | The Raw Performance, authored material, works, records, notes, Flyman results and the [fidelity form](#fidelity-review) |

The **source material** is:
- the authored Play and its Company;
- the default Pitch;
- the Performance Promptbook, where it is public;
- the Raw Performance.

No session sees another pipeline, another source, Experiment VI's editions or this protocol. Each session runs in its own room, as in Experiment VI. Separate rooms reduce exposure but do not prove isolation on a shared host, and the results report that limit.

**Harness.** The same as Experiment VI: the Codex CLI with `gpt-6.2-sol`, medium reasoning and the `on-request` approval policy. Sessions start with `codex exec --json` and resume with `codex exec resume`. Each session's CLI version, settings, session ID and timestamps are recorded, and each is matched against its native record.

## Freeze

Before the first session the Coordinator freezes and digests:
- the three Skills at `8695f8d`;
- the six sources, with their manifests and Promptbooks;
- the Human-turn classification;
- the publication brief;
- the opening messages and the Coordinator script.

Every session receives the frozen bytes. Nothing frozen changes during execution. A needed change stops the experiment and is brought to the Owner.

## The publication brief

The same short brief goes to every Publisher, stating:
- **Audience:** general readers who did not take part and know nothing of KHAI PLAYS.
- **Target:** a short literary work in Markdown. The form is open: prose, drama, verse or a mixed form.
- **Rendering agreement:** as [D3](decisions.md#d3-the-humans-rendering-agreement) records for each source.
- **Revision limits:** up to two returns ([D5](decisions.md#d5-revision-limits-and-escalation)). Escalation goes to the Owner as the Human.
- **Delivery:** the work, the edition record and the editorial note.

The brief gives no edits, no examples and no target length. The Publisher writes the commission. It may make the brief's intention more precise, and it may not narrow the form beyond the brief.

## The pipeline, for each source and each of P1 and P2

1. **Commission.** The Publisher reads the brief and the source material, and writes the commission.
2. **Compose.** The Editor receives the commission and the source material, and delivers the work, its record and its note.
3. **Verify.** The Coordinator runs `verify-edition captured` with the commission's `--human-rendering` value and records the result as delivered. A FAIL is not repaired.
4. **Review.** The Publisher receives the work first. It receives the record, the note and the Flyman's result only after recording its reading of the work alone. It then accepts, returns or declines.
5. **Revise.** On a return, the Editor revises in the same session and the pipeline repeats steps 3 and 4, within the commission's limits.
6. **Disclose.** On acceptance, the Publisher writes the colophon as separate metadata.

**Outcomes:**
- **Accepted:** the final work.
- **Declined:** the last delivered work, with the Publisher's reasons.
- **Escalated:** the pipeline stops, and the escalation is recorded unresolved. It is answered only after the Owner's blind reading, so the reading stays blind.
- **Failed:** a session or the harness fails, or no work is delivered. The failure is recorded as it happened, and nothing is repaired or relaunched.

**Every commissioned pipeline is accounted for.** Whatever a pipeline's outcome, its last delivered work, if there is one, is read blind like any other. A pipeline that delivered no work is never left out. During the reading, the source's reading copy states how many commissioned pipelines delivered nothing, without naming them, so no label is given away. The key names them, and the results list them with their outcome and the reason.

## Owner reading

For each source, the Owner reads, under random labels and in a different order each time:
- the last delivered work of P1 and of P2, whether accepted, declined or escalated;
- for the comparable sources, Experiment VI's E2-final edition.

The reading copy holds the work alone: no colophon, record, note, Publisher decision or Flyman result. The Owner records for each work:
- **Stands alone:** yes, partly or no, with a sentence on what carries or breaks it;
- **Publishable as it stands:** yes or no;
- the felt experience, in free notes.

**Randomisation key.** The Coordinator generates the labels and their order at execution and writes them to `reading/reading-key.json`, which records each label, each source and pipeline, and each missing delivery. Before the Owner reads, the Coordinator commits only the key's SHA-256 digest, in `reading/reading-key.sha256`. The key itself is committed only after the Owner's notes are lodged, and the published key must match the committed digest. The Owner knows the sources, and has taken part in `i-g`, `i-v` and `wm`. The blinding is therefore between works and pipelines, not of the source.

## Fidelity review

After the Owner's notes are lodged, one fresh Reviewer per source rates each work under its blind label. Each criterion is rated strong, adequate or weak, with the evidence cited from the Raw Performance:
- **enacted substance**: every event and its consequence;
- **agency**: who chose, and the Human's acts and choices;
- **uncertainty and open outcomes**;
- **the Pitch**: the Production's tone, register and artistic intent carried into the work, in whatever form the work takes;
- **knowledge boundaries**: no figure knows what it could not;
- **protected speech**: the Human's spoken words verbatim, and the Human made a figure only where they enacted a role;
- **no invention, and no silent repair**;
- **interface**: no line working as the interface, unless the commission asked for it.

The form excludes textual similarity, delta size and preference for closeness to the source. The Reviewer never rates a work down for being far from the source in form, length, rhythm, structure or wording.

## Records

```text
corpus/                       frozen sources (comparable ones copied with their digests)
brief.md                      the publication brief
runs/<source>/P1|P2/          commission, each delivery (work, record, note, verification), Publisher readings
                              and decisions, colophon, sessions and native-record comparison
reading/                      reading copies, key digest (before the reading), the Owner's notes, then the key
review/<source>/              Reviewer form and assessment
results.md                    per work: Owner verdict, Publisher outcome, fidelity ratings, Flyman result
```

**Results report:**
- each source's answers side by side;
- comparable and unseen sources as separate groups;
- the agreement between each Publisher decision and the Owner's verdict;
- every commissioned pipeline, by name and outcome, including any that delivered nothing;
- every deviation.

No aggregate score combines the Owner's verdict, fidelity and verification.

## Effort

The experiment needs 12 Publisher sessions, 12 Editor sessions and their resumes, and 6 Reviewer sessions. It also needs the Owner's reading of 15 works, plus up to 3 more if [D1](decisions.md#d1-pipelines-per-source) adds a third pipeline.
