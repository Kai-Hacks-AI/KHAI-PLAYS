# Sources

There are six sources. Three are comparable with Experiment VI and three are previously unseen. Previously unseen means that no Editor or Publisher in Experiment VI and none of the refinement work (#91, #93) used the Performance. Every source is a complete Raw Performance with the Human's part marked.

## Comparable sources from Experiment VI

They are reused from Experiment VI's frozen corpus, byte for byte and with the same digests. Their E2-final editions form the earlier baseline in the Owner's blind reading.

| Id | Play | Human | Why this one |
| --- | --- | --- | --- |
| `i-g` | Coastal ferry | Actual | The only actual-Human source in Experiment VI. Its turns are in chat register, the hardest case for a standalone telling. The E2 Publisher returned it for a cut reply. |
| `ii-g2` | Coastal ferry | Simulated | A first-person, action-narrating Human. Its Reviewer recorded a limited Publisher role breach, so it tests the Publisher. |
| `iv-d2` | Country hotel wedding | Simulated | Six Human turns of first-person action. It is the clearest opportunity for rendering under R1. |

The other three Experiment VI sources are left out to keep the experiment small:
- `ii-v2` is close to `ii-g2`;
- `iv-d3` is close to `iv-d2`;
- `iii-4.1` was declined for a room-path artefact, not for its source.

## Previously unseen Performances

| Id | Record | Play | Human | Why this one |
| --- | --- | --- | --- | --- |
| `i-v` | `hacks-experimental-evaluation/runs/experiment-i/voice/01/transcript.md` | Coastal ferry | Actual. The Owner, with advisor support recorded on the Owner side. | The sibling of `i-g`, never edited. The Human speaks from within the arrival's place. |
| `hz` | `director-hacks-validation/runs/hazel/session.json` | Country hotel wedding | Simulated | A different Production and Director from Experiment IV. It has seven Human turns, and the guest's added pair of eyes makes a flower arrangement a sightline problem. |
| `wm` | `distributed-performance/evidence/performance.md` | *The Window Map*, which no Editor has seen | Actual. The Owner, as a walker. | A new Play, a distributed Company, ten Human turns, and moments of waiting in silence. It is the strongest test of generalisation. |

**Preparation.**
- `i-v` uses the `transcript` format and `hz` the `codex-session` format. The Flyman's `prepare-sources` already reads both, and the Hazel record's performer archive has the same shape as Experiment IV's.
- `wm` is a street-side transcript with `**Human**` and `**Performance**` headings, a format `prepare-sources` does not read. The Flyman Skill is not changed for it. A Workshop-local extraction will produce `source.json` in the same schema, and it must regenerate the committed transcript byte for byte, or the source is not used.
- The raw record shows only what reached the Human. The roles' restricted material stays in the Owner's custody ([D4](decisions.md#d4-the-window-map-promptbook)).

**Alternate.** `ash`, from the same validation, instead of `hz`. In Ash the Company read Ada's seating as the ceremonial threshold. That tests whether the Editor flags a dramatic failure instead of silently repairing it ([D2](decisions.md#d2-the-unseen-wedding-source)).

## Considered and excluded

| Material | Reason |
| --- | --- |
| The Playwright Performance transcripts for the family car trip, the ferry variant and the wedding | They are converged scripts taken from the Owner's PR comments. They have no marked Human turns, so they are not Raw Performances. |
| The closure-resumption runs `p1`–`p8` | They are resumptions from a cutoff that test the ending, not complete Performances |
| The other Experiment II, III and IV runs | They are comparable to the chosen sources. One unseen source per Play is preferred over several near-duplicates. |
| The Independent World Productions | They are frozen with an inert preflight, and not yet performed |
| New Performances commissioned for this experiment | Possible, but they would add a Director stage. See [D2](decisions.md#d2-the-unseen-wedding-source). |
