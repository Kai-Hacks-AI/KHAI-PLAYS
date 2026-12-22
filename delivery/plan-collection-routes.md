# PLAN — Delivery architecture v2: Workshop → Casting → Rehearsal → Opening → Repertoire

This plan implements the accepted [seven-collection architecture](../playmaking/opera/architecture/seven-collections.md) in Delivery. It aligns delivery vocabulary with the theatrical model and makes repository structure an enforceable control. Human approval of this PLAN comes before any DO work. No material moves and no protection changes under this PLAN.

**Objective: prevent silent rewriting of other material by LLMs.** Every change is confined to one independently owned unit. Its branch names that unit, and the checker refuses anything outside it. The only exceptions are narrowly authorized structural relocations.

## 1. Lifecycle and vocabulary
| Concept | Delivery meaning | Git form |
| --- | --- | --- |
| **Workshop** | Development of one contribution | branch `workshop/<unit path>/<commission>/<topic>` |
| **Casting** | Reviewed acceptance of a contribution into its Rehearsal | PR workshop → rehearsal |
| **Rehearsal** | Integration of approved contributions for one commission | branch `rehearsal/<unit path>/<commission>` |
| **Sync** | Bringing the current Repertoire into an ongoing Rehearsal | PR `workshop/<unit path>/<commission>/sync-<sha7>` → rehearsal |
| **Opening** | Reviewed delivery of the completed commission | PR rehearsal → default branch |
| **Repertoire** | Delivered material available for use | the default branch (today `main`; see §5) |
| **Rigging** | Infrastructure: `delivery/`, `.github/`, `.kaal/`, `AGENTS.md` | PR `rigging/<topic>` → default branch |
| **Hotfix** | Urgent fix within one unit | `hotfix/<unit path>/<topic>` → its Rehearsal → Opening, which is today's two-gate contract. A direct route to the default branch would be an Owner decision. |
| **Recovery** | Owner-only safety refs | `recovery/<anything>`; never deleted without the Owner |

**Casting and CASTING.** *Casting*, with an initial capital, is the delivery operation that accepts a contribution. **CASTING**, in capitals, stays the artistic actor-training methodology. The checker prints `Delivery route passed: Casting.`, and documents never abbreviate either one.

## 2. Independent approval (preserved, and hardened)
**Gap found in review (pre-existing).** `delivery.yml` runs on `pull_request`, so the workflow file comes from the PR itself. A Casting that edits the workflow could make the required `Delivery route` job pass without running the checker. Today only the code-owner review of `.github/` stands in the way. Fix (**R0**): run the route job on `pull_request_target`, from the base's workflow, with read-only permissions, executing no PR code. The checker only reads git objects. A probe shows that a PR editing the workflow to print "passed" still fails.

| Route | Raised by | Approved by | Merged by |
| --- | --- | --- | --- |
| Casting | ChBrain | kaihacksai | ChBrain |
| Sync | ChBrain | kaihacksai | ChBrain |
| Opening | ChBrain | kaihacksai | kaihacksai |
| Rigging | ChBrain | kaihacksai (code owner) | kaihacksai |

- The Owner never merges into a Rehearsal whose Opening they will approve. Last-push approval, stale-review dismissal, code-owner review and the strict `Delivery route` check stay on every protected branch.
- Only one **Opening** is open at a time. PLAN and Rigging PRs are not Openings and do not occupy that slot.

## 3. Structure as control: units and depth
**Units registry.** A small, **prefix-free tree**, `delivery/units.json`, validated by the checker, declares each collection's **ownership depth**. That depth is the granularity of independent ownership and review, so units are not forced to a uniform depth. The checker derives the unit from a path, and the commission from a branch, using the declared depth. Changing the registry is Rigging.

| Collection | Unit path (proposed) | Character |
| --- | --- | --- |
| `patterns/` | `patterns/<pattern>` | authored, reusable |
| `plays/` | `plays/<play>` | authored |
| `houses/` | `houses/<house>` | permissions and listings |
| `productions/` | `productions/<production>` | realizations |
| `performances/` | `performances/<play>/<occasion>` | **append-only**; one occasion per unit |
| `publications/` | `publications/<work>/<edition>` | **append-only** once accepted |
| `playmaking/` | `playmaking/skills/<skill>`, `playmaking/architecture`, `playmaking/evidence/<study>` | Skills individually owned; OPERA's successors |

Example: `patterns/commons/` is developed on `workshop/patterns/commons/<commission>/<topic>` and integrated on `rehearsal/patterns/commons/<commission>`.

**Parsing.** The checker walks the registry to find the unit, then requires exactly one further segment for a Rehearsal (`<commission>`), and exactly two for a Workshop (`<commission>/<topic>`, or `<commission>/sync-<sha7>`). Every other segment count is refused. Group names (`skills`, `evidence`, `architecture`) and the seven collection names are reserved and can't be used as unit slugs. This makes it impossible to read `rehearsal/playmaking/skills/x` as unit `skills` with commission `x`.

**Rules the checker enforces:**
- **One unit per PR.** A Casting, Sync or Hotfix changes only its unit's path. The branch's unit path must equal the target Rehearsal's unit path, so the name and the changed files are checked against each other.
- **Crossing an ownership boundary** needs separate PRs, each with its own approval. The only exception is a relocation under an approved manifest (§4).
- **Append-only classes.** These are `performances/`, accepted `publications/` (acceptance means a named acceptance record exists on the base), and **Raw records**. Raw records are every file listed in a digest record (`raw-sha256.txt`) on the base, plus the explicit globs `*-raw.*`, `raw/**` and `raw-performance.jsonl`. For these classes:
  - additions only;
  - modification or deletion is refused, except a byte-identical move under a manifest.
- **Historical evidence is byte-frozen from the moment R1 lands.** It is listed explicitly in the registry: `playmaking/evidence/**` (today OPERA's `evaluation/` and `rehearsals/`), `plays/*/rehearsals/**` and `plays/the-last-tolt/performances/**`. The retired-reference correction (#212) lands before R1, and it is the single authorized exception.

**OPERA retires.** `playmaking/opera/` is transitional. Its material goes to `patterns/`. Its Skills, architecture and evidence go to the `playmaking/` units above. No new work enters it. The open correction Rehearsal is its last collector.

## 4. Relocation (R2), addressing the PLAN review
- **Manifest:** `delivery/relocations/<unit path>/<commission>.json`. It holds:
  - the `baseline` commit;
  - `moves` (exact `from` → `to` pairs);
  - `edits` (file plus a prefix map; never in append-only or evidence classes);
  - `consumers`.

  Each manifest lands by its own Rigging PR.
- **Stale baselines are refused.** At every Casting, Sync and Opening of a relocation Rehearsal, the checker compares each `from` path, edit target and consumer between `baseline` and the current Repertoire. If any blob differs, the route is **refused** as `stale baseline`, and a new manifest at a new baseline is required. **At a Sync**, the Sync head must equal the incoming Repertoire commit everywhere outside the unit and the manifest's paths. At the manifest's paths, the incoming commit must equal the manifest's `baseline`; otherwise the Sync is refused as a stale baseline.
- **Byte identity.**
  - Moved blobs must be identical, except in listed edit files.
  - Raw Performance records and historical evidence may never be edit targets.
  - Where a `raw-sha256.txt` exists, the digests are recomputed and must match after the move.
  - The no-rename diff must equal the moves plus the edits exactly.
- **Single use.** All `from` paths must exist and all `to` paths must be absent. The manifest stays as the record and cannot be replayed.

## 5. Default branch: `main` → `repertoire` (preferred direction; Owner decision)
**Feasibility.** Git cannot hold `refs/heads/repertoire` beside `refs/heads/repertoire/…`. The rename is therefore possible only after every `repertoire/*` collector is gone and collectors live under `rehearsal/`. Local clones must `git fetch --prune` before they can see the new name.

**Implications.**

| Area | Effect | Handling |
| --- | --- | --- |
| Ruleset 27846980 (`~DEFAULT_BRANCH`) | Follows the rename | Unchanged. Demonstrated afterwards. |
| Ruleset 27847925 (`repertoire/**/*`) | Becomes obsolete | A new ruleset with identical rules for `rehearsal/**/*` is added *first*. The old one retires only when no `repertoire/*` ref remains. |
| Ruleset 27847988 (disabled; `repertoire/*`; creation and deletion rules; an "always" bypass actor) | Stale | Removed. |
| `delivery/check.mjs` (5 literal `'main'`, plus `mainRef` and `advise`'s `trackingMain`), tests, `delivery.yml` (`base_ref == 'main'`) | The checker runs from the **base** | R1 reads the default branch from the event (`repository.default_branch`) before any rename, so both names work through the switch. |
| Open PRs | GitHub retargets them | Rename only when no PR is open. |
| Historical references (157 files mention `main`) | Records stay as written (byte-identical) | GitHub redirects old branch URLs on the web; the probe verifies this. |
| Local rooms and briefs | Old `refs/remotes/origin/repertoire/*` tracking refs make `fetch` fail until pruned | Run `git remote prune origin` first, then `git branch -m`, `fetch`, `remote set-head`. Briefs say "Repertoire". |
| KAAL | A code search shows no reference from KAAL to KHAI-PLAYS branch names; GUIDES is consumed as a pinned npm package | No change. The rename is evidence that KAAL is independent of conventional branch naming. It is recorded through a KAAL issue, not a change. |

No protection is weakened at any point. New rules are added before old ones retire. The `rehearsal/**/*` ruleset is an **Owner action in GitHub settings**, not part of a diff. The Owner creates it, and it is shown effective on a probe ref before R1 merges and before any other `rehearsal/` branch exists.

## 6. Demonstrating protection (probes, with evidence posted on the Rigging PR)
**Probe A**, after R1. It runs at three depths: `rehearsal/patterns/probe/check` (depth 4), `rehearsal/performances/probe/occasion/check` (depth 5), and a shallow `rehearsal/x`, which must be refused. It checks that:
- a direct push is refused;
- a **force push** of a non-descendant commit is refused (`non_fast_forward`);
- a Casting without approval cannot merge;
- an approval followed by a new push by the approver does not satisfy **last-push approval**;
- an out-of-unit file is refused;
- a cross-unit branch name is refused;
- a PR that edits `delivery.yml` to fake a pass still fails (R0).

**Probe B**, after a rename, on the default branch. The Owner first takes a recovery ref at the tip, and force attempts use `--force-with-lease` at the observed tip, so a protection failure could not lose work. It checks that:
- a direct push is refused;
- a force push is refused;
- an Opening needs kaihacksai approval under last-push approval;
- the `Delivery route` check passes;
- old `tree/main` URLs redirect.

Each probe uses only harmless commits. The probe Rehearsal is deleted afterwards, and the evidence stays on the PR.

## 7. Helper scripts (unchanged from v1)
- **Location and form:** `delivery/scripts/`: `verify-bytes`, `verify-sync`, `verify-scope` and `verify-relocation`. Node, no dependencies, importing the checker's own pure functions.
- **Output:** `kaal-shares` result@1 JSON. Exit codes 0 pass, 1 fail, 2 cannot judge.
- **Use:** the same checks run locally and in CI.

## 8. Sequence
1. **Correction:** #212 and #213, Casting under the legacy names, then their Openings.
2. **R0:** workflow hardening (`pull_request_target`), then its probe.
3. **The Owner creates the `rehearsal/**/*` ruleset**, and it is shown effective on a probe ref.
4. **R1:** units registry, vocabulary, route names, the default branch read from the event, append-only and evidence rules, a new `rehearsal/**/*` ruleset. Old forms are accepted during the transition. Then **Probe A**.
5. **R1b:** old names removed; once no `repertoire/*` ref remains, the old rulesets retire.
6. **Rename `main` → `repertoire`** (if approved), with no PR open. Then **Probe B**, the room updates, and a KAAL evidence issue.
7. **R2:** relocation manifests and helper scripts.
8. **Relocate OPERA's Skills** to `playmaking/skills/<skill>`, so the LORE work no longer needs an OPERA collector.
9. **LORE coverage** of `patterns/` (in `playmaking/skills/khai-dramaturg`) and a new baseline.
10. **Relocations:** Commons, Clime, then OPERA's architecture and evidence.
11. **Metadata Rehearsals:** naming, provenance and `language:`.

## 9. Test plan and rollback
- **Tests:**
  - existing fixtures unchanged;
  - new fixtures for every route under both name forms during the transition;
  - variable unit depth;
  - cross-unit and out-of-unit refusal;
  - append-only refusal;
  - evidence byte-freeze;
  - stale-baseline refusal;
  - replay refusal;
  - digest verification.
- **Rollback:**
  - each Rigging step reverts until something depends on it;
  - the rename reverts by renaming back, because the rulesets follow `~DEFAULT_BRANCH`;
  - a move reverts through a reverse manifest, with an Owner-only recovery ref at the baseline.

## 10. Owner decisions
0. R0, the workflow hardening, as its own Rigging step ahead of everything else.
1. The vocabulary and route names in §1, including `rehearsal/` for integration branches.
2. The unit depths in §3. In particular: Skills individually owned, Performances per occasion, Publications per edition, and the names `playmaking/architecture` and `playmaking/evidence`.
3. The append-only and evidence-freeze classes, with #212 as the single pre-baseline exception.
4. Renaming `main` to `repertoire`: go or no-go, after R1b.
5. Hotfix: keep today's two-gate route (proposed), and whether it may touch the append-only classes.
6. Whether The Last Tölt and Room Tone relocate now.
