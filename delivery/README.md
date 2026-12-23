# Delivery

This directory governs how changes reach `main`. It documents the routes and houses the Delivery route checker and its tests. GitHub Actions runs the checker and GitHub rulesets require its verdict and an approval. Touring is the intended route for publishing selected packages after Opening.

The Solution lives in `plays/` and `playmaking/`. For example, Dramaturgy defines what a valid Play looks like. Delivery determines when a change to that contract can merge. [KAAL observations](../kaal/README.md) record what we learn from implementing these mechanics.

## Routes

| Move or route | PR or source | Ownership |
| --- | --- | --- |
| Workshop | Freely named working branch | One Solution folder |
| Rehearsal | Workshop branch → a commission collector of the folder | One Solution folder, matching the target's folder key |
| Sync | Workshop branch holding a merge of a `main` commit → that collector | Outside the folder, exactly `main`'s content |
| Opening | This repository's commission collector → `main` | One Solution folder, matching the source's folder key |
| Touring | Selected packages from `main` → npmjs | Publishing follows Founding |
| Rigging | This repository's `rigging/*` → `main` | Delivery only |
| Hotfix | `hotfix/*` → a collector of the Play → Opening | One Play already present on the rehearsal target. Expedite review and keep both gates. |

Choose any Workshop branch name outside the reserved refs `main`, `repertoire/*`, `rigging/*` and `hotfix/*`. The changed folder determines the route. Slugs use lowercase letters and digits separated by single hyphens.

Each independently deliverable commission has its own collector, `repertoire/<folder-key>/<commission>`, in exactly three segments. The commission is a slug naming what the commission delivers. The checker refuses any other shape under `repertoire/`.

| Solution folder | Folder key | Example collector |
| --- | --- | --- |
| `plays/<play>/` | `<play>` | `repertoire/the-last-tolt/watching` |
| `playmaking/<unit>/` | `playmaking.<unit>` | `repertoire/playmaking.opera/experiment-ix` |

A publishable unit keeps its `package.json` and `package-lock.json` inside its folder. A change to a second folder moves through a separate PR in dependency order. Rigging owns `.github/`, `delivery/`, `.kaal/` for the KAAL consumer, the root `AGENTS.md` for agent discovery, the root `README.md` and `LICENSE.md`, and the [KAAL observation records](../kaal/README.md). Submit Rigging and Solution changes in separate PRs.

**Which checker judges a collector.** Every PR is judged by the checker on its base branch. A collector therefore keeps the checker it was established or last synchronized with, and a route change reaches it only through a Sync that its own checker accepts. Before a route change lands, plan it against every open collector: each must be able to sync and open, or must finish first.

Establish a collector by creating it at the current `main` tip before its first Rehearsal. This is a working convention. Opening checks the source branch and proposed change. It does not verify the branch's starting point or require evidence of a prior Rehearsal.

**Sync.** When a collector needs `main`, or its Opening is not up to date, make a working branch from the collector, merge `main` into it and resolve conflicts only inside the collector's folder. Open its PR into the collector and land it with a merge commit. The checker treats a PR as a Sync when the head is a merge whose first parent is the collector tip and whose second parent is on `main` and not yet contained in the collector. It passes only if, outside the collector's folder, the head equals that `main` commit. This proves structure, and review judges any resolution inside the folder. A collector holding unopened work is synchronized, never re-established.

**One active Opening.** At most one non-draft PR into `main`, an Opening or a Rigging delivery, is open at a time. Other proposed Openings stay drafts or unraised until it lands or closes. This is a working convention kept by the Flyman. No check enforces it. The strict up-to-date rule is what prevents a stale landing.

GitHub is configured to delete merged PR head branches. The Workshop head should be deleted after Rehearsal and the collector after Opening. Establish the commission's next collector from the current `main` tip.

## Workshop guidance

The [pre-push hook](hooks/pre-push) uses the committed changes and the remote-tracking `main` branch to suggest a PR target or explain what to split. For a Solution change it names the folder's collector pattern and lists the folder's collectors it finds among the remote-tracking refs. It never guesses a commission. To enable it, run `git config --local core.hooksPath delivery/hooks` in this checkout. If you already use a local hook manager, call `delivery/hooks/pre-push` from its pre-push hook instead. GitHub Actions checks the proposed merge against its actual target, and GitHub rulesets enforce the verdict.

**Who merges into a collector.** `main` requires approval of the last push by someone other than its pusher. So the person who will approve a collector's Opening does not merge Rehearsals or Syncs into that collector. If they have, restore independent approval with a genuine Sync once `main` moves, merged by someone else, and raise the Opening only after that Sync. A Sync does not change an Opening's diff, so GitHub does not count it as a new reviewable push: an Opening raised before the Sync keeps the earlier last pusher (#175, replaced by #178). Never add content only to change the last pusher.

**Re-raising from a recovery ref.** A recovery ref keeps the whole history of the collector it was cut from, including other commissions in the same folder, and the checker cannot tell commissions in one folder apart. Re-raise only the commission's own paths, byte-identical, on a working branch made from its collector. Compare the PR's file list with the commission before raising it.

## Controls

Read the [control declarations](controls/) and the [intent they serve](controls/intent.md). To list or validate them with KAAL Controls in external mode, use a separate KAAL checkout at [revision `0f92f1a`](https://github.com/Kai-Hacks-AI/KAAL/tree/0f92f1a4fb977fc13794154ddbc5d37fb26bf080). From this repository root, run:

```sh
node "$KAAL_CHECKOUT/packages/kaal-controls/skills/kaal-controls/scripts/find-controls.mjs" delivery
node "$KAAL_CHECKOUT/packages/kaal-controls/skills/kaal-controls/scripts/check-controls.mjs" delivery
```

Set `KAAL_CHECKOUT` to the path of that checkout. Discovery reads the declarations and their case references. Live GitHub results provide evidence for claims about enforcement.

Run the PR checks locally with `node --test delivery/check.test.mjs`.

The check covers changes to Git paths and the PR route. Cross-Play runtime dependencies and package contents need their own evidence when packages exist.

## Owner activation

**Rulesets as code.** The approved rulesets live in [`rulesets/`](rulesets/), and their policy tests run in CI. `node delivery/rulesets.mjs diff` compares them with GitHub. `node delivery/rulesets.mjs install <name>` creates a missing approved ruleset and verifies it by reading it back. The script never updates or deletes a live ruleset: changing or removing protection stays an Owner action in GitHub settings. `diff` exits 1 on drift: an approved ruleset missing or different, or any other ruleset that is active or evaluating. One live ruleset is known legacy and must stay disabled: `repertoire` (27847988, creation and deletion rules on `repertoire/*`), which PLAN v2 §5 removes.

1. Use the `opening` ruleset for `main` and the `rehearsal` ruleset for `refs/heads/repertoire/**/*`, which matches nested collector names. `repertoire/**` alone does not. Require PRs and the **Delivery route** status check from GitHub Actions. Require branches to be up to date each time and fresh approval when new changes are pushed. Block force pushes and keep the merge ruleset bypass lists empty. The Owner explicitly reviews Founding. Require code-owner review once `CODEOWNERS` is on the target branch.
2. Enable automatic head-branch deletion. Keep repertoire creation and deletion open. If `main` advances before Opening, synchronize the collector.
3. Confirm that GitHub blocks a deliberately invalid PR. Verify head-branch deletion after the first successful Rehearsal and Opening. Local test results and the Founding CI run are separate evidence from these GitHub checks.
