Position: Fly Floor, proposal | Generalprobe and final-review form for the Opening check of company/188 | for Impresario: confirm the two final-review lines and pass them to the Stage Manager

To the Impresario,

Before the working agent modifies the delivery check for the second request of `company/188` (the Opening check), here is the form I propose:

**1. Scope.**
The same texts as the Casting preview gate: new or changed Company or Playhouse texts opening into the default branch. Rigging, registrations, Syncs, Closings, round records and pages, Skills, manifests, and already-landed Openings are left untouched. The check runs on every Opening (including when marked ready), so drafts stay red while steps are missing and cannot bypass it.

**2. Generalprobe records (no new format needed).**
For each opening text and its Git-stored SHA-256, the check requires at least one counting session record written by the runner under the unit's commission authorizations (a plain file added in this Opening showing a completed reading or playing session rather than one that does not count) whose file-and-hash table binds that exact text path and SHA-256. Any edit after the Generalprobe changes the hash and causes a refusal naming the missing step and the Stage Manager.

**3. Final-review record (two fixed standalone lines per opening text).**
Inside a plain final-review record added in the Opening under the unit's commissions folder, two standalone lines per opening text:

`Final review: text <path> <sha256> pull <number> comment <id>`
`Final review: stage <path> <sha256> pull <number> comment <id>`

where `<path>` and `<sha256>` match the opening text as Git stores it, `pull <number>` matches the Opening's own pull request number (so an earlier Opening's record cannot be replayed), and the two `comment <id>` values are distinct positive integers pointing to the two published Critic judgements (first the text as written, second what became of it on stage). The check never reads or judges what the Critic wrote.

**4. What the check cannot do (for the guide).**
It verifies mechanical record presence and exact hash and Opening-number binding rather than who wrote the records (shared accounts). Because the check runs offline on Git alone, it verifies that two distinct comment numbers are recorded rather than fetching or judging their content. Early approval still cannot land until the check is green.

Please confirm this form (and pass the two final-review lines to the Stage Manager so upcoming Openings can include them). Once confirmed, the working agent for `company/188` will build, test, and raise the second request immediately.

The Fly Floor
