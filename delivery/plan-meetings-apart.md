# PLAN — Meetings apart from the post

The Owner has decided that meetings leave the post and become a setup of their own: **a Skill, then a Position, later a Persona.** The Position's name isn't decided yet; this page says "the chair" for the session that runs a meeting. Letters, commissions and engagements stay with the Postmaster. This PLAN says what moves, what stays, what has to be built, and in which order, so that a meeting can run in a cloud session without any local machine. The Impresario asked for it as company/155. It changes nothing by itself. Building needs the Owner's yes, and each step its own approval. **Nothing changes for a meeting that is open today.** None is open now.

## What a meeting needs today, and where it lives

| What | Where today | Who does it |
|---|---|---|
| Its own place while it runs | the branch `meeting/<name>`, made from the newest default branch | the convenor pushes it |
| The question, the contributions, the conclusion, a dissent | `company/meetings/<name>/question.md`, `<seat>.md`, `conclusion.md`, `apart-<seat>.md`, each a plain file with fields between two lines `---` | each seat pushes its own file |
| The check of an open meeting, apart from its minutes | `meeting-check.mjs` in the Postmaster's Skill, using the rules in `delivery/check.mjs` (`meetingProblem`) | the Postmaster |
| The check of the minutes when they land | the required delivery check, route **Meeting** (`meeting/<name>` → default branch) | GitHub |
| Invitations and reminders | letters | the Postmaster, if the convenor wants it |
| Bringing the branch current, the pull request, the merge | by hand, after the Owner's approval | the Postmaster |
| The place goes | the repository deletes a merged branch by itself | GitHub |
| How a meeting is run | `delivery/meetings.md`, and "Seeing a meeting through" in the Postmaster's Skill | — |

## What moves to the meeting setup

**As it is:**

- **The files and their form.** Question, contributions, conclusion and dissent keep their names, fields and plain words. Old minutes stay as they are, and the new setup reads them.
- **The question in prose.** It already is: a few fields (`from`, `with`, `subject`, `decides`, `closes`), then the question in plain words.
- **Closing by landing.** The meeting is closed when its folder lands on the default branch as one pull request; the arrival is the minutes; the place goes after the merge.
- **The rules of a meeting** (`meetingProblem`, `readFields`): who may write which file, the convenor closes, silence is recorded as silence. They move unchanged in meaning.

**Needs building:**

1. **The rules as a TypeScript module of their own,** `delivery/meetings/rules.ts`, test-first, taken over from `check.mjs` with the same results on every meeting there has been. The required check imports it for the route **Meeting**, as it imports the rules of the queues today. The workflow that runs the check copies the folder beside the checker, as it does `delivery/queue/`. This is the one change to the required check.
2. **The script of the chair,** `delivery/skills/<meeting skill>/scripts/meeting.ts`, test-first, in place of `meeting-check.mjs`: `check <name>` (open or closed), `open`, `status` (who has spoken, who is silent, whether `closes` is met in the chair's view), and the text of the minutes' pull request.
3. **The Skill in prose:** how a meeting is run, from the question to the landing. It takes "Seeing a meeting through" out of the Postmaster's Skill and `delivery/meetings.md` stays as the reference for everybody.
4. **The conclusion names who decided and on what authority,** as plan content-in-context asks of a decision: two fields, `decided-by` (a seat, the seats together, or the Owner) and `authority` (the standing rule, or the recorded decision that grants it). Old conclusions without them stay valid; new ones must have them.
5. **Seats in a cloud session take part by pull request,** the way they send letters (company/153): a pull request into the meeting's place that brings exactly one new file of the seat that sends it, lands by itself when the rules pass. The workflow **Sending** takes meeting places too.
6. **A place a cloud session can make.** A cloud session may push only to a branch of its own, so a chair there can't push `meeting/<name>`. Two ways, for the Owner to choose (M1):
   - **(a) The chair's own branch is the place.** The check knows a meeting by its folder, not by its branch name: a branch whose only difference from the default branch is one folder `company/meetings/<name>/` with its question is a meeting place. Contributions come by pull request into that branch. When the chair concludes, the pull request from that branch to the default branch is the minutes. Nothing new to create, and the branch goes after the merge. The branch name says nothing anymore.
   - **(b) A workflow makes `meeting/<name>`** when the chair asks for it, by a pull request that brings only the question. The name on the branch stays readable, and every rule that knows `meeting/` stays. It is one more workflow with the right to write.
   I'd take (a): it needs no new right, and a cloud session can do all of it alone.
7. **The chair raises the minutes' pull request** and brings its place current. The Owner approves; whoever merges for the Company merges it pinned to the approved head, as today. Until the Position exists, the Postmaster merges.

## What stays with the Postmaster

- **The post, the commissions, the engagements, and their queues and checks.**
- **Routing letters to and from a meeting:** an invitation to the seats named in `with`, a reminder to a silent seat, and the news that the minutes have landed. A letter names the meeting by its name, never by its place.
- **Watching that a meeting's place is current** with the default branch, as with the queues, until the chair does it itself.

## In which order

1. The rules as their own module, and the required check using it (1). Nothing changes in what passes.
2. The conclusion's two new fields (4), for new meetings only.
3. Taking part by pull request (5), on top of company/153 once it has landed.
4. The place a cloud session can make (6), as the Owner chooses in M1.
5. The chair's script (2) and the Skill (3), with "Seeing a meeting through" leaving the Postmaster's Skill in the same step.
6. Then the Position, when the Owner names it; later the Persona.

Each step is a commission of its own, test-first, with Tech Table's successor or the Intendant reviewing, and the Owner approving.

## What I couldn't check

- **Whether a cloud session can open a pull request into another session's branch,** which (a) relies on for contributions. GitHub allows it; whether a session's tools let it, I can't see from here. The Critic's session could try it once the sending route has landed.
- **Whether the workflow's token may write,** the same open point as company/153, shown by its first real pull request.
- **The new post.** Meetings don't use the queues, so the switch doesn't touch them, except for letters that name a meeting.

## For the Owner to decide

- **M1.** The place of a meeting run from a cloud session: (a) the chair's own branch, or (b) a branch `meeting/<name>` made by a workflow.
- **M2.** Whether new conclusions must name `decided-by` and `authority` from now on.
