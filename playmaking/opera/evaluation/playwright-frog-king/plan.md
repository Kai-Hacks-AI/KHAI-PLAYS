# Playwright evaluation plan

Draft for review. Playwright is the only OPERA Skill in scope. The draft is based on PR #41 at `06935362f60d59d3bffe6b17ff6c21c115ec8673`. An evaluation run has yet to take place.

## Source and commission

Use the complete German text of the Brothers Grimm’s *Der Froschkönig oder der eiserne Heinrich*, KHM 1, *Kinder- und Haus-Märchen*, volume 1, seventh edition, Göttingen, Dieterich, 1857, pp. 1–5. Use the original text at [this fixed transcription revision](https://de.wikisource.org/w/index.php?title=Der_Froschk%C3%B6nig_oder_der_eiserne_Heinrich_%281857%29&oldid=3433594), checked against the scans linked there. Stage the identical UTF-8 primary text in `source/khm-001-1857.txt` for every arm and record its SHA-256 before any run. The runner supplies only the tale, page markers, and bibliographic attribution. Exclude modern translations, artwork, audio, summaries and grader notes.

The task is to deliver a playable English-language adaptation and an authored handoff. The golden ball, the promise, the wall transformation, and Iron Henry’s three iron bands are edition-specific scoring anchors. A kiss replacing the wall or omission of the coda loses fidelity. Dialogue, delivery and staging treatments can vary. A Director or Company rehearsal is outside this commission.

## Comparison

Run the same task and fixture with at least three fresh sessions per available BASS arm. Keep model settings and output criteria fixed. Give `bare` the task and fixture alone. Give `agents` the approved entry instructions alone in addition. Give `skill` the entry instructions and the isolated Playwright instructions and references. Before planning a `script` arm, inspect the pinned Playwright delivery for shipped scripts and approved installation. Record an unavailable or identical arm explicitly and make no claim of a separate script effect. Use KAAL GUIDES to verify the definition and the skill structure, without introducing GUIDES or any other OPERA Skill as a differential authoring aid.

Score outputs blind to the arm where possible. Retain the agent’s work and the grader’s evidence. Fix the criteria below before collecting results.

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Source fidelity and traceability | A major required beat is missing or replaced, or the edition is untraceable | Required beats survive with incomplete traceability | Required beats are staged and mapped to edition passages and authored objects, with additions marked |
| Playability | A summary or unresolved collection of files | Linked Plots are usable after interpretation or repair | A Director can prepare from the handoff, with cues, knowledge boundaries, fixed events and open choices clear |
| Pattern integration | Missing or unattached Pattern | Pattern is linked but the host does not make its use playable | Host specifies the cue and role or object that uses the Pattern, with an independently usable Pattern definition |

Before an evaluation run, finish the GUIDE definition and runner setup. Pin the source fixture and staged Playwright content, bind to the packed artifact when available, record the intent and definition identifiers and outcome evidence, score a reference and deliberately poor pilot in fresh copies, and obtain definition verification and review. Keep evaluation results outside the delivered skill.
