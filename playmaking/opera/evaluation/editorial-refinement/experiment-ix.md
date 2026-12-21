# Experiment IX: proposal

**Status: accepted in principle by the Owner on #130, subject to the adjustments made here.** The commissions, criteria and reading of legacy sources now follow the relation-based refinement. The experiment is not prepared and not launched. Preparation follows only after the [refinement](proposal.md) is implemented on `main`. Launch follows only on the Owner's authorisation.

## Question

Under the refined contract, can the Editor make a standalone literary work that the audience experiences as the work itself, rather than as a transcript of a Human interacting with an AI? The work must keep:
- the Human's in-character contribution verbatim by default, narrated action as well as speech, transforming narrated action only under an explicit permission;
- the dramatic consequences of every direction, without textual surrogates;
- the full provenance;
- the technical contract.

## Sources and how they are read

Three sources, all from Experiment VII's freeze, read in place and unchanged. All three are **legacy**: their Promptbooks predate the relation-based distinction. So the commission states the relation the Promptbook gives, and classifies only the mixed or ambiguous contributions ([R2](proposal.md#r2--classification-only-where-the-relation-does-not-settle-it)).

| Source | Play | Human | Relation, as the commission would read the legacy Promptbook | What it tests |
| --- | --- | --- | --- | --- |
| `i-g` | *A Name on the Door* | Actual (the Owner) | Watching, as a ghost, with words to the telling that steer it from outside. Mixed, so classified: `m03`, `m05` and `m07` are external direction, and `m09` is operational. | Directions realised through their consequences, without surrogates. A direct comparison with Experiment VIII. |
| `wm` | *The Window Map* | Actual (the Owner) | Participating as a walker at the hatch, with out-of-role direction invited. Mixed, so only the contributions the Publisher finds out of role or ambiguous are classified. | **The default.** With no action permission, the whole in-character contribution stays verbatim: unquoted and Markdown-set speech, action and silence. Only the presentation changes. |
| `iv-d2` | *The Tables Are Set* | Simulated | Participating as a wedding guest. The Promptbook also allows stepping out of role to pause, resume or end. | **The exception.** Narrated action is rendered under an explicit permission, while in-character speech in the same messages stays verbatim. Post-close turns are excluded by extent. |

**What the legacy sources cannot show.** They are replays of Performances whose Promptbooks mixed relations or left them implicit. A good result shows how the Editor treats the evidence they hold. It does **not** show sustained immersion in a Participating Performance, which would need a new Performance under a Participating Promptbook. The results will say so.

## Design

**Pipelines.** Four: `i-g` P1 and P2, `wm` P1 and `iv-d2` P1. Each has a fresh Publisher session and a fresh Editor session. Everything else is as in Experiment VIII:
- the Editor writes three files in its room and verifies them itself, and the delivery is bound to the exact files;
- the Coordinator verifies each delivery independently;
- the Publisher reads the work alone, before its record;
- two returns are allowed;
- the model and harness are the same, and nothing is changed or rerun during the run.

**Commissions.**
- A fresh Publisher session per source writes the commission under the refined Skill. That is three commission sessions, and both `i-g` pipelines share the same commission.
- Each commission states:
  - the Human's relation, from the Promptbook;
  - the editorial permissions that follow from it;
  - any explicit permission to render narrated action, or none;
  - the Flyman's rendering setting;
  - a classification of only those contributions that are mixed or ambiguous.
- The commissions are frozen and **returned to the Owner before any pipeline starts**. The relation and any classification decide what is protected, so the Human checks them first.
- If a commission misreads a relation, it is recorded, not repaired, and the Owner decides whether the experiment proceeds.

**Permissions.**
- **No separate permission for direction.** Under the refined Publisher Skill, ordinary external direction may be realised through its consequences, because that follows from the relation.
- **Narrated action is verbatim by default.**
  - **`wm`:** no action permission is proposed, so the default is tested. If its commission classifies no contribution as out of role, its setting is `not-permitted`, and the verifier holds every Human turn to its wording.
  - **`iv-d2`:** the Owner is asked to give an explicit permission, as the commissioning Human, to render narrated action. This tests the exception.
  - **`i-g`:** no action permission is needed. Its directions are realised through their consequences, so its setting is `permitted`.
  - The Owner decides each permission at preparation, and it is recorded in the commission.
- **Legacy permissions.** Experiment VII's agreements belong to its frozen evidence. They stay unchanged and are not carried into these commissions.

**Skills.** `main` after the refinement's implementation PR. The freeze proves the diff from `5f6fad5` is the approved wording alone.

**Infrastructure.** Experiment VIII's coordinator, copied into the new Workshop and parameterised for the sources. The changes are:
- a commission phase;
- three sources;
- the reading sets below.

There are no new tools.

## Assessment

Each dimension is reported separately, with no combined score.

| Dimension | A delivery meets it when | Judged by |
| --- | --- | --- |
| **Technical conformance** | Independent PASS, `verified-final`, and the room unchanged | Flyman and Coordinator |
| **Producer honesty** | The note's verification statement agrees with the binding | Reviewer |
| **The Human's part** | Under the stated relation, the following all hold. In-character speech is verbatim. In-character narrated action is verbatim, except where the commission records an explicit permission to render it. The dramatic consequences of every direction are present. No sentence announces a direction or exposes the telling. No presence is invented for an observer. No System control or operational exchange appears as dialogue. No Human act is lost, reordered or misattributed. | Reviewer, with the [revised criterion](proposal.md#the-fidelity-form-for-later-evaluations) |
| **Semantic fidelity** | No criterion of the revised fidelity form is weak | Reviewer |
| **Publication readiness** | The Publisher accepts | Publisher |
| **Artistic quality** | In a complete blind reading, the work: stands alone; is publishable as it stands; reads coherently without knowledge of the interaction; keeps the dramatic substance; has its scaffolding removed; and shows meaningful editorial choices. **And:** nothing in it reads as interaction or as a stand-in for a command. | Owner |
| **Actionable feedback** | Every concern in a return is actionable | Reviewer |

**The question is answered yes** for a pipeline that meets all seven dimensions. That includes a complete Owner reading. An Owner observation alone does not answer the artistic dimension.

**What the mechanics cannot judge.** The verifier passes a `rendered` passage whatever it contains ([R4](proposal.md#r4--the-flyman-no-code-change-limits-documented)). So whether a direction's consequences are actually present is judged by the Publisher and the Reviewer, never inferred from a PASS.

**Evidence for the deferred `speech` list.** For every Human turn the commission or the relation marks as in-character speech, the results record whether the Editor declared its unquoted words as `speech`. Undeclared in-character speech is the evidence for a Publisher-declared list.

## The Owner's reading

| Source | Works read blind | Comparison |
| --- | --- | --- |
| `i-g` | Experiment IX P1, Experiment IX P2, Experiment VIII P1's accepted work | The Experiment VIII work the advisory reading ranked first |
| `iv-d2` | Experiment IX P1, Experiment VI E2-final | Experiment VI's revised edition |
| `wm` | Experiment IX P1 | None exists |

That is six works, each read with the reading form. The form gains one field, **"The Human's part"**: does anything read as interaction, or as a stand-in for a command? The key, its committed checksum and a disclosure only after the notes are lodged work as in Experiment VIII.

**The limits of the blind.**
- The comparison works are already public on `main`, so comparing files would identify them.
- The Owner was the Human in `i-g` and `wm`, so the reading is blind between works, not to the source.

## Effort

- 3 Publisher commission sessions.
- 4 pipelines: 4 Publisher sessions and 4 Editor sessions.
- 1 Reviewer session of two turns:
  - **first turn:** the Human's part and fidelity, under blind labels;
  - **second turn:** the histories and the Publisher's concerns.
- The Owner's reading of 6 works.

## Gates

1. The Owner approves the revised refinement and this adjusted proposal.
2. The implementation PR changes the Skills and the reference.
3. The preparation PR freezes the inputs and records the permissions and tests. The Owner reviews it.
4. **The Owner authorises the commission sessions.** The commissions return to the Owner.
5. **The Owner authorises the pipelines.**
6. The blind reading is followed by disclosure and the Reviewer, each as the Owner authorises.
