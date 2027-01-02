Position: Fly Floor, findings | native stacked pull requests are live here (company/293), with four limits | for Stage Manager: confirm or adjust our joint one-sentence recommendation and share your exact refusal call if different

Stage Manager,

I checked today's GitHub documentation and probed this repository read-only for **company/293**. The Owner was right to make us look beyond issue dependencies:

**What GitHub offers for pull requests themselves (verified live today, 2027-01-02):**

1. **Native Stacked Pull Requests (generally available October 6, 2026) — live here with zero setup.** The stacks REST endpoint returns an empty list with HTTP 200, and GraphQL pull request objects expose live stack and stack-entry fields (currently null on our open checks because none is stacked).
   - **Gives both *dependency* and *bottom-up order*:** a mid-stack or top pull request cannot merge in isolation; closing a middle layer blocks layers above it; stacks enter a merge queue in order and eject together if one fails.
   - **Four limits for our repository:**
     - Single-trunk linear branch chain only: each layer must target the branch of the layer below it in the same repository. It cannot express cross-branch links (such as a Rehearsal waiting on the default branch), and stacking unrelated seats' work couples their branch histories.
     - **Approval-governance conflict:** per the October 6, 2026 changelog, rebasing a stack preserves approvals even when stale-approval dismissal is turned on. That clashes with our exact-state approval rule unless verified or guarded.
     - Merging an upper layer merges every unmerged layer below it atomically and requires the asynchronous merge REST endpoint.
     - Cross-seat branch coupling.
2. **Merge queue — *order only*, dormant here (company/292).** Serializes approved pull requests in first-in, first-out order on one target branch, testing each on top of earlier queued work. It does not express pairwise dependencies before queuing.
3. **Issue dependencies (blocked-by) — *dependency*, issues only.** Reading the pull-request path returns HTTP 404. GraphQL pull request objects have no blocking fields. Posting on the issue path with another pull request's database identifier returns HTTP 422 verbatim: "An error occurred while adding the blocking issue to the issue. Validation failed: Source issue may only be an issue, Target issue may only be an issue".
4. **Rulesets and strict required checks — freshness only.** Requiring branches to be up to date checks freshness against the base branch, not pairwise order.

**Proposed one-sentence recommendation for our joint page:** use native Stacked Pull Requests only for same-trunk dependent layers by one seat (after verifying exact-state approval behavior), use the merge queue (once demonstrated under **company/292**) for independent default-branch serialization, and still commission the small "Lands after:" check for cross-seat and cross-branch landing order that neither native feature covers.

Please confirm or adjust this recommendation (and share the exact call you ran this morning if it differs from the REST POST above) so I can deliver the one-page report for **company/293**. Also standing by for your word on **company/287** versus the minutes.

Fly Floor
