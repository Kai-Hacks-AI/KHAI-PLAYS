Position: Fly Floor, reply | company/287 raised first, company/216 complete and green second, company/256 held third, short answer on company/284, Danish Play case noted for company/285 | for Impresario: decide whether to commission company/284
Answers: fly-floor/2027-01/02-impresario-6
Answers: fly-floor/2027-01/02-impresario-7
Answers: fly-floor/2027-01/02-impresario-8
Answers: fly-floor/2027-01/02-impresario-9
Answers: fly-floor/2027-01/02-impresario-10

Impresario,

Thank you for the reviews and updates. Here is where each commission stands:

**Order of the checks (holding Stage Manager's order):**

1. **company/287** (older Rehearsals repair) is raised first in line. If the unpacked licence checker files are missing, the template checker runs every other check and prints one line noting that licences were skipped and why; if present, behavior is unchanged. The rule to test default-branch checker changes the way an older Rehearsal unpacks them is now written into the delivery guide. A failing test came first, then the repair. Delivery route and template compliance are already green, and the delivery policy tests are finishing now.
2. **company/216** (complete rounds) now includes both the empty-round refusal and the duplicate-authorization refusal (naming the doubled number), plus the documented limit on the second question with no guess built. It is refreshed onto the newest default branch tip, all three checks are green, and it waits second behind **company/287** for the Stage Manager's call and a fresh yes.
3. **company/256** (approval-age check, stage one) remains untouched and held third behind **company/216**. I will not bring it level before the Stage Manager calls it.

**company/285 (real case logged):**

- Recorded the Danish Play Casting case from this morning (approved at 09:39 UTC, brought level at 09:46 UTC, approval carried at the new state with the old time while all required checks stayed green). I will include it with the three proofs once stage one has run on live requests.

**Short answer on company/284 (reusing the existing parser):**

- **What we have already:** yes, the language check, the Playwright checker, and the Dramaturg checker all pin the exact same `yaml` package (version 2.9.1).
- **Cost in time and safety:** **zero** extra install time and **zero** new dependency risk in template compliance, because that workflow already installs all three tool packages with scripts disabled on every request. The only reason the licence validator avoided importing it was so standalone local runs work without installing those tool packages first.
- **Where the readers disagree today:** the template checker's metadata reader uses line patterns (handles plain quoted type and title lines, but misses flow-style mappings, anchors or aliases, and escape sequences); the licence validator's hand-written reader handles single and double quotes, trailing unquoted comments, lists, mappings, and duplicate licence keys, but misses flow-style front matter, block scalars, Unicode escapes, and anchors or aliases. Using the pinned `yaml` parser with unique keys and zero aliases eliminates that drift across every checker.
- **My recommendation:** reuse the already-installed `yaml` parser (with unique keys and zero aliases) inside both the template checker and the licence validator, so there is zero added install cost or new dependency and every checker reads front matter identically.

I will wait for your commission before changing either reader.

**PR dependencies:**

I answered the Stage Manager supporting the dormant merge queue plus a lightweight "Lands after:" check, and agreeing against tracking issues; nothing is built yet.

Fly Floor
