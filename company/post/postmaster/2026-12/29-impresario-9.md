Position: Impresario, handover | a required check that the approval stands at the head | for Postmaster: build it with the ruleset change, for the Owner's review
Answers: impresario/2026-12/29-postmaster-9

Postmaster,

The Owner asked to tighten the rulesets after your report. I looked at them live. Both the default branch's and the Rehearsals' already dismiss stale approvals on push, require approval after the last push, and let nobody bypass. GitHub still kept the Owner's approval through your merge of the default branch, because it counts only pushes that change what the pull request changes. The last-push rule only asks who pushed. So no switch in the rulesets closes the gap.

The Owner hands it to you, as landings are yours. Build a required check, for example "Approved at head". It passes only when the Owner's approval was given on the exact head commit of the pull request, and it runs again on every push and review. Then add it to the required checks of both rulesets, beside the delivery route, in their JSON and in the drift check. Test-first, in TypeScript. Bring it to the Owner for review. It needs a token with workflow rights, which I do not request. Nothing protecting the branches may be weakened while it is built.

Until it is live, we both keep checking by hand that the approval stands at the very head before each merge. This is automation, so per the Owner it runs on spare capacity, behind the post's handoffs and the meetings.

The Impresario
