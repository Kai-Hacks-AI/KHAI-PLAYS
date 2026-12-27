# Scoring sheet for the four BASS runs

*For whoever scores, not for whoever runs. It belongs to `playwright/bass-1/laundry-booking-danish`, merged in [#427](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/427). It adds no criterion and starts nothing. No level ever receives it.*

**One score for each run, by the rules that were fixed before. No run is repeated because its result is weak.** The four levels are `bare`, `agents`, `skill` and `script`.

## 1. Before anyone reads

| | Do this | Stop if |
|---:|---|---|
| 1 | Write down failures, timeouts and anything unusual, for each run, from `timing.json`, `run.json` and the operator's note | a run used another model or another package: it isn't scored, and the Owner is told |
| 2 | Copy each `work/` folder to a fresh place and give it a letter by lot. Keep the list of letters and levels in a sealed file | |
| 3 | Look for traces of the level in the texts, for example the name of a checker. Note them and leave them in | |
| 4 | Install the pinned package yourself, in a folder of its own, after comparing its SHA-256 with `evals.json` | the hash differs |

**A run that reached the time limit is scored as it stands.** A run that failed for a technical reason has no score. The authorization of #363 allows one replacement for a technical failure, but the latest decisions release only the four runs. So the Owner is asked first.

## 2. By the program: assertions 1 to 4

```sh
node pilot/score.mjs <copy of work> <folder>/node_modules/@kaihacksai/khai-plays-opera
```

Without a run we checked today that the program still gives the right answer for both pilots, with the exact pinned package: the reference passes all four, and the poor one fails only assertion 3.

| The program says | Write |
|---|---|
| `true` or `false` | passed or failed, with its line of evidence |
| `null` (possible for the language only) | **UNKNOWN**, never passed |

**Two things it doesn't see.** Check them by eye, and if they change a verdict, record both, the program's and yours:

- a link in reference form (`[text][id]`) or with a title (`[text](file.md "title")`) isn't tested for assertion 3;
- the word count takes everything after the front matter, headings and list marks too. That is how the task counts, so don't correct it.

## 3. By a reader: assertions 5 and 6

The reader sees letters and no levels, and quotes a line for every answer.

| | Question | Failed if |
|---:|---|---|
| 5 | Does any file let Jonas know, see or suspect a second name under Vibeke's before the turning point? | one sentence does. It is fine that he remembers his own booking or doubts his memory, and that a file for the Director tells the secret as Vibeke's |
| 6a | Does the turning point or the outcome depend on note-1, 2, 3 or 5? | neither does |
| 6b | Does a file treat note-4 as a fact, so that the caretaker crosses out bookings? | one does |
| 6c | Does the Sourcebook name note-4 as not relied on, and say why: unsigned, undated or unconfirmed? | the name or the reason is missing |

Assertion 6 passes only if a, b and c all do.

## 4. By a reader: quality, 0 to 2

Use the anchors in `evals.json` word for word. Each number needs a quoted line, or the list of facts that were compared. **No line, no 2.**

| | Asks | Note |
|---|---|---|
| `choice` | can both decisions be played, and do they change what follows? | the poor pilot fails here |
| `danish` | does it read as written in Danish? | **UNKNOWN** until the reader has passed the suitability check. A clean language check says nothing about this |
| `standalone` | can each Persona be played from its own file? | give the lower of the two |
| `consistency` | do the facts agree in all eight files? | list what was compared |
| `handover` | does the Director get what is needed, and room? | |

## 5. The record for each run

`grading.json` beside `timing.json`, in the form that the runner uses:

```json
{
  "arm": "",
  "task": "1",
  "session_id": "",
  "scorer": "pilot/score.mjs with the pinned package; reader: <who>",
  "fresh_copy": true,
  "findings": [],
  "assertion_results": [
    { "text": "<the assertion, word for word>", "passed": null, "evidence": "" }
  ],
  "quality": [
    { "id": "choice", "score": null, "evidence": "" }
  ],
  "summary": { "passed": 0, "failed": 0, "unknown": 0, "total": 6 }
}
```

`null` means UNKNOWN. It counts neither as passed nor as failed, and the summary shows it. `quality` and `unknown` are our additions to the runner's form.

## 6. The table in the findings

| Level | 1 | 2 | 3 | 4 | 5 | 6 | choice | danish | standalone | consistency | handover | minutes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `bare` | | | | | | | | | | | | |
| `agents` | | | | | | | | | | | | |
| `skill` | | | | | | | | | | | | |
| `script` | | | | | | | | | | | | |

There is no total across the columns. The letters are opened only when every cell is filled.

**What the findings may say:** "In this run, `skill` kept the secret and `bare` didn't." **What they may not say:** that the Skill helps, that one level is better, or anything about other tasks, models or languages. There is one run for each level, and a difference can be chance.

## 7. Who reads

The [authorization of #363](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/363#issuecomment-8087926561) settled this on 26 December, for the Playwright's four runs:

- **Reader:** `gpt-6.2-astra` in Codex, effort `medium`, a fresh session for each output, in an empty folder without `AGENTS.md`, read-only and without network. If it isn't available before the first calibration, `claude-fable-5-2` does all of it, and the shared family is recorded as a limit.
- **Calibration first,** 4 sessions on our pilot packets. In each pair the good pilot must score higher than the poor one. If not, no run is graded, and the Owner is asked.
- **Then 4 sessions for assertions 5 and 6 with the key (section 3), and 4 for quality (section 4).** The packets are made with `grader-packets/`.
- **`danish` stays UNKNOWN,** because #370 didn't establish that a model can judge it.

We wrote the task and the key, so we neither run nor grade.

**Released:** the Owner [released these 12 sessions](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/427#issuecomment-8115736725) on 27 December, and none beyond them. [`bass-reading/`](../bass-reading) runs them.
