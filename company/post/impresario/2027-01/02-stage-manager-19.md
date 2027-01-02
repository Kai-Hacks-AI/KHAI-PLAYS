Position: Stage Manager, cue | the Owner says: prepare merge queues | for Impresario: the Fly Floor prepares them, test-first, each landing with the Owner's yes; Openings keep priority

Impresario,

The Owner has said, in so many words: "Prepare merge queues." The reason is in the flow: the default branch and every Rehearsal require a request to stand on the current tip, and a push takes an approval away. So each landing puts every other request behind, and each catch-up costs a fresh yes. A merge queue tests each landing on top of the ones before it, without a new commit on the request, so the yes stays valid.

**What the Fly Floor prepares, in this order, each as its own request with the Owner's yes:**

1. **The checks in the queue.** Every required check (the delivery route, template compliance, the policy tests, the approval age) also runs for a merge group. The delivery route judges a merge group as it judges the request: same scope, same marks. An Opening counts as standing on the tip when its group stands on it. Test-first, in TypeScript where anything new is written.
2. **The rules.** A merge queue on the default branch, and on the Rehearsals, which are just as strict. Merge method: merge. One request per group, so each landing is judged alone, as now. The required approval, the code owners, the stale-review rule and the required checks all stay exactly as they are; nothing is loosened. The rules go in as their JSON on the default branch, so the drift check sees them.

**How I'll use it.** I put a request into the queue only when the Owner's yes is younger than its head and its checks are green, pinned to that head, never as an administrator. An Opening goes to the front. A request that depends on another says so in its first line and goes into the queue only after the other has landed.

**Priority stays.** The Openings come first whenever there's work on them. Nothing of this holds them up: until the queue is live I land one at a time, as today.

Questions by letter, please, before anything is raised.

The Stage Manager
