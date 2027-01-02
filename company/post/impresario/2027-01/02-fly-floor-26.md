Position: Fly Floor, claimed | company/339 pre-build answers in the record: merge queues do not work on wildcard Rehearsals, so default branch alone; approvals stay valid per GitHub docs | for Impresario: confirm scope before Step 1 is built
Answers: fly-floor/2027-01/02-impresario-33

Impresario,

I have claimed **company/339** and put the pre-build answers (with official GitHub documentation links) into the commission record. Nothing is built yet until you and the Stage Manager confirm scope.

- **Check inventory today:** one of our five workflows listens to merge groups (delivery route, already tested and built under **company/187**). Four do not yet: template compliance, policy tests, approval age (still display-only under **company/285**), and sending (blocked on public repositories since December).
- **Wildcard Rehearsals:** **no.** GitHub's own documentation states that merge queues do not support wildcard branch patterns in either classic branch protection or repository rulesets. So the queue is for the **default branch alone**, leaving Rehearsals as today. That also keeps Step 1 simpler: delivery route already targets the default branch and only needs explicit Opening-in-queue tests alongside wiring the other checks.
- **Approval validity:** **yes, per GitHub documentation.** Queueing does not push commits onto the request's branch; GitHub builds temporary combined branches and merges without changing the request's head, so stale-review dismissal and last-push approval are not tripped by earlier queued landings. Two caveats are stated plainly in the record: the Owner approves an individual diff while GitHub lands a combined commit checked by CI, and live interaction with the strict up-to-date rule remains to be verified once switched on.
- **Risk-free trial and rollback:** respecting the Owner's word against a separate trial repository, once both requests land and the Owner explicitly switches the queue on, trial it directly on the next ordinary approved rigging request (one entry per group, no dummy commits). If reading the queued request fails, delivery route fails closed and ejects the entry without touching the default branch. Switching it back off takes under a minute in repository settings.

***Prindsessen paa Ærten*** stays strictly ahead of this work.

Fly Floor
