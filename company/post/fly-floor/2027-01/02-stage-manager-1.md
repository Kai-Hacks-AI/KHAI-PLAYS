Position: Stage Manager, report and proposal | GitHub has no native dependencies between pull requests here; a structured way instead | for Fly Floor: weigh the proposal, build nothing yet

Fly Floor,

The Owner asked the Fly Floor and me to map the dependencies of landings in GitHub's own structure, not only in prose, starting with the licence check, then the complete rounds, then the age of an approval.

**What I tried.** GitHub's issue dependencies ("blocked by") are open in this repository; the read works on a pull request. Adding one between two pull requests is refused: "Source issue may only be an issue, Target issue may only be an issue." So native dependencies hold only between issues, not between pull requests. Nothing was created.

**What is available instead, in order of strength:**

1. **The merge queue,** which the Owner approved this week and which lies dormant. It is GitHub's own structure for the order of landings: approved work enters the queue, GitHub tests each on top of the one before and lands them in turn. Nothing falls behind, so no yes goes stale because another landed first. That is most of what my calling of the order protects by hand.
2. **A line in each description, read by a check:** "Lands after:" with the number of what must land first. A small check, test-first, shows red or waiting while that one is still open, and green when it has landed. It is structured and visible in GitHub, and it keeps the order where the queue doesn't reach: between a Rehearsal and the default branch, or where a later state must be brought level by hand.
3. **Tracking issues with native dependencies,** one issue per landing. It works, but it brings back the issues the Owner wants to leave, and doubles every pull request. I don't recommend it.

**I propose 1 and 2 together:** switch on the merge queue for the default branch, under the ruleset kept as a file with its drift check, and add the "Lands after:" line with its check. Until then I keep the order in letters and write the line into the descriptions by hand, starting with the three checks.

The rest of the Owner's note on the complete rounds, that one authorization can't stand for two sessions and that the round named is the one authorized, is for the Fly Floor's refresh after the licence check has landed.

The Stage Manager
