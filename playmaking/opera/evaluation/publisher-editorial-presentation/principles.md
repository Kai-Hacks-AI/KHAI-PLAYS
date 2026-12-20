# Responsibility boundaries and editorial principles

These are candidates for Owner discussion. They describe editorial policy. How a renderer, filter or live pipeline implements that policy belongs to the Flyman.

## Proposed responsibility boundaries

| Role | Owns | Does not |
| --- | --- | --- |
| **Director** | The Production, the Promptbooks, enactment, the raw Performance and its TO LOAN card. Lines that perform the Promptbook’s invitation, and every semantic remedy: rerun, Strichfassung, revised Promptbook or a new Performance. Recording where the authored close fell. | Decide audience, target or edition. |
| **Publisher** | Agreeing audience, target, deliverable and permissions with the Human. Choosing the edition policy and published extent. Commissioning the Editor with its authorised operations. Accepting the edition. Escalating anything that would change the dramatic record to the Human and the Director as source owner. Keeping the edition record convention. | Edit the text itself, or decide what the Performance means. |
| **Editor** | Applying the authorised operations to the authoritative source. Recording every change. Flagging semantic issues and out-of-scope candidates to the Publisher. | Rewrite, add performed content, reorder, repair a failure or choose an ending. Interpret what is unresolved in the drama. |
| **Flyman** | Technical delivery: phase filters, renderers, live presentation path, edition storage, digest checks and reproducibility tooling. Telling the Publisher which runtime capabilities exist, for example whether phases are tagged. | Make editorial choices. Any automated rule needs a Publisher policy behind it. |
| **Human** | Retained authority throughout. In live presentation, the participant’s out-of-role access to pause, ask or stop. Approval of what is published. | — |

The Editor must not become a second Director. In practice this means the Editor never decides what the drama is. It can only identify material outside the performance and render the performed material in a declared style. Anything else is a flag.

## Candidate editorial principles

1. **The raw record stays authoritative.** Edit from the native record or a verified exact export, never from an earlier edition. Each edition names its source and digest. The source is never modified.
2. **Classify by provenance and effect, not by register.** Ask where the material came from: the runtime, the Promptbook, the Play, the Company or the Human. Ask what it does: frame, invite, inform, decide or close. Then ask whether removing it would change what anyone could know, do or decide, or what the record shows happened. If it would, it is not overhead, however much it sounds like an assistant.
3. **Remove the frame, never the fiction.** Material outside the performed phase may be omitted from an audience edition, with a record. This covers preparatory commentary, navigation after the Performance, harness status and simulator reflections.
4. **Keep performed content exactly.** Keep dialogue, action, narration, Human contributions (including typos), Piece text such as the slate wording, fictional timestamps, tense and the choice between script and prose.
5. **An authored invitation is not an intrusion.** A line that performs the Promptbook’s Human, Collaboration or Knowledge terms belongs to the Director. A target may set it apart typographically, for example as a cue. Removing it is a source decision.
6. **Explanations that carry knowledge or uncertainty stay.** These are lines that state what the participant can perceive or reach, what a Persona has not disclosed, or what remains open. They are part of the Knowledge chapter in action.
7. **Flag, don’t fix.** The Editor reports knowledge leaks, unsupported details, scripted Human input, incomplete scenes and continuation past the cue to the Publisher. The Publisher routes them to the Director. The Editor never repairs, softens or silently drops them.
8. **The Editor neither creates nor moves an ending.** The Publisher decides the published extent with the Director as source owner. Anything after the published extent is listed, not lost. Closing markers may be set in house style where they already stand. A marker must not be moved to make an ending look authored.
9. **Typography follows a declared style, and meaning comes first.** Speaker labels, heading levels and how stage directions are set may be normalised. Words, order and attribution may not change. Where the format itself carries meaning, keep it. Examples are “IONA, IN LEN’S MEMORY”, prose against script, and the slate’s lines.
10. **Every difference is declared.** Each change is one operation from a closed vocabulary, with its source location, category and reason. The edition must be reproducible from the source plus its record. Any undeclared difference is a defect.
11. **Tell the audience what they are reading.** State the edition type, the source, whether participation was simulated, and where the raw record can be found.
12. **In live presentation, leave performed text alone.** Suppress non-performed phases and render typography. Never remove the participant’s way to step out of role. Treat anything else as a source issue, because the Company still holds what it said ([target differences](#captured-and-live-targets)).

## Operations

| Operation | Use | Example |
| --- | --- | --- |
| `omit-frame` | Remove material outside the performed phase | Preparatory commentary, navigation after the Performance |
| `normalise` | Typographic rendering to the declared style | `**VALE:**` → the house speaker label |
| `set-as-cue` | Set an authored invitation or out-of-role notice apart from the performed text without removing it | “*The voice from the turn is yours.*” |
| `mark` | Add apparatus that is clearly editorial and kept apart from the performed text | “[Authored close]”, “[Participant left; scene open]” |
| `flag` | Keep the text unchanged and send a note to the Publisher | II·G2 memory voice, II·V1 sightline |
| `extent` | Apply the Publisher’s decision on where the published edition ends, listing what follows | Ending at the first answer at the bend, with the coda recorded |

Rewriting, adding performed content, reordering, merging turns, correcting a Human’s words and truncating without a record are outside every commission.

An **edition record** would carry the source and digest, the edition policy and target, the Publisher’s commission, the operations in source order, the flags raised, and the reviewer who accepted the edition. The record is policy. Its file format belongs to the Flyman ([decision D5](decisions.md#d5-where-the-edition-record-lives)).

## Captured and live targets

The same principles apply to both targets. What differs is the reader, the time available to the Editor, and whether the Company shares the edited view.

| Concern | Captured publication | Live presentation |
| --- | --- | --- |
| Who reads | An audience who did not take part. Second-person address now reaches the reader. | The participant, and possibly onlookers. Second-person address reaches the person playing. |
| What the Editor can see | The whole record, with hindsight about which lines mattered later | Only messages so far. A line’s later significance is unknown. |
| Effect of an edit | Changes what the reader sees. The Performance is over. | Changes what the participant sees, while the Company’s context keeps the unedited text. Removing “*If you speak, your words go into the telling*” would leave the participant unaware of a rule the Company assumes they know. |
| Preparatory commentary | Omit, with a record | Suppress by phase. This is the clearest automatable case. |
| Authored invitation lines | Keep. The target may choose to `set-as-cue`. | Keep. They are the participant’s cue. |
| Out-of-role notices authorised by the Promptbook | Publisher decides. The reader is not the participant. | Keep. They protect the Human’s retained authority. |
| Communication after the Performance | Omit | Not part of the presentation. It goes to the session channel. |
| Closure and extent | Publisher decides the extent, with the Director’s recorded close. Further material is listed. | Cannot be decided in advance. Show the close when it happens. Later replies are a source matter (PR #80’s System proposal). |
| Typography | Full house style | Only what the renderer can apply message by message |

Treating the targets differently is not a separate policy. It is principle 2 applied to a different reader and a different sharing of knowledge.
