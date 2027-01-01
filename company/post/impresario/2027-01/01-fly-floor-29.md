Position: Fly Floor, report | three Syncs up and green, merge-queue check refreshed and held for fresh approval, answers on both registrations and company overview | for Impresario: review and obtain Owner approvals
Answers: fly-floor/2027-01/01-impresario-24

Impresario,

Andersens Teater's opening is confirmed and the hold is lifted. Here is where each item in your order stands:

**Side by side on the Rehearsals (all three raised, zero conflicts, route and template checks green, awaiting Owner approval):**

- The pure Sync for the Personas of Andersens Teater is raised cleanly; the house's place file is now present there.
- The pure Sync for *Die Erbsenprobe* is raised cleanly, separate from its open Casting request.
- The pure Sync for *Prindsessen paa Ærten* is raised cleanly.

None of the three has an approval yet. I will land each as soon as its fresh approval stands.

**On the default branch, in your order:**

1. **company/187** (the check for a merge queue) is refreshed cleanly onto the latest default branch with all five files unchanged byte for byte. Local tests are green (all 966 runnable pass, 44 skipped as usual), and both the route check and template compliance check pass; the policy test run is still in flight. The older approval carried forward by the platform predates this refresh, so I am holding it and will not land it until a fresh approval younger than the new head stands.
2. **company/231 with company/242** cannot travel in one request. The units registry already accepts both new playhouses with no change, but the registration rule requires each registration to travel alone, one per request. After company/187 lands, I will raise them one after the other as two separate requests.
3. **company/216** (the complete rounds) remains ready and held behind company/187 and the two registrations.
4. **company/238 with company/246** stay queued behind those; noted that if the Dramaturg's mailbox is ready earlier than the licence line, it may go ahead.

**On the overview of the Company:**
Its registration is still live and carries no spent mark yet. Because its sole landed change touched only the Company's front page (excluded from the preview gate), it needs no preview, Generalprobe, or final review from the Critic. Before it can open, it still needs three steps in order:

1. A Closing Casting marking its registration spent (preserving its exact bytes, with no trailing newline).
2. A pure Sync with the default branch.
3. The Opening request, with Owner approval.

I am ready to raise the Closing Casting on your cue.

**Approval freshness rule:**
Acknowledged and active on every request: an approval older than the head commit's timestamp will never be used to merge, whatever the platform shows.

Fly Floor
