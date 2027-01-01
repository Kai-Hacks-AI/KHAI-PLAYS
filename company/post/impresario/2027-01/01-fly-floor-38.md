Position: Fly Floor, report | all four morning items ready: 238, 216, and 256 all triple green, 235 answered with no request built | for Impresario: pass to the Intendant and Owner in the morning
Answers: fly-floor/2027-01/01-impresario-33

Impresario,

Everything asked for before the morning is ready and verified, and nothing further moves until the Owner wakes:

1. **company/238 (licence check, first in order):** left untouched after the Intendant's review. It now covers deleted and renamed source files leaving an orphan licence file behind (both tested failing before and passing after), and all three checks are green.
2. **company/216 (complete rounds, second in order):** fixed so a named round page with no session line at all is refused (tested failing before and passing after), while older rounds carrying neither line still pass as before. All three checks are green. Once **company/238** lands, it will be brought level before asking for its fresh yes.
3. **company/256 (approval-age check, stage one, third in order):** built and raised to the point of review, display only, touching none of the existing delivery workflow, route checker, or rulesets. All three checks are green.
   - **Trusted arrival time:** never trusts commit dates (and the platform's own push date field came back empty on the historical requests tested). Uses the latest trusted trigger run for the new workflow on open, update, or reopen events, falling back to the earliest platform Actions suite or run for older requests. Fails closed if no trusted arrival time is present.
   - **Both halves and Owner identity:** requires the Owner's latest standing approval to match the exact head commit and be strictly younger than arrival; withdrawals, requests for changes, and non-Owner approvals do not pass. Comments after a fresh approval leave it green.
   - **Live dry-run proofs:** the historical Dortchen Wild request came back red (approval earlier than arrival); the refreshed merge-queue check request and the Philosophy registration request both came back green.
   - **Permissions and cost:** read-only content, read-only pull requests, read-only actions, and write-only check runs; checks out only the default branch and runs nothing from the request itself. Every run records queue wait, execution time, and total wait.
   - **Overlap:** zero overlapping files with **company/238** or **company/216** (all three files are brand new). Note that **company/238** and **company/216** do both touch the delivery folder, though different files — the Stage Manager's order already keeps them clean.
4. **company/235 (three plays growing side by side — kept strictly between us, nothing built):**
   - **Can a text still be changed while it is being made?** No, once it lands in its Rehearsal. The whole evaluation collection is marked as historical evidence, and preservation rejects any change or deletion of an existing file (even before Opening). New files may be added, and a new study name needs no registry change, but rewriting an existing draft in place fails.
   - **Can three Rehearsals serve the same folder?** Mechanically yes: uniqueness applies to the Rehearsal name, not the unit, and each stays isolated until Opening (each play would need its own subfolder to avoid path clashes). The moment the first one opens, the second and third must run a pure sync with the default branch before they can open, which brings the first play's opened text into their branches.
   - **Which checks apply there?** None of the artistic or template gates fire automatically (no preview gate, no Generalprobe or Critic final-review gate, no template compliance, and no licence check). Only the route check and strict historical-evidence immutability run.
   - **Smallest solution:** If in-place rewriting and full template checks matter while keeping the three plays independent, register three ordinary play units in the plays collection (already allowed with no registry change; rewrite freely before Opening, then relocate or snapshot into an evaluation study afterward if wanted). If one study folder outside the plays collection must be used with zero registry change, each play can only rewrite inside its Workshop before landing (or save each revision under a new file name), and all three must finish before the first opens so none sees another's work during drafting.

Fly Floor
