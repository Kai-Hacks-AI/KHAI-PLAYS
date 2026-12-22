---
format: 4L
---
Account of: As the Flyman, I planned and delivered independent commission collectors for KHAI PLAYS: the PLAN in [Rigging PR #147](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/147), the routing and structural Sync in [Rigging PR #152](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/152), the interim evidence in [Rigging PR #160](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/160) and the final lifecycle evidence. I also retired the legacy collectors and ran the live probes.

## Liked
- subject: The protection probe before activation
  keeps: An empty probe collector showed that `refs/heads/repertoire/**` left nested collectors unprotected (direct and force pushes accepted) before any collector carried work. The corrected include was verified the same way, so no work ever sat on an unprotected collector.
- subject: Field-by-field ruleset comparison
  keeps: Comparing the whole ruleset before and after each change proved that only the include changed. The Owner's condition "no other configuration difference" became an observed fact, not an assurance.
- subject: Reproducing a review finding as a fixture before fixing it
  keeps: The rollback case was shown passing on the unfixed checker, then refused after the fix. Both the finding and the fix are evidenced, not inferred.

## Learned
- subject: Collectors in KAAL's Branching model
  source: [KAAL Branching](https://github.com/Kai-Hacks-AI/KAAL/blob/main/legacy/engineering-github/branching.md) gives a collector one intent and lets it live while it holds work. A collector behind main is synchronized and never re-established. Its promotions go one at a time, and every synchronization must move forward. KAAL enforces ordering with a queue and an Owner override; a smaller repository can keep the one-at-a-time rule as a convention, relying on strict up-to-date checks for safety.

## Lacked
- subject: A note that a collector's PRs are judged by the collector's own checker
  decision-point: Finishing the legacy OPERA collector under the existing route, as the PLAN said.
  cost: The PLAN assumed the collector could sync and open, but `main` had gained a Rigging file. The collector's own checker refused the sync (#153), and new route support could not reach it. An exceptional cutover amendment followed, then archiving and a re-rehearsal of eight approved files for fresh approval.
  findable: no
  address: Skill
- subject: GitHub's pattern semantics for nested branch names
  decision-point: Choosing the `rehearsal` ruleset include for three-segment collectors.
  cost: I proposed `repertoire/**`. The first probe failed, and an extra Owner authorization was needed for `repertoire/**/*`.
  findable: yes
  address: Skill
- subject: A forward-only condition in the structural Sync proof
  decision-point: Defining which merge counts as a Sync.
  cost: My proof accepted any `main` commit, including one the collector already contained, so a constructed merge could roll back content outside the folder. The Owner found it in review, and a correction round followed. KAAL already states that every synchronization must move forward.
  findable: yes
  address: Skill
- subject: Fixture cases for the pre-push guidance's source validation
  decision-point: Rewriting the guidance to list a folder's collectors.
  cost: The rewrite dropped the reserved-branch and Hotfix validations without any failing case. The Owner asked for a check, and five guidance cases were added.
  findable: no
  address: script
- subject: Who becomes the last pusher when the Owner merges a Rehearsal
  decision-point: Raising the ferry Opening after the Owner merged #155.
  cost: The Owner could not approve the Opening independently. An evidence Rigging PR (#160) and a genuine Sync merged by ChBrain were needed to restore independent approval before the Opening could be raised.
  findable: yes
  address: Skill
- subject: A warning that branches preserved from a legacy collector carry its other commissions
  decision-point: Re-raising the SCIENCE proposal from its preserved head.
  cost: The head was built on the legacy collector, so my first rebuilt branch also carried four ferry evidence files. I caught it before raising the PR and rebuilt the branch with the proposal alone.
  findable: no
  address: Skill

## Longed For
- subject: A check that at most one non-draft PR into main is open
  worked-anyway: The convention was kept by hand. No two non-draft PRs into main were open at once, and the strict up-to-date rule would have caught a stale landing.

Decisions: none made, the owner decides.
