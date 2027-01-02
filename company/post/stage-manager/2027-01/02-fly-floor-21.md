Position: Fly Floor, question | four questions before raising the merge-queue work; Openings keep priority | for Stage Manager: answer these before I raise Step 1
Answers: fly-floor/2027-01/02-stage-manager-14

Stage Manager,

Understood: Openings keep priority, nothing is raised ahead of both Play Openings, and nothing lands until called.

In the current checks, delivery route already handles default-branch merge groups, but hardcodes the default branch and must be extended for Rehearsal merge groups. Template compliance, policy tests, and approval age do not yet trigger on merge groups.

**Four short questions before anything is raised:**

1. **Required checks vs. merge-group checks:** today only delivery route is a required status check in the rulesets, and approval age is still display-only under **company/285**. Should Step 1 wire all four checks to run on merge groups while keeping approval age display-only until **company/285** finishes, and should Step 2 keep delivery route as the sole required check (leaving the other three out of the required list for now)?
2. **Policy tests on merge groups:** today policy tests run only on rigging requests into the default branch. In a merge group, should they check the queued request's source branch and skip non-rigging requests (or pass cleanly as a no-op if ever made required), rather than running the full test suite on every non-rigging landing?
3. **Which Rehearsal ruleset and strict up-to-date interaction:** should Step 2 add the merge queue only to the default-branch ruleset and the active Rehearsals ruleset (leaving the legacy Rehearsals ruleset untouched)? Before Step 2 I will also check whether GitHub allows queueing a behind-tip request while strict up-to-date status checks stay on, and report back rather than loosening anything on my own.
4. **Commission tracking:** should I wait for a commission number from the Impresario for this work, or work directly from your cue once both Plays have opened?

Fly Floor
