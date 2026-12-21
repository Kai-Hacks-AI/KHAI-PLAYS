# PLAN — Independent commission collectors

Give each independently deliverable commission its own collector, with its own Rehearsals, synchronizations and Opening. This replaces the single collector per Solution folder. The Owner approves this PLAN before any DO work begins.

## Why

Today a Solution folder has exactly one collector: `repertoire/playmaking.opera` for all of OPERA. Two independent commissions in one folder therefore share one delivery lifecycle.

- **Shared Openings.** [Opening #146](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/146) carries Experiment IX (#143, #145) together with Track 1's ferry relations (#144). Neither can reach `main` without the other, and neither can be held back.
- **Sync disruption.** When `main` moved under one commission's Opening, the shared collector needed a sync Rehearsal (#139) that every commission in flight then had to absorb.
- **Migration scale.** The migration of former Engines, Composites and Misfits will run many commissions in parallel, so the coupling would grow with it.

KAAL separates these lifecycles. A collector carries one Branch Intent, lives while it holds work, is synchronized rather than re-established, and promotes alone ([KAAL Branching](https://github.com/Kai-Hacks-AI/KAAL/blob/main/legacy/engineering-github/branching.md)). This PLAN adopts that principle at KHAI PLAYS' scale. It keeps the existing checker, rulesets and Solution-folder boundaries, and it adds nothing KHAI PLAYS does not need: no Change records, no squash promotion and no override protocol.

## What stays

- **One Solution folder per change.** A Solution change still stays within one `plays/<play>/` or `playmaking/<unit>/` folder, and Rigging still travels separately.
- **Ownership.** Material ownership, CODEOWNERS and the `rehearsal` and `opening` rulesets keep their meaning.
- **Merges.** Rehearsals and Openings still land as merge commits. A merged head branch is still deleted automatically.
- **Approvals.** Strict up-to-date checks, fresh approval after a push and last-push approval all remain.

## Design

### Names

A collector is named `repertoire/<folder-key>/<commission>`, in exactly three segments.

| Solution folder | Folder key | Example collector |
| --- | --- | --- |
| `plays/<play>/` | `<play>` | `repertoire/the-last-tolt/watching` |
| `playmaking/<unit>/` | `playmaking.<unit>` | `repertoire/playmaking.opera/experiment-ix` |

- **Commission:** a slug of lowercase letters and digits separated by single hyphens, the same slug rule as folders. The Owner names it when commissioning the work, and it should say what the work delivers, not who does it (not `track-2`).
- **Ownership:** the folder key binds the collector to its folder. The commission segment adds no ownership of its own.
- **Determinism:** the checker refuses any other shape under `repertoire/`, deeper or shallower. Names are derived from the folder and the commission, never guessed.

### Routes

| Move | PR | The checker requires |
| --- | --- | --- |
| **Establish** | none: create the ref at `main`'s tip | that the ref is pushed at `main`'s tip; this stays a working convention, as today |
| **Rehearsal** | Workshop → `repertoire/<folder-key>/<commission>` | the changed folder matches the collector's folder key |
| **Sync** | Workshop whose head merges a `main` commit into the collector → that collector | the sync proof below |
| **Opening** | `repertoire/<folder-key>/<commission>` → `main` | the changed folder matches the folder key, and the Opening queue below |
| **Hotfix** | `hotfix/*` → a collector of the Play's folder → Opening | unchanged apart from the name |
| **Rigging** | `rigging/*` → `main` | unchanged, and joins the Opening queue |

### Sync

Today a sync Rehearsal passes only by chance. Its scope is computed from the collector to the merge, so content that `main` brings from another folder would be refused as multi-folder. Under independent collectors, `main` routinely carries other folders' Openings, so a sync needs a route of its own.

A PR into a collector is a **Sync** when all of the following hold:
1. its head is a two-parent merge commit;
2. the first parent is the PR's base (the collector tip);
3. the second parent is a commit on `main`;
4. the head is the last commit, so nothing follows the merge;
5. outside the collector's folder, the head's tree is identical to the second parent's.

Under this proof, `main`'s content is adopted unchanged, and anything new lies only in the collector's own folder. A sync conflict resolution inside the folder is judged by review, as in KAAL. Git can prove structure, not meaning.

- **When to sync:** a collector synchronizes when its work needs `main`, or when its Opening is not fresh. Nothing orders synchronizations.
- **Recovery refs:** a collector that holds unopened work is never re-established to escape staleness. This replaces the recovery-ref procedure in Owner activation step 2 and [CTL5](controls/CTL5-restore-folders/CTL5.md). Recovery refs stay only for contamination.

### One Opening at a time

An Opening moves `main`, after which every other Opening must synchronize. So PRs into `main` form one queue:
- **Who is in it:** Openings, Hotfix Openings and Rigging PRs.
- **Order:** first in, first out by PR number. A draft holds no place.
- **The check:** the Delivery route check fails an Opening while an older non-draft PR into `main` is open, and names that PR.

**Re-running the check.** No extra trigger is needed. Once the older PR lands, `main` has moved, so the waiting Opening must synchronize under the strict up-to-date rule. Its push re-runs the check. If the older PR closes without landing, re-run the check by hand.

**Changing the order.** The Owner changes the order by closing a PR or converting it to a draft. A `Promotion-Order` override protocol is not proportionate here.

**What the check needs.**
- **Permission:** the workflow needs `pull-requests: read` to list open PRs into `main`.
- **Incomplete facts:** if it cannot list them all, it fails, because a check that cannot judge must not pass.

### Local guidance

The pre-push hook can't know a commission, so it cannot pick one target. Instead it lists the collectors of the changed folder from the remote-tracking refs. If there are none, it prints the name pattern and says to establish one.

## Transition

Git can't hold `repertoire/playmaking.opera` and `repertoire/playmaking.opera/<commission>` at the same time, because one ref name can't be both a branch and a folder. So the legacy collectors retire before their folder gets commission collectors.

| Legacy collector | State | Transition |
| --- | --- | --- |
| `repertoire/playmaking.opera` | Opening #146 open | lands or closes as it is. GitHub then deletes the branch, and OPERA's next work starts on commission collectors. |
| `repertoire/playmaking.gender` | Rehearsal #32 open since 25 November; collector at `7a074b4` | **Owner decision:** close #32 and re-raise it on `repertoire/playmaking.gender/<commission>`, or open the legacy collector first |

**During the transition** the checker also accepts a two-segment legacy collector, but only one that already exists at the PR's base. A new two-segment collector is refused. Once no legacy collector remains, a Rigging PR removes that branch of the checker.

**Draft #35** (`rigging/five-value-streams`) has been open as a draft into `main` since 29 November. As a draft, it holds no place in the queue.

## The migration of former Engines, Composites and Misfits

- **Folders and collectors.** Each migrated unit becomes its own Solution folder with its own package, as Gender began to (#32). Each folder then gets its own collector for each commission that delivers into it. So parallel migrations of different units never share a lifecycle. Each migration waits only for its turn in the Opening queue.
- **A commission spanning several folders**, such as an Engine and the Composite that depends on it, uses one collector per folder under the same commission slug. For example `repertoire/playmaking.climate/migration` and `repertoire/playmaking.clime/migration`. Their Openings go in dependency order, as the current rule for a second folder already requires.
- **Misfits** have no folder family yet. Whether each becomes a `plays/<play>` or a `playmaking/<unit>` is an Owner decision per Misfit before its migration starts. This PLAN routes whichever folder results and invents no third family.
- **Queue cost.** With many units migrating, the queue's sync cost is one sync per Opening that waits behind another, not one per commission in flight.

## DO sequence after Owner approval

1. **Rigging: route support.** One `rigging/*` PR to `main` changes `delivery/check.mjs` and `delivery/check.test.mjs`:
   - three-segment collectors;
   - folder-key matching;
   - the sync proof;
   - legacy acceptance for existing two-segment collectors;
   - refusal of every other shape.

   New fixture cases cover each verdict, and the existing cases keep passing. The same PR updates [Delivery's routes](README.md#routes), CTL1, CTL2, CTL5, the [intent](controls/intent.md) and the pre-push hook. The checker that judges a PR is the base's, so this route support must land before any three-segment collector is used.
2. **Owner: rulesets.** Change the `rehearsal` ruleset's include from `refs/heads/repertoire/*` to `refs/heads/repertoire/**`, because a ruleset `*` does not match `/`. Confirm on GitHub that a direct push to a three-segment collector is refused, which is the GH013 behaviour.
3. **Rigging: the Opening queue.** A second `rigging/*` PR adds the queue verdict with its fixture cases, using a supplied PR list so the tests run offline. It also adds `pull-requests: read` to the workflow.
4. **Transition.** Retire the legacy OPERA collector after #146. Carry out the Owner's decision on Gender (#32).
5. **Retrospectives.** Write one KAAL 4L per Rigging PR, under `kaal/observations/`.

## Acceptance evidence

- **Fixture cases:** `node --test delivery/check.test.mjs` passes on each Rigging head.
- **Live provoked failures**, each a PR that GitHub blocks with the named reason:
  - a Rehearsal into a collector of another folder;
  - a four-segment collector;
  - a sync whose head changes a file outside its folder;
  - an Opening while an older Opening is open.
- **A live passing lifecycle:** two commission collectors in one folder each rehearse, synchronize and open independently, and one waits in the queue while the other lands.
- **CTL3 and CTL4:** their statuses are updated only on that live evidence.

## Out of scope

- Squash promotion, Change records, numbering and Owner overrides of the queue.
- Touring and package publication.
- Classifying Misfits.
- Any change to Solution content, Skills or the Experiment records.
