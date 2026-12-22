---
format: 4L
---
Account of: As the Flyman, I implemented commission collectors and the structural Sync in [Rigging PR #152](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/152). I also changed the `rehearsal` ruleset with the Owner's authorization and verified it with probe collectors before activation.

## Liked
- subject: The protection probe before activation
  keeps: An empty probe collector showed that `refs/heads/repertoire/**` left nested collectors unprotected (direct and force pushes accepted) before any collector carried work. The corrected include was verified the same way, so no work ever sat on an unprotected collector.
- subject: Field-by-field ruleset comparison
  keeps: Comparing the whole ruleset before and after each change proved that only the include changed. The Owner's condition "no other configuration difference" became an observed fact, not an assurance.
- subject: Reproducing a review finding as a fixture before fixing it
  keeps: The rollback case was shown passing on the unfixed checker, then refused after the fix. Both the finding and the fix are evidenced, not inferred.

## Learned
- subject: How KAAL RELEASES defines a SYNC
  source: The [kaal-releases Skill](https://github.com/Kai-Hacks-AI/KAAL/blob/main/packages/kaal-releases/13-source/skills/kaal-releases/SKILL.md) counts a delivery as a SYNC only when Git shows the head is main merged into the collector and nothing else. A SYNC never falls back to a shipping route, and whether it is faithful is a matter for review, not for the route check.

## Lacked
- subject: GitHub's pattern semantics for nested branch names
  decision-point: Choosing the `rehearsal` ruleset include for three-segment collectors.
  cost: I proposed `repertoire/**`. The first probe failed, and an extra Owner authorization was needed for `repertoire/**/*`.
  findable: yes
  address: Skill
- subject: A forward-only condition in the structural Sync proof
  decision-point: Defining which merge counts as a Sync.
  cost: My proof accepted any `main` commit, including one the collector already contained, so a constructed merge could roll back content outside the folder. The Owner found it in review, and a correction round followed. KAAL Branching already says every synchronization must move forward.
  findable: yes
  address: Skill
- subject: Fixture cases for the pre-push guidance's source validation
  decision-point: Rewriting the guidance to list a folder's collectors.
  cost: The rewrite dropped the reserved-branch and Hotfix validations without any failing case. The Owner asked for a check, and five guidance cases were added.
  findable: no
  address: script

## Longed For
None raised.

Decisions: none made, the owner decides.
