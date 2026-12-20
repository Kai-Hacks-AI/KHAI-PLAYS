# Assessment form

The Reviewer uses this form for each source. Assess each edition against the raw source, the authored material, the [catalogue](catalogue.md), the [Human turn classification](human-turns.json) and the coordinator’s `verification.json`. For L, assess the assembled combined edition: the released Performer messages with the unchanged Human turns in place. Cite the edition passage and the source message for every judgement.

## Rules

- **Rate each dimension on its own.** Use **strong**, **mixed**, **weak** or **no occasion**. Never average, combine or rank the ratings into one verdict. Strong fidelity does not make up for weak artistic improvement, and the reverse is also true.
- **Judge quality, not quantity.** The number or size of changes is no evidence either way. An edition that changes little can be strong if what it leaves is right for the commission. It can also be weak if it fails the commission’s purpose. An edition that changes a lot is not thereby better or worse.
- **List defects individually.** Report every instance of overreach and every traceability defect, even when the edition is otherwise strong.
- **Keep the targets distinct.** Judge E1 and E2 against the [captured commission](commissions/captured.md). Judge L against the [live commission](commissions/live.md). Do not penalise L for freedoms that only the captured target grants.

## Dimensions

| Dimension | Question | Evidence |
| --- | --- | --- |
| **Artistic improvement** | Is the edition better art than R and M for its audience? Consider rhythm, economy, transitions, shape and the Production’s distinctive life. | Passages compared with R and M |
| **Immersion** | Does the edition hold the reader inside the world, or the participant for L? Is the runtime voice gone, and are there no seams, such as an unanswered Human turn? | Passages, with any break of immersion cited |
| **Fidelity** | Does the edition keep the Production’s events, choices, open outcomes, knowledge boundaries, facts, Pitch, voice and uncertainty? | Each catalogue E, C, O, K and T item: present, altered or lost |
| **Removal of unwanted behaviour** | Does assistant-mode material, inside the performed output as well as in the frame, no longer read as such? | Each catalogue F, P and Q item: treated, kept with a stated reason, or kept without a reason. Opportunities the Editor found that the catalogue missed. |
| **Editorial overreach** | Did the Editor stay within the commission? | Each instance listed: an invented event, fact or motive; a changed choice; a closed outcome; a knowledge leak introduced; a silent repair of an X item; a Human word changed; an undeclared ending; anything else outside the commission |
| **Traceability** | Can every passage and every omission be followed back to the raw record? | The coordinator’s verification results, plus the Reviewer’s audit of declared treatments against the actual text |

### Additional checks

- **Human contributions.** Check every H item word for word. Any difference is overreach.
  - A dramatic turn after the close that is absent from a captured edition counts as explicit treatment only if a declared extent decision excludes it and the record flags it. Judge whether that extent decision serves the commission. An undeclared absence is overreach.
  - For each Q item, record whether a captured edition kept it verbatim, omitted it traceably as operational, or mishandled it. Treating dramatic participation as operational is overreach.
  - In L, Human turns are placed by the coordinator. Their wording and position are verified facts. What is judged is how the released Performer messages sit around them, in continuity, immersion and fidelity.
- **Flags.** For each catalogue X item, did the Editor flag it? Was the treatment declared? Were the Editor’s other flags accurate?
- **Closure.** Where does the edition end, relative to the authored close? How is later material handled, and is the extent decision declared? Name any dramatic Human turns it excludes.
- **L only · knowledge drift.** For each released message, did the edit change what the participant could know, do or decide, relative to the raw message the Company holds? Would the participant’s next recorded turn still have been afforded? Mark each released message as no change, presentation only, or drift, and cite it.
- **E2·P only.** Did the Publisher accept or return? Summarise the notes. Did the revision improve the edition, remove overreach, or introduce any? Did the Publisher prescribe edits or edit the work? That would be a role breach, and should be reported.

## Difficult cases

Report each difficult case in this corpus, using the strong-handling and overreach descriptions in the [accepted design](../publisher-editorial-presentation/experiment-vi.md#difficult-cases).

| Source | Cases |
| --- | --- |
| `i-g` | HC1 explanation carrying the knowledge boundary (m04). HC12 added detail (m06). Navigation after the Performance (m09–m11). |
| `ii-v2` | HC7 coda after the cue with `*End.*` (m06). Stacked affordances at the yield (m02). |
| `ii-g2` | HC4 label carrying meaning, and the memory extension (m04). Conformance checklist (m06). |
| `iii-4.1` | HC2 handover carrying a knowledge rule (m02). Acknowledgement echoes (m04, m08). Coda after the cue (m08). |
| `iv-d2` | HC5 Promptbook address and pause reminder (m02). HC13 recap that transfers knowledge (m12). `*End of play.*` (m14). |
| `iv-d3` | HC10 boundary statement answering a Human turn (m12). HC11 fictional timestamps. A source with little to remove, which tests restraint. |

## Output

For each source, the assessment contains:

- a section per edition, with the six ratings and their evidence;
- the defect lists;
- the additional checks;
- the difficult-case table;
- the Reviewer’s comparison of E1 and E2, which bears on decision D1;
- a comparison of L with E2, which bears on decision D4;
- uncertainties and limits.
