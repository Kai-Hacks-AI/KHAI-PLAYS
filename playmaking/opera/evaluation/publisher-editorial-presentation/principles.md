# Responsibility boundaries and editorial principles

These are candidates for Owner review. They describe editorial policy and craft. How a renderer, filter or live pipeline implements them belongs to the Flyman.

## Responsibility boundaries

| Role | Owns | Does not |
| --- | --- | --- |
| **Director** | Enactment. The Production, the Promptbooks, the raw Performance and its TO LOAN card. Every remedy that changes what was performed: rerun, Strichfassung, revised Promptbook or a new Performance. Recording where the authored close fell. | Decide audience, target or edition. |
| **Editor** | Editorial expression. Reads the authored material against the raw Performance and makes an edition that serves the commission. May remove or reshape assistant behaviour and redundant explanation inside the performed output. May improve rhythm, economy, transitions and immersion. Records the treatment and revises when the Publisher returns the edition. | Re-enact, invent events, change what the Company chose, close what was left open, cross a knowledge boundary, or silently repair a dramatic failure. |
| **Publisher** | Publication. Agrees audience, target, deliverable and permissions with the Human. Writes the commission. Reviews the edition against the commission and the raw record, then accepts it or returns it to the Editor for revision. Escalates anything that would change the dramatic record to the Human and the Director. | Edit the work itself, or prescribe individual edits. |
| **Flyman** | Technical delivery. Phase filtering, rendering to a target’s format, the live presentation path, edition storage, and tooling for alignment and digests. Reports which runtime capabilities exist, for example whether phases are tagged. | Make editorial choices. Every automated rule implements a Publisher policy. |
| **Human** | Retained authority throughout. In live presentation, the participant keeps out-of-role access to pause, ask or stop. Approves what is published. | — |

The Editor is a creative partner. It is not a second Director. The Director decides what happens in the Performance. The Editor decides how what happened is told to a reader or audience. That line holds as long as every dramatic event, choice, open outcome and knowledge boundary in the edition can be traced to the raw record.

## Three kinds of treatment

| Kind | Who | Judgement | Examples from the archive |
| --- | --- | --- | --- |
| **Mechanical phase filtering** | Flyman, under a Publisher policy | None. Applied by the runtime’s phase tag. | Preparatory commentary, navigation after the Performance |
| **Technical rendering** | Flyman, under the target’s house style | None about meaning. Typography only. | Speaker labels, heading levels, how stage directions are set |
| **Creative editorial treatment** | Editor, within the commission | Full editorial judgement, bounded by the invariants below | Condensing a release checklist, reshaping an explicit handover into the scene, cutting a repeated rule restatement, smoothing a transition, shaping how the edition ends |

Mechanical filtering removes only what lies outside the performed phase. It cannot reach any intrusion inside the performed text. Arm M in [Experiment VI](experiment-vi.md) measures what this layer achieves alone.

## The Editor’s inputs

The Editor normally receives:

- the authored Play;
- the relevant Company;
- the active Performance Promptbook and Pitch;
- the raw Performance;
- the Publisher’s commission.

Comparing the authored material with what was performed is what makes editorial judgement possible. With the Promptbook in hand, the Editor can see three things:

- which lines perform the invitation;
- which explanations restate a rule the scene already carries;
- which facts a Persona or the participant could know at that point.

## The commission

The commission states the artistic intention and the permitted scope. It does not list edits. It should cover:

- the audience and the target;
- what the edition is for, for example “a reading edition that a reader who was not present experiences as one continuous telling”;
- how far the Editor may go, for example whether Human contributions may be condensed and whether the edition may end at the authored close;
- the invariants, as below;
- the deliverables: the edition, the edition record and a short editorial note;
- how the Publisher will review and accept the edition.

## Candidate editorial principles

1. **The raw record stays authoritative.** Edit from the native record or a verified exact export. Never edit from an earlier edition. The source is never modified, and each edition names its source and digest.
2. **Serve the commission.** An edition that changes nothing may be faithful and still fail its editorial purpose. Leaving material untouched is a choice, and it needs a reason as much as a cut does.
3. **Remove the assistant, keep the drama.** Inside the performed output, the Editor may remove or reshape preparatory talk, rule restatements, conformance checklists, stacked affordances, acknowledgement echoes, scripted prompts and redundant explanation. Before doing so, the Editor checks the authored material for what the passage establishes, then makes sure the edition still establishes it.
4. **Keep the invariants.** Keep every dramatic event, every choice the Company made, every open outcome, every meaningful Human contribution and every knowledge boundary. Wording may change. Substance may not.
5. **Knowledge boundaries hold in substance.** Some lines state what the participant can perceive or reach, or what a Persona has not disclosed. An Editor may reshape such a line, but the edition must still show the boundary. For example, a reader must still be able to tell that the ghost goes unheard and that Len’s motive stays open.
6. **Do not invent.** Connecting or rhythmic text is allowed if it adds no event, fact, motive or outcome. Fictional time, Piece text and the order of events are facts.
7. **Do not silently repair.** The Editor flags a dramatic failure, such as a knowledge leak, an unsupported detail or an incomplete scene. Any treatment of a failure is declared in the edition note. If it would change the dramatic record, the Publisher escalates it to the Director and the Human.
8. **Shape the ending openly.** The Editor may propose where the edition ends, for example at the authored close with later material presented as a declared coda. Events after the close must not disappear. They are kept or listed. The Director’s recorded close and the Publisher’s acceptance govern.
9. **Human words belong to the Human.** The Editor may render a Human contribution and place it. Condensing or rewording it needs the commission’s permission. That permission rests on the Human’s agreement with the Publisher.
10. **Every change is traceable.** The edition record aligns each passage of the edition to its source span. It also declares the kind of treatment and lists omissions. Any difference without a declaration is a defect.
11. **Tell the audience what they are reading.** State the edition type, the source, whether participation was simulated, and where the raw record can be found.
12. **Live and captured editing are different.** Do not assume the same freedom for both targets. See the next section.

## The edition record

The edition record shows what the Editor did and lets the Publisher review it. It carries:

- the source and its digest;
- the commission;
- the editorial note, which states the intention and the main choices;
- the alignment of edition passages to source spans;
- for each passage, the kind of treatment: kept, trimmed, reshaped, bridging or omitted;
- the flags raised;
- the Publisher’s review rounds and acceptance.

The record is policy. Its file format belongs to the Flyman ([decision D5](decisions.md#d5-where-the-edition-record-lives)).

## Captured and live targets

| Concern | Captured publication | Live presentation |
| --- | --- | --- |
| Who reads | An audience who did not take part. Second-person address now reaches the reader. | The participant, and possibly onlookers. Second-person address reaches the person playing. |
| What the Editor can see | The whole record, with hindsight about which lines mattered later | Only the messages so far. A line’s later significance is unknown. |
| Effect of an edit | Changes what the reader sees. The Performance is over. | Changes what the participant sees, while the Company’s context keeps the unedited text. |
| Knowledge drift | Not applicable | The main risk. Suppose an edit removes “*If you speak, your words go into the telling*”. The participant no longer knows a rule the Company assumes they know. |
| Editorial freedom | Full creative treatment within the commission and invariants | Narrower. Phase filtering and rendering are always available. Creative edits are limited to material whose removal leaves what the participant can know, do or decide unchanged, such as a second or third statement of the same affordance. Anything wider is an open decision. |
| Invitation and out-of-role lines | Their function as a cue is spent. The Editor may reshape them into the telling if what they establish survives. | They are the participant’s cue and protect retained authority. Keep them. |
| Closure | The Editor proposes the ending. The Publisher accepts it, with the Director’s recorded close. | The ending cannot be shaped in advance. Later replies are a source matter (PR #80’s System proposal). |

The table shows one way out of knowledge drift: feed the edited text back into the Company’s context, so both sides share the edition. That would make the Editor part of enactment, which is Director territory. It is recorded as [decision D4](decisions.md#d4-scope-of-live-editing) and not proposed here.
