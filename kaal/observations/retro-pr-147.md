---
format: 4L
---
Account of: As the Flyman, I wrote and revised the PLAN for independent commission collectors in [Rigging PR #147](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/147), including its cutover of the legacy collectors.

## Liked
None raised.

## Learned
- subject: Collectors in KAAL's Branching model
  source: [KAAL Branching](https://github.com/Kai-Hacks-AI/KAAL/blob/main/legacy/engineering-github/branching.md) gives a collector one intent and lets it live while it holds work. A collector behind main is synchronized and never re-established, and promotions go one at a time. KAAL enforces ordering with a queue and an Owner override. A smaller repository can keep one-at-a-time as a convention and rely on strict up-to-date checks for safety.

## Lacked
- subject: A note that a collector's PRs are judged by the collector's own checker
  decision-point: Planning the cutover so that the legacy OPERA collector would finish under the existing route.
  cost: The PLAN assumed the collector could sync and open, but `main` had gained a Rigging file. The collector's own checker refused the sync (#153), and new route support could not reach it. An exceptional cutover amendment followed, then archiving and a re-rehearsal of eight approved files for fresh approval.
  findable: no
  address: Skill

## Longed For
None raised.

Decisions: none made, the owner decides.
