# PLAN — Independent commission collectors

Give each independently deliverable commission its own collector, so that it has its own Rehearsals, synchronizations and Opening. The Owner approves this PLAN before any DO work or ruleset change.

## Why

Today a Solution folder has one collector, so independent commissions in one folder share one delivery lifecycle.
- [Opening #146](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/146) carried Experiment IX (#143, #145) together with the ferry relations (#144). Neither commission could open alone.
- When `main` moved, the shared collector needed a sync Rehearsal (#139) that every commission in flight then absorbed.

KAAL gives each collector one intent, synchronizes it rather than re-establishing it, and retires it after delivery ([KAAL Branching](https://github.com/Kai-Hacks-AI/KAAL/blob/main/legacy/engineering-github/branching.md)). This PLAN adopts that much. It leaves out KAAL's promotion queue, override protocol, Change records and squash promotion.

## What stays

- **One Solution folder per change.** A Solution change still stays within one `plays/<play>/` or `playmaking/<unit>/` folder, and Rigging still travels separately.
- **Ownership.** Material ownership and CODEOWNERS are unchanged.
- **Merges.** Rehearsals and Openings still land as merge commits, and merged head branches are still deleted.
- **Normal approvals.** These stay strict: the required Delivery route check, branches up to date, fresh approval after a push, last-push approval and code-owner review.

## Design

### Collector names

A collector is `repertoire/<folder-key>/<commission>`: exactly three segments.

| Solution folder | Folder key | Example |
| --- | --- | --- |
| `plays/<play>/` | `<play>` | `repertoire/the-last-tolt/watching` |
| `playmaking/<unit>/` | `playmaking.<unit>` | `repertoire/playmaking.opera/experiment-ix` |

- **Commission:** a slug, under the same rule as folder slugs. It names what the commission delivers.
- **Ownership:** the folder key alone determines which folder the collector may carry. The commission adds no ownership.
- **Refusals:** the checker refuses any other shape under `repertoire/`, including the two-segment form used today.

### Routes

| Move | PR | The checker requires |
| --- | --- | --- |
| **Establish** | none: the ref is created at `main`'s tip | nothing (a working convention, as today) |
| **Rehearsal** | Workshop → `repertoire/<folder-key>/<commission>` | the changed folder matches the folder key |
| **Sync** | Workshop holding a merge of `main` → that collector | the sync proof below |
| **Opening** | `repertoire/<folder-key>/<commission>` → `main` | the changed folder matches the folder key |
| **Hotfix** | `hotfix/*` → a collector of the Play's folder → Opening | unchanged apart from the name |
| **Rigging** | `rigging/*` → `main` | unchanged |

### Structural sync

Today the checker judges a sync Rehearsal like any change. Its scope runs from the collector to the merge, so content that `main` brings from another folder is refused as multi-folder. #139 passed only because `main` had then moved in OPERA alone. Independent collectors make that the normal case, so sync gets its own route.

A PR into a collector is a **Sync** when Git shows all of the following:
1. the head is a two-parent merge commit;
2. its first parent is the PR's base, the collector tip;
3. its second parent is a commit on `main`;
4. outside the collector's folder, the head's tree equals the second parent's tree.

This proves structure only. `main`'s content arrives unchanged, and anything new lies in the collector's own folder. A conflict resolution inside the folder is judged by review, like any change. A collector that holds unopened work is synchronized, never re-established to escape staleness.

### One active Opening

**At most one non-draft PR into `main` is open at a time**, whether an Opening or a Rigging delivery. Every other proposed Opening stays a draft or unraised until the active one lands or closes.

**What enforces what:**
- The strict up-to-date rule already guarantees that each landing is verified against the `main` it lands on. A second Opening cannot land on a stale head.
- The one-active rule is a **working convention**. It saves syncs and review cost, but it adds no safety the existing rules lack. The Flyman keeps it, and the Owner can see it on the PR list.
- Nothing in this PLAN enforces it mechanically, and the PLAN claims no such enforcement.

**A check is not proposed now.** If one is wanted later, it would have to handle these cases:
- **Draft and ready transitions.** It runs on `opened`, `reopened`, `ready_for_review`, `converted_to_draft` and `synchronize`. A draft is never judged.
- **Stale verdicts.** A verdict holds only for the moment it was computed. When another PR changes state, no event re-runs this one. A passing verdict can therefore go stale when a second PR becomes ready, and a failing one when the active PR closes.
  - The rule only catches the newly readied PR, judged on its own event.
  - A stale failure clears by re-running the check or by the next push.
  - Two PRs readied together may both pass. The up-to-date rule still prevents a stale landing.
- **Facts.** It needs `pull-requests: read`. A list it cannot complete fails the check.

### Local guidance

The pre-push hook lists the collectors of the changed folder that exist in the remote-tracking refs. If there are none, it prints the name pattern. It never guesses a commission.

## Legacy collectors

| Ref | State | Treatment |
| --- | --- | --- |
| `repertoire/playmaking.opera` | recreated at `main` `59d9052` after #146; open Rehearsals #148, #149 and #150 target it | finish under the existing route, then retire (see Cutover) |
| `repertoire/playmaking.gender` | tip `7a074b4`, already on `main`, so it has no history of its own; #32 closed unmerged | retire after archival (DO step 1) |
| `gender-pattern` | head `834e17d` of the closed draft #32, 44 commits not on `main` | archive at `recovery/gender-pattern-834e17d`; the branch itself stays |
| `rigging/five-value-streams` | head `05a219f` of the closed draft #35 | stays as it is; nothing is deleted |

The closed drafts' contents are not re-raised.

### Cutover

The new checker refuses two-segment collectors. Git also cannot hold `repertoire/playmaking.opera` beside `repertoire/playmaking.opera/<commission>`. So every legacy collector is finished and retired before the new checker is activated.

1. **No new legacy work.** From Owner approval of this PLAN onwards, no new two-segment collector is established, and no new commission starts on an existing one.
2. **Finish OPERA.**
   - The open OPERA Rehearsals (#148, #149, #150) finish under the existing route.
   - Their Opening then runs under the existing route, as the one active Opening.
   - GitHub deletes the collector when the Opening merges. If the collector cannot be deleted that way, the Flyman deletes it once nothing undelivered remains on it.
3. **Preserve undelivered work.** Undelivered work on a legacy collector is work not contained in `main`. Before any legacy collector is retired, each such commit is preserved on a `recovery/<collector>-<sha>` ref, and the Owner decides whether it is re-rehearsed later on a commission collector.
4. **Verify immediately before activation.** Just before the new checker's Rigging PR merges, the Flyman verifies on the remote:
   - no `repertoire/*` ref of two segments remains;
   - no open PR targets one;
   - every recovery ref named in this cutover exists.

   If any check fails, the activation waits.

### Cutover amendment (exceptional)

**Approved by the Owner on 2026-12-21.** The legacy OPERA collector could not finish under the existing route:
- #147 landed a Rigging file on `main`, so the strict up-to-date rule required the collector to sync before its Opening.
- The collector's own checker refuses a sync carrying only Rigging content as Rigging delivered into a collector. The live refusal is #153.
- New route support could not reach the collector, because a PR is judged by its base's checker.

So instead:
1. The collector was archived at `recovery/playmaking.opera-bc21454`. All eight files are verified byte-identical to the approved heads of #148, #149 and #150.
2. The SCIENCE draft #151 was preserved at `recovery/scientific-provenance-32c4f80` and closed with its review history.
3. #153 was closed unmerged, and the legacy collector was retired.
4. After activation, the eight files are rehearsed again, byte-identically, on `repertoire/playmaking.opera/ferry-human-relations` for fresh approval. SCIENCE is re-raised separately on `repertoire/playmaking.opera/scientific-provenance`.

**This sets no precedent.** It applies to this one-time cutover, where the route itself changed under a legacy collector. Under the new routes, a collector that falls behind `main` is synchronized, never re-established.

### Protection evidence

Recorded on 2026-12-21 for ruleset `rehearsal` (27847925). It was executed by the Flyman with the Owner's authorization. Each change was compared field by field with the original configuration: only `conditions.ref_name.include` changed, apart from GitHub's `updated_at`. The rules, `active` enforcement and the empty bypass list are unchanged.

| Include | GitHub's effective rules for `repertoire/playmaking.opera/protection-probe` | Direct push | Force push | Verdict |
| --- | --- | --- | --- | --- |
| `refs/heads/repertoire/**` | none | accepted | accepted | **failed**: a trailing `**` does not match nested names. The probe was deleted at once. |
| `refs/heads/repertoire/**/*` | `non_fast_forward`, `pull_request`, `required_status_checks` | refused (GH013) | refused (GH013) | **passed** |

With `refs/heads/repertoire/**/*`, a PR into the probe (#154) was blocked: it needed review and the Delivery route check, and GitHub refused the merge. The probe collector and its Workshop branch were deleted afterwards, and no collector carried work.

### Live lifecycle evidence

Recorded on 2026-12-22. The routes were activated by #152 at `main` `4fd0399`. **The lifecycle is validated live:** two independent commissions in one folder rehearsed, synchronized and opened in turn, and every refusal case was refused.

| Step 5 check | Evidence | Result |
| --- | --- | --- |
| Two collectors in one folder, established at `main` | `repertoire/playmaking.opera/ferry-human-relations` and `repertoire/playmaking.opera/scientific-provenance` at `4fd0399`; GitHub reports `non_fast_forward`, `pull_request` and `required_status_checks` effective on each | passed |
| Each commission rehearses independently | #155 (ferry: 8 files, byte-identical to `recovery/playmaking.opera-bc21454`) and #156 (SCIENCE: 1 file, byte-identical to `recovery/scientific-provenance-32c4f80`) | passed: `Delivery route passed: Rehearsal.` on both |
| Structural Sync passes | #161 (ferry, `main` `a8db66c`), #163 (SCIENCE, `a8db66c`) and #165 (SCIENCE, `355cd6a`) | passed: `Delivery route passed: Sync.` on all three |
| Sync changing a file outside its folder | #162: a merge of `main` that also changed `README.md` | refused: "This Sync changes "README.md" outside playmaking/opera/ relative to main" |
| Sync rolling back synchronized history | the fixture case added in review of #152, reproduced as passing before the fix | refused in CI (76/76 cases) |
| Rehearsal into another folder's collector | #157 | refused: "cannot rehearse into … Retarget the PR to a repertoire/delivery-probe/<commission> collector" |
| Four-segment name | #158 | refused: "is not a collector name" |
| Two-segment name | #159 | refused: "is not a collector name" |
| Each commission opens in turn | #164 (ferry, merged at `355cd6a`), then the SCIENCE collector synchronized (#165), then #167 (SCIENCE, merged at `0e2b72a`) | passed: `Delivery route passed: Opening.` on both; one active Opening throughout |
| Independent approval | ChBrain was the last pusher on each Opening: the Sync merges #161 and #165 restored it without adding content (see the #160 note) | passed |
| Collectors retire after Opening | GitHub deleted both commission collectors when their Openings merged. The unused, empty `repertoire/playmaking.opera/window-map` was verified to have its tip on `main` and no PR, then deleted. | passed |

Every probe PR was closed unmerged, and its probe collectors and branches were deleted. Two further commission collectors were established by their own tracks and are protected by the same rules: `repertoire/playmaking.opera/window-map-participating` and `repertoire/playmaking.opera/scientific-provenance-implementation`.

## Migration

The Flyman owns delivery, not classification. The PLAN does not decide how former Engines, Composites or Misfits become Solution folders, which folder owns which material, or how collectors map to migrated units. The Dramaturg, the Playwright and the Owner assess classification, folder ownership and dependencies.

Delivery then routes whatever they decide:
- one collector per commission per Solution folder it changes;
- Openings in the dependency order they state, one active at a time.

## DO sequence after Owner approval

Each step completes and is verified before the next. **No three-segment collector carries work before both its protection (step 3) and the new checker (step 4) are in place.**

1. **Retire the legacy collectors** (see Cutover).
   - **Gender:** push `recovery/gender-pattern-834e17d` at `834e17d`. Verify on the remote that both the archive ref and `7a074b4` are reachable, the latter from `main`. Then delete `repertoire/playmaking.gender`.
   - **OPERA:** finish #148–#150 and their Opening under the existing route, preserving any undelivered work, then retire the collector.
2. **Owner: widen the ruleset.**
   - Change the `rehearsal` ruleset's include from `refs/heads/repertoire/*` to `refs/heads/repertoire/**/*`, because a ruleset `*` does not match `/`. See Protection evidence.
   - Widening the include adds protection only, so it can happen at any time during the cutover. The legacy collectors stay protected throughout.
3. **Verify the protection.**
   - Create one empty probe collector at `main`'s tip, `repertoire/playmaking.opera/protection-probe`.
   - Confirm a direct push is refused (GH013), as is a force push.
   - Confirm a PR into it shows the required check and approval rules. The old checker refuses that PR, which is the safe direction.
   - Delete the probe and record the evidence.
4. **Rigging: route support.**
   - One `rigging/*` PR to `main` with the checker and its fixture cases: three-segment collectors, folder-key matching, the sync proof, and refusal of every other shape.
   - It also updates the routes in [Delivery](README.md#routes), CTL1, CTL2, CTL5, the [intent](controls/intent.md) and the pre-push hook. The DO adopts the one-active-Opening convention in Delivery's README.
   - The checker that judges a PR is the base's, so this lands before any collector carries work.
   - Immediately before it merges, run the Cutover verification of legacy refs and open PR targets.
5. **First live lifecycle.**
   - Two commission collectors in one folder each rehearse, one synchronizes, and each opens in turn.
   - Live provoked failures, each blocked with its stated reason: a Rehearsal into another folder's collector, a four-segment name, a sync that changes a file outside its folder, and a two-segment collector.
   - CTL3 and CTL4 statuses change only on this evidence.
6. **Retrospective.** One KAAL 4L per Rigging PR under `kaal/observations/`.

## Out of scope

- A queue, an ordering protocol or an Opening check.
- Touring.
- Classifying migration material.
- Any change to Solution content or Skills.
