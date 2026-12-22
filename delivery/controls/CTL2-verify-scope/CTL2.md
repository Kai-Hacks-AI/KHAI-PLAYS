---
id: delivery/CTL2
title: verify Scope
description: Identify which folders a proposed change touches and whether it uses a matching commission collector, or is a structural Sync.
type: detective
status: running
has: [delivery/I1]
evidence: [fixture:1, merge:1, provoked:1:fail]
---

# verify Scope

The [checker](../../check.mjs) evaluates the proposed merge. The [pre-push hook](../../hooks/pre-push) gives guidance from local commits. Run the [fixture cases](../../check.test.mjs) before seeking live evidence.

Live route verdicts on its boundary, 2026-12-22 ([lifecycle evidence](../../plan-independent-collectors.md#live-lifecycle-evidence)):
- **Passed:** Rehearsal (#155, #156), Sync (#161, #163, #165) and Opening (#164, #167).
- **Refused, each with its stated reason and correction:**
  - #157: another folder's collector;
  - #158: four segments;
  - #159: two segments;
  - #162: a Sync changing a file outside its folder.

It is not claimed `tested`: its `evidence` minimum has no recorded Case runs.

