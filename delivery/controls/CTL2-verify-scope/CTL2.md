---
id: delivery/CTL2
title: verify Scope
description: Verify unit ownership, branch agreement, Sync structure and preservation of records.
type: detective
status: running
has: [delivery/I1]
evidence: [fixture:1, merge:1, provoked:1:fail]
---

# verify Scope

The [checker](../../check.mjs) evaluates the proposed merge. The [pre-push hook](../../hooks/pre-push) gives guidance from local commits. Run the [fixture cases](../../check.test.mjs) before seeking live evidence.

The checker refuses changes to OPERA and other unregistered Playmaking folders until their registry entry is decided (#260). A Sync can carry those files unchanged from the incoming default-branch commit. The [December 22 lifecycle evidence](../../plan-independent-collectors.md#live-lifecycle-evidence) records the earlier gate checks.

It is not claimed `tested`: its `evidence` minimum has no recorded Case runs.

