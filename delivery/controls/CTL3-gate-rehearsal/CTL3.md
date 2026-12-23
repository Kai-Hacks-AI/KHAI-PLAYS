---
id: delivery/CTL3
title: gate Rehearsal
description: Block merges into Rehearsals and transitional collectors until Delivery route passes and approval is in place.
type: preventive
status: running
has: [delivery/I1]
---

# gate Rehearsal

Use `refs/heads/rehearsal/**/*` for Casting, Hotfix Casting and Sync into new-form Rehearsals. Probe A is the live check for that ruleset after R1.

The [transitional ruleset](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/rules/27847925) applies to `refs/heads/repertoire/**/*` until R1b. A probe collector on 2026-12-21 verified it. GitHub reported the three rules as effective, refused a direct push and a force push with GH013, and blocked a PR without its check and approval (#154). An earlier include, `repertoire/**`, left the probe unprotected. Live results on the transitional boundary, 2026-12-22:
- **Blocking until the check and approval pass:** the ruleset blocked the probe PR #154 and refused direct and force pushes with GH013.
- **Gating real merges into commission collectors:** it gated the Rehearsals #155 and #156 and the Syncs #161, #163 and #165, each merged only after the Delivery route check passed and approval was in place.

It is not claimed `tested`: no `evidence` minimum or recorded Case runs exist for this control.

