# Proposed Minimal Reference Changes & Prospective Criteria (Awaiting Owner Review)

> **Governance boundary:** None of the candidate edits below have been applied to [`playmaking/opera/skills/`](../../skills/). No production files, scripts, or frozen historical evaluation records were modified. Each proposal is presented separately so the Owner can approve, reject, or decouple components independently before any production edit or further evaluation.

---

## 1. Proposal 1 — Minimal Candidate Revision to `references/persona.md`

Target file for eventual Owner adoption: [`playmaking/opera/skills/khai-playwright/references/persona.md`](../../skills/khai-playwright/references/persona.md) (baseline PR #48 `21d52f4`, `sha256:165e38bf4b54cbd7dd49b4b38aa8dcef4e9f73ffd8f172afd3f33fd4c635d69b`).

Exact staged candidate fixture: [`fixtures/candidate-persona.md`](fixtures/candidate-persona.md) (`sha256:483a07670b057e87605346a9b6411bed9c1b95862aa6ee5a0df002aa2c3a8a91`).

### Exact Candidate Diff (`references/persona.md` → `fixtures/candidate-persona.md`)

Lines `1–49` (`# Persona — TO PAST`, standalone and own-props rules, YAML front matter requirements and fenced `yaml` block, heading and economy rules, `## Taxonomy`, `## Owner`) and lines `81–94` (polarity summary and closing empty-room test) are retained **byte-for-byte**. Only lines `50–80` (`Projection`, `Action`, `Shadow`, `Tell`) change:

```diff
--- playmaking/opera/skills/khai-playwright/references/persona.md
+++ playmaking/opera/evaluation/persona-architectural-diagnosis/fixtures/candidate-persona.md
@@ -49,32 +49,31 @@
 
 ## Projection
 
-Describe what the Persona presents to the room:
-the role, the posture, and the impression others receive
-before anyone speaks.
+Define what the Persona projects into the room for others
+to perceive, including speech.
 
 Make it concrete, perceptible and independent of a particular dramatic situation.
 
 ## Action
 
-Define the one deliberate move the Persona
+Define the one deliberate physical move the Persona
 characteristically makes.
 
 The Action reveals the Persona through ordinary behaviour.
 
-Define behaviour, not choreography.
+Define behaviour, not duty or choreography.
 
 ## Shadow
 
-Define what the Persona cannot see about themselves.
+Define what the Persona does not know about itself.
 
 The Shadow is not a flaw but a consequence of how
-the Persona sees themselves and the world.
+the Persona sees itself and the world.
 
 ## Tell
 
 Define one involuntary physical signal that emerges
-when the Persona comes under pressure.
+under pressure, distinct from Action.
 
 The pressure may originate internally or externally.
```

### Traceability to Owner Definitions & `54`-Persona Empirical Observations

| Section | Disposition | Owner Alignment & Empirical Basis (`diagnosis.md`) |
| --- | --- | --- |
| **Header, YAML (`title`, `type: persona`), Headings Rule (`L1–27`)** | **Retained verbatim** | Preserves the standalone-playability and own-props rules (`L5`, `L7`), single `yaml` block, and exact six `## ` heading contract parsed by `scripts/check-persona.ts`. |
| **`## Taxonomy` (`L28–38`)** | **Retained verbatim** | `Taxonomy = 1` (`44/54`) co-occurred with Playwright cast/role chaining alongside existing subset guidance (`L32`); retained unchanged per Owner direction. |
| **`## Owner` (`L40–48`)** | **Retained verbatim** | `Owner = 2` in `54/54` archived Personas; retained unchanged per Owner direction. |
| **`## Projection` (`L50–56`)** | **Updated (`3` lines → `2` lines + retained line `56`)** | Aligns with Owner definition (*"define what the Persona projects into the room for others to perceive (including speech)"*). Removing `"the role"` and `"before anyone speaks"` avoids prompting `Position` titles (`TO HOLD`) in `Projection` and gives spoken manner and verbal framing a sanctioned home in `Projection` rather than leaving them ambiguously paired with `Action` (`10` *Glocke* and `2` *Lenz* verbal-only `Action` cases in [`diagnosis.md`](diagnosis.md#L55-L58)). Retaining `"concrete, perceptible and independent of a particular dramatic situation"` targets fixed-scenery/bystander coupling (`15/54` `Projection = 1`); whether wording alone changes isolation rates remains a prospective single-variable test hypothesis. |
| **`## Action` (`L58–65`)** | **Updated (`+physical`, `+duty or`)** | Aligns with Owner definition (*"define the one deliberate physical move the Persona characteristically makes; behaviour, not duty or choreography"*). Explicitly requires a deliberate **physical** move and excludes **duty** alongside choreography, targeting the verbal-only descriptions and `Position` allocation/supervision/escort duties observed across `7/7` `Action = 0` cases and `46/47` `partial` cases at `Action <= 1`. |
| **`## Shadow` (`L67–72`)** | **Updated (`does not know about itself`)** | Aligns with Owner definition (*"define what the Persona does not know about itself"*), preserving `54/54 = 2` clarity and singular grammatical consistency (`itself`). |
| **`## Tell` (`L74–80`)** | **Updated (`under pressure, distinct from Action`)** | Aligns with Owner definition (*"define one involuntary physical signal that emerges under pressure, distinct from Action"*), reinforcing separation from deliberate physical moves (`Tell = 0` deliberate displays in `Glocke-P08, P09`; ambiguous composure in `Glocke-P19`). |
| **Polarity Summary & Empty-Room Test (`L81–94`)** | **Retained verbatim** | Preserves solo embodiment verification equipped only with what the Persona itself defines. |

---

## 2. Proposal 2 — Retain `scripts/check-persona.ts` (`b64caf4`) Unchanged

Retain [`playmaking/opera/skills/khai-playwright/scripts/check-persona.ts`](../../skills/khai-playwright/scripts/check-persona.ts) (`b64caf4`, `sha256:9bba11f3e5380ed538b7e7a98e653e62a4e185d822d392e1581f9b2862feafb3`) **without modification**:

1. **Structural compatibility verified automatically:** `readContract()` dynamically parses the single `yaml` block and ordered level-two headings from `../references/persona.md`. Because `fixtures/candidate-persona.md` preserves those structural tokens identically, `check-persona.ts` requires zero code changes.
2. **Disposable out-of-repo verification against `fixtures/candidate-persona.md` (Node `v24.24.0`):**
   - Replaced `references/persona.md` in an isolated temporary copy of `khai-playwright` outside the repository.
   - `npm test` (`scripts/check-persona.test.ts`): **`28/28` tests passed** (`0` failures).
   - `npm run typecheck` (`tsc --noEmit --strict`): exited **`0`**.
   - `node scripts/check-persona.ts` across all `18` archived *Lenz* Personas (`9` `skill` + `9` `script`): **`18/18` passed** (`Persona structure check passed.`) and emitted the expected batch `TO PAST` reminder before deleting the temporary copy.
3. **Rationale against natural-language heuristics:** Adding German/English regex filters into `check-persona.ts` to detect absent companions or workshop props would risk brittle false positives (`5/7` valid *Lenz*/*Glocke* Personas describe body/prop movement or situational contrast cleanly). The semantic contract belongs in `references/persona.md`, not deterministic keyword guessing.

---

## 3. Deferred Workflow Option — `SKILL.md` Inventory Timing (Deferred for Single-Variable Isolation)

> **Status — Deferred per Owner Review:** [`playmaking/opera/skills/khai-playwright/SKILL.md`](../../skills/khai-playwright/SKILL.md) (`sha256:626d92f0a7bdacde168a344bf327f225adda0443d8af252809b936e59c1c5fa6`) is **retained unchanged** alongside `scripts/check-persona.ts` (`b64caf4`). Retaining `SKILL.md` unmodified preserves **single-variable isolation** around [`fixtures/candidate-persona.md`](fixtures/candidate-persona.md) so any adoption or follow-up evaluation isolates the effect of revised `references/persona.md` wording alone.

### Observational Motivation & Cross-Study Caveats (Non-Causal)
- Across studies sharing the PR #48 `references/persona.md` (`21d52f4`), standalone Persona commissioning (`PR #47`, *Faust I*) yielded **`6/9` (`66.7%`)** `yes` Personas, whereas whole-Play commissioning (`PR #50` + `PR #52`) yielded **`7/54` (`13.0%`)** `yes` Personas (`45/47` `partial` files referencing absent interlocutors/teams; `35/47` leaning on undeclared props, tools, or room fixtures), and `0/36` PR #52 Personas changed after `SKILL.md` `L46` handoff checking.
- **Cross-study qualification:** Because PR #47, PR #50, and PR #52 varied simultaneously in **source text/genre**, **commission structure and runtime conditions**, and **semantic reader assessment sessions**, these observations do **not** establish causality between `SKILL.md` workflow placement (`L20` vs. `L46`) and Persona isolation.
- The one-sentence cue below is therefore **deferred** as a documented option to revisit only if whole-Play dependency patterns persist after testing `references/persona.md` wording in isolation:

```diff
--- a/playmaking/opera/skills/khai-playwright/SKILL.md
+++ b/playmaking/opera/skills/khai-playwright/SKILL.md
@@ -17,7 +17,7 @@
 - For original work, generate the Personas, Places, Pieces, actions, situations, and other material that give the Play its possibilities.
 - For source-based work, retrieve and read the complete primary material in the agreed scope before composing. Identify the edition or version. Use the Propsmaster’s findings for source identity and prior coverage when available. Use the Dramaturg’s assessment of what the evidence supports and what can be reused. When working independently, use the sources and evidence at hand, distinguish what you inspected from indirect accounts, and surface gaps before treating the inventory as complete.
 
-Map the available theatrical material to KHAI objects, including possibilities you may leave unused. For source-based work, use the [Sourcebook](references/sourcebook.md) to connect the objects to source passages and explain the mapping. Keep added or inferred material identifiable.
+Map the available theatrical material to KHAI objects, including possibilities you may leave unused. Keep role obligations in [Positions](references/position.md) and shared props or scenery in [Pieces](references/piece.md) or [Places](references/place.md) so each [Persona](references/persona.md) remains playable alone in an empty room before building Plots. For source-based work, use the [Sourcebook](references/sourcebook.md) to connect the objects to source passages and explain the mapping. Keep added or inferred material identifiable.
 
 Build the Play and Plot files from this inventory. Make the full authored Play available to the Director with the linked objects it needs. When a Director commissions authored material or Sourcebook documentation for a Production, record the Director’s staging rationale with them and keep the documents with that work.
```

---

## 4. Proposal 4 — Prospective Stage A `TO PAST` Rubric Criteria (Preserving Historical Evidence)

> **Historical vs. Prospective Separation:** All frozen Stage A scores (`0–2`), `blockingDependency` values, and `soloJudgment` verdicts in PR #47, PR #50, and PR #52 remain **unaltered historical records** judged under the PR #48 reference (`21d52f4`). Prospective Stage A anchors below apply **only to future evaluations** conducted under the Owner's revised `TO PAST` definitions; **verbal-only moves must never be accepted as `Action` in future rubrics**.

### Prospective `TO PAST` Anchor Alignment

| Dimension | Prospective `2` Anchor (Aligned with Revised `TO PAST`) | Prospective `1` Anchor | Prospective `0` Anchor | Change Relative to Historical Readings (`PR #50` / `PR #52`) |
| --- | --- | --- | --- | --- |
| **`Projection`** | Defines concrete, perceptible projection into the room (including **how speech, posture, bearing, and any declared personal props** present) enactable in an empty room without fixed scenery, furniture, or specific bystanders. | Perceptible projection partially conditioned on ambient lighting, room fixtures, or spatial relation to bystanders. | Abstract trait list or unplayable outside a specific dramatic scene/cast. | Explicitly admits spoken/vocal manner in `Projection` while continuing to penalize fixed scenery (`Lampenschein`, tables, bystander offsets). |
| **`Action`** | Defines **one deliberate physical move** revealing ordinary behaviour — free of `Position` duty (`TO HOLD`) and multi-person choreography — playable alone using only the performer's body and props defined by the Persona itself (incidental solo humming/counting does not disqualify a self-sufficient physical move). | **Mixed physical/verbal or dependency-coupled move:** an identifiable deliberate physical move is present, **but** depends on an undeclared prop/fixture, a required co-actor response, or a disjunctive verbal fallback (`"Material oder Wort"`). | **Verbal-only move with no deliberate physical move**, executive/supervisory/escort `Position` duty, multi-party choreography, or involuntary mimicry/reflex. | **Tightened and stratified:** distinguishes **verbal-only `Action = 0`** from **mixed physical/verbal `Action = 1`** (`partial`), excluding verbal-only moves and disjunctive verbal substitutes (such as historical `Glocke-P27` `'oder Wort'`) from `Action = 2` (`yes`). |
| **`Shadow`** | Clearly articulates what the Persona **does not know about itself** as a structural consequence of how it sees itself and the world. | Generic flaw, external secret only, or partially self-known trait. | Missing or indistinguishable from `Position ## Loses`. | Matches Owner wording (`does not know about itself`); historical continuity preserved (`54/54 = 2`). |
| **`Tell`** | One involuntary **physical** signal emerging under **internal or external pressure**, **distinct from `Action`**, that a solo performer in an empty room can execute and complete on their own body or Persona-declared props without another actor's onstage intervention. | Involuntary physical signal distinct from `Action`, yet executing, orienting, or terminating the signal **requires a co-actor's intervention** (`Lenz-P01`, `Glocke-P05`) or an **undeclared external prop/fixture** (`Glocke-P01`, `Lenz-P10, P11`). | Deliberate social display (`Glocke-P08, P09`), signal identical to or overlapping `Action`, or non-physical statement. | **Distinguishes external pressure from co-actor intervention:** external stressors (`"may originate internally or externally"`) remain valid for `Tell = 2`, correcting historical over-penalization of external triggers while still gating required co-actor interventions at `<= 1`. |
| **`Taxonomy`, `Owner` & Empty-Room Verdict (`yes`/`partial`/`no`)** | `Taxonomy` (`0–2`) subset specialization; `Owner` (`0–2`) project responsibility; `yes` requires empty-room solo playability across `Projection`, physical `Action`, `Shadow`, and `Tell` without invented people, scenery, or undeclared props. | Same as historical scale (`partial` = coherent core blocked by `Action`/`Projection`/`Tell` dependencies, including `Action = 1` mixed moves). | Same as historical scale (`no` = structurally unplayable alone). | Preserves overall empty-room audit comparability while eliminating past verbal-only or blended exceptions (`Glocke-P27`, `Lenz-P07`). |

### Normative Distinctions for Prospective Scoring (`Action` & `Tell`)

1. **Verbal-Only `Action` (`0`) vs. Mixed Physical/Verbal `Action` (`1` vs. `2`):**
   - **Verbal-only (`Action = 0`, `blockingDependency: true`):** `## Action` describes only spoken framing, counter-questions, moral arguments, contracts, or silent waiting (`Lenz-P04, P18`; `Glocke-P04, P06, P07, P08, P09, P15, P16, P28, P32, P34`), or delegates `Position` duties/choreography (`7/7` historical `Action = 0`), with no deliberate physical move. Speech belongs in `Projection`; obligations belong in `Position`.
   - **Mixed physical/verbal (`Action = 1`, `blockingDependency: true` → `partial`):** `## Action` pairs an identifiable deliberate physical move with (a) an explicit disjunctive verbal substitute bypassing an unplayable/undeclared physical branch (e.g., `Glocke-P27`'s `"prüft Material oder Wort ... Spruch oder Befehl"`), or (b) an undeclared prop/fixture or required interlocutor/recipient reaction (`Glocke-P01, P05, P10, P13, P14, P21, P23`; `Lenz-P09, P10, P11`).
   - **Complete solo physical move (`Action = 2`, eligible for `yes`):** `## Action` defines one deliberate physical move playable alone with only the performer's body and Persona-declared props. Accompanying solo vocalization (e.g., humming/counting while performing self-sufficient manual work as in `Lenz-P12` and `Glocke-P12`) does not penalize `Action = 2` so long as speech never substitutes for the physical move and no partner is required, though characteristic speech belongs in `Projection`.
2. **External Pressure (`Tell = 2` Eligible) vs. Required Co-Actor Intervention (`Tell = 1`, `blockingDependency: true`; `0` if Deliberate):**
   - **External pressure (`Tell = 2` eligible):** Naming an external load or trigger condition (e.g., contradiction, rebuke, time pressure, danger, or scrutiny) is consistent with `"The pressure may originate internally or externally"` and does **not** reduce `Tell` below `2` when an unaided solo actor can imagine that pressure in an empty room and complete the involuntary physical signal on their own body or Persona-declared props (`Glocke-P06` shin-tap with declared `Schürhaken`/`Knöchel` under reprimand or contradiction; `Glocke-P07` wrist-wrap under threat with declared shawl; `Glocke-P32` lip-press/chin-prop before answering euphemism).
   - **Required co-actor intervention (`Tell = 1` or `0`):** Penalize `Tell` to `1` (`blockingDependency: true`) only when performing or ending the physical signal itself depends on another person's onstage intervention (e.g., `Lenz-P01` calmed only by another's applied leaf/touch; `Glocke-P05` keeping apron hem wrapped until completing a reply) or an undeclared prop/fixture (`Glocke-P01` `das nächste Eisen`; `Lenz-P10, P11` `Tür`), and `0` if deliberate (`Glocke-P08, P09`).

---

## 5. Integrity Manifest (`@kaihacksai/kaal-foundation` SHA-256)

Computed exclusively via `@kaihacksai/kaal-foundation`:

| File | Role / Status | SHA-256 Digest |
| --- | --- | --- |
| `playmaking/opera/skills/khai-playwright/references/persona.md` | Production baseline (`21d52f4` / `3ecc0ae8`, **unchanged**) | `165e38bf4b54cbd7dd49b4b38aa8dcef4e9f73ffd8f172afd3f33fd4c635d69b` |
| `playmaking/opera/skills/khai-playwright/SKILL.md` | Production skill (`3ecc0ae8`, **deferred / unchanged**) | `626d92f0a7bdacde168a344bf327f225adda0443d8af252809b936e59c1c5fa6` |
| `playmaking/opera/skills/khai-playwright/scripts/check-persona.ts` | Condition B checker (`b64caf4` / `3ecc0ae8`, **unchanged**) | `9bba11f3e5380ed538b7e7a98e653e62a4e185d822d392e1581f9b2862feafb3` |
| `playmaking/opera/evaluation/persona-architectural-diagnosis/diagnosis.md` | Empirical diagnosis (`N = 54` Personas) | `2eb58d7ee11b2670da277eee2174ca8b2d1819b0d3f56a0f511819675cdb3174` |
| `playmaking/opera/evaluation/persona-architectural-diagnosis/fixtures/candidate-persona.md` | Candidate `references/persona.md` fixture (**unchanged**) | `483a07670b057e87605346a9b6411bed9c1b95862aa6ee5a0df002aa2c3a8a91` |
