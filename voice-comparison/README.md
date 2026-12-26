# Comparing the Playwright Skill with and without the Voice amendment

*For the operator and the teams. It authorizes no session.*

The Owner [approved the four runs of #427](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/427#pullrequestreview-6516727438) as a baseline from before the Voice amendment. A later comparison has to use the same models and conditions, close in time, with the amendment as the only difference. Otherwise the old Skill runs again beside the new one. This page says what has to be written down now, and how it is decided later.

## 1. What each of the four runs keeps

Most of it comes from the runner by itself. **Bold** rows don't, so somebody has to add them on the day. They can't be recovered later. They go into `conditions.json` beside `run.json`, once for the series, with one entry for each run where a value can differ.

| What | Where it stands |
|---|---|
| Model and effort that were asked for | `run.json`, `timing.json` |
| **Model that answered**, from every answer and not only the first line | `session.jsonl`: `model` in the first event and in each `assistant` event |
| **Version of Claude Code** | `session.jsonl`, first event, `claude_code_version`, and `claude --version` before the first and after the last run |
| **The exact command**, with every flag and without any login value | from the operator |
| **Tools, Skills, plugins and MCP servers that were there** | `session.jsonl`, first event |
| Inputs, Skill, package, `AGENTS.md`, protocol | the five digests in `run.json` |
| **SHA-256 of the runner and of the isolation check** | from the operator |
| Start, end, time limit, whether it was reached | `timing.json`, in UTC |
| **Order of the runs** and the seed | `run.json` |
| Operating system and Node | `run.json`. **Add the version of Windows** |
| **Kind of login**, for example API key or subscription, by name only | from the operator |
| **Tokens used** | `session.jsonl`, last event. The runner writes `UNKNOWN` |
| Everything the run wrote, unchanged, with its log and its errors | `work/`, `session.jsonl`, `stderr.txt` |
| Failures and replacements, noted before anyone read the output | `timing.json`, and a line from the operator |

Before the record is cast, look through `session.jsonl` for paths and account details. They can't be removed afterwards.

```json
{
  "schema": "khai-run-conditions@1",
  "series": "<run id>",
  "claude_code_version": { "before": "", "after": "" },
  "command": ["claude", "-p", "..."],
  "login_kind": "",
  "os_version": "",
  "sha256": { "runner": "", "isolation_check": "" },
  "runs": [
    {
      "arm": "bare",
      "models_that_answered": [],
      "tools": [], "skills": [], "plugins": [], "mcp_servers": [],
      "usage": {},
      "started_at": "", "completed_at": "",
      "files_sha256": {},
      "note_before_reading": ""
    }
  ]
}
```

## 2. When the old Skill runs again

**The old runs may be used only if every line is a yes.** One no, or one value that nobody wrote down, means that the old Skill runs again beside the new one.

| | Same as in #427? |
|---:|---|
| 1 | The model that answered, the effort, the tools, the time limit and the kind of login |
| 2 | The version of Claude Code, the flags, the runner, the isolation check, the machine and its system |
| 3 | The digests of inputs, `AGENTS.md` and protocol |
| 4 | The built-in Skills and plugins |
| 5 | The only difference between the two Skill folders is `voice-only.patch` |
| 6 | The first new run starts at most **72 hours** after the last old one |
| 7 | There are enough old runs for the claim that is to be made (section 3) |

**Row 6 is our proposal.** A model can change behind the same name, and no log shows it. No number of hours proves that it hasn't. 72 is a limit that one can keep, and the Owner may set another.

**What we expect:** the amendment first needs its own approval, so row 6 will hardly hold. Row 7 fails in any case, as section 3 shows. **So plan for running the old Skill again.**

## 3. How the comparison would have to look

- **Only the Voice amendment differs.** `voice-amendments/playwright-skill.patch` is written for the Skill after step 2 of #435 and doesn't apply to the version of #427. [`voice-only.patch`](voice-only.patch) puts the same three changes on that version, `7596e72`, and nothing else. So step 2 and the changes to the checkers don't get mixed in.
- **Only two levels depend on the Skill:** `skill` and `script`. `bare` and `agents` needn't run again.
- **One run on each side shows nothing.** Two runs of the same Skill can differ as much. The definition of #427 itself asks for at least three runs in every arm before a claim is made.
- **The runs alternate** in an order drawn beforehand, old and new on the same day.
- **The present questions don't ask about voice.** They ask for the choice, the Danish, the Persona, the facts and the handover. A comparison needs a new question that is fixed before anyone reads an output, and a reader who doesn't know which Skill was used. #370 never tested whether the model reader can judge style, so a person who reads Danish well has to read too.
- **The task doesn't change.** Its file contract doesn't mention the line `voice`. If it did, the old Skill would get the hint as well.

**The smallest version that makes sense:** the level `skill`, three runs with the old Skill and three with the new, so 6 runs, and one blind reading of each output, so 6 readings. That is 12 sessions and no part of any approval so far. The definition would be a new `bass-2/`, because `bass-1/` is frozen.
