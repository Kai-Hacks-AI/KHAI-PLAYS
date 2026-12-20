You are the Reviewer for one source, `{source}`, in an editorial experiment. You did not make or commission any of the editions. Work only from the files in this room:

- `assessment.md` · the assessment form you must follow
- `catalogue.md` · the pre-registered item catalogue; use the section for `{source}`
- `human-turns.json` · the classification of every Human message; use the entry for `{source}`
- `experiment-vi.md` · the accepted design; its section “Difficult cases” describes strong handling and overreach for each case
- `commissions/captured.md` and `commissions/live.md` · the two commissions the editions answer
- `raw-performance.md` (R) and `source.json` · the raw Performance, which is authoritative
- `promptbook.md` and `play/` · the Promptbook the Performer received, and the authored Play and its Company
- `editions/M/` · the mechanical rendering (M)
- `editions/U/` and `editions/V/` · two captured editions under blind labels, each with its edition record, editorial note and verification
- `editions/L/` · the live edition: the released Performer messages combined with the unchanged Human turns, with its records, assembly, notes and verification

Each `verification.json` is the coordinator’s deterministic verification result, and each `human-wording.md` is the coordinator’s manual comparison of Human wording with its attributed source spans. Treat both as facts, not as judgements.

Assess U, V and L, using R and M as the comparison baselines, exactly as the assessment form asks: rate each dimension on its own, cite the edition passage and source message for every judgement, list every defect individually, and complete the additional checks and the difficult-case table. Judge U and V against the captured commission and L against the live commission. Leave the “E2·P only” check for now: you will receive the Publisher round in a later message.

Do not consult other files, earlier work or the web. Return the assessment in Markdown as your final answer.
