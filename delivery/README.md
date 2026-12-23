# Delivery

This directory governs how changes reach the default branch. GitHub Actions runs the Delivery route checker and GitHub rulesets require its verdict and an approval. Touring is the intended route for publishing selected packages after Opening.

The [units registry](units.json) defines the Solution collections and the depth of each independently owned unit. [KAAL observations](../kaal/README.md) record what we learn from implementing these mechanics.

## Routes

| Move or route | PR or source | Ownership |
| --- | --- | --- |
| Casting | `workshop/<unit>/<commission>/<topic>` → matching Rehearsal | One unit and the same commission in both branch names |
| Sync | `workshop/<unit>/<commission>/sync-<sha7>` → matching Rehearsal | Outside the unit, exactly the incoming default-branch commit's content |
| Opening | This repository's Rehearsal → default branch | One unit, matching the source branch |
| Hotfix Casting | `hotfix/<unit>/<topic>` → a Rehearsal for that unit | One unit already present on the target. Opening follows. |
| Rigging | This repository's `rigging/*` → default branch | Delivery only |
| Founding | This repository's `setup/ground-zero` → default branch | Delivery only, for the bootstrap PR |
| Touring | Selected packages from the default branch → npmjs | Publishing follows Founding |

Slugs use lowercase letters and digits separated by single hyphens. Collection and playmaking group names are reserved. Each branch name includes the full unit path, such as `playmaking/foundations/provenance` or `performances/the-last-tolt/preview`.

## Commission collectors

Each commission has its own Rehearsal, `rehearsal/<unit>/<commission>`. The commission names what the work delivers. Establish the Rehearsal at the default branch tip before the first Casting. Opening checks the source branch and the proposed changes.

**Transitional until R1b.** Existing collectors use `repertoire/<key>/<commission>`, with a Play slug or `playmaking.<unit>` as the key. Their legacy intake is called Rehearsal, and an urgent change to an existing Play uses Hotfix Rehearsal. Legacy playmaking units, including OPERA, remain reachable through these collectors. Use one branch form throughout a PR into a collector.

A publishable unit keeps its `package.json` and `package-lock.json` inside its folder. A change to a second folder moves through a separate PR in dependency order. Rigging owns `.github/`, `delivery/`, `.kaal/` for the KAAL consumer, the root `AGENTS.md` for agent discovery, the root `README.md` and `LICENSE.md`, and the [KAAL observation records](../kaal/README.md). Submit Rigging and Solution changes in separate PRs.

**Which checker judges a collector.** Every PR uses the checker and registry from its base commit. On a Rigging PR that changes `units.json`, the base checker validates the proposed registry against its supported collections and depths and requires it to retain every base evidence pattern. A collector keeps the versions it was established or last synchronized with. A Sync takes the registry unchanged from the incoming default-branch commit without revalidating it. Before a route change lands, confirm that each open collector can Sync and Open or can finish first.

Change the registry structure in two steps.

1. Land a Rigging PR that updates `check.mjs` to accept both the current and proposed registry structures.
2. Land a second Rigging PR with the new `units.json`.

**Sync.** Start a Workshop at the Rehearsal tip and merge a default-branch commit that the Rehearsal does not yet contain. Use the first seven hex digits of that commit in the Workshop topic, `sync-<sha7>`. The Workshop head must have the Rehearsal tip as its first parent and the incoming commit as its second parent. Take the incoming tree outside the unit and resolve conflicts inside it. Open the PR into the Rehearsal and land it with a merge commit.

**Preservation.** Casting, Hotfix Casting, Opening and transitional intake may add raw records, performances, accepted-edition files and historical evidence, including evidence declared in the registry. Existing protected files must remain unchanged. Raw records include paths in base `raw-sha256.txt` manifests, the manifests themselves, files under `raw/`, files named `raw-performance.jsonl`, and filenames with `-raw.`. An edition counts as accepted when its base contains `ACCEPTANCE.md`. This filename is the Impresario's operational choice, pending Owner review. A Sync can keep a protected file's bytes from either input and can add new records.

New and changed unit digests must be regular blobs of at most 1 MiB. Use UTF-8 SHA-256 sum records with LF or CRLF line endings, no BOM or NUL, and exact relative paths to existing regular files in the same unit. Paths must have no backslashes or trailing whitespace. An unreadable digest can be repaired in a digest-only PR through Casting and Opening or through the transitional collector for its unit. A replacement must retain every recovered in-unit entry and exclude entries that point elsewhere. An unrecognized non-empty line or a recovered in-unit entry that names no existing file blocks repair. If recovery finds no entries, an empty replacement or removal may proceed. This includes wholly unreadable gitlink, directory and binary digests. Removal is also subject to the preservation rules for the digest's location. Recovery reads regular blobs up to the 16 MiB Git limit and supports UTF-8, legacy UTF-16, and a Latin-1 fallback for invalid UTF-8.

Every Solution route checks added and changed paths and their directory prefixes against the proposed merge tree. For Sync, this applies to in-unit changes relative to the collector tip. The collision key is NFC → lower → upper → lower → NFC, using JavaScript case conversion. Distinct spellings that produce the same key cause a refusal naming both paths. Names that differ only by `ß` and `SS`, or `ı` and `i`, collide by design. A case-only rename leaves a single spelling and follows the ordinary preservation rules for deleting the old path.

**One active Opening.** At most one non-draft PR into the default branch, an Opening or a Rigging delivery, is open at a time. The Flyman keeps other proposed Openings as drafts or unraised until it lands or closes. The strict up-to-date rule prevents a stale landing.

GitHub is configured to delete merged PR head branches. The Workshop head should be deleted after Casting and the Rehearsal after Opening. Establish the commission's next Rehearsal at the current default branch tip.

## Workshop guidance

The [pre-push hook](hooks/pre-push) uses the committed changes and the remote-tracking default branch to suggest a delivery route or explain what to split. Transitional units and units with a matching remote-tracking `repertoire/*` collector get old-form guidance. Other units get new-form guidance, including any known Rehearsals. To enable it, run `git config --local core.hooksPath delivery/hooks` in this checkout. If you already use a local hook manager, call `delivery/hooks/pre-push` from its pre-push hook instead. GitHub Actions checks the proposed merge against its actual target, and GitHub rulesets enforce the verdict.

**Who merges into a Rehearsal.** The default branch requires independent approval of the last push. The person who will approve Opening should leave Casting and Sync merges on that Rehearsal to another person. If necessary, restore independent approval with a genuine Sync after the default branch advances, merged by someone else, and raise Opening after that Sync. An Opening raised before that Sync keeps the earlier last pusher when its diff stays the same (#175, replaced by #178).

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

1. Apply the `opening` ruleset to the default branch and the new Rehearsal ruleset to `refs/heads/rehearsal/**/*`. Keep the `refs/heads/repertoire/**/*` ruleset during the transition. Require PRs, the **Delivery route** status check, up-to-date branches, fresh reviews on new changes, independent approval of the last push, and code-owner review where `CODEOWNERS` is present. Block force pushes and keep bypass lists empty. The Owner explicitly reviews Founding.
2. Enable automatic head-branch deletion. Keep Rehearsal creation and deletion open. Sync the Rehearsal if the default branch advances before Opening.
3. Run [Probe A](plan-collection-routes.md#6-demonstrating-protection-probes-with-evidence-posted-on-the-rigging-pr) after merge and verify head-branch deletion after the first successful Casting and Opening.
