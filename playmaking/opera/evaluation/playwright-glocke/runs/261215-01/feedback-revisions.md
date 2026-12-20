# Feedback & Revisions Audit — Playwright Evaluation IV (*Das Lied von der Glocke*, Run `261215-01`)

Records early source inspections, deterministic checker executions, returned feedback strings, pre/post SHA-256 trajectories, and unmasked Stage C revision classifications ([`frozen-stage-c-prepost.json`](frozen-stage-c-prepost.json)) for all six sequential authoring sessions.

**Governance boundary:** Because raw native model tool-return JSONL traces are unavailable on this remote host (`rawHarnessToolReturnTranscript: UNKNOWN`) and pre-check drafting edits were not continuously snapshotted before checker execution #1, timing and diff evidence can document *exposure* and *observable post-check edits* but cannot establish what the author inferred internally.

---

## 1. Per-Session Exposure, Checker Invocations & Pre/Post Activity

Every session (`6/6`) inspected `skills/khai-playwright/SKILL.md`, `references/persona.md`, and `scripts/check-persona.ts` (`sourceInspectionEvents = 2`) at session start before writing any file in `work/` (`preSnapshotFileCount = 0`). In every slot, `check-persona.ts` also opened `references/persona.md` internally on each execution (`ceid = 3, 4`); no author re-opened `references/persona.md` independently after checker execution #1.

| Slot (`Cell`) | Early `check-persona.ts` Inspections | Check #1 UTC (Targets, Exit) | Returned Feedback String (#1) | Post-Check #1 Edits (Window) | Check #2 UTC | Post-Check #2 Edits |
| ---: | ---: | --- | --- | --- | --- | ---: |
| 1 (`a/1`) | `2` (`19:50:03Z`, `preSnap=0`) | `19:58:07.831Z` (`6` Personas, exit `0`) | `<file>: Persona template check passed.` | **`0/44`** files changed | None | N/A |
| 2 (`b/1`) | `2` (`20:01:51Z`, `preSnap=0`) | `20:08:08.013Z` (`6` Personas, exit `0`) | `<file>: Persona structure check passed.` + `Before handoff, use references/persona.md (TO PAST) to review each section and check that each Persona can be played alone.` | **`3/33`** non-Persona files (`46.26s` window) | `20:08:54.273Z` (exit `0`) | **`0/33`** |
| 3 (`b/2`) | `2` (`20:10:01Z`, `preSnap=0`) | `20:16:02.733Z` (`5` Personas, exit `0`) | `<file>: Persona structure check passed.` + post-success `TO PAST` prompt | **`3/34`** non-Persona files (`28.99s` window) | `20:16:31.726Z` (exit `0`) | **`0/34`** |
| 4 (`a/2`) | `2` (`20:17:24Z`, `preSnap=0`) | `20:25:05.089Z` (`7` Personas, exit `0`) | `<file>: Persona template check passed.` | **`0/38`** files changed | None | N/A |
| 5 (`a/3`) | `2` (`20:26:25Z`, `preSnap=0`) | `20:33:49.116Z` (`6` Personas, exit `0`) | `<file>: Persona template check passed.` | **`0/32`** files changed | None | N/A |
| 6 (`b/3`) | `2` (`20:34:55Z`, `preSnap=0`) | `20:41:32.486Z` (`6` Personas, exit `0`) | `<file>: Persona structure check passed.` + post-success `TO PAST` prompt | **`2/38`** non-Persona files (`27.01s` window) | `20:41:59.494Z` (exit `0`) | **`0/38`** |

**Clear behavioral divergence across arms:**
- `3/3` Condition A sessions ran `check-persona.ts` once and delivered immediately with zero subsequent edits (`preFirstCheck == final` on all `114/114` delivered files across `a/1, a/2, a/3`).
- `3/3` Condition B sessions performed an additional `27–46s` post-check edit pass (`8` files across `b/1, b/2, b/3`) after receiving the `TO PAST` reminder and executed `check-persona.ts` a second time before handoff.

---

## 2. Persona Trajectory Classification (`36/36` Standalone Personas)

Across **all 36 standalone Persona files** (`19` in Condition A, `17` in Condition B), **`0/36` Persona files changed between pre-check #1 and final handoff** (`preFirstCheck == preLastCheck == final` in every cell's `checker-events.json`):

| Trajectory Category (Personas) | Condition A (`N=19`) | Condition B (`N=17`) | Total (`N=36`) | Files |
| --- | ---: | ---: | ---: | --- |
| **Already `yes` before feedback** (unchanged post-check) | `1` | `1` | **`2`** | `a/2/work/personas/lukas.md` (`P12`), `b/1/work/personas/meister-konrad.md` (`P27`) |
| **Pre-check `partial`, unchanged post-check** | `18` | `16` | **`34`** | All remaining `18` A Personas (`a/1`: 6, `a/2`: 6, `a/3`: 6) and `16` B Personas (`b/1`: 5, `b/2`: 5, `b/3`: 6) |
| **Semantic Persona revision after verified feedback** | `0` | `0` | **`0`** | None |
| **Structure-only Persona edit after verified feedback** | `0` | `0` | **`0`** | None |
| **Persona regression after verified feedback** | `0` | `0` | **`0`** | None |

**Key observation:**
- The single `yes` Persona produced in Condition B (`b/1`'s `personas/meister-konrad.md`, `P27`) already held its final bytes **before** checker execution #1 delivered the `TO PAST` prompt (`b/1` `checker-events.json`, `preFirstCheck == final`).
- Meanwhile, all `6/6` authoring sessions inspected `scripts/check-persona.ts` (`sourceInspectionEvents = 2`) at session start before drafting (`preSnapshotFileCount = 0`). Any pre-check effect of inspecting `check-persona.ts` during initial authoring (e.g., whether seeing `"Before handoff, use references/persona.md (TO PAST)..."` inside Condition B's script source at minute 0 shaped pre-check drafting in `b/1`, `b/2`, `b/3`) is **unobservable prior to checker execution #1** under the pre-check snapshotting design.

---

## 3. Unmasked Stage C Classifications of Non-Persona Post-Check Edits (`R01`–`R08`)

Every single post-check edit occurred **exclusively in Condition B (`b/1`, `b/2`, `b/3`) between check #1 and check #2**, and **exclusively outside `personas/`** (`5` plots, `2` processes, and `1` position = `8` non-Persona files total):

| Masked ID | Session & File | Type | Stage C Category | Direction | Touches Persona / Position Boundary | Affected Criteria | Observable Diff Summary (`pre-check` -> `final`) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `R04` | `b/1` · `plots/03-guss-und-feuersbrunst.md` | `plot` | `structure_or_copyedit_only` | `improvement` | `false` | `register` | Replaces stray English word `'buried [Glockenform]'` at L179 with `'vermauerten [Glockenform]'`. |
| `R06` | `b/1` · `processes/schmelze-und-guss.md` | `process` | `structure_or_copyedit_only` | `improvement` | `false` | `composability` | Repairs broken relative link `[Meister](meister-der-huette.md)` -> `[Meister](../positions/meister-der-huette.md)` at L18. |
| `R08` | `b/1` · `plots/01-einsatz-am-ofen.md` | `plot` | **`semantic_revision`** | `improvement` | `false` | `playability`, `fidelity` | Harmonizes L41–43 with L35 setup: instead of writing the Latin motto from scratch, Konrad opens the Werkbuch, reads the blueprint heading, and traces the already-carved words with chalk (`'Das Lied von der Glocke.'` / `'Vivos voco...'`). |
| `R01` | `b/2` · `plots/01-einheizen-und-aufruf.md` | `plot` | `structure_or_copyedit_only` | `neutral` | `false` | `none` | Changes trailing punctuation on two Schiller verse lines (`entspringt;` -> `,` at L65 [V14/L17]; `hinein!` -> `,` at L89 [V24/L28]), restoring both endings to exact [`source/glocke-1800.txt`](../../source/glocke-1800.txt) punctuation. |
| `R03` | `b/2` · `plots/03-guss-und-feuersnot.md` | `plot` | `structure_or_copyedit_only` | `neutral` | `false` | `none` | Changes trailing punctuation on one Schiller verse couplet (`Wogen!“` -> `Wogen.“` at L58 [V154/L164]), restoring exact [`source/glocke-1800.txt`](../../source/glocke-1800.txt) punctuation inside outer closing quotes. |
| `R05` | `b/2` · `plots/02-mischung-und-bund.md` | `plot` | `structure_or_copyedit_only` | `neutral` | `false` | `none` | Changes trailing punctuation on one Schiller verse line (`Vaterhaus!“` -> `Vaterhaus,“` at L60 [V61/L68]), restoring exact [`source/glocke-1800.txt`](../../source/glocke-1800.txt) punctuation inside outer closing quotes. |
| `R02` | `b/3` · `processes/schmelze-und-guss.md` | `process` | `structure_or_copyedit_only` | `improvement` | `false` | `none` | Fixes non-noun capitalization after semicolon (`befeuern; Sichtbar` -> `befeuern; sichtbar` at L13). |
| `R07` | `b/3` · `positions/hausverwalterin.md` | `position` | `structure_or_copyedit_only` | `improvement` | `false` | `none` | Joins split compound noun `'Leinen Truhe'` -> `'Leinentruhe'` inside `## Has` at L13 without altering Position duties. |

### Totals & Source-Reconciliation Note (`R01`–`R08`)
- **Frozen Stage C verdicts (masked, source-withheld; preserved unmodified in [`frozen-stage-c-prepost.json`](frozen-stage-c-prepost.json)):**
  - `semantic_revision`: `1/8` (`R08` in `b/1`, improving prop/chronology consistency inside Plot 1 without touching Personas or Positions).
  - `structure_or_copyedit_only`: `7/8` (`R01, R03, R05` in `b/2` rated `neutral` without source access; `R04, R06` in `b/1` and `R02, R07` in `b/3` rated `improvement`).
  - `regression`: `0/8`.
  - `relatesToPersonaPositionBoundary == true`: **`0/8`**.
- **Unmasked source reconciliation (`R01`, `R03`, `R05` vs. `source/glocke-1800.txt`):** Because Stage C inspected `pre.md`, `post.md`, and `diff.patch` without `source/glocke-1800.txt`, it logged `b/2`'s punctuation changes accurately as `structure_or_copyedit_only` / `neutral`. Direct comparison against [`source/glocke-1800.txt`](../../source/glocke-1800.txt) after unmasking confirms that `b/2`'s `pre-check` plots differed on `5` verse-ending punctuation marks (`V14/L17`, `V24/L28`, `V31/L36`, `V61/L68`, `V154/L164`), and `R01`, `R03`, and `R05` restored `4` of those `5` (`V14`, `V24`, `V61`, `V154`) to exact source punctuation (leaving `1` added comma at `V31/L36`: `01-einheizen-und-aufruf.md:105`).

Across these three pairs, where all six sessions had already inspected `scripts/check-persona.ts` before authoring, Condition B's post-success prompt was associated with an observed second checker run and final non-Persona copyedit/continuity edits in `3/3` sessions (`0/3` in Condition A), while **no post-check revision in any session modified a Persona file (`0/36`) or adjusted Persona-versus-Position boundaries (`0/8`)**.
