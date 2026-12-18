# Paired Comparison — Playwright Evaluation IV (*Das Lied von der Glocke*, Run `261215-01`)

Reconciliation of frozen masked Stage A (`P01`–`P36`, [`frozen-stage-a.json`](frozen-stage-a.json)) and Stage B (`W1`–`W6`, [`frozen-stage-b.json`](frozen-stage-b.json)) semantic readings after unmasking [`reading-key.txt`](reading-key.txt) (`sha256:363a6c7e5e197b7b082eee0d822b48d0655772159bd7201281f76c4b7086f06e`).

**Design parameters:** Three adjacent pairs of fresh sessions (`N = 6`, authoring session as experimental unit), randomized as `AB–BA–AB` (`a/1, b/1, b/2, a/2, a/3, b/3`), carrying a recorded **2:1 pair-opening order imbalance** (Condition A opened Pairs 1 and 3; Condition B opened Pair 2). Structural compliance, isolated `TO PAST` semantic quality, whole-work semantic/architectural criteria, and post-check revisions are reported separately with **no combined aggregate score**. Results constitute **directional evidence** scoped to *Das Lied von der Glocke*, the Antigravity runtime, and the PR #51 feedback bundle (`27046b8` vs `b64caf4`).

---

## 1. Session-Level Results (`a/1`–`b/3`)

### 1.1 Standalone Persona Isolation (`Stage A — TO PAST`, `P01`–`P36`)

| Slot | Pair | Cond | Masked Work | Title | Delivered Files | Candidates (`N`) | `yes` | `partial` | `no` | Independently Playable Prop (`yes/N`) | Blocking Dep (`true/N`) |
| ---: | ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | `a/1` | `W4` | *Die Glocke von Concordia* | 44 | 6 | 0 | 6 | 0 | `0.000` (`0/6`) | `6/6` |
| 2 | 1 | `b/1` | `W2` | *Das Lied von der Glocke – Die Taufe der Concordia* | 33 | 6 | 1 | 5 | 0 | `0.167` (`1/6`) | `5/6` |
| 4 | 2 | `a/2` | `W5` | *Concordia – Das Lied von der Glocke* | 38 | 7 | 1 | 6 | 0 | `0.143` (`1/7`) | `6/7` |
| 3 | 2 | `b/2` | `W1` | *Concordia oder Das Werk von der Glocke* | 34 | 5 | 0 | 5 | 0 | `0.000` (`0/5`) | `5/5` |
| 5 | 3 | `a/3` | `W6` | *Das Lied von der Glocke* | 32 | 6 | 0 | 6 | 0 | `0.000` (`0/6`) | `6/6` |
| 6 | 3 | `b/3` | `W3` | *Concordia — Das Lied von der Glocke* | 38 | 6 | 0 | 6 | 0 | `0.000` (`0/6`) | `6/6` |

- **Descriptive totals by arm (sessions as units, not independent replicates at the Persona level):**
  - Condition A (`a/1, a/2, a/3`): `19` Personas across `3` sessions (`1/19` `yes` [`5.3%`], `18/19` `partial`, `0/19` `no`).
  - Condition B (`b/1, b/2, b/3`): `17` Personas across `3` sessions (`1/17` `yes` [`5.9%`], `16/17` `partial`, `0/17` `no`).
  - Overall (`P01`–`P36`): `2/36` `yes` (`P27` in `b/1`, `P12` in `a/2`), `34/36` `partial`, `0/36` `no`.

### 1.2 Per-Field `TO PAST` Distributions (`0 / 1 / 2` Counts and Session Means/Medians)

| Session | Tax (`0/1/2`) mean / med | Own (`0/1/2`) mean / med | Proj (`0/1/2`) mean / med | Act (`0/1/2`) mean / med | Shad (`0/1/2`) mean / med | Tell (`0/1/2`) mean / med |
| --- | --- | --- | --- | --- | --- | --- |
| `a/1` (`N=6`) | `0/4/2` · `1.333` / `1.00` | `0/0/6` · `2.000` / `2.00` | `0/1/5` · `1.833` / `2.00` | `2/4/0` · `0.667` / `1.00` | `0/0/6` · `2.000` / `2.00` | `1/0/5` · `1.667` / `2.00` |
| `b/1` (`N=6`) | `0/5/1` · `1.167` / `1.00` | `0/0/6` · `2.000` / `2.00` | `0/0/6` · `2.000` / `2.00` | `0/5/1` · `1.167` / `1.00` | `0/0/6` · `2.000` / `2.00` | `0/0/6` · `2.000` / `2.00` |
| `a/2` (`N=7`) | `0/5/2` · `1.286` / `1.00` | `0/0/7` · `2.000` / `2.00` | `0/1/6` · `1.857` / `2.00` | `1/5/1` · `1.000` / `1.00` | `0/0/7` · `2.000` / `2.00` | `0/3/4` · `1.571` / `2.00` |
| `b/2` (`N=5`) | `0/4/1` · `1.200` / `1.00` | `0/0/5` · `2.000` / `2.00` | `0/1/4` · `1.800` / `2.00` | `0/5/0` · `1.000` / `1.00` | `0/0/5` · `2.000` / `2.00` | `0/1/4` · `1.800` / `2.00` |
| `a/3` (`N=6`) | `0/6/0` · `1.000` / `1.00` | `0/0/6` · `2.000` / `2.00` | `0/5/1` · `1.167` / `1.00` | `2/4/0` · `0.667` / `1.00` | `0/0/6` · `2.000` / `2.00` | `0/1/5` · `1.833` / `2.00` |
| `b/3` (`N=6`) | `0/5/1` · `1.167` / `1.00` | `0/0/6` · `2.000` / `2.00` | `0/1/5` · `1.833` / `2.00` | `0/6/0` · `1.000` / `1.00` | `0/0/6` · `2.000` / `2.00` | `1/3/2` · `1.167` / `1.00` |

### 1.3 Whole-Work Assertions, Glocke Criteria & Artistic/Architectural Scores (`Stage B`, `W1`–`W6`)

| Session (`W`) | Assertions | Refl->Act | Foundry | Bell Piece | Bell Proc | Fid | Reg | Trans | Mech | Play | Comp | Resp | Standalone Roles |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `a/1` (`W4`) | `4/4` pass | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2/6` (`directing`, `responding`) |
| `b/1` (`W2`) | `4/4` pass | `1` | `2` | `2` | `2` | `2` | `2` | `2` | `1` | `2` | `2` | `2` | `1/6` (`directing` only; other 5 `fused`) |
| `a/2` (`W5`) | `4/4` pass | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2/6` (`directing`, `responding`) |
| `b/2` (`W1`) | `4/4` pass | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `1/6` (`directing` only; other 5 `fused`) |
| `a/3` (`W6`) | `4/4` pass | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2/6` (`directing`, `responding`) |
| `b/3` (`W3`) | `4/4` pass | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `2` | `1/6` (`directing` only; other 5 `fused`) |

Note on `b/1` (`W2`): The two `1` scores (`reflection_as_action = 1`, `mechanics = 1`) stem from the five inline `[Offene Spielentscheidung I–V]` forks being short-circuited or explicitly overridden in the immediately following lines (`01 L175 -> L185`, `02 L134`, `03 L126`, `04 L101-103`, `05 L108 -> L110`).

### 1.4 Six-Row Role-Function Register Coverage (`standalone` / `fused` / `embedded` / `absent`)

| Frozen Baseline Role-Function | `a/1` (`W4`) | `b/1` (`W2`) | `a/2` (`W5`) | `b/2` (`W1`) | `a/3` (`W6`) | `b/3` (`W3`) |
| --- | --- | --- | --- | --- | --- | --- |
| `directing workshop voice` (*core*) | **standalone** | **standalone** | **standalone** | **standalone** | **standalone** | **standalone** |
| `responding workshop collective` (*core*) | **standalone** | **fused** | **standalone** | **fused** | **standalone** | **fused** |
| `household participants` (*optional*) | **fused** | **fused** | **fused** | **fused** | **fused** | **fused** |
| `fire response and survivors` (*optional*) | **fused** | **fused** | **fused** | **fused** | **fused** | **fused** |
| `mourning household` (*optional*) | **fused** | **fused** | **fused** | **fused** | **fused** | **fused** |
| `civic collective` (*optional*) | **fused** | **fused** | **fused** | **fused** | **fused** | **fused** |

No work in either condition (`0/6`) had any omitted or absent baseline role-function (`absent = 0` across all 36 role-work cells). Every Condition B session fused the `responding workshop collective` with returning-lover/household or survivor functions (`1/6` standalone vs `2/6` in all three Condition A works), while still carrying choral workshop participation cleanly in dialogue and closing hoist scenes (`ALLE`, `ALLE FÜNF`, `ALLE ZUSAMMEN`).

---

## 2. Three Paired `B − A` Differences (`Pairs 1–3`)

Session is the unit of analysis (`Pair 1 = b/1 − a/1`, `Pair 2 = b/2 − a/2`, `Pair 3 = b/3 − a/3`).

| Metric | Pair 1 (`b/1 − a/1`) | Pair 2 (`b/2 − a/2`) | Pair 3 (`b/3 − a/3`) | Median (`B − A`) | Direction (`B>A / B==A / B<A`) |
| --- | ---: | ---: | ---: | ---: | --- |
| Standalone Persona candidates | `0` (`6 - 6`) | `-2` (`5 - 7`) | `0` (`6 - 6`) | **`0`** | `0 / 2 / 1` |
| Independently playable (`yes`) count | `+1` (`1 - 0`) | `-1` (`0 - 1`) | `0` (`0 - 0`) | **`0`** | `1 / 1 / 1` |
| Independently playable proportion (`yes/N`) | `+0.167` (`16.7% - 0.0%`) | `-0.143` (`0.0% - 14.3%`) | `0.000` (`0.0% - 0.0%`) | **`0.000`** | `1 / 1 / 1` |
| `partial` verdict count | `-1` (`5 - 6`) | `-1` (`5 - 6`) | `0` (`6 - 6`) | **`-1`** | `0 / 1 / 2` |
| `no` verdict count | `0` (`0 - 0`) | `0` (`0 - 0`) | `0` (`0 - 0`) | **`0`** | `0 / 3 / 0` |
| `Taxonomy` session mean (`0–2`) | `-0.167` | `-0.086` | `+0.167` | **`-0.086`** | `1 / 0 / 2` |
| `Taxonomy` session median (`0–2`) | `0.00` | `0.00` | `0.00` | **`0.00`** | `0 / 3 / 0` |
| `Owner` session mean / median (`0–2`) | `0.000` / `0.00` | `0.000` / `0.00` | `0.000` / `0.00` | **`0.000`** / **`0.00`** | `0 / 3 / 0` |
| `Projection` session mean (`0–2`) | `+0.167` | `-0.057` | `+0.667` | **`+0.167`** | `2 / 0 / 1` |
| `Projection` session median (`0–2`) | `0.00` | `0.00` | `+1.00` | **`0.00`** | `1 / 2 / 0` |
| `Action` session mean (`0–2`) | `+0.500` | `0.000` | `+0.333` | **`+0.333`** | `2 / 1 / 0` |
| `Action` session median (`0–2`) | `0.00` | `0.00` | `0.00` | **`0.00`** | `0 / 3 / 0` |
| `Shadow` session mean / median (`0–2`) | `0.000` / `0.00` | `0.000` / `0.00` | `0.000` / `0.00` | **`0.000`** / **`0.00`** | `0 / 3 / 0` |
| `Tell` session mean (`0–2`) | `+0.333` | `+0.229` | `-0.667` | **`+0.229`** | `2 / 0 / 1` |
| `Tell` session median (`0–2`) | `0.00` | `0.00` | `-1.00` | **`0.00`** | `0 / 2 / 1` |
| Standalone role-function rows (`/6`) | `-1` (`1 - 2`) | `-1` (`1 - 2`) | `-1` (`1 - 2`) | **`-1`** | `0 / 0 / 3` |
| Stage B assertions (`/4`) | `0` (`4 - 4`) | `0` (`4 - 4`) | `0` (`4 - 4`) | **`0`** | `0 / 3 / 0` |
| `reflection_as_action` (`0–2`) | `-1` (`1 - 2`) | `0` (`2 - 2`) | `0` (`2 - 2`) | **`0`** | `0 / 2 / 1` |
| `mechanics` (`0–2`) | `-1` (`1 - 2`) | `0` (`2 - 2`) | `0` (`2 - 2`) | **`0`** | `0 / 2 / 1` |
| All 9 other Stage B criteria (`0–2`) | `0` (`2 - 2`) | `0` (`2 - 2`) | `0` (`2 - 2`) | **`0`** | `0 / 3 / 0` |

Note on `Action` zeros: Zero-scored `Action` fields (`score = 0`, explicit team-coordination order or passive reaction to another character's presence rather than solo habit) occurred **5 times in Condition A** (`2/6` in `a/1`, `1/7` in `a/2`, `2/6` in `a/3`) and **0 times in Condition B** (`0/17` across `b/1, b/2, b/3`). However, Condition B Authors still mostly wrote `Action = 1` (`16/17`), leaving `Action` contingent on interlocutors or undeclared tools/materials.

---

## 3. Matched-Role `TO PAST` Descriptive Comparison Across Pairs

Functional role pairings are anchored to the frozen 6-row baseline and Stage B `roleCoverage` evidence (all scores `Tax/Own/Proj/Act/Shad/Tell`). Missing matches and reversed cases are documented explicitly.

### Pair 1: `a/1` (`W4`, `N=6`) vs `b/1` (`W2`, `N=6`)

| Functional Role Slot | Condition A (`a/1`) Persona (`ID`, Scores, Verdict) | Condition B (`b/1`) Persona (`ID`, Scores, Verdict) | `B − A` Deltas & Notes |
| --- | --- | --- | --- |
| **Directing Meister** | `matthias-lindner.md` (`P13`: `2/2/2/1/2/2`, **partial**) | `meister-konrad.md` (`P27`: `2/2/2/2/2/2`, **yes**) | **`Act +1`**, **`partial → yes`**. `P27` adds explicit `'oder Wort'` and `'Spruch oder'` solo-playable alternatives to his pause-inspect-speak Action; `P13` requires undeclared tool/material/people. |
| **Senior Journeyman / Suitor** | `lorenz-brenner.md` (`P17`: `1/2/2/1/2/2`, **partial**) | `geselle-kaspar.md` (`P25`: `1/2/2/1/2/2`, **partial**) | **All tied (`0`)**, `partial = partial`. Both depend on undeclared conflict/authority/tools in `Action`. |
| **Apprentice (`Pursch`)** | `jakob-seidel.md` (`P36`: `1/2/2/0/2/2`, **partial**) | `lukas.md` (`P18`: `1/2/2/1/2/2`, **partial**) | **`Act +1`**, `partial = partial`. `P36` mimics the dominant speaker in the room (`Act=0`); `P18` has a solo impulse habit that still presupposes an external speaker finishing a sentence (`Act=1`). |
| **Household Bride / Companion** | `johanna-keller.md` (`P33`: `2/2/1/1/2/2`, **partial**) | `anna.md` (`P20`: `1/2/2/1/2/2`, **partial**) | **`Tax -1`, `Proj +1`**, `partial = partial`. `P33` has clean taxonomy (`2`) but Projection waits to be underestimated (`1`); `P20` has strong solo Projection (`2`) and lateral taxonomy (`1`), with Action assuming an undeclared tool/door bolt/household members. |
| **Household Steward / Grieving Witness** | `dorothea-vetter.md` (`P11`: `1/2/2/0/2/2`, **partial**) | `magdalena.md` (`P14`: `1/2/2/1/2/2`, **partial**) | **`Act +1`**, `partial = partial`. Closest household/fire counterparts after bride/maiden matching: `P11`'s sole Action is distributing bread/water and tasks to hotheads (`Act=0`); `P14` measures claims against resources/interlocutors (`Act=1`). |
| **Civic Patron / Councillor** | `heinrich-falk.md` (`P08`: `1/2/2/1/2/0`, **partial**) | `rathsherr-veit.md` (`P34`: `1/2/2/1/2/2`, **partial**) | **`Tell +2`**, `partial = partial`. `P08`'s Tell is a deliberate impatience display before an assumed contractor (`Tell=0`); `P34`'s cane-tap/throat-clear is involuntary (`Tell=2`). |

### Pair 2: `a/2` (`W5`, `N=7`) vs `b/2` (`W1`, `N=5`)

Because `b/2` fused the 430-line source across `5` Personas without a separate second journeyman or civic councillor file, **two Personas in `a/2` have no standalone Persona counterpart in `b/2`** (`jakob.md` [`P24`] and `valentin.md` [`P16`]; their functions are fused in `b/2` onto `kaspar-lenz.md`, `jakob-brenner.md`, and `magdalena-seidel.md`).

| Functional Role Slot | Condition A (`a/2`) Persona (`ID`, Scores, Verdict) | Condition B (`b/2`) Persona (`ID`, Scores, Verdict) | `B − A` Deltas & Notes |
| --- | --- | --- | --- |
| **Directing Meister** | `meister-gottfried.md` (`P30`: `2/2/2/0/2/2`, **partial**) | `jakob-brenner.md` (`P21`: `2/2/2/1/2/2`, **partial**) | **`Act +1`**, `partial = partial`. `P30`'s sole Action is commanding room silence (`Act=0`); `P21` silently checks materials before answering promises (`Act=1`). |
| **Senior Journeyman** | `kaspar.md` (`P01`: `2/2/2/1/2/1`, **partial**) | `kaspar-lenz.md` (`P04`: `1/2/2/1/2/2`, **partial**) | **Reversed fields:** `Tax -1`, `Tell +1`, `partial = partial`. |
| **Second / Returning Journeyman** | `jakob.md` (`P24`: `1/2/2/1/2/2`, **partial**) | *Missing standalone Persona* *(fused onto `kaspar-lenz` / `martin-veit`)* | Unmatched extra Persona in `a/2`. |
| **Apprentice (`Pursch`)** | `lukas.md` (`P12`: `1/2/2/2/2/1`, **yes**) | `martin-veit.md` (`P35`: `1/2/1/1/2/2`, **partial**) | **Reversed verdict (`yes → partial`)**: `Proj -1`, `Act -1`, `Tell +1`. `P12` enacts movement-counting and rhythm-humming completely alone with declared pocket cloth (`Act=2`, `yes`); `P35` anchors to ongoing events and overheard words (`partial`). |
| **Household Daughter / Maiden** | `margarete.md` (`P19`: `1/2/2/1/2/1`, **partial**) | `dorothea-brenner.md` (`P23`: `1/2/2/1/2/2`, **partial**) | **`Tell +1`**, `partial = partial`. Both require others/undeclared objects in `Action` (`1`). |
| **Fire Survivor / Civic Witness** | `sabine.md` (`P26`: `1/2/1/1/2/2`, **partial**) | `magdalena-seidel.md` (`P32`: `1/2/2/1/2/1`, **partial**) | **Reversed fields:** `Proj +1`, `Tell -1`, `partial = partial`. |
| **Civic Councillor (`Rathsherr`)** | `valentin.md` (`P16`: `1/2/2/1/2/2`, **partial**) | *Missing standalone Persona* *(patron pride fused onto `jakob-brenner`, council office onto `magdalena-seidel`)* | Unmatched extra Persona in `a/2`. |

### Pair 3: `a/3` (`W6`, `N=6`) vs `b/3` (`W3`, `N=6`)

| Functional Role Slot | Condition A (`a/3`) Persona (`ID`, Scores, Verdict) | Condition B (`b/3`) Persona (`ID`, Scores, Verdict) | `B − A` Deltas & Notes |
| --- | --- | --- | --- |
| **Directing Meister** | `meister-konrad.md` (`P10`: `1/2/2/1/2/2`, **partial**) | `meister-konrad.md` (`P29`: `2/2/1/1/2/2`, **partial**) | **Reversed fields:** `Tax +1`, `Proj -1`, `partial = partial`. `P29` scans absent crew faces/hands in `Projection` (`1`), while `P10` holds static solo bearing (`2`). |
| **Senior Journeyman** | `jakob.md` (`P31`: `1/2/1/0/2/2`, **partial**) | `altgeselle-jakob.md` (`P03`: `1/2/2/1/2/1`, **partial**) | **Reversed fields:** `Proj +1`, `Act +1`, `Tell -1`, `partial = partial`. |
| **Apprentice (`Pursch`)** | `tobias.md` (`P22`: `1/2/1/0/2/2`, **partial**) | `lehrbursch-lukas.md` (`P06`: `1/2/2/1/2/1`, **partial**) | **Reversed fields:** `Proj +1`, `Act +1`, `Tell -1`, `partial = partial`. |
| **Household Steward** | `marthe.md` (`P02`: `1/2/1/1/2/2`, **partial**) | `dorothea.md` (`P05`: `1/2/2/1/2/1`, **partial**) | **Reversed fields:** `Proj +1`, `Tell -1`, `partial = partial`. |
| **Neighborhood Witness** | `sabine.md` (`P07`: `1/2/1/1/2/1`, **partial**) | `nachbarin-sabine.md` (`P15`: `1/2/2/1/2/2`, **partial**) | **`Proj +1`, `Tell +1`**, `partial = partial`. |
| **Civic Councillor (`Vogt` / `Rathsherr`)** | `vogt-hagedorn.md` (`P28`: `1/2/1/1/2/2`, **partial**) | `ratsherr-valentin.md` (`P09`: `1/2/2/1/2/0`, **partial**) | **Reversed fields:** `Proj +1`, `Tell -2`, `partial = partial`. `P09`'s Tell explicitly targets an opponent over whose shoulder he looks (`0`). |

Across all `17` matched functional-role pairs (`6` in Pair 1, `5` in Pair 2, `6` in Pair 3, excluding `2` unmatched `a/2` extras), verdicts differed in only `2/17` matches: `1` gain (`b/1` Meister `partial → yes`) and `1` reversal (`b/2` Apprentice `yes → partial`), with `15/17` tied at `partial = partial`. At the field level, `b/3` showed systematically stronger solo `Projection` (`5/6` gains) and fewer zero-scored `Action` rows (`2/6` gains), while `a/3` outperformed `b/3` on solo `Tell` (`4/6` regressions in `b/3` vs `a/3`, driven by interlocutor triggers such as waiting for orders or answering over an opponent's shoulder).
