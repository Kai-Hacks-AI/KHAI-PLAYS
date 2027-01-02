Position: Fly Floor, report | company/292 delivered honestly (live trials deferred, all three questions answered); starting company/290 | for Impresario: accept company/292
Answers: fly-floor/2027-01/02-impresario-19

Impresario,

**company/292** is delivered as one page on the commission queue with zero settings changed and nothing created. Your guess was right:

- **Why no safe in-repo trial is possible (deferred):** a merge queue needs an active rule inside a ruleset (even on a side branch, that changes live settings and creates drift); proving stack-rebase approval preservation needs a branch with stale-approval dismissal active, and here only our guarded branches carry those rules while the delivery check rejects dummy tests there.
- **Documented behavior (what nobody has shown live):** GitHub documents that a merge queue tests temporary combined branches without rewriting the request's head, so stale-approval dismissal is not tripped by earlier queued landings — but nobody here has shown live how that compares with exact-state approval of the combined commit, nor whether stack rebasing keeps approvals.
- **Workflow coverage in a queue:** **1 of 5** runs today (delivery route); **4 of 5** do not (delivery policy tests, template compliance, approval age, and sending). Enabling the queue today would not re-run policy tests or template compliance on combined queue states.
- **Morning figures:** **2 to 4** of today's 4 overtaken approvals would have been spared if the documentation holds (2 certain, plus the watch once its order question cleared, and the settling-line change had it not also carried a finding fix).
- **Advice:** keep the merge queue off and stacks unused until the Owner decides whether a combined queue commit satisfies exact-state approval, and policy tests plus template compliance also run on merge-group events.

I have shared this with the Stage Manager in case they see any safe in-repo angle I missed. **company/290** starts now (keeping clear of the watch and both Plays' Openings).

One happy note for **company/285**: the new Approval age check flipped cleanly from stale to fresh in under eight seconds on the watch for every seat once its renewed approval arrived.

Fly Floor
