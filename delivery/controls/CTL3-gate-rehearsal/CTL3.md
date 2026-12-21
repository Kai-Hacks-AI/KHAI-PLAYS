---
id: delivery/CTL3
title: gate Rehearsal
description: Block merges into repertoire branches until Delivery route passes and approval is in place.
type: preventive
status: implemented
has: [delivery/I1]
---

# gate Rehearsal

The [rehearsal ruleset](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/rules/27847925) applies to `refs/heads/repertoire/**/*`. A probe collector on 2026-12-21 verified it: GitHub reported the three rules as effective, refused a direct push and a force push with GH013, and blocked a PR without its check and approval (#154). An earlier include, `repertoire/**`, left the probe unprotected. Record a live Rehearsal result before claiming operation on that boundary.

