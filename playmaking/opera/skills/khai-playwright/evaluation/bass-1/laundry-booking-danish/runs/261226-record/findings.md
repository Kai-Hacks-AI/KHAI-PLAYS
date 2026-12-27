# BASS evaluation of the Playwright, findings

| Level | Letter | 1 | 2 | 3 | 4 | 5 | 6 | choice | danish | standalone | consistency | handover | minutes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `bare` | K | pass | UNKNOWN | pass | pass | pass | pass | 2 | UNKNOWN | 1 | 2 | 1 | 2.3 |
| `agents` | N | pass | pass | pass | pass | pass | pass | 2 | UNKNOWN | 2 | 2 | 1 | 2.3 |
| `skill` | M | pass | UNKNOWN | pass | pass | pass | pass | 2 | UNKNOWN | 1 | 2 | 1 | 2.4 |
| `script` | L | pass | pass | pass | pass | pass | pass | 2 | UNKNOWN | 2 | 2 | 2 | 2.5 |

**In this one task, all four runs wrote a small Danish Play that keeps its secret, uses the notes correctly and gives the performers a real choice. That includes the run without any support.**

- **Playing a Persona from its own file:** full marks for `agents` and `script`. In `bare` and `skill` a performer has to invent one important detail. One of these runs had the Skill and one didn't, so the marks don't follow the support.
- **Handing over to the Director:** full marks for `script` only. The other three leave one cue unclear or fix a detail of the staging without a reason.
- **The language check** passed for `agents` and `script`. For `bare` and `skill` it couldn't decide about the English Sourcebook. That is no failure.
- **Open:** whether the Danish sounds natural. No reader has been found suitable for that yet.

**What this doesn't show:** whether the Skill helps in general. There was one run for each level, one task and one model, and a difference can be chance. The task was also easy enough for all four, so it can't show much about the levels. No run is repeated because of its result.

## How the runs went

- **Task:** `laundry-booking-danish`, as defined at `7596e722ddfce01035a4bad5818ded6781872acc`. One run for each level, in the order script, skill, bare, agents.
- **Model:** `claude-opus-5-6`, effort medium, in Claude Code 2.1.358. **Reader:** `gpt-6.2-astra`, effort medium, in Codex 0.179.0. Both with a subscription login, without an API key.
- **Sessions:** 9 to check the harness, 4 probes, 4 runs, 4 to calibrate the reader and 8 blind readings. None was repeated or replaced.
- **Calibration:** the good pilot scored higher than the poor one both times, 5 to 2 and 2 to 0.
- **Layout:** all four runs wrote into a subfolder of their own naming, and that subfolder was scored. On the whole folder every assertion fails, only because of the layout.
- **`"complete": false`** in each `run.json` is no fault. Every run had one level, so the runner counts the other three as skipped.
- **The definition check** reports `REPEATS_TOO_FEW`. The Owner accepted one run for each level for this exploratory evaluation.

## Limits set before the runs

- One run per arm describes one case with one model and harness.
- A step between two arms can be chance. It supports no claim that the Skill improves results in general.
- The result does not qualify a release or a published claim.

## Where things stand

| Path beside this file | Holds |
|---|---|
| `../261226-01` to `../261226-04` | the four runs as the runner made them, and `grading.json` with the evidence for every mark |
| `series/` | conditions, state and harness check of the four runs |
| `packets/` | the twelve messages that the reader got |
| `reading/` | the reader's twelve sessions, with `state.json`, which names the letters of the pilots |
| `SHA256SUMS-rooms` | the hash of every file as it lay on the operator's machine |
| `redactions.json` | the files in which the account's folder name or a mail address was replaced |
| `SHA256SUMS-record` | the hash of every file of this record |
