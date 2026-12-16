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

### Traceability to Owner Definitions & `54`-Persona Empirical Findings

| Section | Disposition | Owner Alignment & Empirical Basis (`diagnosis.md`) |
| --- | --- | --- |
| **Header, YAML (`title`, `type: persona`), Headings Rule (`L1–27`)** | **Retained verbatim** | Preserves the standalone-playability and own-props rules (`L5`, `L7`), single `yaml` block, and exact six `## ` heading contract parsed by `scripts/check-persona.ts`. |
| **`## Taxonomy` (`L28–38`)** | **Retained verbatim** | `Taxonomy = 1` (`44/54`) reflected Playwright cast/role chaining rather than missing rule clarity (`L32` already requires strict parent specialization); retained unchanged per Owner direction. |
| **`## Owner` (`L40–48`)** | **Retained verbatim** | `Owner = 2` in `54/54` archived Personas; retained unchanged per Owner direction. |
| **`## Projection` (`L50–56`)** | **Updated (`3` lines → `2` lines + retained line `56`)** | Aligns with Owner definition (*"define what the Persona projects into the room for others to perceive (including speech)"*). Dropping `"the role"` and `"before anyone speaks"` stops pulling `Position` titles (`TO HOLD`) into `Projection` and gives vocal manner and verbal framing a sanctioned home in `Projection` instead of forcing them into `Action` (`12+` *Glocke* and `2` *Lenz* `partial` cases in [`diagnosis.md`](diagnosis.md#L55-L58)). Retaining `"concrete, perceptible and independent of a particular dramatic situation"` guards against fixed-scenery/bystander coupling (`15/54` `Projection = 1`). |
| **`## Action` (`L58–65`)** | **Updated (`+physical`, `+duty or`)** | Aligns with Owner definition (*"define the one deliberate physical move the Persona characteristically makes; behaviour, not duty or choreography"*). Directly blocks verbal-only moves and `Position` allocation/supervision/escort duties (`7/7` `Action = 0` cases plus `46/47` `partial` cases scoring `Action <= 1`). |
| **`## Shadow` (`L67–72`)** | **Updated (`does not know about itself`)** | Aligns with Owner definition (*"define what the Persona does not know about itself"*), preserving `54/54 = 2` clarity and singular grammatical consistency (`itself`). |
| **`## Tell` (`L74–80`)** | **Updated (`under pressure, distinct from Action`)** | Aligns with Owner definition (*"define one involuntary physical signal that emerges under pressure, distinct from Action"*), reinforcing separation from deliberate physical moves (`Tell = 0` deliberate impatience displays in `Glocke-P08, P09`; ambiguous composure in `Glocke-P19`). |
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
3. **Rationale against natural-language heuristics:** Adding German/English regex filters into `check-persona.ts` to detect absent companions or workshop props would re-introduce brittle false positives (notice `5/7` valid *Lenz*/*Glocke* Personas mention body/prop movement words or situational contrast cleanly). The semantic contract belongs in `references/persona.md` and whole-Play authoring discipline, not deterministic keyword guessing.

---

## 3. Proposal 3 — Separately Justified Optional `SKILL.md` Refinement (Decoupled Decision)

Proposal 3 concerns workflow timing in [`playmaking/opera/skills/khai-playwright/SKILL.md`](../../skills/khai-playwright/SKILL.md) (`sha256:626d92f0a7bdacde168a344bf327f225adda0443d8af252809b936e59c1c5fa6`) and is **explicitly decoupled** from Proposal 1 so the Owner can approve `references/persona.md` alone (preserving single-variable isolation for any follow-up evaluation of template wording) or approve both together.

### Independent Empirical Justification
- Under the **identical** PR #48 `references/persona.md` (`21d52f4`), standalone Persona commissioning (`PR #47`, *Faust I*) yielded **`6/9` (`66.7%`)** `yes` Personas, whereas whole-Play commissioning (`PR #50` + `PR #52`) yielded **`7/54` (`13.0%`)** `yes` Personas (`45/47` `partial` files coupled to absent interlocutors/teams; `35/47` `partial` files leaning on undeclared props, tools, or room fixtures).
- In `SKILL.md`, section **`## Build the material inventory for a whole Play`** (`L20–22`) instructs Playwrights to map theatrical material into objects and build Play and Plot files without reminding them to isolate Persona bodies/props from `Position` duties and `Piece`/`Place` objects during drafting. Solo checking appears only under **`## Deliver the work`** (`L46`: *"Before handing off new or revised Personas"*).
- In Evaluation IV (`PR #52`), once authors reached `L46` handoff with `32–44` Plot/Position/Piece/Place files already wired together, `3/3` Condition B runs edited `8` Plots/Processes/Positions after the `TO PAST` reminder — and **`0/36` Persona files (`0/17` Condition B Personas)** were revised after check #1. Adding an earlier separation cue inside `L20` directly targets this whole-Play coupling failure without changing `check-persona.ts`.

### Minimal Candidate Hunk (`SKILL.md` Line `20`, Optional / Independent)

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

> **Historical vs. Prospective Separation:** All frozen Stage A scores (`0–2`), `blockingDependency` values, and `soloJudgment` verdicts in PR #47, PR #50, and PR #52 remain **unaltered historical records** judged under the PR #48 reference (`21d52f4`). Prospective Stage A anchors below apply **only to future evaluations** conducted after adopting the Owner's revised `TO PAST` definitions; **verbal-only moves must never be accepted as `Action` in future rubrics**.

### Prospective `TO PAST` Anchor Alignment

| Dimension | Prospective `2` Anchor (Aligned with Revised `TO PAST`) | Prospective `1` Anchor | Prospective `0` Anchor | Change Relative to Historical Readings (`PR #50` / `PR #52`) |
| --- | --- | --- | --- | --- |
| **`Projection`** | Defines concrete, perceptible projection into the room (including **how speech, posture, bearing, and any declared personal props** present) enactable in an empty room without fixed scenery, furniture, or specific bystanders. | Perceptible projection partially conditioned on ambient lighting, room fixtures, or spatial relation to bystanders. | Abstract trait list or unplayable outside a specific dramatic scene/cast. | Explicitly admits spoken/vocal manner in `Projection` while continuing to penalize fixed scenery (`Lampenschein`, tables, bystander offsets). |
| **`Action`** | Defines **one deliberate physical move** revealing ordinary behaviour — free of `Position` duty (`TO HOLD`) and multi-person choreography — playable alone using only the performer's body and props defined by the Persona itself. | Deliberate physical move is present, but pairs the move with an undeclared prop/fixture, a partner reaction, or a required verbal exchange. | **Verbal-only move with no deliberate physical move**, executive/supervisory/escort `Position` duty, multi-party choreography, or involuntary mimicry/reflex. | **Tightened:** verbal-only moves (such as `Glocke-P27`'s `'oder Wort ... Spruch'`) no longer earn `Action = 2`; speech belongs in `Projection`, and `Action` requires a deliberate physical move. |
| **`Shadow`** | Clearly articulates what the Persona **does not know about itself** as a structural consequence of how it sees itself and the world. | Generic flaw, external secret only, or partially self-known trait. | Missing or indistinguishable from `Position ## Loses`. | Matches Owner wording (`does not know about itself`); continuity preserved (`54/54 = 2` historically). |
| **`Tell`** | One involuntary **physical** signal emerging under internal or external pressure, **distinct from `Action`**, completing on the performer's own body or declared personal props without another person's intervention. | Involuntary physical signal distinct from `Action`, yet gated by an undeclared external prop/fixture or another actor's intervention to conclude. | Deliberate social display, identical to or overlapping `Action`, or non-physical statement. | Explicitly rejects overlapping `Action`/`Tell` pairs (`Lenz-P07`) and deliberate displays (`Glocke-P08, P09`). |
| **`Taxonomy`, `Owner` & Empty-Room Verdict (`yes`/`partial`/`no`)** | `Taxonomy` (`0–2`) subset specialization; `Owner` (`0–2`) project responsibility; `yes` requires empty-room solo playability across `Projection`, physical `Action`, `Shadow`, and `Tell` without invented people, scenery, or undeclared props. | Same as historical scale (`partial` = coherent core blocked by `Action`/`Projection`/`Tell` dependencies or verbal-only `Action`). | Same as historical scale (`no` = structurally unplayable alone). | Preserves overall empty-room audit comparability while eliminating past verbal-only exceptions (`Glocke-P27`, `Lenz-P07`). |

---

## 5. Integrity Manifest (`@kaihacksai/kaal-foundation` SHA-256)

Computed exclusively via `@kaihacksai/kaal-foundation`:

| File | Role / Status | SHA-256 Digest |
| --- | --- | --- |
| `playmaking/opera/skills/khai-playwright/references/persona.md` | Production baseline (`21d52f4`, **unchanged**) | `165e38bf4b54cbd7dd49b4b38aa8dcef4e9f73ffd8f172afd3f33fd4c635d69b` |
| `playmaking/opera/skills/khai-playwright/SKILL.md` | Production skill (`0617434`, **unchanged**) | `626d92f0a7bdacde168a344bf327f225adda0443d8af252809b936e59c1c5fa6` |
| `playmaking/opera/skills/khai-playwright/scripts/check-persona.ts` | Condition B checker (`b64caf4`, **unchanged**) | `9bba11f3e5380ed538b7e7a98e653e62a4e185d822d392e1581f9b2862feafb3` |
| `playmaking/opera/evaluation/persona-architectural-diagnosis/diagnosis.md` | Empirical diagnosis (`N = 54` Personas) | `6142e8e2f755a8a443e785eb6f19d493efc3a362dd5aca0f1a6fe3760adc1513` |
| `playmaking/opera/evaluation/persona-architectural-diagnosis/fixtures/candidate-persona.md` | Candidate `references/persona.md` fixture | `483a07670b057e87605346a9b6411bed9c1b95862aa6ee5a0df002aa2c3a8a91` |
