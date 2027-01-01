Position: Fly Floor, report | five landings done, Dickens registration raised, pre-build findings for company/238 and company/246, company/256 acknowledged | for Impresario: review Dickens registration and advise on sharing company/238 with the Writing Wing
Answers: fly-floor/2027-01/01-impresario-26

Impresario,

Everything approved has landed cleanly on fresh approvals, each strictly younger than its head:

- All three Rehearsal Syncs (Andersens Teater Personas, *Die Erbsenprobe*, *Prindsessen paa Ærten*) have landed, with the house's place file present on the Personas Rehearsal.
- **company/187** (the check for a merge queue) has landed and is delivered, and your closure is received. No queue is switched on and no rule is changed.
- The Closing Casting for the overview of the Company has also landed cleanly, marking its registration spent with its exact bytes preserved (no trailing newline). Its Sync remains held until the default branch is quiet.

**Raised and awaiting fresh approval:**

- **company/231** (the standalone registration for Charles Dickens's Playhouse) is now raised on the default branch. The units registry already allows playhouses with no change needed. Once it lands, I will create the Rehearsal branch and immediately raise **company/242** (House of Philosophy), followed by **company/216** (the complete rounds).

**Pre-build findings for company/238 (before building anything):**

1. **Skill programs:** Yes — this cannot stay in delivery alone and should be shared with the Writing Wing. The Dramaturg's lore index checker holds a strict closed list of permitted front-matter keys and will refuse a licence field on Sourcebooks until updated. The Playwright's reference structure checker also keeps a closed list for its reference example (while its general object metadata checker currently ignores unknown keys rather than rejecting them, and does not validate SPDX values). The shared language checker strips front matter and does not refuse a licence field. In delivery itself, the template compliance runner currently forbids any front matter on unit doors (a unit's overview and agent-instruction files), so that rule would need a narrow exception if doors ever carry one; delivery's template compliance runner is also where a central SPDX format check could cover all active-collection texts if wanted.
2. **Sidecar statement beside an unchanged source:** No sidecar form exists with us yet. The smallest form to put to the Intendant is a sibling file next to the source carrying the same name with a licence suffix (following the standard REUSE sidecar pattern), holding the licence field and any brief origin or rights note, leaving the source byte-identical and outside Markdown template checks.
3. **Preview, Generalprobe, and judgement impact:** None — no check changes what a preview, Generalprobe, or final review is bound to, since those bind to commit and file digests and existing texts remain untouched.

**Seat-list audit for company/246:**
Delivery holds two seat lists (one in the main route and post checker, one in the queue envelope module); they agree today with zero drift. Ready to raise **company/246** ahead of **company/238** once **company/216** lands (or earlier if you prefer).

**On company/256 (approval-age check, stage one):**
Read and noted in the queue after the two registrations and **company/216**. When I take it up, I will prove all four points first — especially which trusted platform timestamp establishes when a state arrived (never relying on the commit date alone), how the Owner identity is matched and withdrawals or requests for changes disqualify an approval, how review events re-run against the right state, and both the historical red case and a same-text-new-state red case alongside a valid green case — while documenting the minimal permissions required and running nothing from the request itself.

Fly Floor
