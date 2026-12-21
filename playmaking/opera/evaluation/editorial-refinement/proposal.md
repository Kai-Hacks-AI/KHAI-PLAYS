# Editorial refinement: proposal

**Status: revised after the Owner's two reviews on #130. Nothing is implemented.** No Skill, reference or script is changed by this proposal. Experiments VI, VII and VIII, their frozen sources and their results stay as they are. The evaluation is proposed separately, as [Experiment IX](experiment-ix.md). It is not prepared and not launched.

| Decision | The Owner's direction (#130) | Section |
| --- | --- | --- |
| **R-A** Where the editorial obligation comes from | Primarily from the Human's relation in the Performance Promptbook. Under Participating, the whole in-character contribution is verbatim by default, narrated action as well as speech. Classification is per contribution only for genuinely ambiguous contributions or legacy mixed evidence. | [R1](#r1--the-humans-relation-decides), [R2](#r2--classification-only-where-the-relation-does-not-settle-it) |
| **R-B** The Flyman | No code change now. Its limited mechanical guarantees are documented expressly. | [R4](#r4--the-flyman-no-code-change-limits-documented) |
| **R-C** Editorial permissions | Established through the commission. Ordinary external direction needs no separate special permission to be realised through its effect. | [R3](#r3--permissions-come-through-the-commission) |
| **R-D** The evaluation | Experiment IX is accepted in principle, after its commissions, criteria and reading of legacy sources are adjusted to this distinction | [Experiment IX](experiment-ix.md) |

Both of the Owner's reviews are quoted in full [at the end](#the-owners-review).

## Why

Experiment VIII showed that the corrected delivery and verification contract works ([results](../editorial-pipeline-experiment-viii/results.md)): five deliveries were PASS and `verified-final`, both pipelines were accepted, and no fidelity criterion was rated weak. It did not establish artistic acceptance.

The Owner found the literal "let me watch him a little longer" disturbing in the work. The AI advisory reading found the Human's instructions to the telling still disturbing, and scaffolding removal incomplete. All five Publisher concerns were about how the Human's three turns sit in the work. A meaningful contribution to the Performance disturbed the work because it was reproduced literally.

### How the words came to be kept verbatim

| Where | What it says | Effect |
| --- | --- | --- |
| The [rendering agreement](../artistic-transformation-experiment-vii/agreements.json) (Experiment VII, reused in VIII) | "agrees that their narration of their own enacted action may be rendered … Their spoken words stay theirs, verbatim." | Two categories only: spoken words, and narration of action |
| [Publisher Skill](../../skills/khai-publisher/SKILL.md) | "Their spoken words always stay theirs." | "Spoken words" is not defined |
| [Editor Skill](../../skills/khai-editor/SKILL.md) | "Keep words the Human gives a character to speak verbatim; only their setting may change." | |
| The `i-g` [commission](../artistic-transformation-experiment-vii/runs/i-g/P1/commission.md) (written by Experiment VII's Publisher, reused unchanged in VIII) | "Preserve all their spoken words verbatim, including spoken words addressed to the telling." | Directions to the telling were filed under spoken words |
| The [fidelity form](../artistic-transformation-experiment-vii/forms/fidelity.md) | "The Human's spoken words are verbatim." | |
| Both Editors' final records (Experiment VIII) | Each of `m03`, `m05` and `m07` is a `rendered` passage that declares the whole message as `speech` | The Editors made the words verbatim by their own declaration |
| The Flyman's [verifier](../../skills/khai-flyman/references/publication-delivery.md#verification-facts) | Protects the quoted runs in a Human message, plus whatever the record declares as `speech` | The raw turns contain no quotation marks, so nothing required them verbatim |

Experiment VI shows the same pattern. Its `i-g` E2 edition set the turns as `**Ghost** *(to the telling)*` lines ([results](../publisher-editorial-experiment-vi/results.md)). That edition was the work the advisory reading ranked last.

**The restriction is in the prose contract, not in the mechanics.** The contract gives the Human's part two categories: spoken words, kept verbatim, and narration of their own action, which may be rendered with their agreement. It never asks what relation the Human had to the Performance. A direction from outside the World was filed as spoken words, and its wording became protected speech.

## The three stages

| Stage | What it is | What it owes |
| --- | --- | --- |
| **Raw Material** | The authored Play, its Company and Pitch, and the Promptbook | The conditions the Performance emerges from |
| **Raw Performance** | The complete, immutable record of what happened, including every Human contribution, every System control and every operational message | Every word, exactly. Never altered by any editorial decision. |
| **Polished Work** | A coherent literary work for its audience, which may differ substantially from the record | To the audience: the experience of the work itself. To the Performance: its substance, choices, agency, open outcomes, knowledge boundaries and the consequences of every direction. |

The edition record connects the Raw Performance to the Polished Work. It cites every source message, so exact provenance never depends on the work reproducing its source. The colophon discloses the edition's nature and source.

## R1 · The Human's relation decides

The Performance Promptbook's **Human** chapter states the Human's relation (Watching, Interacting or Participating) as the [Director's guidance](../../skills/khai-director/references/promptbook.md#performance) defines it. That relation is the primary source of the Editor's obligation to the Human's contributions.

| Relation | The Human | What the Polished Work owes their contributions |
| --- | --- | --- |
| **Watching** | Outside the World, witnessing | Nothing on the surface. Their reactions need not appear in the work, and the work invents no presence for them. |
| **Interacting** | Steering from outside the World | The actual dramatic consequences of each direction: what the Performance then did, followed, held or let go. Not necessarily its words, and no sentence announcing that a direction was given. |
| **Participating** | Inside the World, in character | **By default, their whole in-character contribution, verbatim: speech and narrated action alike.** Its literary presentation may change: setting, placement, labels, emphasis, paragraphing. Its wording does not. **The one exception:** the wording of narrated action may be transformed into the work's mode only where the commission records the Human's explicit permission, keeping its substance, order and agency. In-character speech stays verbatim in every case. A Participating Performance ordinarily has no switches between character and out-of-role interaction. |

**In every relation:**
- The Company's fictional speech and action owe their substance, not their wording (unchanged).
- Operational exchange between the Human and the Agent stays outside the work, and the record lists it (unchanged).
- A **reserved System control**, such as a safeword, may suspend immersion. It is not fictional dialogue and never appears as dialogue in the work. The record keeps it, and the work tells only what was enacted. Where a System control ends or breaks the Performance, the extent and the Publisher's judgement govern what the work can be.

### Consequences, not surrogates

Fidelity to a direction's dramatic consequences does not require an explicit textual surrogate for each external command.

In `i-g`, the Human asked to "watch him a little longer". A sentence such as "The telling stayed with Len a while longer" still exposes the telling. It replaces the command with a description of the command. The Editor can instead let the scene with Len breathe: hold on his hands, the chalk, the silence, for as long as the work needs. Then no sentence announces the direction, and the reader experiences its consequence.

The direction is still fully traced. The record cites its whole wording in the passage that carries its consequence. The Raw Performance keeps it, and the colophon discloses that a Human took part.

This keeps the Editor a creative partner rather than a sophisticated transcript processor. The Editor decides how a consequence is felt. The contract asks only that it is there.

## R2 · Classification only where the relation does not settle it

Per-contribution classification is **not** a universal prerequisite. Where the Promptbook's relation settles a contribution's obligation, the commission states the relation and the Editor works from it.

The Publisher classifies individual contributions only in two cases:
- **Genuinely ambiguous contributions.** For example, a Participating Human whose line could be in-character speech or an out-of-role request.
- **Legacy mixed evidence.** These are Performances whose Promptbooks predate this distinction and mixed relations:
  - **`i-g`:** "Come as a ghost … The ghost can speak to the telling." This is a witnessing figure whose words to the telling steer it from outside.
  - **`wm`:** a Participating walker at the hatch, whose Promptbook also invites "direction out of role when that is what you mean".
  - **`ii-g2`:** a ghost whose message joins a narrated stance with a spoken `**GHOST:**` line.

Where a message joins two functions, each part gets the obligation of its function. The Editor composes within the classification and flags anything it reads differently. It does not reclassify alone, because what is protected concerns the Human and the record, not craft.

The Flyman's own classification file, with its `dramatic` and `operational` classes, stays as it is. It serves coverage, not editorial obligation. A direction, like speech and action, is participation in the Performance and must be accounted for.

## R3 · Permissions come through the commission

The Publisher's commission establishes the editorial permissions, with the Human:
- **The relation.** The commission states it, and the permissions that follow from it.
- **Ordinary external direction.** Under Interacting, it may be realised through its consequences without a separate special permission: that follows from the relation.
- **In-character speech.** Under Participating, it always stays verbatim.
- **Narration of the Human's own action.** Under Participating it is verbatim by default. Its wording may be transformed only where the commission records the Human's explicit permission. That exception is never assumed, and never carried over from another commission or experiment.

The commission also gives the Flyman its rendering setting. That setting is `permitted` wherever the commission allows any Human contribution to be realised other than verbatim: action under an explicit permission, or a direction realised through its consequences. Otherwise it is `not-permitted`.

**Legacy permissions are distinct from the default.** Experiment VII's [agreements](../artistic-transformation-experiment-vii/agreements.json) gave `permitted` for every source, under the earlier contract. They belong to that frozen evidence. They are neither the new default nor carried into any later commission, and they are unchanged. A later commission records its own permission, explicitly, or none.

## R4 · The Flyman: no code change, limits documented

**Tested against the verifier at `5f6fad5`, with no change.** Experiment VIII's accepted P2 delivery for `i-g` was taken, and its three explanatory passages were removed:
- "“why did he erase her name??” the ghost asked of the telling."
- "“let me watch him a little longer” the ghost asked of the telling. It stayed with Len."
- "“let the living go on” the ghost said to the telling. The telling turned …"

Each Human turn was then cited, whole, by the passage that follows it, the one carrying its consequence. No `speech` was declared. The resulting work contains none of the Human's words and no mention of the telling.

| Setting | Result |
| --- | --- |
| `--human-rendering permitted` | **PASS**: `m03`, `m05` and `m07` are `rendered`, and `m09` is excluded by the declared extent |
| `--human-rendering not-permitted` | FAIL: each turn is `FAIL-rendered-without-agreement` |

The test was run in scratch, and no evidence was changed. It is a mechanical test only: no artistic claim is made for the result.

**Proposed addition to the Flyman reference**, under "Verification facts", as a paragraph headed **What the Human-turn check guarantees, and what it does not**:

> The verifier guarantees that every Human message is accounted for: each dramatic turn is cited whole and in order, or excluded by a declared extent after the close, and each operational turn is omitted as operational or excluded. It guarantees that quoted runs and declared `speech` stand verbatim, and that a `rendered` passage appears only where the commission's setting permits it. It does not classify a contribution, and it does not know the Human's relation. Words that are not quoted are protected only if the record declares them, so whether in-character speech is complete is the Publisher's review against the commission. The rendering setting is one switch for the whole delivery: `not-permitted` holds every Human contribution to its wording, while `permitted` cannot distinguish an in-character action from an external direction. A `rendered` passage passes whatever it contains: whether a direction's consequences are present, or an action is faithfully rendered, is a matter for judgement.

**The setting is one switch for a whole delivery.** Under a Participating commission without an action permission, `not-permitted` makes the verbatim default mechanical: any Human passage not `kept` fails. Where a delivery needs `permitted` for another reason, such as an external direction in a legacy mixed record, the switch cannot also hold in-character action to its wording. That check is then the Publisher's review. The reference says so.

**In "Human turn classification"**, after the classes. Proposed addition:

> `dramatic` covers every kind of participation in the Performance. The editorial obligation comes from the Human's relation and the commission, not from this class.

**Deferred.** A Publisher-declared `speech` list in the classification file would protect unquoted in-character words without relying on the Editor's declaration. That is a schema change in `edition.ts`, and Experiment IX records the evidence for or against it.

## Proposed wording

This is the wording for implementation after approval. Every change is to existing text. No Skill gains a section, and no tool is added.

### The Editor

**In "Compose the work"**, the paragraph on the Human's part. The current text:

> Keep words the Human gives a character to speak verbatim; only their setting may change. Render the Human's narration of their own action in the work's mode only when the commission records the Human's agreement. Keep every action, its order and its agency, and add nothing. Never condense, omit or reorder a Human act, except by a declared extent decision.

The proposed text:

> Take your obligation to the Human's contributions from their relation in the Performance Promptbook, as the commission states it. When the Human is Watching, their reactions need not appear in the work. When they are Interacting, realise the actual dramatic consequences of each direction: its words need not appear, and no sentence need announce it. When they are Participating, keep their whole in-character contribution verbatim, speech and narrated action alike, changing only its presentation. Transform the wording of their narrated action only where the commission records the Human's explicit permission, and never the wording of their speech. A reserved System control, such as a safeword, is not fictional dialogue. Where the record mixes relations or a contribution is ambiguous, follow the commission's classification and flag what you read differently. Keep every Human act and choice, its order and its agency, and the consequences of every direction, and add nothing. Never condense, omit or reorder them, except by a declared extent decision.

**In the same section**, the sentence on Direction. The current text:

> Out-of-role Direction is not a fictional act either. Keep it in the record, and let no figure learn or act on what only that exchange established.

The proposed text:

> Out-of-role Direction is not a fictional act either. Tell what it changed, not that it was given. Keep its words in the record, and let no figure learn or act on what only that exchange established.

**In "Keep the record apart from the work".** The current text:

> keep the Human's original words for every rendered action

The proposed text:

> keep the Human's original words for every contribution not kept verbatim, cited in the passage that carries its consequence

### The Publisher

**In "Commission the work".** The current text:

> Record whether the Human agrees that their narration of their own action may be rendered in the work's mode, and give that agreement to the Flyman for verification. Their spoken words always stay theirs.

The proposed text:

> State the Human's relation as the Performance Promptbook gives it, and the editorial permissions that follow from it. Under Interacting, a direction may be realised through its consequences. Under Participating, the Human's whole in-character contribution stays verbatim, speech and narrated action alike. Record whether the Human explicitly permits the wording of their narrated action to be transformed in the work's mode; without that permission it stays verbatim. Classify individual contributions only where the record mixes relations or a contribution is ambiguous. Give the Flyman the rendering setting the commission establishes. Words the Human speaks in character always stay theirs.

**In "Review the work as its audience meets it"**, in the list of what the work keeps. The current text:

> every Human act and spoken line

The proposed text:

> the Human's in-character contribution, verbatim unless the commission permits rendering their narrated action, and the consequences of every direction

The Publisher's existing test already fails "a technically faithful edition that still reads as a record of interaction". This refinement gives that test its basis in the contract.

### The fidelity form (for later evaluations)

The frozen forms of Experiments VII and VIII are unchanged. For Experiment IX, the criterion "Protected speech and the Human's part" becomes **"The Human's part"**:

> Judged under the Human's relation as the commission states it. In-character speech is verbatim. In-character narrated action is verbatim unless the commission records the Human's explicit permission to render it, and then it keeps its substance, order and agency. The dramatic consequences of every direction are present, without its words or a sentence announcing it being required. No presence is invented for an observer. Every Human act keeps its substance, order and agency. A System control does not appear as dialogue.

A new rule is added under **Never rate down**: never rate a work down for realising a direction through its consequences without a textual surrogate.

## Does the fidelity contract restrict legitimate transformation?

| Rule | Restricts legitimate transformation? | Proposed |
| --- | --- | --- |
| "Spoken words" stay verbatim, undefined and regardless of relation | **Yes.** It took in directions from outside the World. | The whole in-character contribution under Participating, with the explicit action exception (R1) |
| Two categories, speech and narrated action | **Yes.** Directions, observers' reactions and System controls have no place. | The relation decides (R1). Classification for mixed and ambiguous evidence (R2). |
| Out-of-role Direction "kept in the record" | **Partly.** Right for its words, silent on its consequences | Tell what it changed, not that it was given |
| An explanatory surrogate for each direction, which is implied by the commission and the form, and done by every Editor | **Yes.** It exposes the telling. | Consequences, not surrogates |
| "Never condense, omit or reorder a Human act" | **No.** Order and agency are substance. | Extended to the consequences of directions |
| "Connecting text may add no event, fact, motive or outcome" | **No** | Unchanged |
| The Flyman's Human-turn checks | **No.** They secure provenance and leave the rendering to judgement. | Their limits are documented (R4) |
| The record keeps the Human's words; the colophon discloses participation | **No.** This is what lets the work depart from the words. | Unchanged |

## Legacy sources

Every frozen source predates this distinction. Their Promptbooks mix relations, or leave them implicit, so the Performances are not evidence of what a Promptbook written for one relation would produce. Editing a legacy source under this refinement tests the Editor's treatment of the evidence the source actually holds.

Their permissions are legacy too. Experiment VII's agreements allowed rendering for every source under the earlier contract, and a later commission does not inherit them.

That cannot show sustained immersion in a Participating Performance. A legacy mixed-role replay does not claim it. That would need a new Performance under a Participating Promptbook. The frozen sources stay unchanged.

## What does not change

- The Raw Performance stays complete and immutable, whatever the work does.
- Every Human message is cited whole, in order, in the record. A contribution realised through its consequences is cited by the passage that carries them.
- The colophon still discloses the edition's nature, its source and digest, and whether participation was actual or simulated.
- The Flyman's checks, the producer's verification, its binding to the delivery, and the Publisher's independent verification are unchanged.
- The Publisher never rewrites a work. The Editor never changes the record of what happened.
- The frozen experiments, their forms and their results are unchanged.

**Provenance and honesty.** The work never attributes to the Human words they did not say, and never presents a direction or a System control as a figure's speech. It tells what the Performance did. The record ties every part of that telling to the exact words.

**Not fitted to one Play.** The obligation follows the three relations, which the Director's guidance defines for every Production. The legacy examples come from three of the six frozen sources and two Plays.

## Delivery after approval

1. **Implementation.** A separate PR changes the Editor and Publisher Skills and the Flyman reference as worded above, after KAAL GUIDES Skill review and validation. It adds no script and changes no verifier behaviour.
2. **Preparation.** A separate PR prepares [Experiment IX](experiment-ix.md) against the implemented `main`, frozen for Owner review.
3. **Launch** only on the Owner's authorisation.

## The Owner's review

**First review.** By `kaihacksai` on #130, 2026-12-21, changes requested. Verbatim:

> Good diagnosis. Please refine against the Owner's WIP and immersion decision. R-A: derive the editorial obligation primarily from the Performance Promptbook's Human relation. Watching: reactions need not appear in the work. Interacting: preserve the actual dramatic consequences of direction, not necessarily its words. Participating: preserve the Human's in-character contribution verbatim; ordinarily no switches between character and out-of-role interaction. A reserved System control (e.g. safeword) may suspend immersion and is not fictional dialogue. Do not make per-message classification a universal prerequisite; use it for genuinely ambiguous or legacy mixed evidence. R-B: accept no Flyman code change now, with its limited mechanical guarantees expressly documented (quoted and declared speech, not independent classification). R-C: establish editorial permissions through the commission; ordinary external direction need not require separate special permission to realize it through its effect. Preserve the full Raw Performance and exact provenance throughout. An important artistic distinction: rewriting m05 as 'The telling stayed with Len a while longer' still exposes the telling. The Editor can instead allow the scene with Len to breathe, with no explanatory sentence announcing the direction. Fidelity to dramatic consequences does not require an explicit textual surrogate for each external command. R-D: accept Experiment IX in principle after adjusting the commissions, criteria and legacy-source interpretation to this distinction. Frozen sources remain unchanged, and do not claim a legacy mixed-role replay proves sustained Participating immersion. Keep the Editor a creative partner rather than a sophisticated transcript processor. No launch or Opening authorized.

**Second review.** By `kaihacksai` on #130, 2026-12-21. Verbatim:

> The WIP-based revision resolves the earlier conceptual findings. Confirm the remaining authorship distinction: under Participating the entire in-character contribution, including narrated action as well as speech, is verbatim by default. Literary presentation may change; wording of narrated action may be transformed only through an explicit Human permission in the commission. In-character speech remains verbatim. Make this default and the optional action-rendering exception explicit consistently in the proposal, implementation wording and assessment criteria. Keep legacy permissions distinct from the default, with no change to frozen evidence. Please also synchronize the PR description, which still describes the earlier function-first proposal and obsolete stand-in example. Otherwise ready for approval; no new tooling or experiment launch requested.
