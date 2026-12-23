---
id: delivery/CTL3
title: gate Rehearsal
description: Block merges into Rehearsals until Delivery route passes and approval is in place.
type: preventive
status: running
has: [delivery/I1]
---

# gate Rehearsal

Use `refs/heads/rehearsal/**/*` for Casting, Hotfix Casting and Sync into Rehearsals. Probe A is the live check for that ruleset. OPERA is frozen until its registry entry is decided (#260).

[Ruleset 27847925](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/rules/27847925) remains active on the retired namespace pending a separate Owner decision. [Probe PR #154](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/154) records its enforcement.

It is not claimed `tested`: no `evidence` minimum or recorded Case runs exist for this control.

