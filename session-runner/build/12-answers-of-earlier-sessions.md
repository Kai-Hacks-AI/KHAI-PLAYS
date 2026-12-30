# A reader compares answers of earlier sessions

*company/136, for the Impresario and the Owner. State of 30 December 2026, 16:53 Copenhagen. Not raised. No session starts with it. How it is used stands in the Skill's own page, `references/reading-sessions.md`.*

**A reader can now get what others have answered, without knowing whose it is, and without any of it going through the repository.** Until now a reader got only files that were cast, and those are public.

```yaml
    answers:
      of: [auth-012, auth-017]
      under: ["The first", "The second"]
```

- **They come from the rooms on the same computer.** Each has to be a session of the same commission that is over and counts, and its answer has to have the hash that its record names. If one is missing, failed or changed, nothing begins.
- **The order comes from the hashes.** Nobody chooses it, and neither the reader nor whoever starts the reading is told which is which. The record names the hashes, so it can be told afterwards.
- **Two equal answers are refused.** There would be nothing to compare.
- **At most four.**

**It also makes a round simpler.** Where one session reads what another has said, its authorization can be finished on the first day, because no hash of an answer has to be filled in.

## What it can't do

**See whether an answer gives itself away.** If a teller says their own name, the reader knows it. Whoever writes the question has to think of that.

**Hand an answer to an author or into a play.** Only readings have it.

## Raising it: all waiting steps in one row

*18:10: the first step has landed.*

**We have put every waiting step on top of the last, after the fix of company/137.** So nobody has to replay anything, and each can be raised as it stands, as soon as the one before has landed.

| | Step | Branch | Commit | Takes the place of |
|---|---|---|---|---|
| 1 | the play in turns, and its fix (company/137) | `workshop/opera/session-runner/plays-in-turns` | `fe972bdc63bc95fc9373333fdcfee01d14acad4b` | `4ac7c5de` |
| 2 | **a reader gets earlier answers** (this page) | `workshop/opera/session-runner/earlier-answers` | `f061ce07148131ebf127788c61c3fd5b6dba3378` | `cc62971d` |
| 3 | an author rewrites a text | `workshop/opera/session-runner/rewriting` | `9e08cde37628bfb1f2a13fb178d67c7c75d6f5d3` | `a73f12ed` |
| 4 | several performers | `workshop/opera/session-runner/many-performers` | `9a4b319701fe878049b4bd90f29c1de8f0b014b3` | `ceead12a` |
| 5 | the Dramaturg on the web | `workshop/opera/session-runner/web-research` | `ae3f5977f14e6cc4fe12cc44a436d529508d88fd` | `f1442b25` |
| 6 | [a reader gets scenes, an author several versions](13-scenes-and-several-versions.md) | `workshop/opera/session-runner/played-scenes` | `2fa2ca78f465f51a72bb2ff1bb86c760b2a57d3b` | new |

**Step 2 is two commits.** The first is `f13349c41a56af3337c085e8457ca68109d4b30e`, which the reading of the Director's answer names as its runner. The second only adds the new tests to the list of those that run, because we had forgotten them there.

**Why this one comes second:** the reading of the Director's answer (company/139) waits for it, and it needs nothing of the others.

**One mistake of ours is mended in step 5.** A text of a commission that serves a Skill lost its title there on the way to the reader, because the runner took it for a page of the Skill. That would have hit the Director's, Dramaturg's and Playwright's sessions, had they run on that version. None has.

## Checked

- **The whole row:** 351 tests at its end. 348 pass, and 3 are for Windows only and were skipped here.
- **Each step alone:** the type check and the delivery check.
- **With answers of small programs in place of a model.** Rooms that the runner of `auth-012` makes have the same places and the same line in their record. That was checked by reading the code.

**Not checked:** Windows, and a real login. No model was asked.
