---
id: delivery/CTL2
title: verify Scope
description: Verify unit ownership, registration and closure, Sync structure and preservation of records.
type: detective
status: running
has: [delivery/I1]
evidence: [fixture:1, merge:1, provoked:1:fail]
---

# verify Scope

The [checker](../../check.mjs) evaluates the proposed merge and the total Rehearsal change against its registration on the default tip. The [commission fixtures](../../commissions.test.mjs) cover creation, Casting, Closing Casting, Sync, Opening and withdrawal. The [pre-push hook](../../hooks/pre-push) gives guidance from local commits. Run the [fixture cases](../../check.test.mjs) before seeking live evidence.

Historical verdicts from the transitional routes, 2026-12-22 ([lifecycle evidence](../../plan-independent-collectors.md#live-lifecycle-evidence)):
- **Passed on transitional collectors:** Rehearsal (#155, #156), Sync (#161, #163, #165) and Opening (#164, #167).
- **Refused, each with its stated reason and correction:**
  - #157: another folder's collector;
  - #158: four segments;
  - #159: two segments;
  - #162: a Sync changing a file outside its folder.

It is not claimed `tested`: its `evidence` minimum has no recorded Case runs.

