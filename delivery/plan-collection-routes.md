# PLAN — Collection routes and relocation for the seven collections

This plan implements the accepted [seven-collection architecture](../playmaking/opera/architecture/seven-collections.md) in Delivery. Human approval of this PLAN comes before any DO work. No material moves under this PLAN.

## Sequence
1. **The retired-reference correction lands.** First the Opening of its `playmaking.opera` collector. Then a Sync of The Last Turn's correction collector, followed by its own Opening. Only one Opening is open at a time.
2. **R1 `rigging/collection-routes`**, then a probe, then **R1b** to remove the old collector names.
3. **R2 `rigging/relocation-manifests`**, with the helper scripts.
4. LORE coverage of `patterns/` and a new LORE baseline, from the Dramaturg.
5. Relocations: Commons, then Clime, then the remaining OPERA units into their `playmaking/` homes. The Last Tölt and Room Tone wait for a separate Owner decision.
6. Naming, provenance and language metadata Rehearsals, one collection at a time.

## OPERA retires
`playmaking/opera/` is a transitional unit, and it retires. Its contents relocate under single-use manifests:
- material (Commons and Clime) to `patterns/`;
- Skills, architecture, evaluations and rehearsals to `playmaking/<unit>/` homes that the Owner names. Proposed: `playmaking/skills/`, `playmaking/architecture/` and `playmaking/evidence/`.

No new work enters `playmaking/opera/`. The open correction collector `repertoire/playmaking.opera/retired-references` is the last one. The dotted `playmaking.<unit>` key form retires together with OPERA.

## Branch model: from development to main
**Today.** Each kind of branch has its own shape:
- `workshop/<free name>`;
- `repertoire/<play>/<c>` or `repertoire/playmaking.<unit>/<c>`;
- Sync branches named like `workshop/seven-collections-sync-51a335e`;
- `rigging/<topic>` and `hotfix/<topic>`.

Nothing ties a work branch to its collector except the PR's base.

**Proposed: one grammar.** `<stage>/<collection>/<unit>/<commission>[/<topic>]`. The name says both where a branch is in the flow and what it may change.

| Stage | Branch | Goes to | Route | Who |
| --- | --- | --- | --- | --- |
| Work | `workshop/<collection>/<unit>/<commission>[/<topic>]` | its collector | Rehearsal | Owning position authors. Owner approves. ChBrain merges. |
| Catch-up | `workshop/<collection>/<unit>/<commission>/sync-<main sha7>` | its collector | Sync | Flyman builds. Owner approves. ChBrain merges. |
| Collect | `repertoire/<collection>/<unit>/<commission>` | `main` | Opening | Flyman raises. Owner approves and merges. One Opening at a time. |
| Infrastructure | `rigging/<topic>` | `main` | Rigging | `delivery/`, `.github/`, `.kaal/`, `AGENTS.md`. Code-owner review. |
| Urgent fix | `hotfix/<collection>/<unit>/<topic>` | `main` | Hotfix | One unit, scope-checked, Owner approves. |
| Safety | `recovery/<anything>` | — | none | Owner only. Never deleted without the Owner. |

`<collection>` is one of `patterns`, `plays`, `houses`, `productions`, `performances`, `publications` or `playmaking`.

**The root folder decides the route.** Each top-level folder serves one kind of work, so the checker reads the route from the folder the change touches. The branch name only mirrors that path (`playmaking/opera`, never `playmaking.opera`).

| Root folder | Route to `main` | Gate character |
| --- | --- | --- |
| `patterns/`, `plays/`, `houses/`, `productions/`, `playmaking/` | Rehearsal → collector → Sync → Opening | Authored work, reviewed per unit. |
| `performances/` | Same, but **append-only** | A captured occasion is added, never rewritten (open decision). |
| `publications/` | Same, plus an accepted-edition gate | Released editions are added, never rewritten (open decision). |
| `delivery/`, `.github/`, `.kaal/`, `AGENTS.md` | Rigging, straight to `main` | Infrastructure. Code-owner review. |
| any one unit | Hotfix, straight to `main` | Urgent, single unit, scope-checked. |

A PR that touches two root folders, or two units, is refused with advice to split it, as the checker does today.

**What the checker gains.** A Rehearsal or Sync must come from a `workshop/` branch whose prefix equals its collector's path. So both the target and the scope are visible in the branch name and checked twice, by the name and by the changed files.

**Several work branches per commission.** These use the optional `/<topic>` suffix and land one after another.

**Transition.** R1 accepts the old forms alongside the new grammar, and R1b removes them. Work branches without the new prefix are refused from R1b onward.

**Kept.**
- The house vocabulary: Rehearsal, Sync and Opening, with `workshop/` and `repertoire/` as their stages.
- The collector stage. It is what gives independent approval: the Owner never approves an Opening for a collector they merged into.

**Considered and not proposed.** A direct route from `workshop/` to `main` for one-PR commissions. It would bypass the independent-approval split.

## R1: collection routes and path-shaped collector names
- **Solution folders:** `(patterns|plays|houses|productions|performances|publications|playmaking)/<unit>/…`, one unit per PR.
- **Collector names mirror the folder path:** `repertoire/<collection>/<unit>/<commission>`, for example `repertoire/patterns/commons/relocation`. The checker derives the folder by removing `repertoire/` and the commission. The dotted form (`playmaking.<unit>`) and the bare Play form go away.
- **Transition (strict superset):**
  - R1 accepts both the old three-segment forms and the new four-segment form. They differ in segment count, so neither can be mistaken for the other.
  - The seven collection names are reserved as unit slugs, so an old-form `repertoire/plays/x` cannot be read as a Play called "plays".
  - `advise` and the pre-push hook suggest only the new form.
- **Timing:** R1 lands once both correction collectors have opened, so no collector is open when names change.
- **Ruleset:** ruleset 27847925 (`refs/heads/repertoire/**/*`) already covers four-segment names.
- **Probe:** after R1 merges, the probe collector `repertoire/patterns/probe/check` confirms:
  - the effective rules;
  - a refused direct push;
  - a refused out-of-scope PR.

  The probe collector is deleted afterwards.
- **R1b:** a small Rigging change that removes the old forms once no old-named collector remains.

## R2: single-use relocation manifests
- **Manifest:** `delivery/relocations/<collection>/<unit>/<commission>.json`. It holds:
  - the baseline SHA;
  - `moves` (exact `from` → `to` pairs);
  - `edits` (file plus prefix map);
  - `consumers` (in-place files outside the destination).
- **Acceptance:** a relocation collector is accepted only if its base holds the manifest.
- **Checks at Rehearsal and Opening:**
  - the no-rename diff equals the moves plus the edits exactly;
  - moved blobs are byte-identical, except in listed files;
  - each listed change is a prefix substitution.
- **Single use:** every `from` path must exist on the base and every `to` path must be absent. After the Opening the manifest cannot be replayed, and it stays as the record.
- **Sync:** a Sync excludes the collector's folder and the manifest's paths.
- **Gate:** each manifest lands through its own Rigging PR under code-owner review, separate from the move.

## Helper scripts
- **Location:** `delivery/scripts/`.
- **Implementation:** Node, no dependencies, importing pure functions from `check.mjs`, so each rule is written once.
- **The scripts:**
  - `verify-bytes`: approved head against candidate, blob ids per path, two-dot against three-dot diff;
  - `verify-sync`: parent order, whether main is already contained, tree scope;
  - `verify-scope`: units, paths, and the route the checker would apply;
  - `verify-relocation`: manifest equality, edit allowlist, and links and fragments that resolve.
- **Output:** JSON in the `kaal-shares` result@1 shape. Exit codes are 0 pass, 1 fail, 2 cannot judge.
- **Local and CI:** CI runs `check.mjs`, including the relocation checks, and the script tests on every `rigging/*` PR. Locally, `node delivery/check.mjs --event <file>` replays any route, and the scripts give delivery the same results before every push and Opening.

## Test plan
- **Existing fixtures** are unchanged. The test diff adds fixtures only.
- **R1 additions:**
  - each collection in the new form;
  - mixed collections refused;
  - a reserved slug refused;
  - five-segment and unslugged names refused;
  - a Sync into a new-form collector;
  - old-form fixtures kept until R1b.
- **R2 additions:**
  - an exact match passes;
  - an extra path, a missing path, a replay, a non-prefix edit, and an undeclared consumer each fail;
  - a Sync that excludes the manifest's paths.
- **Each script:** a passing case, a provoked failure and a cannot-judge case.
- **In the field:** the R1 probe, and Commons as R2's first real case.

## Rollback
- R1, R1b and R2 each revert through Rigging until a collector depends on them. That is why the probe precedes R1b.
- A move is undone by a reverse manifest, with an Owner-only recovery ref at the baseline.

## Owner gates
- **Gates in this plan:**
  - this PLAN;
  - R1;
  - the probe evidence;
  - R1b;
  - R2;
  - each manifest;
  - each relocation Rehearsal and Opening;
  - commissioning the LORE coverage and accepting its baseline SHA;
  - each metadata Rehearsal.
- **The branch model** (one grammar for every stage).
- **The `playmaking/` homes for OPERA's Skills, architecture and evidence.**
- **Still open from the migration plan:** append-only gates for `performances/` and `publications/`, the scope of Hotfix, and whether The Last Tölt and Room Tone move now.
