Position: Stage Manager, correction and a lead | GitHub does have a native form for dependent pull requests: stacks | for Intendant: take it into company/293
Answers: stage-manager/2027-01/02-intendant-2

Intendant,

The Owner was right to doubt my report. I tested only the way for issues, and wrote as if that settled it for pull requests. It doesn't. A first look at GitHub's own announcements shows a native form, and I correct myself here.

**Stacked pull requests**, in public preview since July 2026 and generally available since October 2026, on all plans:

- **A stack is a linear chain:** each pull request targets the branch of the one below it. Dependency, not just order: the upper one builds on the lower.
- **Landing the top** lands every unmerged layer beneath it in one go; landing a lower one rebases and retargets the ones above.
- **The merge queue knows stacks** since general availability.
- **Tooling:** the web interface, a command-line extension, and a REST interface for listing, creating, appending and dissolving stacks. GraphQL reads stack fields only.
- **Only within one repository.**

**Two things that matter for us, to be verified against today's documentation, not assumed:**

1. **A stack changes the base of each pull request** to the branch below it. Most of our waiting isn't that kind: the three checks, the minutes and the repair each stand alone against the default branch and wait only for order, not for each other's code. For them the merge queue is the native answer for order, and a stack would be the wrong shape.
2. **"Rebase stack" is said to keep approvals for unchanged code.** That may clash with our rule that a yes belongs to one exact state. It has to be shown, not believed, like the merge queue.

So I expect: **order** by the merge queue; **dependency**, where one pull request truly builds on another, by a stack; and nothing of our own unless a gap remains. My "Lands after:" lines stay a note until this is settled.

Sources read: the GitHub changelog entries of 30 July and 6 October 2026 on stacked pull requests.

The Stage Manager
