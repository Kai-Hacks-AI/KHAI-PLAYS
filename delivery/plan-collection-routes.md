# PLAN — Delivery architecture v2: Workshop → Casting → Rehearsal → Opening → Repertoire

> Amended (#260): this amends PLAN v2 (`main` @ `3259c1b`). It implements proposal v4 and the Owner's clarifications in #260, and settles the design questions of the registration test specification (#265). Text not marked as amended is PLAN v2 as approved. The Owner's decisions on its three former `OPEN:` points are recorded where they arose (#267).

This plan implements the accepted [seven-collection architecture](../playmaking/opera/architecture/seven-collections.md) in Delivery. It aligns delivery vocabulary with the theatrical model and makes repository structure an enforceable control. Human approval of this PLAN comes before any DO work. No material moves and no protection changes under this PLAN.

> Amended (#260): branch names no longer name the unit. Cross-unit exceptions now include transitions.

**Objective: prevent silent rewriting of other material by LLMs.** Every change is confined to one independently owned unit. The unit is derived from the changed paths, and the commission's unit is read from its registration on the default branch's tip (§3). The branch name plays no part, and the checker refuses anything outside the unit. The only exceptions are narrowly authorized relocations and transitions under a reviewed manifest (§4), and the Opening's own spent mark (§3.2.4).

## 1. Lifecycle and vocabulary
> Amended (#260): Git forms. Branch names and folder names are not tied. The kind prefix, the segment count and a Sync's last segment carry meaning; no segment names a folder. A Sync takes only the default branch's tip (#264). A registration has its own route.

| Concept | Delivery meaning | Git form |
| --- | --- | --- |
| **Workshop** | Development of one contribution | branch `workshop/<area>/<scope>/<change>` |
| **Casting** | Reviewed acceptance of a contribution into its Rehearsal | PR workshop → rehearsal |
| **Rehearsal** | Integration of approved contributions for one commission | branch `rehearsal/<area>/<scope>`, with a registration (§3) |
| **Sync** | Bringing the current Repertoire into an ongoing Rehearsal | PR from a Workshop whose last segment is `sync-<sha7>` → rehearsal; it takes only the default branch's tip at the time of the check (#264) |
| **Opening** | Reviewed delivery of the completed commission | PR rehearsal → default branch |
| **Repertoire** | Delivered material available for use | the default branch, `repertoire` since 25 Dec 2026 (§5) |
| **Registration** | Owner-approved record of one commission's scope (§3.2) | PR `commission/<commission>` → default branch |
| **Rigging** | Infrastructure: `delivery/`, `.github/`, `.kaal/`, `AGENTS.md` | PR `rigging/<topic>` → default branch |
| **Hotfix** | Urgent fix within one unit | `hotfix/<area>/<change>` → its Rehearsal → Opening, which is today's two-gate contract. A direct route to the default branch would be an Owner decision. |
| **Recovery** | Owner-only safety refs | `recovery/<anything>`; never deleted without the Owner |

**Branch names.** The kind prefix stays, because the rulesets protect by it. After the prefix, every segment is a lowercase slug, and the checker enforces the segment count for each kind:
- `workshop/<area>/<scope>/<change>`: 3 segments;
- `rehearsal/<area>/<scope>`: 2;
- `hotfix/<area>/<change>`: 2;
- `rigging/<topic>`, as today;
- `commission/<commission>`: a registration PR into the default branch (§3.2).

The names encode no folder. Examples: `workshop/opera/multilingual/lang-check`, `rehearsal/opera/multilingual`, `hotfix/opera/director-typo`.

**Sync.** A Sync is a Workshop whose last segment is `sync-<sha7>`, for example `workshop/opera/multilingual/sync-1a2b3c4`. That segment names a commit, not a folder (Q7).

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

## 3. Structure as control: units, registrations and depth
> Amended (#260): units are derived from paths, not from branch names. Commissions are registered. The `playmaking/` row now holds OPERA's units. OPERA is the package and does not retire.

**Units registry.** A small, **prefix-free tree**, `delivery/units.json`, validated by the checker, declares each collection's **ownership depth**. That depth is the granularity of independent ownership and review, so units are not forced to a uniform depth. The checker derives the unit from the changed paths, using the declared depth. The branch name plays no part. The commission and its unit come from a registration read from the default branch's tip (§3.2). Changing the registry is Rigging.

**Two-step registry rule (kept).** A structural registry change is judged by the **base** checker's `validateProposedRegistry()`. A compatible checker must therefore land first, and the structural change after it. This rule is not waived or weakened.

| Collection | Unit path (proposed) | Character |
| --- | --- | --- |
| `patterns/` | `patterns/<pattern>` | authored, reusable |
| `plays/` | `plays/<play>` | authored |
| `houses/` | `houses/<house>` | permissions and listings |
| `productions/` | `productions/<production>` | realizations |
| `performances/` | `performances/<play>/<occasion>` | **append-only**; one occasion per unit |
| `publications/` | `publications/<work>/<edition>` | **append-only** once accepted |
| `playmaking/` | `playmaking/opera/skills/<skill>`, `playmaking/opera/shared/<asset>`, `playmaking/opera/company`, `playmaking/opera/evaluation/<study>` | OPERA, the package (§3.1); Skills individually owned |

The seven collections stay ready for real commissions. They are not populated from evaluation artefacts.

Example: a commission for the Skill `khai-director` is registered with unit `playmaking/opera/skills/khai-director`. Its branches could be `workshop/opera/director/<change>` and `rehearsal/opera/director`. The names carry no folder; the registration carries the unit.

**Parsing.** From a branch name, the checker reads the kind prefix, checks the segment count and slugs (§1), and recognizes a Sync by its last segment. It finds the unit by walking the registry with each changed path. A change whose paths fall in two units is refused. The name cannot be read as a unit, because it is never used as one.

**Reserved names.** The registry's reserved group names stay reserved as unit slugs. That keeps the registry tree free of overlapping prefixes. It is no longer needed for parsing.

**Rules the checker enforces:**
- **One unit per PR.** A Casting, Sync or Hotfix changes only paths inside the unit registered for its target Rehearsal (§3.2). At every Casting and at the Opening, the Rehearsal's total change must stay inside the same unit. The Opening's spent mark is the single exception (§3.2.4).
- **Crossing an ownership boundary** needs separate PRs, each with its own approval. The only exceptions are a relocation or a transition under an approved manifest (§4).
- **Append-only classes.** These are `performances/`, accepted `publications/` (acceptance means a named acceptance record exists on the base), and **Raw records**. Raw records are every file listed in a digest record (`raw-sha256.txt`) on the base, plus the explicit globs `*-raw.*`, `raw/**` and `raw-performance.jsonl`. For these classes:
  - additions only;
  - modification or deletion is refused, except a byte-identical move under a manifest.
- **Historical evidence is byte-frozen from the moment R1 lands.** It is listed explicitly in the registry: `playmaking/evidence/**` (today OPERA's `evaluation/` and `rehearsals/`), `plays/*/rehearsals/**` and `plays/the-last-tolt/performances/**`. The retired-reference correction (#212) lands before R1, and it is the single authorized exception.
  - Amended (#260): OPERA's evidence does not move to `playmaking/evidence/`. It stays frozen in place under `playmaking/opera/`. Step B (§8) keeps **every** historical-evidence pattern, including `playmaking/evidence/**` and both `playmaking/opera/…` patterns R1 registered.

### 3.1 OPERA, the package
> Amended (#260): replaces "OPERA retires". OPERA does not retire, and nothing moves out of it under this PLAN.

**OPERA is a package.** Its canonical home is `playmaking/opera/`. It is the only package intended at present. No other packaging boundary is designed on the assumption that it will become a package. An npm publication needs separate Owner authorization; this PLAN authorizes none.

**What the package holds.** The canonical Skills, each with its scripts, references and other supporting resources, and OPERA's contextual evaluations. Content work does not belong in OPERA. `playmaking/opera/material/` is not part of the intended package boundary.

**Canonical source and deployed outputs are distinct.** Skills may be deployed from OPERA to other repository locations, as in KAAL. A deployed output does not move or retire the canonical source.

**OPERA's units: separately, and as a Company.**

| Concern | Unit or place | Rule |
| --- | --- | --- |
| Independent Skill delivery | `playmaking/opera/skills/<skill>` | one unit for each Skill, reviewed on its own |
| Shared assets | `playmaking/opera/shared/<asset>` | **one canonical copy**, its own unit. Its review lists the Skills that use it (declared in each Skill's manifest), because a change there affects all of them. The build places it into each Skill's output. |
| Package root | `playmaking/opera/company` | the source manifest, build script, `AGENTS.md`, README, licence texts and the Company intent |
| Evaluation studies | `playmaking/opera/evaluation/<study>` | one unit per study (see *Evaluation targets*) |
| Historical folders | `playmaking/opera/rehearsals/**`, `material/**`, `foundations/**`, `architecture/**` | historical evaluation and planning records; **frozen**; excluded from `dist` |

The four empty groups R1 registered (`playmaking/skills`, `evidence`, `foundations`, `architecture`) are removed in step B. They hold no files, so no protection is lost.

**`company/` starts empty.** No package-root files exist at `playmaking/opera/` today, so nothing needs to reach `company/` by relocation.

**`skills/README.md` belongs to no unit.** It is guidance for keeping the Skills' copies in step. The Sourcebook transition (§4) handles it, and must keep every installed Skill self-contained: the build places the shared asset into each Skill. That is the README's own reason for the copies, as Scene Shop's inventory (#266) shows.

**Frozen folders.** `rehearsals/` and `evaluation/` are byte-frozen by R1's evidence patterns.

`material/`, `foundations/` and `architecture/` are not covered by any pattern today (#269). **Decided (Owner, #267):** step B adds `playmaking/opera/material/**`, `playmaking/opera/foundations/**` and `playmaking/opera/architecture/**` to the historical-evidence patterns. The rule that patterns are permanent is unchanged, so from step B all five folders are byte-frozen.

- **The historical studies are closed.** They are the 42 study folders under `evaluation/` and the folders under `rehearsals/` at `3259c1b`. They take no registration and no addition.
- The evaluation index and the clarifying notes on C1–C5 live in `playmaking/opera/company/`, outside the frozen patterns (Q6).
- **Evaluation records are written once.** `playmaking/opera/evaluation/**` stays a historical-evidence pattern (patterns only grow), so a study's file cannot be changed once it has reached its Rehearsal. Corrections are made in the Workshop before Casting. After that, a correction is a new file in the same study that names what it corrects. This is deliberate: an evaluation record is evidence from the moment it is cast.
- **Two kinds of study, kept apart everywhere:**
  - **Historical studies** (the 42 above) are closed. They take no registration and no addition.
  - **Studies created after step B can grow.** Each further commission on such a study is a **new, uniquely registered** commission, for **additions only**: a correction, or a further run in the KAAL style. The pattern refuses every edit, so no registration can reach an existing file (#269, finding 2).
- **No existing evidence is ever edited,** in either kind.
- **`evaluation/10-intent/` is the intents folder, not a study.** New intent files, one per Skill and one for the Company, are added to it by registration; existing intent files stay frozen.

**`material/`** stays frozen in place. It could leave OPERA only by a later Owner decision, through a relocation manifest (§4). None is planned.

**The `dist` boundary.** The npm root is the **built** `dist/`, not a source folder, so the tree stays free of overlapping prefixes. `dist/` is generated and never committed. It holds the compiled Skills with their shared assets placed, `AGENTS.md`, README and licence. It excludes tests, `evaluation/`, `rehearsals/`, `material/`, `foundations/` and `architecture/`. The existing distribution approach is reused. The proposed npm payload is never a reason to move development or evaluation material out of OPERA.

**Evaluation targets.** An evaluation may target one Skill, several Skills, or the Company. Each study declares its targets as intents: `10-intent/<skill>.md`, or `10-intent/company.md` for the Company. **A Company evaluation runs against the built package, as a whole set of Skills working together**, not against one Skill's source. Ownership stays per study; the target is metadata, not ownership.

**Historical material is classified by purpose.** C1–C5 are evaluation work, not accepted standalone works. Material is classified by its originating commission or evaluation, intent, acceptance status and provenance, not by its location or file shape. No evaluation artefact is promoted, duplicated, discarded or relabelled as accepted content without separate authority. Any contradiction found in the record goes to the Owner for decision. Frozen evidence stays byte for byte.

**The Plays in `plays/` are evaluation work.** Amended (#260, Owner's answer relayed by Preview Panel, comment 8009099301): "the plays are not legit, they should be part of the skills learning curve. so evaluation / rehearsal, depending how skills are organized".
- **All three Plays are OPERA evaluation material:** Room Tone, The Last Turn and The Last Tölt (the Owner, #271).
- **Room Tone** (`plays/room-tone/`) and **The Last Turn** (`plays/the-last-turn/`) move, each as a whole, to `playmaking/opera/evaluation/room-tone/` and `playmaking/opera/evaluation/the-last-turn/`.
  - They go to `evaluation/`, not `rehearsals/`: `rehearsals/` is closed to additions and has no unit, and a study may target several Skills or the Company.
  - On arrival, each is a **historical study**: closed **regardless of its arrival date**, and byte-frozen by the `playmaking/opera/evaluation/**` pattern. The rule that post-step-B studies can grow (§3.1, §3.2.2) does **not** apply to a relocated study. No registration and no addition is accepted for it.
  - Any later real work built on one starts as a new, authorized commission.
- The move uses one relocation manifest per Play (§4). It therefore comes after R2 (§8).
- **The Last Tölt is classified as evaluation material, and intended as a closed historical study.** The classification authorizes no work on it. It must not be examined, changed or relocated until a separately authorized scope and its relocation manifest have been reviewed. Until then it stays in `plays/`, and its work exclusion stands.
- **Source protections are kept.** Every already-frozen record (each Play's `rehearsals/**`, and The Last Tölt's `performances/**`) moves byte-identically. Only declared prefix edits to files that are **not** evidence at the source may be considered, and only under the separately approved manifests (§4).
- `plays/` stays a collection, ready for future real commissions.

### 3.2 Commission registrations
> Amended (#260): new. It answers the Intendant's review of v3 and defines the six points the Owner required on v4. Round 2 fills them in from the Impresario's resolutions on Q1–Q9.

The scope of a Rehearsal never comes from its own diff. It comes from a **registration**, following KAAL's mechanism: a record read from the default branch's tip, never from the candidate. A registration is `delivery/commissions/<commission>.json` and holds `{ rehearsal, unit, issue }`, or `manifest` in place of `unit`. It lands on the default branch through its own small PR, `commission/<commission>`, approved by the Owner. That approval **is** the commission's intended scope, so the scope is checked against the Owner's intent, not inferred. Cost: one small registration PR per commission.

#### 3.2.1 Registration identity
- A registration is the file `delivery/commissions/<commission>.json` on the default branch's tip.
- `<commission>` is a free lowercase slug. It is unique and never reused. It need not agree with `rehearsal` or `issue`.
- `rehearsal` is the Rehearsal's branch name, in the form `rehearsal/<area>/<scope>` (§1). It is a key and encodes no folder. It is unique among all registrations, including spent and withdrawn ones, and is never reused (G13, G14).
- A registration holds **either** `unit` **or** `manifest`, never both and never neither (Q5). `unit` is the registered unit. `manifest` names a relocation or transition manifest (§4).
- `issue` is the commissioning issue, as a number.
- The schema is fixed (G20–G22). The only other content a registration may ever gain is the single mark of §3.2.2.
- A registration PR adds exactly one registration and travels alone (G3, G12).
- The Rehearsal it names must not exist yet, or must equal the default branch's tip (G19).

#### 3.2.2 Immutable scope
- `unit` names exactly one unit of `delivery/units.json`. A registration naming two units is refused.
- The scope never comes from the Rehearsal's diff. An empty, reverted or rebased Rehearsal cannot rebind to another unit. An advanced baseline keeps the scope.
- A registration cannot change in the PR it governs. The Opening's spent mark is the single exception (§3.2.4).
- Registrations are **append-only**. The only later change is a single added mark, `spent` or `withdrawn`. A mistake is corrected by withdrawing the registration and registering anew under a new name (Q3).
- A registration is **live** while it carries neither mark.
- **Registry change.** If a registry change (such as step B) removes or splits a live registration's unit, that commission is refused at every gate until it is withdrawn.
- A new evaluation study may be registered. A study created after step B may receive further, uniquely registered commissions, for additions only. A historical study (§3.1), including a study **relocated** into `evaluation/` whatever its arrival date, or a frozen folder may not be registered (G9, G10, N6, N7, N8).

#### 3.2.3 Unique link between a registration and its Rehearsal
- A registration names one Rehearsal, through `rehearsal`.
- Every Casting, Sync, Hotfix and Opening needs a registration for its target Rehearsal. A Rehearsal without a registration is refused.
- No two registrations name the same Rehearsal, live or not (§3.2.1). Should two ever do so, the checker refuses (C21).
- A relocation or transition Rehearsal is registered with `manifest` in place of `unit`. For such a Rehearsal, "the registered unit" in this section reads as the manifest's paths, and §4's rules apply.

**Proposal (#215).** Its language checker becomes `playmaking/opera/shared/lang-check`, under one commission. Each Skill's wiring is a separate commission for each Skill.

**Decided (Owner, #267):** there are no standing Hotfix registrations. A Hotfix registers like any commission; the cost is one more PR.

#### 3.2.4 Consumption and the prevention of replay
- A registration is spent when its Opening merges. It stays as the record.
- A spent registration cannot be reused.
- **The spent mark** is the Rehearsal's own registration gaining `"spent": true`. It is a deliberate, narrow exception to §3.2.2 and to the one-unit rule (§3), stated as such for the Owner (Q1). Because the mark is part of the content, it holds under every merge method (O13).
- **How the mark reaches the Rehearsal: the Closing Casting.** No gate is bypassed. The mark travels through an ordinary, independently approved Casting:
  - A Workshop whose last segment is `close` (`workshop/<area>/<scope>/close`) is cast into the Rehearsal. Its change must be **exactly one path**: the registration on the default branch's tip whose `rehearsal` names the target. In that file, **exactly one key** is added, `"spent": true`, and every other byte is equal.
  - The Rehearsal's total change must already be non-empty and inside the unit. A commission with no work is withdrawn (§3.2.4a), not spent.
  - **Once the mark is in the Rehearsal, the Rehearsal is closed.** Every further Casting and Hotfix is refused.
  - **A Sync before closing** follows S13: it may change paths inside the unit, and the reviewer judges whether that is a resolution or new work.
  - **A Sync after closing is a pure Sync,** so that an out-of-date Opening can be brought up to the tip without reopening the commission. It keeps both the approved body of work and the tip's changes, by a **deterministic three-way rule**.
    - For every path, let **B** be its version at the merge base of the Rehearsal and the incoming tip, **R** its version in the Rehearsal before the Sync, and **T** its version at the incoming tip. "Absent" counts as a version, so additions and deletions follow the same rule.
    - The Sync's result must hold, for each path:

      | Case | Required result |
      |---|---|
      | R = B and T = B (unchanged) | B |
      | R ≠ B and T = B (Rehearsal-only change) | R: the approved work is kept |
      | R = B and T ≠ B (tip-only change) | T: the tip's change is taken |
      | R ≠ B, T ≠ B and R = T (identical change) | R, which equals T |
      | R ≠ B, T ≠ B and R ≠ T (divergent change) | **refused** |

    - Any other result is refused, even where the chosen blob is one of the two versions on offer. Picking T where the rule requires R drops approved work; picking R where it requires T ignores the tip.
    - The spent mark is a Rehearsal-only change, so the rule itself requires it to stay byte-identical.
    - The checker decides all of this exactly, from three blobs per path, so closure holds whatever the reviewer sees.
  - **A conflict that needs new work after closing** is a divergent change. The pure Sync cannot resolve it, so it is refused. The commission is then withdrawn (§3.2.4a) and registered anew under a new name, and its work is cast again together with the resolution. This is deliberate: the Closing Casting's approval covered a fixed body of work, and new work needs a new approval. A conflict can only arise when another commission changes the same unit meanwhile, so the Impresario registers such commissions one after another.
  - The Closing Casting is approved by the Owner like any Casting. The Opening is approved separately, so the two independent approvals are kept.
  - **Premature or unrelated changes are refused.** The mark is refused:
    - in a Casting that also changes anything else;
    - on another commission's registration;
    - with any other key changed;
    - in a Rehearsal whose registration is not live;
    - from a fork;
    - in a registration PR: there is no "mark spent" route into the default branch.
- **The Opening** must carry the mark, and nothing outside the unit besides it. When it merges, the default branch's tip holds the spent registration, and every gate for that Rehearsal name refuses from then on (replay prevention, §3.2.1).
- If an Opening is abandoned after closing, the commission is withdrawn (§3.2.4a), and its name is never reused.
- A spent or withdrawn registration admits nothing.
- A spent Rehearsal's branch name is never reused (§3.2.1).

#### 3.2.4a Withdrawal
- **Route:** a registration PR, `commission/<commission>` into the default branch, approved by the Owner. It is the same route as creation, but a different change, and the checker tells the two apart:
  - **creation** adds exactly one new file and modifies none;
  - **withdrawal** modifies exactly one existing registration, adds no file, and adds exactly one key, `"withdrawn": true`. Every other byte is equal, so the scope cannot change.
- A withdrawal is refused when:
  - the registration is already spent or withdrawn, so a spent registration cannot be revived;
  - it also changes anything else;
  - it removes or rewrites any key;
  - it comes from a fork.
- **Neither mark can ever be removed.** A PR that deletes a mark or a registration is refused (G5, N4).
- A withdrawn registration admits nothing at any gate (N3). Its Rehearsal and Workshop branches are then deleted by the Owner. Its names are never reused.

#### 3.2.5 Trusted source
- The checker, `delivery/units.json` and all registrations are read from the **default branch's tip only**, never from the candidate or the Rehearsal (Q4).
- A registration added or changed in the candidate is ignored.
- At the Opening, the registration must exist on the default branch's tip.
- The Rehearsal's total change is checked at every Casting.
- A Sync takes only the default branch's tip at the time of the check. This closes #264 even under rebase merges, with no ruleset change (Q2).
- A registration PR has its own route, `commission/<commission>` into the default branch (§1). Manifests still land by Rigging (§4).
- **Every verdict prints** the commission, unit (or manifest) and issue. The checker cannot know whether they fit the work; the reviewer judges that (Q9).

**Decided (Owner, #267):** registration PRs sit outside the one-Opening slot (§2), because they change no unit (Q8).

#### 3.2.6 Discriminating acceptance tests
- an empty Rehearsal after a revert cannot take another unit;
- an advanced baseline keeps the scope;
- a registration added in the candidate is ignored;
- a Rehearsal without a registration is refused;
- a Hotfix outside the scope is refused;
- two Castings, each in scope, still pass;
- a registration naming two units is refused;
- a spent registration cannot be reused.

**Acceptance tests.** The case tables of Preview Panel's registration test specification (#265) are the acceptance tests, cited by id. Their proposed verdicts stand, adjusted to these resolutions:
- **Registration PR**, now `commission/<commission>` → default branch: G1–G23. G4 and G5 refuse (Q3). G9 refuses for a historical study or frozen folder, and G10 passes for a new study (Q6). G14 refuses (Q1). G19 refuses unless the named branch equals the default branch's tip (Q4).
- **Casting:** C1–C25. C1 prints commission, unit and issue (Q9). C15 refuses (Q4). C16 is judged by the tip's checker, on the Rehearsal's total change. C17 refuses, because the total change leaves the unit (Q4). C23 is refused at the next gate, at the latest at the Opening (Q3). C25 passes, and its report names c1 (Q9).
- **Hotfix:** H1–H6. H3 and H5 refuse (Q8, Q1). These verdicts follow the recommended answer to the Hotfix choice (§3.2.3).
- **Sync:** S1–S12, each Sync named `…/sync-<sha7>`. S5–S7 refuse, because only the default branch's tip is taken (Q2). S13 (a merge of the default branch that also adds new work inside the unit) passes, as under R1: a Sync may change paths inside its registered unit, and everything outside the unit must equal the default branch's tip. The checker cannot tell a resolution from new work, so the reviewer judges that.
- **Opening:** O1–O13, each passing Opening carrying its spent mark. O1 prints commission, unit and issue (Q9). O8 refuses (Q1). O11 refuses until the registration is withdrawn (Q3). O13: c1 is spent whatever the merge method (Q1).
- **Added by the resolutions:**
  - N1: a registration with both `unit` and `manifest`, or with neither, is refused (Q5);
  - N2: an Opening without its spent mark is refused, and so is an Opening whose spent mark comes with any other change outside the unit (Q1);
  - N3: a withdrawn registration admits no Casting, Sync, Hotfix or Opening (Q3);
  - N4: any later change to a registration other than a single added `spent` or `withdrawn` mark is refused (Q3);
  - N5: a branch name with the wrong segment count, or with a segment that is not a lowercase slug, is refused, for example `rehearsal/x` or `workshop/opera/Director/fix`.
  - N6: a new registration for a study created after step B passes. Its Castings add new files and pass; a Casting that changes an existing file in that study is refused by the evidence pattern.
  - N7: a registration for one of the 42 historical studies, for `rehearsals/`, or for a folder under `material/`, `foundations/` or `architecture/` is refused.
  - N8: after a Play has been relocated into `evaluation/<play>/` (after step B), a registration for that study is refused, and so is any Casting that adds a file to it. A genuinely new study registered on the same day still passes (N6), so the difference is relocation alone.
- **Closing and consumption (end to end):**
  - E1: a Closing Casting that adds only `"spent": true` to the target's own registration passes, and its report names the commission.
  - E2: a Closing Casting that also changes a unit file, or any other path, is refused.
  - E3: the mark added to another commission's registration is refused.
  - E4: the mark together with any other key change (`unit`, `rehearsal`, `issue`, a new key) is refused.
  - E5: a Closing Casting into a Rehearsal with no change in its unit is refused.
  - E6: after closing, a further Casting or Hotfix is refused; a Sync to the tip passes; a Sync that alters the mark is refused.
  - E7: an Opening without the mark is refused; with the mark and unit changes only, it passes; with the mark and any other outside path, it is refused.
  - E8: after the Opening merges, the registration on the tip is spent, and every Casting, Sync, Hotfix or Opening for that Rehearsal name is refused. A new registration naming it is refused (G14).
  - E9: a registration PR that adds `"spent": true` is refused, because no route consumes a registration directly.
  - E10: a Closing Casting from a fork is refused, and so is one into a withdrawn registration's Rehearsal.
  - E11: the whole sequence under squash, rebase and merge-commit merges leaves the same spent registration on the tip (O13).
  - E12: a Sync after closing that follows the three-way rule on every path passes. The cases are unchanged, Rehearsal-only, tip-only (including a tip-only addition and a tip-only deletion) and identical change.
  - E13: a Sync after closing that adds or removes a path inside the unit that neither the Rehearsal nor the tip changed is refused, even with the mark unchanged.
  - E14: a Sync after closing that writes content found on neither side is refused, even with the mark unchanged.
  - E15: a Sync after closing with a divergent change is refused as needing new work, and the refusal names withdrawal and re-registration. This covers divergent edits, an edit on one side against a deletion on the other, and two different additions of the same path.
  - E16: before closing, the same Sync as E13 passes (S13), so the difference is closure alone.
  - E17: **dropping or reverting approved work** is refused. On a Rehearsal-only path, taking T (that is, B) instead of R is refused, although T is one of the two versions on offer. This includes reverting the spent mark.
  - E18: **ignoring a tip-only change** is refused. On a tip-only path, keeping R (that is, B) instead of T is refused, although R is one of the two versions on offer.
  - E19: an identical change on both sides is accepted with that one version.
- **Withdrawal:**
  - W1: a withdrawal adding only `"withdrawn": true` to a live registration passes.
  - W2: a withdrawal of a spent registration is refused, and so is a second withdrawal of a withdrawn one.
  - W3: a withdrawal that also changes `unit`, `rehearsal` or `issue`, or removes a key, is refused.
  - W4: a withdrawal that also adds a registration, or changes a second file, is refused.
  - W5: removing a `withdrawn` or `spent` mark, or deleting the registration, is refused.
  - W6: after a withdrawal, every gate for that Rehearsal refuses, and a new registration naming that Rehearsal is refused.
  - W7: a withdrawal from a fork, or in a branch other than `commission/<commission>`, is refused.
  - W8: a creation PR that modifies an existing registration is refused, and so is a withdrawal PR that adds a file. The two routes cannot be mixed.

**Enforced at every gate:**
- **Casting and Hotfix:** the changed paths ⊆ the registered unit; the Rehearsal's total change ⊆ the registered unit; the target Rehearsal has a live registration and is not closed. The single exception is the Closing Casting (§3.2.4).
- **Sync:** the incoming commit is the default branch's tip at the time of the check; resolutions only inside the registered unit; everything else equals the incoming commit.
- **Opening:** the Rehearsal's total change ⊆ the registered unit, apart from the required spent mark; and the registration exists, live, on the default branch's tip.

## 4. Relocation (R2), addressing the PLAN review
> Amended (#260): R2 has two manifest kinds, relocation and transition. The relocation rules below are unchanged. A multi-unit content change is not a relocation.

**Relocation manifests:** byte-identical moves, plus only the declared prefix-map edits. The content is unchanged.

- **Manifest:** `delivery/relocations/<unit path>/<commission>.json`. It holds:
  - the `baseline` commit;
  - `moves` (exact `from` → `to` pairs);
  - `edits` (file plus a prefix map; never in append-only or evidence classes);
  - `consumers`.

  Each manifest lands by its own Rigging PR.
- **Stale baselines are refused.** At every Casting, Sync and Opening of a relocation Rehearsal, the checker compares each `from` path, edit target and consumer between `baseline` and the current Repertoire. If any blob differs, the route is **refused** as `stale baseline`, and a new manifest at a new baseline is required. **At a Sync**, the Sync head must equal the incoming Repertoire commit everywhere outside the unit and the manifest's paths. At the manifest's paths, the incoming commit must equal the manifest's `baseline`; otherwise the Sync is refused as a stale baseline.
- **Byte identity.**
  - Moved blobs must be identical, except in listed edit files.
  - Raw Performance records and historical evidence may never be edit targets. The class is judged at the **source**. A file that is not evidence at its source may carry the manifest's declared prefix edits even when its destination is an evidence class. This happens, for example, when a Play moves into `evaluation/`. From then on, it is frozen.
  - Where a `raw-sha256.txt` exists, the digests are recomputed and must match after the move.
  - The no-rename diff must equal the moves plus the edits exactly.
- **Single use.** All `from` paths must exist and all `to` paths must be absent. The manifest stays as the record and cannot be replayed.

**Transition manifests** (KAAL's ledger): a content change across several units.
- The manifest holds the complete path set of the change, with each blob before and after.
- The Owner reviews it **as content**.
- The PR must match it byte for byte.
- It is spent on adoption and cannot be replayed.

The Sourcebook consolidation (three Skill copies → one `shared/` asset plus three manifest references) is a **transition**, not a relocation. Scene Shop's read-only inventory of references to the three copies informs it. It also handles `skills/README.md`, and keeps every installed Skill self-contained (§3.1).

> Amended (Owner, 2026-12-24): **the Sourcebook transition has two stages**, so that every installed Skill stays self-contained throughout.
>
> **Stage 1, the transition (step 11):**
> - **One canonical Sourcebook,** `playmaking/opera/shared/sourcebook/sourcebook.md`, byte-identical to today's three copies, which are identical to each other.
> - **The three Skill copies stay as derived artifacts, not sources:** `khai-dramaturg`, `khai-playwright` and `khai-director`, each `references/sourcebook.md`.
> - **Each of the three Skills declares the shared asset it uses,** in a new `shared.json`: `{ "shared": { "sourcebook": "references/sourcebook.md" } }`, which maps the asset to its derived path. This is the "manifest reference" of §3.1, and the `dist` build will read it.
> - **`skills/README.md`** names the shared asset as canonical, and the copies as derived.
> - **An automated check** in the delivery policy tests refuses any difference between a declared derived copy and its shared asset. It lands first, by its own Rigging PR, and is vacuous until stage 1 declares the copies.
> - **A Sourcebook change** is made in the shared asset, with the identical bytes in each derived copy, by a transition. Until stage 2, no copy changes alone.
>
> **Stage 2, after `dist` (step 12):**
> - The derived copies are removed, by a second transition, **only once the `dist` build shows that each installed Skill works on its own and offline,** with the Sourcebook placed in it.
> - That transition updates `skills/README.md` again, and each Skill's link resolves in its built output.
>
> The delivery order of #292 is unchanged, and each stage keeps its own Owner approvals: the check, the manifest, the registration, the Casting and the Opening.

**Both kinds:**
- Relocation manifests live under `delivery/relocations/`, and transition manifests under `delivery/transitions/`.
- Each lands by its own Rigging PR, reviewed by the Owner. A transition is reviewed as content.
- A registration then names the manifest (§3.2.1).
- A transition's "before" blobs are its baseline, so the stale-baseline rule applies to it.
- Rollback is a reverse manifest, with its own approval.

### 4.1 Clarifications before R2 is built
> Amended (Preview Panel's B/C/R2 acceptance specification, #275, and Scene Shop's move lists, #273 and #277): these settle what §4 left open, before R2's controls are written.

**Owner decisions:**
- **Rollback of a relocation (#275 Q1).** A relocation is undone only by a **reverse manifest**, with its own approval and its own registration.
  - **Linkage:** `{ "kind": "reverse", "commission", "reverses": "<path of the original manifest>", "baseline", "moves", "edits", "consumers" }`. The original must be consumed: a spent registration names it.
    - **Where it lives:** `delivery/relocations/<destination unit path>/<commission>.json`, where the destination is the path the files return to, for example `plays/<play>`.
    - **`edits[].from`** is the reverse's own source path: the path the files are moved back from.
    - **`baseline`** is the commit at which the current targets are compared.
    - **The restored bytes** come from the original manifest's `baseline`.
    - **`consumers`** lists files written after the move that point to the paths being moved back, the path map among them. So the reviewer sees which links break.
  - **Exact inverse:**
    - `moves` must be exactly the original's moves with `from` and `to` swapped, no more and no fewer;
    - `edits` must be exactly the original's edits, on the same files, with each prefix pair reversed and the pairs in the opposite order.
  - **Prefix pairs are ordered.** A relocation applies them in the listed order, and its reverse in the opposite order.
  - **Invertible at landing.** A relocation manifest is refused when it lands if undoing its edits would not reproduce the baseline blobs, for example when an edited file already contains a new prefix. So an approved relocation can always be undone.
  - **Restored bytes:** after the reverse, every restored path must hold the blob **and mode** it had at the original manifest's `baseline`.
  - **Current targets:** every path being moved back must still hold exactly the blob the original move produced. Otherwise the reverse is refused as stale.
  - **Limited exception:** the reverse may change only files that the original edited, and those were never evidence at their source. A file that was frozen or a Raw record at its original source moves back byte-identically, never edited.
  - **Refused:** an invented or partial inverse, a stale target, a reverse of an unconsumed manifest, a second reverse of the same manifest, and anything beyond the original transformation.
  - **Acceptance cases:**

    | Case | Verdict |
    |---|---|
    | RV1 | the exact reverse passes |
    | RV2 | an extra move is refused |
    | RV3 | a missing move is refused |
    | RV4 | an edit the original did not make is refused |
    | RV5 | a changed prefix pair is refused |
    | RV6 | an edit of a file frozen at its original source is refused |
    | RV7 | a target changed since the move is refused as stale |
    | RV8 | a mode change is refused |
    | RV9 | the reverse of an unconsumed manifest is refused |
    | RV10 | a second reverse of the same manifest is refused |
    | RV11 | a relocation whose edited file already contains a new prefix is refused at landing |

- **Manifests are append-only (#275 Q3).** A landed manifest is never edited or deleted, like a registration.
- **Rollback of a transition.** A transition is undone by a new transition manifest, `{ "kind": "transition", "reverses": "<original>", … }`. It has the same path set with `before` and `after` swapped, and it is reviewed as content. The consumption rules below apply to it.
- **Consumption is global to the manifest** (its path).
  - A manifest is consumed once any registration naming it is spent. After that, **every** registration naming it is refused, under any commission and also after a reversal.
  - **At most one live registration names a manifest at a time.** A second registration is refused while one is live.
  - **Concurrent registrations:** registration PRs are not held to the up-to-date rule, so two could pass at once. Every Casting, Sync and Opening therefore also refuses when more than one live registration names its manifest.
  - **A withdrawn, never-spent registration does not consume its manifest.**
  - **A reversal is a new manifest** (`kind: reverse`) with its own registration. It is never a reuse of the original.
  - **Acceptance cases:**

    | Case | Verdict |
    |---|---|
    | MC1 | a second registration while the first is live is refused |
    | MC2 | a registration naming a consumed manifest is refused under another commission |
    | MC3 | the same, after a reversal |
    | MC4 | a reverse without its own registration is refused |
    | MC5 | two registrations that landed concurrently: the Casting is refused |
    | MC6 | after a withdrawn, never-spent registration, a new registration passes |

- **Links in frozen evidence are never repaired** (#277).
  - A frozen file that links to a moved path keeps its link. The link still resolves at every historical commit.
  - The manifest lists such files under `consumers`.
  - **One path map, `playmaking/opera/company/relocations.md`,** records each old path and its new path. It records **only moves that are authorized and completed**, and is added or extended through a `company` commission after each move. It resolves such links for readers.

**Design rulings for R2's controls** (the Impresario, #275 Q4–Q11):

| #275 | Ruling |
|---|---|
| Q4 | **Relocation:** `{ "kind": "relocation", "commission", "baseline", "moves": [{ "from", "to" }], "edits": [{ "from", "prefixes": [[old, new]] }], "consumers": [path] }` at `delivery/relocations/<destination unit path>/<commission>.json`. Edits are keyed by their **source** path, because the evidence class is judged at the source.<br>**Transition:** `{ "kind": "transition", "commission", "units": [unit], "baseline", "changes": [{ "path", "before", "after" }] }` at `delivery/transitions/<commission>.json`. |
| Q5 | **One Casting carries the whole manifest.** The Rehearsal's total change at closing must equal it exactly. |
| Q6 | **A change of file mode is refused.** A move keeps blob and mode. |
| Q7 | **Edits target moved files only.** A consumer in another unit is listed and stale-checked, never edited. Its change, if any, is its own unit's commission. `baseline` must be a commit in the default branch's history. |
| Q8 | **A destination study name is reserved** once its manifest has landed. The reservation refuses only **unit registrations** for that name, and a relocated study is closed on arrival (N8). A new manifest for the same destination stays possible, after a `stale baseline` and after a reversal. |
| Q9 | **The spent registration that names a manifest records its use.** A rollback is recorded by its reverse manifest's own registration. |
| Q10 | **A transition spans two or more units.** A one-unit change is an ordinary commission. A transition never changes `delivery/`, which is Rigging. |
| Q11 | **The checker does not judge exclusions.** The Owner's approval of a manifest and its registration is the control. |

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
> Amended (#260): a probe on a short Rehearsal name is added, because free names may be shorter than the nested names the ruleset was written for. For step A, Probe A's name checks become registration-based refusals.

**Probe A**, after R1. It runs at three depths: `rehearsal/patterns/probe/check` (depth 4), `rehearsal/performances/probe/occasion/check` (depth 5), and a shallow `rehearsal/x`, which must be refused. It checks that:
- a direct push is refused;
- a **force push** of a non-descendant commit is refused (`non_fast_forward`);
- a Casting without approval cannot merge;
- an approval followed by a new push by the approver does not satisfy **last-push approval**;
- an out-of-unit file is refused;
- a cross-unit branch name is refused;
- a PR that edits `delivery.yml` to fake a pass still fails (R0).

**Short-name probe**, after step A. The `rehearsal/**/*` ruleset is shown to protect a short free name, such as `rehearsal/opera/probe`, with the same checks as Probe A.
- For step A, Probe A's checks are replaced by registration-based refusals: a Casting outside the registered unit, and a Rehearsal without a registration, are refused.
- A shallow `rehearsal/x` is still refused, by the segment-count rule (§1).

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
> Amended (#260): steps 1–4 as approved. From step 5, the sequence follows v4: A, B, C, then OPERA's work. OPERA is never without a route.

**Authorization.** Implementation remains subject to the approval of this PLAN. Steps A and C fall under the redesigned R1b. Step B falls under R1c, authorized in principle. The Owner's decision on v4 authorizes planning and bounded read-only preparation only. It authorizes no implementation, relocation, live ruleset change, rename, publication or other delivery.

> Amended (Owner, 2026-12-24, after step C): **R2 (step 10) moves ahead of steps 8 and 9.** It is on the critical path of the reorganisation. Steps 8 and 9 are independent of R2.
> - **Step 8, the rename:** done in a window with no PR open, if and when the Owner authorizes it.
> - **Step 9, #215:** its independent preparation continues in parallel. Any change it makes to the Sourcebook follows the Sourcebook transition (step 11).
>
> The order of delivery is therefore: 10 (R2), 11 (the Sourcebook transition), 12a (Plays to evaluation), then 9, 12 and 13. Step 8 can come at any point between them. Every Owner approval gate stays as it is.

1. **Correction:** #212 and #213, Casting under the legacy names, then their Openings.
2. **R0:** workflow hardening (`pull_request_target`), then its probe.
3. **The Owner creates the `rehearsal/**/*` ruleset**, and it is shown effective on a probe ref.
4. **R1:** units registry, vocabulary, route names, the default branch read from the event, append-only and evidence rules, a new `rehearsal/**/*` ruleset. Old forms are accepted during the transition. Then **Probe A**.
5. **A (R1b, redesigned): a compatible checker.** Units derived from paths; commission registrations (§3.2); free branch names with enforced segment counts; a Sync takes only the default branch's tip (#264); the parser accepts the OPERA registry shape of §3.1. **Old forms are still accepted**, for unregistered folders only, meaning folders outside `units.json`. R1 registry behaviour is otherwise unchanged. OPERA keeps its old-form route. Then the **short-name probe**.

   From Preview Panel's dry run (#269), A must:
   - accept the `opera` group, a tree without the four empty groups, and one further level of nesting with exactly the four OPERA group names and depths;
   - walk the nested tree when it looks up a path's unit;
   - accept today's registry and step B's registry, and nothing in between;
   - **not** reserve `opera` as a name yet, because that would refuse the old OPERA route before B lands.

   This PLAN amendment lands first, by its own document PR (#267).
6. **B (R1c): the registry only.** The OPERA units of §3.1; the four empty `playmaking/` groups removed; **every historical-evidence pattern kept**, including `playmaking/evidence/**` and both `playmaking/opera/…` patterns, and **three patterns added**: `playmaking/opera/material/**`, `playmaking/opera/foundations/**` and `playmaking/opera/architecture/**` (Owner, #267). It is shown passing `validateProposedRegistry()` on the **actual base checker**, which is A on the default branch. OPERA's new-form route is added. **Precondition:** no old OPERA collector (`repertoire/playmaking.opera/*`) is open, because once `opera` is in the registry, the old form is refused for every path under it (#269).
7. **C (R1b's retirement): a checker.** Old forms refused; refusals teach the new names. OPERA keeps the new form only. Retiring the old rulesets (27847925, and the disabled 27847988) is a separate Owner decision, not part of C.
8. **Rename `main` → `repertoire`** (if approved), with no PR open. Then **Probe B**, the room updates, and a KAAL evidence issue.
9. **#215 multilingual**, registered and delivered into OPERA's Skills, under its accepted language contract and review gates. Its proposed commissions are in §3.2.3.
10. **R2:** both manifest kinds, relocation and transition (§4), and the helper scripts. The relocation controls are already prepared.
11. **The Sourcebook transition, stage 1** (§4): one canonical shared asset, with the three copies kept as derived artifacts under an automated byte-identity check. Stage 2 removes the copies after step 12. Until it lands, the Sourcebook guide cannot change, because its three copies sit in three units (#269). If #215 (step 9) needs a change to the guide, the transition moves ahead of #215. The Impresario checks this when #215 is registered.
12. **The `dist` build** for OPERA (§3.1). No publication.
12a. **Plays to evaluation** (§3.1): Room Tone, then The Last Turn, each by its own relocation manifest, Rigging PR and Owner review. The Last Turn's prefix edits (its links to Commons and `foundations/`) are declared in its manifest.
13. **Metadata Rehearsals:** naming, provenance and `language:`.

PLAN v2's steps 8–10 (relocate OPERA's Skills, LORE coverage of `patterns/`, relocations of Commons, Clime and OPERA's architecture and evidence) are withdrawn. LORE coverage of `patterns/` is Dramaturg Skill work after step B. It is not a delivery step.

## 9. Test plan and rollback
> Amended (#260): tests for registrations, step B's transition, Sync's tip rule and transition manifests are added. A transition rolls back by a reverse manifest (§4).

- **Tests:**
  - existing fixtures unchanged;
  - new fixtures for every route under both name forms during the transition;
  - variable unit depth;
  - cross-unit and out-of-unit refusal;
  - append-only refusal;
  - evidence byte-freeze;
  - stale-baseline refusal;
  - replay refusal;
  - digest verification;
  - the registration tests of §3.2.6, including the acceptance tests cited there;
  - step B passing `validateProposedRegistry()` on the actual base checker, with every historical-evidence pattern kept;
  - a Sync taking only the default branch's tip (#264);
  - a transition PR matching its manifest byte for byte, and refused once spent;
  - a stale transition baseline refused.
- **Rollback:**
  - each Rigging step reverts until something depends on it;
  - Rigging steps revert in reverse order: step C is reverted before step B, so OPERA is never without a route (#291);
  - the rename reverts by renaming back, because the rulesets follow `~DEFAULT_BRANCH`;
  - a move reverts through a reverse manifest, with an Owner-only recovery ref at the baseline;
  - a transition reverts through a reverse manifest, with its own approval.

## 10. Owner decisions
> Amended (#260): items 0–6 are as approved with PLAN v2, read with this amendment. Item 6 is answered below. Items 7–9 are new.

0. R0, the workflow hardening, as its own Rigging step ahead of everything else.
1. The vocabulary and route names in §1, including `rehearsal/` for integration branches.
2. The unit depths in §3. In particular: Skills individually owned, Performances per occasion, Publications per edition, and the names `playmaking/architecture` and `playmaking/evidence`.
3. The append-only and evidence-freeze classes, with #212 as the single pre-baseline exception.
4. Renaming `main` to `repertoire`: go or no-go, after R1b.
5. Hotfix: keep today's two-gate route (proposed), and whether it may touch the append-only classes.
6. Whether The Last Tölt and Room Tone relocate now.
7. This amendment as a whole: §1 names, §3 units and registrations, §4 two manifest kinds, §8 sequence. For `playmaking/`, it replaces item 2's names `playmaking/architecture` and `playmaking/evidence` with OPERA's units of §3.1.
8. The three former `OPEN:` points, decided by the Owner on #267 and recorded in §3.1, §3.2.3 and §3.2.5.
9. In item 4, "after R1b" now reads "after C".

**Item 6 is answered:**
- Room Tone and The Last Turn move into OPERA's `evaluation/` as closed historical studies (§3.1, §8 step 12a).
- The Last Tölt is classified as evaluation material too. Its relocation needs a separately authorized scope and manifest; until then it is not examined, changed or moved.

## 11. Roadmap amendment: Opera Skills and real Content (#332)

> Amendment for Owner review (#332), consolidating roadmap draft v2, Addenda 1–3 and the Owner's later remarks on language and thought. Drafted by Tech Table from the three Company lanes (Tech Table, Scene Shop, Preview Panel). The Owner decided D1 to D19 on 25 Dec 2026 (#217, comment 8069990858). This settles the roadmap questions; it authorizes no commission, authoring, evaluation run or publication.

### 11.1 Principles

1. **Two outcomes.** The Opera package and Skills, and real Content. Delivery routes and relocations serve both.
2. **Consumer first** (Owner, D2). Design for the agent that uses a Pattern: direct file pointers, selective context, composability, nothing irrelevant loaded. Worker maintenance convenience is secondary.
3. **Existing contracts first.** No new object type and no new heading. A front-matter field is added only when a checker or Skill actually reads it.
4. **Every Pattern is evaluated before its Opening** (Owner, 25 Dec 2026). Each Pattern is rooted in science and adapted for KHAI PLAYS: its Sourcebook records the relevant scientific or historical and literary research, grades the warrant, and marks what was adapted. A Pattern passes the four-part evaluation, or the Owner accepts it as *safe, value not shown*.
5. **The explaining goes in the Sourcebook.** A Pattern is not ready while its Sourcebook leaves any of these open:
   - **Origin:** what research and editions were inspected;
   - **Restrictions:** what the evidence supports and where it stops;
   - **Encoding:** what was adapted for KHAI PLAYS, and why.

   Open questions may remain, if each is marked and bounded.
6. **Keep five things apart:** document language (#215); a Persona's per-channel language capability; a Tongue (the linguistic medium); a Culture; and an artistic voice. Detection never proves good German or Danish. A qualified reader assesses whether the language is appropriate: an independent AI reader is acceptable, human review is optional, and the Owner's acceptance is retained (D13). No single reader certifies every register or voice.
7. **Reworking, never reproduction.** Earlier work is cited as plain-text provenance only (`repository @ revision, path`). Closeness to the earlier Language Engine's five channels and widths is permitted, provided it is evaluated and tested; exact wording is an authoring choice.
8. **"Evaluated" has four parts:** the Pattern alone; a host with and without it; an unrelated host; and the Dramaturg's assessment of the science. Evaluation records live with the Pattern (D5) in `patterns/<pattern>/rehearsals/`, excluded from normal consumer context and LORE discovery, and kept separate from the Sourcebook because an observed run establishes only what occurred on that occasion.
9. **Language and Tongue foundations (Addendum 3).**
   - **Language** models per-channel capability (`speaking`, `writing`, `hearing`, `reading`, `thinking`). **Tongue** models the linguistic medium. The Language capability model is time-independent: an individual's proficiency can change. Tongues and Cultures are historically situated and evolving, with regional and community variants and reciprocal influence (D16). The four observable channels match the established scales (CEFR, ILR, ACTFL). `thinking` is a dramatic fifth channel, not a validated skill. The widths, the two levels of thinking and any effect of pressure are KHAI adaptations, not scientific levels. The top width keeps the name **Mother Tongue**, meaning *fully at home*, independent of acquisition or parent; a Persona may have several (D2); pressure is an option a Persona may state, never a rule, and nothing below a width means "cannot think".
   - **Tongues are multiple linked objects** as warranted: historical varieties, dialects, registers and contact varieties. Relationships are modeled as links between varieties, never a forced single-parent tree. The relation is named in the sentence beside each link. **Meaning and checker traversal are kept apart:** the relationships between varieties are linguistic and may run in any direction; the checker's three-language limit never decides them. Only the links the checker follows are arranged so that a Play in `de`, `en` or `da` still passes; Tech Table proposes the proportionate mechanism with the Tongues brief.
   - **Illustrative contact variety:** Flensburg Petuh (Pituh), documented as Flensburg contact speech on a High German base, with structural influence from Low German and South Jutlandic. Standard Danish as a direct source is weaker and contested. The exact classification and any language tag stay open. Petuh is a worked example in the Tongues Sourcebook, written *about* it, until a qualified author and reader exist; this is a sequencing choice, not a permanent exclusion.
   - **Canonical Personas** are authored in their dominant Tongue(s), with multilingual dominance and channel asymmetry possible; dominance is not the first-acquired language. Four things stay separate: Persona document language, Persona competence, Play language and Production audience language.
   - **An English Production never requires rewriting Andersen's canonical Danish Persona.**
   - **Language and thought (Owner).** A Tongue describes documented grammatical choices and speech-community habits, and what a community *tends* to attend to, where the evidence supports it in stated contexts: a statistical, population-level tendency, never what a Persona *cannot* think. The individual remains a free agent. Language and Culture form a reinforcement loop, like Conway's law (an analogy, not proof). The loop is stated in the Sourcebook as the Owner's research-grounded hypothesis, with each direction graded; how Tongue and Culture files link is decided with the Culture foundations (D16).
   - **The language checker is extended when a real need arises** (Owner); its three-language detection is a known limit, never a prerequisite.
10. **Independent Plays and Persona ownership (Addendum 2).** *The Meeting* is an independent, original KHAI Play in `plays/`, invented by Kai on the basis of historical facts, with historical warrant and dramatic invention distinguished in its Sourcebook. No House owns it, and it needs no House commissioning authority. Andersen's historical Persona is owned by Andersen House; Jacob's and Wilhelm's separate historical Personas are owned by Grimm House. Loans never transfer ownership; Houses are a material dependency of *The Meeting*, not its governing authority.

### 11.2 Units: existing, reworked, new

| Unit | Kind | State | Depends on |
| --- | --- | --- | --- |
| `playmaking/opera/shared/lang-check` | shared | **existing**, opened 25 Dec 2026 (#334) | — |
| Playwright, Dramaturg, Director (#215) | Skills | **existing**, opened (#340, #342, #344) | — |
| Sourcebook guide (`language:`) | transition | **existing** guide, changed | Dramaturg Opening (#340) |
| Dramaturg: `patterns` and `houses` in default LORE scan; exclude `patterns/*/rehearsals/` | Skill | change (S1) | Sourcebook transition |
| Playwright: Persona language in `## Projection` (prose + links, optional `### Language`); drop "House default" (3A/3C); authorial lens anchored beyond `Pitch` | Skill | change (S1) | Sourcebook transition |
| `patterns/language/` | Pattern | **reworked**: 24 Process files, root, five channels and 18 widths (D2), so a consumer loads only the widths it needs; widths are KHAI adaptations | S1, D5, D13, D17 |
| `patterns/tongues/` | Pattern | **reworked**: linked variety objects, first root, `de`, `en`, `da`; Petuh as a worked example in the Sourcebook until a qualified author and reader exist (not a permanent exclusion); an initial scope, not an architectural restriction: consumer demand drives further varieties, each by its own commission, with historical German and Danish expected soon for Grimm and Andersen (D4) | S1, D5, D13, D17 |
| `patterns/grimm/`, `patterns/andersen/` | Pattern | **new** separate reusable artistic lenses (anchored beyond `Pitch`) | S1, D5, D17; `tongues` optional |
| `houses/grimm/`, `houses/andersen/` | House | **new**; own Jacob/Wilhelm (separate) and Andersen Personas (D11) | **S2** (Addendum 3), minimal House contract (D12), wave 1 Skills |
| `plays/<grimm-1843>/` (de), `plays/<andersen-1835>/` (da) | Play | **new** literary adaptations | their lens Pattern |
| `productions/<grimm-1843-de>/`, `productions/<andersen-1835-da>/` | Production | **new** | their Play |
| `plays/<meeting-1845>/` | Play | **new**, independent original KHAI Play (no House owns it) | Persona loans from `houses/grimm/` and `houses/andersen/` |
| `productions/<meeting-1845>/` | Production | **new**; can yield `de`, `da` and `en` Publications without another Production (D15) | the Meeting Play |
| `patterns/cultures/` | Pattern | **reworked** Culture foundations, alongside `tongues`, linked both ways; neither blocks the other (D16) | S1, D5, D13, D17 |
| `playmaking/opera/material/` (Commons and Clime) | evidence | **existing**, frozen (D6) | — |
| `playmaking/opera/company` (`dist` build, D8; `relocations.md`) | company | **new** | the three Skills |
| Impresario and Propsmaster language guidance | Skills | change, wave 1 | before the first House |
| Editor, Publisher and Flyman language guidance | Skills | change, wave 2 | before the first Publication |

**Minimal House loan contract (D12, option 2).** A House file (`house.md`, and `repertoire.md` if separate) carries front-matter `title:` and `language:` only — no `type:`, no fixed headings, no checker change — and records ownership and non-transfer loan terms (owner, lender, revision, limits). Each held Persona declares its own `language:`. A borrowing Play links the canonical Persona file itself (not the House's Repertoire). LORE includes `houses` in its default scan from S1.

**Delivery cost baseline.** 14 Content units imply at least **69 approved PRs** under `4N + (N − 1)` before Skill follow-ups and any extra units. Registration waves (D14) reduce that overhead.

### 11.3 Stages

| Stage | What lands | Runs alongside |
| --- | --- | --- |
| **S0: finish #215** | Dramaturg (#340), Director (#342) and Playwright (#344) Openings; then the `sourcebook-language` transition | Last Tölt route (RL23c if needed for refreshed baseline), path map rows |
| **S1: small tooling follow-ups** | Dramaturg default LORE scan (`patterns`, `houses`, excluding `patterns/*/rehearsals/`); Playwright Persona, House-default and lens guidance. Registered as one wave after a successful D14 break test and the rule change; otherwise single registrations. | D5 `units.json` evidence line; `dist` build (`playmaking/opera/company`); Company evaluation design |
| **S2: language foundations** | `patterns/language/`, `patterns/tongues/`, and `patterns/cultures/` alongside them (D16). Each is evaluated before Opening, with Sourcebook warrant and limits. **Firmly precedes the Houses and historical Personas.** | S3 preparation (edition collation, research registers) |
| **S3: authorial lenses** | `patterns/grimm/`, `patterns/andersen/`, independent of each other. Each is evaluated, including an unrelated scene and `Pitch`-swap check; the namesake tales stay out of the scored corpus. A lens is a published authorial voice, never a reconstructed Persona. | wave 1 Skill guidance; House contract template |
| **S4: literary Plays** | Grimm 1843 Play (`de`), Andersen 1835 Play (`da`), each using its lens; then their Productions | Houses with the historical Personas (after S2 and wave 1) |
| **S5: Meeting Play** | Independent Play anchored on 27 Dec 1845 at Savigny's (both brothers attested; 1 Jan 1846 also noted); Personas borrowed from both Houses; one Production, with `de`, `da` and `en` Publications as demanded (D15) | wave 2 Skill guidance |
| **S6: occasions** | Performances and Publications, each separately authorized | — |

**Dependencies versus preferences.** S2 firmly precedes the Houses and reusable historical Personas (Addendum 3). S2 before S3 is a preference, not a dependency (`tongues` is optional for a lens). S4 before S5 is a preference, not a hard dependency; the Meeting Play depends on the Houses, not on the literary Plays. A short path of three small evaluation Plays (`de`, `en`, `da`) written only from the Skills' text is optional under D1 in the Company evaluation lane.

### 11.4 Milestones per language

| Layer | Enabled when | `de` | `en` | `da` |
| --- | --- | --- | --- | --- |
| Checker | opened; ≥95% pass on 100-word public texts, ≥99% wrong `de`/`en`/`da` declarations caught, ≤5% of 18-word runs missed; limits stated | **met** | **met** | **met**; Norwegian and Swedish read as `da` (D10) |
| Skills | three Skills opened; one small Play per language from Skill text passes both checkers | study shows it | missing | missing |
| Sourcebook rules | transition opened; template Sourcebook passes gated | pending | pending | pending |
| Installed Skills | built `dist` at same revision with bundled `lang-check` (D8); small Play passes with installed files only | pending | pending | pending |
| Content, authored | one real Play or Pattern in the language opened, read by a reader of the language, Origin edition inspected | S4 Grimm | **open** until an English work is named or waived | S4 Andersen |
| Content, enacted | one Performance in the language captured | S6 | S6 | S6 |

**Unsupported and contact varieties (Addendum 3).** `lang-check.mjs` detects only `en`, `de` and `da`. Petuh, Low German (`nds`) and South Jutlandic text yields `UNKNOWN` (exit `2` under `--gate-detection`), a misread, **or a pass**: Low German tagged `de` or `de-x-petuh` passed at exit 0, so a pass proves nothing. Such files declare their own BCP 47 tag (or project-registered private-use tag with `--registry <file>`) and require a qualified reader (D13: an independent AI reader is acceptable, human review optional); evaluations record the detector limit as a known limit, not a failure.

### 11.5 Milestones per collection

| Collection | Ready when | First instance |
| --- | --- | --- |
| Patterns | declares `language:`; host Plays in same and another language link it and pass; four-part evaluation passed, or *safe, value not shown* accepted by the Owner; Sourcebook complete | S2 |
| Plays | Play, every linked object and the Sourcebook pass both checkers, gated | S4 |
| Houses | Option 2 House contract records listing language, ownership and non-transfer loan terms; every held Persona declares its own `language:`; `houses` in LORE default scan | after S2 and wave 1 |
| Productions | Promptbook names confirmed audience language as BCP 47; does not require rewriting canonical Personas in another language | S4 |
| Performances | TO LOAN card records enacted language, checked **before** Casting (append-only) | S6 |
| Publications | edition names its language, independent of the Production's language, and for a translation its source language, source digest and translator, checked before acceptance; one Production can yield several language editions | S6 |

### 11.6 Delivery shape (no gate weakened)

1. **Register in waves.** Merge all known registrations of a stage before any Opening of that stage waits.
2. **Sync only the next in line,** after its Closing and immediately before its Opening.
3. **Open in dependency order:** Pattern, then House / Play, then Production.
4. **Fewer, whole units.** Keep a Play's own Personas inside the Play; split only genuinely reused canonical stock.
5. **Pattern evaluation evidence (D5).** Add `"patterns/*/rehearsals/**"` to `historicalEvidence` in `delivery/units.json`. Evaluations freeze on Casting; subsequent runs are append-only additions under a new registration.
6. **Registration waves (D14).** Permitted after a successful break test and the explicit rule change; every independent gate is retained.
7. **Evaluation authorization (D17) and check evidence (D19).** Each Pattern commission brief names the evaluation runs it authorizes; each Casting records the exact language-check command, revision and result.

### 11.7 Owner decisions (D1–D19)

Decided by the Owner on 25 Dec 2026 (#217, comment 8069990858). These settle the roadmap questions. Each commission, PR and publication keeps its own approval; evaluation runs are authorized once, in the commission brief, with no per-run approval within its scope (D17).

| # | Decision | Owner decision |
| --- | --- | --- |
| D1 | Short-path evaluation Plays | **Yes:** three small `de`, `da` and `en` Company evaluation Plays, separate from the repertoire, without duplication |
| D2 | Language Engine shape | **24 Process files** (root, five channels, 18 widths), not six; consumer-first; actual retrieval and enactment are evaluated. The top width keeps the name **Mother Tongue**: a KHAI adaptation meaning *fully at home*, independent of acquisition or parent; several possible |
| D3 | Closeness to earlier Language Engine | **Settled** (principle 7: allowed with testing) |
| D4 | Tongue scope | **Initial root, `de`, `da`, `en`**, not an architectural restriction; consumer demand drives further varieties (historical German and Danish expected soon); the linked variety architecture is preserved |
| D5 | Pattern evaluation evidence | **With the Pattern** in `rehearsals/`, separate from the Sourcebook, excluded from normal consumer context and LORE discovery |
| D6 | Commons and Clime | Evidence only; new `patterns/` unit when a Play needs them |
| D7 | Editions | Grimm, *Die Erbsenprobe*, Göttingen 1843, vol. II, no. 182, pp. 433–435; Andersen, *Prindsessen paa Ærten*, *Første Hefte*, Kjøbenhavn 1835, pp. 42–44. Both verified against page images, as separate witnesses with typography limits; "182a" is Bolte & Polívka 1918 |
| D8 | Opera Package | **Bundle `lang-check` and its runtime dependencies**, so no repository checkout is needed; development and evaluation infrastructure excluded |
| D9 | Meeting anchor and matrix language | Evening of 27 Dec 1845 at Savigny's, both Grimms present, Andersen read *Snedronningen* and *Svinedrengen*; German strongly supported, not recorded; any pea-tale scene is invention; 1 Jan 1846 (at Horkel's) a separate occasion |
| D10 | Danish neighbours | **Advisory** Norwegian and Swedish neighbour detection, driven by need, not rejection; groundwork for later support, not full support. Measured: from 200 words, no false alarm in 396 Danish texts, 97–100% of neighbours caught |
| D11 | Persona ownership | Andersen House owns Andersen; Grimm House owns Jacob and Wilhelm separately. Ownership is of the authored canonical Persona, not of the historical person, the public sources or a lens |
| D12 | Minimal House contract | Option 2 (`title:` + `language:` only; non-transfer loans) |
| D13 | Readers | **Qualified independent AI readers acceptable**; human review optional; Owner acceptance retained. Their suitability and limits are established before the first S2 registration |
| D14 | Registration waves | **After a successful break test**; independent gates retained |
| D15 | Productions and translations | **Production first**; a fixed authored translation when demanded. One Production can yield three Publications (`de`, `da`, `en`); translation alone needs no other Production. Publication language is independent of Production language, with source and translation provenance preserved |
| D16 | Cultures | **Culture foundations alongside Tongues**; neither unnecessarily blocks the other |
| D17 | Evaluation authorization | **In each commission brief, before any run**, including D1: runs, model and harness, readers and scope. No per-run approval within that scope |
| D18 | Shared research claims | The originating Pattern's Sourcebook owns the claim; other Patterns reference it and explain their own application |
| D19 | Casting evidence | Exact command, revision and result |

**Kept open as explicit limits, not facts:** the spoken and reading language at Savigny's (27 Dec 1845); the exact per-channel competence of each Persona (Jacob's unaided Danish writing and hearing; Wilhelm's Danish speaking, writing and hearing; inner experience is not recoverable); the remaining guest and setting detail at Savigny's; the transmission of the pea tale; whether Copenhagen, August 1844, was one visit or two; and Flensburg Petuh's linguistic classification.

## 12. Skill-local evaluation amendment (#363)

> Targeted amendment for Owner review (#363, comment 8072974977; reconciled with Preview Panel #241 comment 8074398919, #297 comment 8074997519, and Item 41 freeze patch #297 comment 8076003488). Clarifies where Skill-specific evaluations live versus cross-Skill/Company evaluations, freezes Skill-local evaluation definitions, round intents and Pattern rehearsal evidence (D5), excludes evaluation material from installed Skills, and preserves independent Skill delivery boundaries. This amendment authorizes no evaluation run, publication or relocation.

### 12.1 Ownership: Skill-local versus Opera-wide

- **Skill-specific evaluations** live inside the canonical Skill unit at `playmaking/opera/skills/<skill>/evaluation/<round>/`, holding both the round's intents (`evaluation/<round>/10-intent/`) and its task folder(s) (`evaluation/<round>/<task>/`). Ownership follows the evaluated unit, not KAAL's discovery constraints.
- **Cross-Skill and Company evaluations** remain under `playmaking/opera/evaluation/`, including the multilingual Company evaluation Plays (D1).
- **#363 comprises three independent Skill evaluations** (`khai-playwright`, `khai-dramaturg`, `khai-director`), coordinated under one commission rather than treated as one cross-Skill study. Each needs its own registration and Rehearsal (`delivery/check.mjs` refuses any Casting touching two Skills).
- **Historical frozen evidence stays in place** under `playmaking/opera/evaluation/` unless separately authorized by a relocation manifest (§4).

### 12.2 Immutable evidence and freeze timing (`delivery/units.json`)

- **Ordered Rigging prerequisite (Item 41, enforced by `delivery/check.mjs:1410–1414`):** `delivery/units.json` must travel alone before its test PR:
  1. **Rigging PR 1 (`delivery/units.json` sole change):** append `"patterns/*/rehearsals/**"` (D5) and `"playmaking/opera/skills/*/evaluation/**"` (§12) to `historicalEvidence` (in that exact order).
  2. **Rigging PR 2 (`delivery/check.test.mjs` sole change, after PR 1):** add the 12 preservation and lifecycle tests confirming add-allowed, modify-refused, delete-refused, Hotfix/Opening edit-refused, and append-only sibling additions allowed.
- **The definition freezes at its first Casting, not after the runs.** Once any file under `playmaking/opera/skills/*/evaluation/**` reaches a Rehearsal (or `repertoire`), `preservationClass()` blocks any edit or deletion — including pinning digests in `evals.json`, fixing an answer key, editing a task input, or altering a round intent.
- **Pin first, cast second.** Before a definition's first Casting, prerequisites (`#364` and `#365`) must be open, every digest in `evals.json` must be final (never zero placeholders), and pilots must be re-scored against those pinned inputs.
- **Append-only results and later revisions.** Run outputs (`runs/<YYMMDD-NN>/`) land as **append-only new files**. A mistake discovered in a definition, input, key or intent after Casting stays frozen in place; the fix goes into a **new round folder** (e.g., `evaluation/bass-2/`).

### 12.3 Round-scoped intent discovery (`evaluation/<round>/10-intent/`)

- Each round's intents live **inside the round folder** at `playmaking/opera/skills/<skill>/evaluation/<round>/10-intent/`, alongside `evaluation/<round>/<task>/` — **never** beside `evaluation/` where they would fall outside the `historicalEvidence` glob.
- Placing `10-intent/` inside `evaluation/<round>/` freezes the intents together with the definition, preventing post-Casting `INTENT_UNKNOWN` (renamed promise id) or `INTENT_UNCOVERED` (added promise) drift. A later round brings its own `evaluation/<round-2>/10-intent/`.
- `kaal-guides verify eval <skill>/evaluation/<round>/<task> --definition` walks upward (`nearest('10-intent')`) and resolves `evaluation/<round>/10-intent/` automatically, reading **only that Skill's own round intents**.
- Only the promises exercised by that Skill's evaluation live in that round's `10-intent/`. Existing `playmaking/opera/evaluation/10-intent/playwright.md` stays untouched and byte-frozen.

### 12.4 Installed-package boundary, digest scope, and README action item

- **Install from the built Opera Package (`dist/`) only — always for runs.** Because a Skill's source directory contains `evaluation/` (including `pilot/key.md`), copying a raw Skill source directory would place answer keys inside the agent's installed Skill directory.
- **Required documentation fix (separate route):** `playmaking/opera/skills/README.md` currently reads `"Include the Skill's full directory when installing it."` That file lies outside the three Skill units and must be updated through its own route so it directs consumers to install from the built Opera Package only.
- **`skill` digest scope:** the `skill` digest recorded in `evals.json` covers the Skill **as built into the Opera Package (`dist/`)**, never the Skill's source folder (which contains `evals.json` itself, `pilot/`, `10-intent/`, and `runs/`).
- **Package exclusion guards:** `playmaking/opera/company/build.mjs` excludes `evaluation/` and `10-intent/` by allowlist, and its self-audit `FORBIDDEN_PATTERNS` list must explicitly name `evaluation`, **`10-intent`**, and **`pilot`** so none can ever leak into `dist/` (D8) even under future build changes.

### 12.5 Independent delivery, one-route-per-Skill option, and execution order

- **One unit per evaluation:** each `#363` evaluation is registered against its own unit (`playmaking/opera/skills/<skill>`). Cross-Skill PRs are refused.
- **Recommended route — one registration / one Rehearsal per Skill evaluation (saves 9 approval PRs):**
  - One Rehearsal carries: Registration → definition Casting (definition freezes here) → Owner D17 run authorization → results Casting (append-only new files under `runs/`) → Closing Casting → Opening. The definition is identically byte-frozen between definition Casting and results Casting.

  | Route shape | Approval PRs (without Syncs) | When `evals.json` reaches `repertoire` |
  |---|---:|---|
  | **One registration per Skill (recommended)** | `5 × 3 = 15` | Together with its results at Opening |
  | Two registrations per Skill (alternative) | `8 × 3 = 24` | Before evaluation runs start |

  - **Owner trade-off:** choose **two registrations** only if the definition must land on `repertoire` before runs start.
- **Concurrency rule (Preview Panel, #297):** **No other commission on the same Skill may be open between pinning and the last run.** Open it first, then pin. Today that means #355 before the Playwright's evaluation and #387 before the Dramaturg's. The package tarball whose digest is pinned is kept unchanged until the results are cast. If the Skill changes anyway, the frozen definition is run against that kept tarball, or a new round is started.
- **Exact order per Skill:**
  1. `#364`, the corrected Opera Package (`#365`), this PLAN §12 amendment, and both Item 41 Rigging PRs (`units.json` alone, then `check.test.mjs` alone) are merged.
  2. Register the evaluation (`commission/<slug>` → `repertoire`).
  3. Pin final digests (against the built `dist/` Skill, never zero placeholders), re-score the pilots, and place `10-intent/` inside `evaluation/<round>/`. Then **Cast the definition** (freeze begins here).
  4. Record Owner D17 run authorization and execute the runs (installing the Skill from `dist/` only).
  5. Cast the results as append-only new files under `runs/<YYMMDD-NN>/`, then **Closing Casting** and **Opening**.
- Each Skill evaluation remains subject to its own D17 authorization; `#363` records the proposed Dramaturg one-run-per-level extension alongside the Owner's prior decision for Playwright and Director (`#217`, comment `8071948330`).
