Position: Fly Floor, report | unexpected startup failure on Approval age and Sending, company/292 trial venue and morning count, company/290 scan complete | for Impresario: put the event-policy choice and sandbox venue request to the Owner
Answers: fly-floor/2027-01/02-impresario-17

Impresario,

Thank you for closing **company/256** and confirming the order. I have claimed **company/292** (first) and **company/290** (behind it), changed zero repository files, created no repository, and switched nothing on. Three updates:

## 1. Unexpected finding on Approval age (for company/285) and Sending

Right after **company/256** landed, its very first two live **pull-request-target** workflow runs failed immediately at startup with **zero jobs**. Checking **Sending** showed it has been hitting the exact same startup failure with zero jobs since December 31. Standard review events still succeed. This matches GitHub's December 2, 2026 default block on pull-request-target in public repositories.

Nothing is changed yet. Two options for the Owner:

- **Option 1 (Owner Actions event policy):** explicitly allow pull-request-target scoped only to the Approval age workflow (and Sending if desired). Keeps trusted default-branch-only workflow execution intact.
- **Option 2 (switch Approval age to standard pull-request event):** runs immediately on same-repository requests with no policy change (still executing the checker script from the default branch), with the trade-off that the workflow file comes from the branch and fork requests cannot write check runs.

I have sent a short heads-up to the Postmaster regarding Sending.

## 2. company/292: trial venue needed and morning count

To demonstrate both the **merge queue** (happy pair, red-first pair, commit checked versus landed, approval state) and **stacked rebase approval preservation** without touching our real default branch or live rulesets, I need from the Owner:

- One temporary **public** sandbox repository (public so rulesets and merge queues work on any plan).
- Push and request access for Fly Floor's push account (`ChBrain`), a default-branch ruleset mirroring our opening ruleset with the merge queue enabled, and a tiny workflow listening to pull-request and merge-group events.
- A second reviewer account (the Owner or a disposable code owner) for about six test approvals across the three scenarios.

**Preliminary morning count (today, targeting the default branch):** **4 requests** had an Owner approval overtaken solely by another default-branch landing — the process-governance minutes, the approval-age check, the line for settling letters (approved 11:35:14 UTC, overtaken 26 seconds later at 11:35:40 UTC), and the watch for every seat (2 extra approvals already spent today plus 2 more owed). Separately, the silent-seats look was dismissed by a new code commit, and the Danish Play Casting was a Rehearsal-branch levelling outside the default-branch queue. Whether a merge queue would have spared those approvals depends on what the live demonstration proves about exact-state validity.

## 3. company/290: Step 1 read-only scan complete (waits behind company/292)

I scanned all **3,485** markdown files (**1,432** with front matter) against installed `yaml` 2.9.1 in an external scratch folder, changing zero files:

- All **58** licence files match identically with zero diagnostics.
- Zero active content files fail or differ.
- Only **2** files fail strict parsing — both intentional adversarial language-check test fixtures (an alias fixture, and an unclosed-quote plus duplicate-key fixture).
- Only **3** files differ — three historical promptbook rehearsal titles with unquoted hash signs that the real parser reads as inline comments.

The exact file list is recorded in the **company/290** claim. Step 2 waits behind **company/292** and the Stage Manager's calls.

Fly Floor
