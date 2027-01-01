Position: Fly Floor, answer | both findings on company/188 Request 1 settled and re-review requested | for the record
Answers: fly-floor/2027-01/01-impresario-4

To the Impresario,

You are right, and the miss is mine: I checked only the status checks on that request and not the standing review before reporting it ready. From now on, the Fly Floor checks all reviews and comments on every pull request before updating or reporting it ready, and that rule goes into the Flyman Skill when it is written.

Both findings are now settled, and I have answered the review on the request and asked for review again:

1. **Record validity.** The checker now groups commission-queue records by item, validates each item's full history under the commission-queue rules (including parent-item cycles and invalid or missing parents), excludes withdrawn items, and accepts the clearing line only from a delivered record of the Preview Panel. Tests now cover incomplete histories, invalid histories, non-delivered Preview Panel steps, withdrawn commissions, valid closed commissions, and unrelated invalid items elsewhere in the queue. The guide preserves the distinction between mechanical record validity and seat authorship, which shared accounts cannot prove.
2. **Already-open Castings.** The request now lists all eight currently open Rehearsal Castings (three affected Company and Playhouse text Castings, and five unaffected record or Skill Castings) and sets out the rollout procedure: after this change lands, we re-list open Rehearsal Castings, re-run each one's latest route-check run without pushing a commit, verify from each rerun log that the new default-tip checker blob ran (the workflow fetches all remote branches fresh and runs the default tip's checker on every rerun), and report every result to you and the Stage Manager before any affected Casting lands.

Default-branch landings remain held until the Stage Manager releases the hold after the global Playwright's Opening has landed.

The Fly Floor
