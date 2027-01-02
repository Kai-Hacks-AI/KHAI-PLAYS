# Delivery

This directory governs how changes reach the default branch. GitHub Actions runs the Delivery route checker and GitHub rulesets require its verdict and an approval. Touring is the intended route for publishing selected packages after Opening.

The [units registry](units.json) defines the Solution collections and the depth of each independently owned unit. [KAAL observations](../kaal/README.md) record what we learn from implementing these mechanics.

## Routes

| Move or route | PR or source | Ownership |
| --- | --- | --- |
| Registration or withdrawal | `commission/<commission>` → default branch | One registration file |
| Casting | `workshop/<area>/<scope>/<change>` → registered Rehearsal | One registered unit or the entire registered manifest |
| Hotfix Casting | `hotfix/<area>/<change>` → registered Rehearsal | One registered unit already present on the Rehearsal. Opening follows. |
| Sync | `workshop/<area>/<scope>/sync-<sha7>` → registered Rehearsal | Takes only the current default tip. The rules below govern the merge. |
| Closing Casting | `workshop/<area>/<scope>/close` → registered Rehearsal | Adds only the commission's spent mark |
| Opening | This repository's `rehearsal/<area>/<scope>` → default branch | The registered scope and its own spent mark |
| Rigging | This repository's `rigging/<topic>` → default branch | Delivery infrastructure excluding `delivery/commissions/**` and `delivery/items/**` |
| Post | This repository's `queue/communication` → default branch | New letters under `company/post/<seat>/` |
| Sending | Any branch of this repository → `queue/communication` or `queue/engagement`, landed by itself when it passes | New letters of one seat, or new lines at the end of engagement files by one seat |
| Items | This repository's `queue/commission` → default branch | New records of commissions under `delivery/items/<house>/<number>/` |
| Meeting | This repository's `meeting/<name>` → default branch | One closed [meeting](meetings.md) under `company/meetings/<name>/`, its question, contributions and conclusion |
| Engagements | This repository's `queue/engagement`, pushed directly; never to the default branch | One file for each role under `company/engagements/` or `playhouses/<house>/engagements/`: which unit takes it, with which agents, on whose word. See [the engagements](engagements.md) |
| Register | This repository's `register/<name>` → default branch | New lines of the [register](register.md) under `company/register/<address>/`, and nothing else |
| Founding | This repository's `setup/ground-zero` → default branch | Delivery only, for the bootstrap PR |
| Touring | Selected packages from the default branch → npmjs | Publishing follows Opening |

Branch segments use lowercase letters and digits separated by single hyphens. The checker derives the unit from paths using the registry. Branch slugs are free within the forms above.

## Commission registrations

Land `delivery/commissions/<commission>.json` through a same-repository registration PR with independent Owner approval. The `commission/<commission>` branch must name the file it adds or modifies. Only `commission/*` PRs may create or withdraw registrations under `delivery/commissions/**`. The file holds `rehearsal`, the numeric commissioning `issue`, and exactly one of `unit` or `manifest`. The Rehearsal must be absent or point at the current default tip when registered. Establish it at the tip before Casting. Both names are permanent.

The checker verifies each Casting and the Rehearsal's total change against the registration. Deliver the agreed work through Casting. The spent mark travels into the Rehearsal only in a separately approved Closing Casting from a `workshop/<area>/<scope>/close` branch. Choose the Closing Workshop's area and scope freely. Add only `"spent": true` to the Rehearsal's own registration and preserve every existing byte when inserting it. The closed Rehearsal accepts only a pure Sync before Opening. Opening carries the mark to the default branch and consumes the registration.

**A Skill has one standing Rehearsal.** A unit at `playmaking/<system>/skills/<skill>` is registered once, and every later step of its learning, every round and every change of the Skill is a Casting into that Rehearsal. Its Opening needs no Closing Casting and no spent mark: it takes what has been accepted there to the default branch, with the Owner's approval, and the registration stays live. GitHub deletes the branch with that merge. Establish it again at the new default tip before the next Casting. A Closing Casting still ends the Rehearsal of a Skill for good. Register a second one for a Skill only for work that must not meet the first.

To abandon a live commission, use its registration route to add only `"withdrawn": true`. Continue under new commission and Rehearsal names.

OPERA's registered units live under `playmaking/opera/` at `skills/<skill>`, `shared/<asset>`, `company` and `evaluation/<study>`. A folder outside the registry has no Solution route. Establish new units with a registry change before registering a commission.

The collection `playhouses/` was formerly called `houses/`. Older records and protected evidence retain their original names and paths; the registered collection after the rename is `playhouses/`. Both collection names remain reserved.

`company/` holds the standing Positions of the Company, its overview with the current casting, and its chart. The whole folder is one unit, once the registry names it. `company` stays reserved as well.

Every Playhouse has a Company of its own at `playhouses/<playhouse>/company/`, in the unit of that Playhouse. A Closing and an Opening are refused while `playhouse.md` stands without `company/README.md`. The Playhouse chooses the Positions and the casting, and a seat may stand vacant.

A publishable unit keeps its `package.json` and `package-lock.json` inside its folder. A change to a second unit moves through a separate PR in dependency order. Rigging owns `.github/`, `delivery/`, `.kaal/` for the KAAL consumer, the root `AGENTS.md`, `README.md` and `LICENSE.md`, and the [KAAL observation records](../kaal/README.md). Submit Rigging and Solution changes in separate PRs.

A `README.md` or `AGENTS.md` at the root of a collection or of one of its units is a door: the first for people, the second for agents. It carries a heading and no front matter, and it is no authored text. A unit may bring its doors through its own route. Rigging may add or change doors alone, once something stands behind them, and never together with a unit's texts. `company/README.md` is the Company's overview and moves with `company/`.

**Two queues bring in small records that are only ever added to:** the [letters of the Company](post.md) under `company/post/`, which is no part of the unit `company/`, and the [commissions](items.md) under `delivery/items/`. A seat pushes a letter to the branch `queue/communication`, and a record of a commission to `queue/commission`. Everybody can read it there at once. That push is a plain commit. A seat that may push only to a branch of its own sends by pull request into the letter queue or the engagement queue instead; it lands by itself when the check passes, under the rules of a push. The only pull request is the one that takes a queue as it is to the default branch, with an approval. What comes in meanwhile is part of it, and the new state needs its own approval. What is wrong in a queue is put right by a plain commit. What has arrived can't be changed, moved or removed on any route. It refuses a letter that names a PR, an issue, a branch, a commit or a file of this repository, and a record that names a PR or doesn't follow from the one before it. A record may name a commit. A PR may name a letter or an item, and neither names a PR. As long as each merge into the default branch makes the others stale, a queue waits while a Sync or an Opening is under way, and only one of the two goes at a time. `post.mjs` and `items.mjs` show a seat what waits for it and write nothing. The seats stand in `check.mjs`. There are exactly these two. Every other name under `queue/` is refused by the checker, and cannot be created: the ruleset `queue-names` refuses it. The ruleset `queues` keeps the two queues from force pushes and from deletion.

**The [register](register.md) says who acts for which address,** in small lines under `company/register/`, which is no part of the unit `company/` either. They come on a branch `register/<name>`, alone and only as new files, and the Owner's approval of that pull request is the decision itself. No other route brings, changes or removes one, and a Sync carries those that have arrived. What a line has to be stands in `queue/register.ts`. No letter and no record is judged by the register yet.

**Trusted revision.** The Delivery workflow fetches the default branch and runs its checker with its registry. The checker reads registrations from the same tip. Verdict verification requires the PR base, head and test merge to carry the default tip's `delivery.yml` blob. The current checker validates proposed registries and requires every existing evidence pattern to remain.

Change the registry structure in two steps.

1. Land a Rigging PR that updates `check.mjs` to accept the current and proposed registry structures.
2. Land a second Rigging PR with the new `units.json` as its sole change. A registry change travels alone.

**Older Rehearsal compatibility.** Whenever a default-tip checker (`delivery/check.mjs`, `delivery/check-templates.mjs`, or any sibling module it imports) is changed, test it once unpacked the way an older Rehearsal's workflow unpacks it so older Rehearsals never break before they level.

**A merge queue can ask for the same verdict.** When GitHub builds the commit that would land, the Delivery workflow judges it on the current default tip, with the checker of that tip. It holds the default tip and exactly one pull request. The queue names only the number of the pull request. So the workflow reads GitHub's own record of it, and the checker takes the source repository, the source branch and the head from there. If the record is missing, or differs from the queue or from the branches of this repository, the check refuses. A pull request that a queue can't judge doesn't land.

**Sync.** The default branch enters a Rehearsal only through a Sync, and a Sync takes only the current default tip. To take in the Rehearsal's newer commits, merge the Rehearsal into the Workshop (on GitHub, Update branch). The commits of the Workshop keep their names, so an authorization that pins one of them stays right. A Casting, Closing Casting or Hotfix Casting contains no other merge (ruling X13, changed by company/141): the second parent is a commit of the Rehearsal, and the result is what Git makes of the two by itself. If the two conflict, rebase the Workshop onto the Rehearsal tip. The check also refuses a Workshop that was started from another open Rehearsal and brings its work along. The Rehearsal ruleset's up-to-date requirement stays on. Land a Casting with a merge commit, because a squash or a rebase gives its commits other names. Use Sync to bring in the default tip. To Sync, start a Workshop at the Rehearsal tip and merge the current default tip. Name the last segment `sync-<sha7>` using the incoming commit. The Workshop head must have the Rehearsal tip as its first parent and the default tip as its second parent. Before closing, changes outside the unit must equal the default tip. Review any work or resolutions inside the unit. Use a merge commit to land Sync.

After closing, compare each path with its version at the merge base. Take any one-sided change, keep a change both sides made identically, and refuse divergent changes. Absence is a version, and the spent mark stays byte-identical. If a conflict needs new work, withdraw the commission and cast the resolved work under a new registration.

**Preservation.** Casting, Hotfix Casting and Opening may add raw records, performances, accepted-edition files and historical evidence, including evidence declared in the registry. Existing protected files must remain unchanged. Raw records include paths in base `raw-sha256.txt` manifests, the manifests themselves, files under `raw/`, files named `raw-performance.jsonl`, and filenames with `-raw.`. An edition counts as accepted when its base contains `ACCEPTANCE.md`. This filename is the Impresario's operational choice, pending Owner review. Before closing, a Sync can keep a protected file's bytes from either input and can add new records. After closing, the three-way rule also applies.

New and changed unit digests must be regular blobs of at most 1 MiB. Use UTF-8 SHA-256 sum records with LF or CRLF line endings, no BOM or NUL, and exact relative paths to existing regular files in the same unit. Paths must have no backslashes or trailing whitespace. An unreadable digest can be repaired in a digest-only PR through Casting and Opening. A replacement must retain every recovered in-unit entry and exclude entries that point elsewhere. An unrecognized non-empty line or a recovered in-unit entry that names no existing file blocks repair. If recovery finds no entries, an empty replacement or removal may proceed. This includes wholly unreadable gitlink, directory and binary digests. Removal is also subject to the preservation rules for the digest's location. Recovery reads regular blobs up to the 16 MiB Git limit and supports UTF-8, legacy UTF-16, and a Latin-1 fallback for invalid UTF-8.

Every Solution route checks added and changed paths and their directory prefixes against the proposed merge tree. For Sync, this applies to in-unit changes relative to the Rehearsal tip. The collision key is NFC → lower → upper → lower → NFC, using JavaScript case conversion. Distinct spellings that produce the same key cause a refusal naming both paths. Names that differ only by `ß` and `SS`, or `ı` and `i`, collide by design. A case-only rename leaves a single spelling and follows the ordinary preservation rules for deleting the old path.

**From writing to Opening.**

1. **The Casting is open.** The Writing Wing writes, the Preview Panel plays and brings findings, and the writer answers them. Each finding names the words it is about, what happened, and why that matters, and never proposes other wording; the writer decides on the words. That goes round until nothing is left to change. Then the Intendant reviews, the Owner approves, and it lands in the Rehearsal.
2. **The Opening is raised early, as a draft.** The Generalprobe plays exactly this text, driven by the Stage Manager. After the Generalprobe, the Critic judges twice: the text as written, and what became of it on the stage, getting nothing about how the work was made. The judgement goes to the Owner first, and then word for word onto the draft of the Opening as a comment; every one is published. It is neither an approval nor a bar, and no check may read it as one. Then the Rehearsal is closed, the Owner approves, and it opens.
3. **From the Generalprobe on, the text is fixed.** If it doesn't hold, it goes back to a new Casting, through the preview again.

On Castings of new or changed Company or Playhouse texts, **Delivery route** requires a valid `delivered` record of the Preview Panel in a valid `delivered` or `closed` commission history in the commission queue (`queue/commission` or arrived on the default branch, validated under the commission-queue rules including `Part of:` chains), containing `Preview: clear <path> <sha256>` on a line of its own matching the file's SHA-256 as Git stores it. The latest standing of the item decides: while an item is returned (or otherwise not delivered or closed), nothing in it clears a text; when delivered again, only the lines in that last delivery count; closing an item leaves what its last delivery cleared intact, and an unchanged text keeps its clearance through any Sync. Letters, PR comments, incomplete or invalid commission histories, non-`delivered` steps, `returned` or `withdrawn` items, and records of other seats do not count. If the record arrives after the check runs, re-run the check without pushing a new commit (GitHub Actions "Re-run failed jobs" or `gh run rerun --failed`, or `gh run rerun <run-id>` to re-run even a passed check against the latest default-tip checker). Skills, round/commission/evaluation/raw records, doors and overview `README.md`s, playhouse `repertoire.md` and `sourcebook.md` registers, Syncs, Closing Castings, registrations, and Rigging are not affected. **What the check cannot do:** the seats share accounts, so valid commission-queue history confirms mechanical record validity rather than who wrote it; and GitHub still lets somebody approve early, in which case the change simply cannot land until the step is done and the check turns green.

On Openings of those same Company or Playhouse texts (excluding playhouse `repertoire.md` and `sourcebook.md` registers, Skills, round/commission/evaluation/raw records, doors and overview `README.md`s, Syncs, Closing Castings, registrations, manifests, Rigging, and already-landed Openings), **Delivery route** checks unconditionally — so a draft Opening stays red until ready — for two plain (`100644`) records inside the Opening: (1) a counting runner Generalprobe record (`<unit>/commissions/<round>/authorizations/auth-*-record*.md`, ending with `It answered.` or `It was played to the end.` and carrying no `**This reading doesn't count.**` or `**This play doesn't count.**`) binding each target file's exact SHA-256 via the runner's file/hash table or `our opening text` line; and (2) a final-review record (`<unit>/commissions/<round>/final-review-record*.md`) containing standalone lines `Final review: text <path> <sha256> pull <number> comment <id>` and `Final review: stage <path> <sha256> pull <number> comment <id>` with two distinct comment IDs on this Opening. When a commission folder contains a round page with `Session:` lines, the final-review record must carry exactly one standalone `Round: <path>` line naming the governing plain (`100644`) markdown round page directly inside the same commission folder. A named round page must list at least one `Session:` line, every line beginning with `Session:` on that page must match `Session: auth-<digits> <name>` (no spaces in `<name>`) with a distinct `auth-<digits>` per line, and every declared session must have a plain counting runner record (`auth-<digits>-record.md` or `auth-<digits>-record-reserve.md`) inside that same commission's `authorizations/` folder; a reserve that was played counts for its session, and a non-plain `round-*.md` page is refused even without a `Round:` line. No session count is fixed. Older commission folders whose round pages have no `Session:` lines (and no `Round:` line) are checked as before. One Generalprobe record and one distinct judgement pair may bind all opening texts of a house, and older house texts accepted before previews existed are not asked for retroactive preview clearance. **The Critic stays free:** the check sees only that both judgements are recorded, and never reads or judges what they say. **What the check cannot do:** the seats share accounts, the check runs offline against Git without fetching or reading GitHub comments, and GitHub still lets somebody approve early, in which case the change cannot land until the check is green. When a round page carries `Session:` lines, the check confirms mechanically that every declared session in that named round has a counting record in the same commission's `authorizations/` folder; for older round pages without `Session:` lines, any single counting runner session record naming the opening text satisfies the Generalprobe check — while verifying that the full round ran stays with the Critic's second judgement and the Impresario's inspection. The check also cannot determine from repository files alone whether the Owner approved *that specific* round page as the governing one (Owner approval is currently quoted only in prose), so human reviewers verify which round governs. In both cases, judging the substance of the sessions stays with the reader of the records and the Critic.

**One active Opening.** Keep at most one ready (non-draft) Opening open at a time. Draft Openings do not count against this limit, and ready Openings still land one after another. Rigging and commission registration PRs have their own routes. The strict up-to-date rule applies to the Opening.

GitHub is configured to delete merged PR head branches. The Workshop head should be deleted after Casting and the Rehearsal after Opening. For the next commission, register a fresh Rehearsal and establish it at the current default branch tip.

## Manifests

Land each [relocation or reverse](relocations/README.md) or [transition](transitions/README.md) as the sole file in its own Rigging PR. Then register its repository-relative path as `manifest`. One live registration can name that path at a time. Opening permanently consumes the manifest. Withdrawal of an unspent registration lets a new commission register it.

Cast the entire manifest in one PR. Sync takes unrelated work from the current default tip and preserves the exact manifest work already cast. A stale baseline requires a manifest at a new baseline. Closing Casting and Opening use the normal spent mark. Landing a relocation reserves its destination study name against unit registrations, and the relocated study is closed on arrival.

## Workshop guidance

The [pre-push hook](hooks/pre-push) uses the committed changes and the remote-tracking default branch to suggest a delivery route or explain what to split. For a folder outside the registry, the hook explains the need for a registry change. Registered units get guidance from the remotely tracked default branch and its commission records. To enable it, run `git config --local core.hooksPath delivery/hooks` in this checkout. If you already use a local hook manager, call `delivery/hooks/pre-push` from its pre-push hook instead. GitHub Actions checks the proposed merge against its actual target, and GitHub rulesets enforce the verdict.

**Who merges into a Rehearsal.** The default branch requires independent approval of the last push. The person who will approve Opening should leave Casting and Sync merges on that Rehearsal to another person. If necessary, restore independent approval with a genuine Sync after the default branch advances, merged by someone else, and raise Opening after that Sync. An Opening raised before that Sync keeps the earlier last pusher when its diff stays the same (#175, replaced by #178).

**Re-raising from a recovery ref.** A recovery ref keeps the whole history of the Rehearsal it was cut from. The reviewer must verify the purpose of the recovered changes. Re-raise only the commission's own paths, byte-identical, on a Workshop branch made from its registered Rehearsal. Compare the PR's file list with the commission before raising it.

## Packing lists

A letter or a pull request that offers files closes with a packing list. `packing-list.mjs` writes it from Git, so nobody copies a commit or a hash by hand:

```sh
node delivery/packing-list.mjs --base origin/repertoire --read origin/repertoire:LICENSE.md -- node --test delivery/packing-list.test.mjs
```

It names every file that the head has changed since it left the base, with its status, the SHA-256 of its content as Git stores it, and a link to the exact commit. Files that were only read stand apart. A command after `--` runs on the checked-out head, and its exit code and test counts are recorded. Several test runs are added up. On Windows, a script such as npm is started with `-- cmd /c npm test`. The script refuses when the working copy differs from the head before or after the command, or when a file would stand under both offered and read. Paths start at the root of the repository, and it names how many changed files a selection with `--only` leaves out. It ends with 0 when the list is complete, 1 when the recorded command failed, and 2 without a list.

## Controls

Read the [control declarations](controls/) and the [intent they serve](controls/intent.md). To list or validate them with KAAL Controls in external mode, use a separate KAAL checkout at [revision `0f92f1a`](https://github.com/Kai-Hacks-AI/KAAL/tree/0f92f1a4fb977fc13794154ddbc5d37fb26bf080). From this repository root, run:

```sh
node "$KAAL_CHECKOUT/packages/kaal-controls/skills/kaal-controls/scripts/find-controls.mjs" delivery
node "$KAAL_CHECKOUT/packages/kaal-controls/skills/kaal-controls/scripts/check-controls.mjs" delivery
```

Set `KAAL_CHECKOUT` to the path of that checkout. Discovery reads the declarations and their case references. Live GitHub results provide evidence for claims about enforcement.

Run the PR checks locally with `node --test --test-concurrency=2 delivery/*.test.mjs`.

The check covers changes to Git paths and the PR route. Cross-Play runtime dependencies and package contents need their own evidence when packages exist.

## Owner activation

**Rulesets as code.** The approved rulesets live in [`rulesets/`](rulesets/), and their policy tests run in CI. `node delivery/rulesets.mjs diff` compares them with GitHub. `node delivery/rulesets.mjs install <name>` creates a missing approved ruleset and verifies it by reading it back. The script never updates or deletes a live ruleset: changing or removing protection stays an Owner action in GitHub settings. `diff` exits 1 on drift: an approved ruleset missing or different, or any other ruleset that is active or evaluating. One live ruleset is known legacy and must stay disabled: `repertoire` (27847988, creation and deletion rules on `repertoire/*`), which PLAN v2 §5 removes.

1. Apply the `opening` ruleset to the default branch and the new Rehearsal ruleset to `refs/heads/rehearsal/**/*`. Retirement of the `refs/heads/repertoire/**/*` ruleset is a separate Owner action under PLAN §5. Require PRs, the **Delivery route** status check, up-to-date branches, fresh reviews on new changes, independent approval of the last push, and code-owner review where `CODEOWNERS` is present. Block force pushes and keep bypass lists empty. The Owner explicitly reviews Founding.
2. Enable automatic head-branch deletion. Keep Rehearsal creation and deletion open. Sync the Rehearsal if the default branch advances before Opening.
3. Run [Probe A](plan-collection-routes.md#6-demonstrating-protection-probes-with-evidence-posted-on-the-rigging-pr) after merge and verify head-branch deletion after the first successful Casting and Opening.
