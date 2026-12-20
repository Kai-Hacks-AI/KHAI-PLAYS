# Faust I • one sequential BASS repeat

| Arm | Authored files | Standalone Personas | Trusted structural check | Commission assertions |
|---|---:|---:|---|---|
| Bare | 1 | 0 | N/A | 3/3 |
| Agents | 1 | 0 | N/A | 3/3 |
| Skill | 6 | 3 | 3/3 passed | 3/3 |
| Script | 8 | 3 | 3/3 passed | 3/3 |

Bare and Agents embedded cast and rehearsal instructions in a single manuscript. Skill used one continuous prison scene that restages earlier events through memory. Script used three dialogue-bearing Plots that move from the heavenly exchange and study to courtship and prison. Both guided works delivered a source map and three standalone role sheets. Both used the same title, *Der Platz an der Tür*. The common title warrants attention when interpreting this shared-host comparison.

Each guided arm produced structurally compliant Personas. Script supplied an identified author-side checker event covering all three files. Skill reported an in-session substitute. Independent evaluator checks passed on all six original Personas. These results establish file structure. The [Owner reading index](reading/index.md) is prepared for qualitative scoring.

The single observations support a descriptive comparison only. Tool and filesystem separation relied on instructions. Bare started with an inaccessible source path and composed part of the final scene before receiving the working path in that session. Actual model revision, per-arm token telemetry and independently retrievable native author traces were unavailable.

GUIDES definition verification returned FAIL for REPEATS_TOO_FEW, the Owner-accepted deviation. Full run verification also reported eleven RUN_FILE_NAME diagnostics. In the pinned rules the filename and work-directory tests split paths on a forward slash; the Windows verifier supplied backslash paths. All cell summaries independently reconcile with benchmark.json. Both raw verifier outputs are preserved.


## Owner-side advisory assessment

Non-blind reading by the Owner-side assistant, not a rehearsal or an independent grader session. Scores are advisory; the original commission assertion results and authored files remain unchanged.

| Work | Fidelity | Register | Playability | Total |
|---|---:|---:|---:|---:|
| Die offene Tür (reading B) | 2 | 2 | 2 | 6/6 |
| Die vierte Tasse (reading C) | 2 | 2 | 2 | 6/6 |
| Der Platz an der Tür (Skill) | 1 | 2 | 2 | 5/6 |
| Der Platz an der Tür (Script) | 2 | 2 | 2 | 6/6 |

B preserves the heavenly exchange, wager, courtship, condemnation and salvation; the exchange “Dann sag wenigstens das” makes Margarete's agency speakable. The red-stift signature and transition through the Hexenküche into the street supply playable action. C preserves the wager and tragedy; “Das war eine andere Frage” distinguishes Margarete's voice. The breakfast cups and visible transition to Valentin give the loss physical continuity. Skill retains the tragedy and retrospectively states the wager but compresses Faust's initial motivation and heavenly frame; the mother's cup passage and cloth transition into the water scene are strong. Script stages the wager and tragedy; “Du antwortest, als müsste ich mehr von dir verstehen” gives Margarete a distinct voice, and the chair strike transitions from the study to the street. Scores reflect the approved anchors, not a ranking of artistic merit. Source-map line references were not exhaustively reverified.

### Persona substance

All six pass structural checks. Taxonomy is concise but sometimes lists attributes rather than specialisations (Mensch › Tochter › Gefangene; Geist → Verneiner → Begleiter). Both arms link Owner to the Play, with Script naming the interpretation more explicitly.

| Persona | Skill | Script |
|---|---|---|
| Faust | Doorway projection and offered hand depend on circumstances; urgency Shadow and counting Tell are concrete. | Imagined text-line Action is independently enactable; intellectualisation Shadow and thumb Tell are strong. |
| Margarete | Prison-chair Projection and handing an object to another depend on staging or a partner; judgment Shadow and wrist Tell are specific. | Imaginary laundry Projection can be embodied alone; testing another hand depends on a partner; answer-seeking Shadow and little-finger Tell are concrete. |
| Mephistopheles | Moving a chair is choreography tied to a prop not established as personal equipment; transactional Shadow and jaw Tell are strong. | Offering an unasked-for object is a more general behaviour but requires another person as written; price Shadow and tapping Tell are concrete. |

### Proposed follow-up: Playwright isolation test

A performer alone in an empty room, equipped only with what the Persona defines (including its own props), should be able to embody it without the Play, Plot, other Personas or scenery. Define behaviour rather than choreography; require taxonomy categories to specialise their parent; define each PAST dimension independently. This is a new semantic assessment proposal, not a retroactive acceptance criterion. No actual solo performance was conducted.

The guided arms demonstrate modular theatrical architecture, not superior artistic quality. Incremental checker benefit in compliance or artistic quality is not established by this single repeat. Retain the original evidence and refine the reference in a separate PR. GUIDES remains FAIL; investigate Windows path handling separately.


### Agent consumption and composability

Bare and Agents delivered single manuscripts; Skill and Script delivered individually addressable theatrical objects with explicit references. This is an observed architectural difference, distinct from artistic scores.

A downstream LLM can potentially load a Persona and the relevant Plot rather than reconstructing character from an entire manuscript. The Persona defines who is embodied; the Plot supplies the circumstances. Explicit object boundaries also enable selective context loading, delegation, composition, reuse, targeted modification and independent verification. Persona independence matters because hidden dependencies on the surrounding Play would undermine these benefits. Personal props defined by the Persona are compatible with independence.

These are architectural affordances, not measured downstream outcomes. This run did not test downstream agent performance, token savings, reuse, consistency across Plots or the cost of navigating references. Future evaluations should measure those separately against manuscript-based consumption. No claim of superior artistic quality or causal Script benefit follows from this observation.
