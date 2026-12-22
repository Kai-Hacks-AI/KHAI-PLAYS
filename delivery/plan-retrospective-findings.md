# PLAN — Incorporate the collector retrospective findings

Address the six Lacked observations of the independent collector work: [#147](../kaal/observations/retro-pr-147.md), [#152](../kaal/observations/retro-pr-152.md), [#160](../kaal/observations/retro-pr-160.md) and [#169](../kaal/observations/retro-pr-169.md). This PLAN separates what is already implemented from what remains, and proposes the narrowest fix for each remaining gap. It adds no new control, check or Opening enforcement. The Owner approves it before any DO.

## Where the fixes belong

- **Delivery's README is the repository's delivery contract.** The Flyman Skill already tells the Flyman to "read the applicable repository delivery contract and establish the route, required checks and Human approvals" before altering Rigging. So repository facts go into the [Delivery README](README.md), which travels as Rigging.
- **The Skill gains only working habits** that hold however the contract changes, so it does not duplicate the contract. The [Flyman Skill](../playmaking/opera/skills/khai-flyman/SKILL.md) belongs to OPERA, so its change travels separately, as a Rehearsal on an OPERA commission collector.

## Findings

| Finding | Already implemented | Remaining gap | Proposed fix |
| --- | --- | --- | --- |
| **Base-branch checker ownership** (#147) | The [workflow](../.github/workflows/delivery.yml) judges every PR with the checker on its base branch, and the [intent](controls/intent.md) mentions "the accepted target checker" | The contract never says what follows: a collector keeps the checker it was established or last synchronized with. A route change reaches it only through a Sync that the collector's own checker accepts. | **README:** one paragraph under Routes stating this, and that a route change is planned against every open collector before it lands. **Skill:** the habit of checking which checker judges each branch affected before a route change. |
| **Ruleset pattern semantics** (#152) | README Owner activation step 1 and [CTL3](controls/CTL3-gate-rehearsal/CTL3.md) name `refs/heads/repertoire/**/*` and record that `repertoire/**` does not match nested names | None in the contract. Nothing tells the Flyman to observe protection before relying on it. | **Skill:** the habit of verifying a ruleset change before work relies on it, through GitHub's effective rules for a probe branch and a refused direct push. |
| **Forward-only Sync** (#152) | The [checker](check.mjs) refuses a Sync whose incoming `main` commit the collector already contains. The rollback fixture covers it, and CI ran 76/76 | The README's Sync paragraph still describes the second parent only as "on `main`" | **README:** add "and not yet contained in the collector", so the contract matches the checker. No script change. |
| **Pre-push guidance coverage** (#152) | Guidance validates the source as a Rehearsal would, and five fixture cases cover it | None | None |
| **Last-pusher responsibility** (#160) | The `main` ruleset requires approval of the last push by someone other than its pusher | The contract does not say who merges what. If the Owner merges a Rehearsal or Sync, the Owner becomes the collector's last pusher and cannot approve its Opening. | **README:** under Workshop guidance, the person who will approve a collector's Opening does not merge into that collector. If they have, independence is restored by a genuine Sync once `main` moves, never by adding content to change the pusher. |
| **Recovery-branch scope** (#169) | [CTL5](controls/CTL5-restore-folders/CTL5.md) preserves intended changes on a recovery ref and rehearses again | A recovery ref keeps the whole history of the collector it was cut from, including other commissions in the same folder. The checker cannot tell commissions in one folder apart. | **README:** a sentence for CTL5's procedure. Re-raise from a recovery ref by taking only the commission's own paths, byte-identical, onto a branch from its collector. Compare the PR's file list with the commission before raising it. |

## DO after Owner approval

1. **Rigging PR:** the four README changes, with no checker, test, workflow or control status change.
2. **OPERA Rehearsal:** a two-sentence working-habits paragraph in the Flyman Skill, on its own commission collector, then its Opening in turn.

## Out of scope

- New controls or checks;
- enforcing one active Opening;
- changes to rulesets or to KAAL.
