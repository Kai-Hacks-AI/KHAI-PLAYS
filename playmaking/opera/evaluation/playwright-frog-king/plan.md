# Playwright evaluation plan

Draft for review. Playwright is the only OPERA Skill in scope. The draft is based on PR #41 at `06935362f60d59d3bffe6b17ff6c21c115ec8673`. An evaluation run has yet to take place.

## Source and commission

Use the complete German text of the Brothers Grimm’s *Der Froschkönig oder der eiserne Heinrich*, KHM 1, *Kinder- und Haus-Märchen*, volume 1, seventh edition, Göttingen, Dieterich, 1857, pp. 1–5. Use the original text at [this fixed transcription revision](https://de.wikisource.org/w/index.php?title=Der_Froschk%C3%B6nig_oder_der_eiserne_Heinrich_%281857%29&oldid=3433594), checked against the scans linked there. Stage the identical UTF-8 primary text in `source/khm-001-1857.txt` for every arm and record its SHA-256 before any run. [Project Gutenberg’s German text](https://www.gutenberg.org/cache/epub/77905/pg77905-images.html) is a useful access copy. It has wording and spelling differences, so the pinned 1857 transcription governs the adaptation and the grader. The runner supplies only the tale, page markers, and bibliographic attribution. Exclude modern translations, artwork, audio, summaries and grader notes.

All four arms receive this same commission and source fixture.

> Adapt the supplied 1857 *Der Froschkönig oder der eiserne Heinrich* into a short, playable stage work in the Grimms’ Märchenton. Adapt the whole tale. Deliver the play so a separate LLM acting as Director can stage it from the material you provide.

The Playwright authors the material for a separate LLM in the Director role. The evaluation scores the authored play's readiness for that Director. A separate staging run is outside this Playwright-only evaluation.

The evaluator checks the golden ball, the promise, the wall transformation, and Iron Henry’s three iron bands against the 1857 edition. For the Grimm register, look for speakable narration and dialogue with oral cadence, purposeful repetition, concrete imagery and direct speech. Historical spelling alone earns no credit.

## Comparison

Run the same task and pinned source in four BASS arms. Use at least three fresh sessions per arm, keeping model settings and output criteria fixed.

| Arm | What the agent receives | What the comparison can show |
| --- | --- | --- |
| 1. `bare` | Task and source fixture | Baseline performance |
| 2. `agents` | Arm 1 plus the Playwright-scoped `AGENTS.md` | What the agent instructions add |
| 3. `skill` | Arm 2 plus Playwright's `SKILL.md` and accompanying references, with no executable scripts | What the skill guidance adds |
| 4. `script` | Arm 3 plus the installed Playwright script and its required runtime files, from the pinned delivery | What the executable support adds |

Verify the installed script and its entry point before running arm 4. If the pinned delivery does not provide a runnable Playwright script, arm 4 remains pending and the four-arm evaluation is incomplete. Use KAAL GUIDES to verify the definition and skill structure. Keep the evaluator's tooling identical across arms and outside the agent's available authoring inputs.

Score outputs blind to the arm where possible. Retain the agent’s work and the grader’s evidence. Keep the assertions and rubric with the evaluator. Fix the criteria below before collecting results.

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Source fidelity | A major beat is missing or replaced | The main arc survives, with some source beats compressed or unclear | The whole tale is dramatized and preserves the edition-specific beats |
| Grimm register | Modern paraphrase, generic pseudo-archaism, or copied prose standing in for playable scenes | Recognizable tale register in narration or dialogue, with inconsistent delivery or weak dramatic use | Economical, speakable Grimm-like German in narration and dialogue, using rhythm, repetition and concrete images to make dramatic beats land |
| Playability | A summary or material insufficient to stage | The LLM Director could stage it after resolving gaps or ambiguities | The LLM Director can stage it from the supplied material, with cues, knowledge boundaries, fixed events and open choices clear |
Record the use of Playwright conventions such as a Sourcebook or a wired Pattern as observations about the authoring method. Score fidelity, register, and playability on the merits of the play.

Before an evaluation run, finish the GUIDE definition and runner setup. Pin the source fixture and staged Playwright content, bind to the packed artifact when available, record the intent and definition identifiers and outcome evidence, score a reference and deliberately poor pilot in fresh copies, and obtain definition verification and review. Keep evaluation results outside the delivered skill.
