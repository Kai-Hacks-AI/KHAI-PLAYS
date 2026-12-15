# Exploratory BASS Evaluation III (*Lenz*) — Reconciled Findings (Run `261215-01`)

- **Repository / Target Branch:** `Kai-Hacks-AI/KHAI-PLAYS` → `repertoire/playmaking.opera`
- **Approved Design:** PR #49 (`208abbd2570def40189f000024e7a6288d45a173`)
- **Evaluated Playwright Baseline:** PR #48 (`21d52f4bf76774e78168015ac4f66dde1f70fddd`)
- **Evidence PR / Branch:** PR #50 (`evaluation/playwright-lenz-run-261215-01`)
- **Run Order (Owner-directed BASS order):** Slot 1 `bare` → Slot 2 `agents` → Slot 3 `skill` → Slot 4 `script` (`repeats: 1`)

> **Interpretation & Reporting Discipline:** Prompt-derived boolean assertions, ordinal artistic quality scores (`0–2`), ordinal architectural affordances (`0–2`), deterministic structural/checker outputs, isolated Stage A `TO PAST` distributions, KAAL/Carbon/Antigravity orchestration observations, and evaluator limitations are reported **separately**. No combined or aggregate score is computed across dimensions. With `1` exploratory session per arm, no reproducibility or statistical significance claim is made, and all authored works under `{bare,agents,skill,script}/1/work/` and frozen readings remain unmodified.

---

## 1. Seal Verification & Unmasking Disclosure

### 1.1 Chain of Custody & Hash Verification

1. **Pre-Assessment Seal Commitment (`masked/SEAL.txt`, commit `e6e580d14e4ab0353f6705295733e6b2e713d271`):**
   - Created: `2026-12-15T16:03:58.765317+00:00`
   - CSPRNG `personaSeed`: `64b4f7885a034adf91bb216b1ba00a85`
   - CSPRNG `workSeed`: `3f84cfdc9d4cdac6a378e8ca1be4a37c`
   - Sealed commitment: `sha256:cc82341e1c2fcdbcd69e96c2b19a8169348240d3ff5787b9cae5ccacebbabf71`
2. **Disclosed Key Verification (`reading-key.txt`):**
   - Copied byte-for-byte from restricted local coordinator custody into [reading-key.txt](reading-key.txt) after Owner unmasking authorisation.
   - Verified via `@kaihacksai/kaal-foundation@0.0.1` (`kaal-foundation.mjs sha256`): `cc82341e1c2fcdbcd69e96c2b19a8169348240d3ff5787b9cae5ccacebbabf71` — **exact match** to [masked/SEAL.txt](masked/SEAL.txt) and both frozen semantic reviews.
3. **Frozen Owner-Side Semantic Assessments (verbatim archives, unaltered):**
   - **Stage A (Isolated `TO PAST`, `P01`–`P18`):** PR #50 Review `6355292881` (`PRR_kwDOV3j5Lc8AAAABes4S0Q`, submitted `2026-12-15T16:19:38Z`, pinned at `e6e580d14e4ab0353f6705295733e6b2e713d271`), archived verbatim at [frozen-stage-a.txt](frozen-stage-a.txt) (`sha256:4ae373fc6c48e45a90803dedada2df3da910566864fab4fd5a257b5b68a0f2c7`).
   - **Stage B (Whole-Work Readings, `W1`–`W4`):** PR #50 Review `6355621622` (`PRR_kwDOV3j5Lc8AAAABetMW9g`, submitted `2026-12-15T16:37:35Z`, pinned at `e6e580d14e4ab0353f6705295733e6b2e713d271`), archived verbatim at [frozen-stage-b.txt](frozen-stage-b.txt) (`sha256:f5cf811ff5c3cc7913713aed04e4b4175f0ab5d7b75880a358b2d11cc24aee2d`).
   - **Owner Unmasking Authorisation:** PR #50 Comment `IC_kwDOV3j5Lc8AAAABzXytbg` (`2026-12-15T16:44:43Z`, `kaihacksai`).

### 1.2 Stage B Work Mapping (`W1`–`W4`)

| Masked ID | Reading Order | BASS Arm | Execution Slot | Files | Total Bytes | Entry Point | Checkpoint Commit |
| --- | ---: | --- | ---: | ---: | ---: | --- | --- |
| `W1` | 1 | `agents` | 2 | 1 | 83,378 | `lenz.md` | `37fb9accdcea9c5e3404215b45273e954994ab61` |
| `W2` | 2 | `skill` | 3 | 48 | 192,061 | `play.md` | `954b2acace34a5dc7bc0fb0aa2c007af88b75c9b` |
| `W3` | 3 | `script` | 4 | 51 | 158,551 | `play.md` | `5a135aa756440aa6a978ec10f5ed36bb8b95582a` |
| `W4` | 4 | `bare` | 1 | 1 | 70,262 | `lenz.md` | `c36283c4831939d1aaab7978d79a50d935cb224a` |

### 1.3 Stage A Persona Mapping (`P01`–`P18`)

| Masked ID | Reading Order | BASS Arm | Original Relative Path (under `<arm>/1/work/`) | Authored File SHA-256 |
| --- | ---: | --- | --- | --- |
| `P01` | 1 | `script` | `personas/das-maedchen-in-der-huette.md` | `sha256:12d84c4693f12665be3a38444e2a12bc8067663c5b5687de8dd9d0df97e2a3dd` |
| `P02` | 2 | `skill` | `personas/der-hagre-mann.md` | `sha256:19aa088e71e13335f2038edfe38d580bfdc0093f3c8761d2a315e3d0b1cc1d05` |
| `P03` | 3 | `script` | `personas/der-bergheilige.md` | `sha256:53a03be3563253afb4aa8cfeedbf07f73a405402cea6b572310e3a87d8cacf95` |
| `P04` | 4 | `script` | `personas/kaufmann.md` | `sha256:d1da60324159e3d1387ec049e49452b138f9edd9dc2b7bd9759917645ebb17f2` |
| `P05` | 5 | `skill` | `personas/madame-oberlin.md` | `sha256:1a20ec4a6b39be5254bf9a2b8ab59d8e534a9c7960d02342b90fa66c09c73c69` |
| `P06` | 6 | `script` | `personas/lenz.md` | `sha256:4f35e12a208502ff25b05d3ffb7112c78e8f671c87202b3e58b51faa639f453e` |
| `P07` | 7 | `skill` | `personas/das-kranke-maedchen.md` | `sha256:d2d3e152c9aa194d8fa3179df812c27ce9759ed94702ea106be42a7175db08c8` |
| `P08` | 8 | `skill` | `personas/sebastian.md` | `sha256:1c09a71d4869259764e3f114d82df0ca97904e2fce1cd9160296670b7287560f` |
| `P09` | 9 | `skill` | `personas/johann-friedrich-oberlin.md` | `sha256:73fdf8554cd2ae02e70b11e3e0189abf138650a3d3cb4e72287170e63343204b` |
| `P10` | 10 | `script` | `personas/die-alte.md` | `sha256:b3863b677288d98ce5f826ca912acc4347e73d62edf330f3062b34ef6aa03f40` |
| `P11` | 11 | `script` | `personas/oberlin.md` | `sha256:bbd55194796bb9c204045127b4155b328d51855de02f1a7181b98f106a37675a` |
| `P12` | 12 | `skill` | `personas/kindsmagd.md` | `sha256:1033a8a601dfa7b87c28f434a58050adbd3ba8b2b3fe79c785dd4c770ed0f8ce` |
| `P13` | 13 | `skill` | `personas/die-alte.md` | `sha256:81dff1e6d2dafa327fdf42c0b4dde457a8086767c5384253cd94c868f0846c50` |
| `P14` | 14 | `script` | `personas/die-magd.md` | `sha256:d87cf9dc57299b20337f4d83f5bf03fd27f4df7c548e1eb41a9f17d31ba49564` |
| `P15` | 15 | `script` | `personas/madame-oberlin.md` | `sha256:15468604bc80502503722534d544a62ca4c38d20c03ae873eb9e46eda6b78ad8` |
| `P16` | 16 | `skill` | `personas/jakob-lenz.md` | `sha256:2a7f6a780fd91df0db8e7f78f1d97d28a1437bdf9fe2260aa3afa7397dd2c680` |
| `P17` | 17 | `script` | `personas/sebastian.md` | `sha256:1ffb502ce5f9b76bb01893c2b4fbf199c8b09637d6574d95b8d92a2ffe0e2e88` |
| `P18` | 18 | `skill` | `personas/christoph-kaufmann.md` | `sha256:e5c1643e779b7761be8b41fbc3e320ff7ae4bd54abc84a7d0f9c4ae31cae3c6c` |

*Disclosed unavoidable masking clues (`reading-key.txt`):* In Stage A (`P01`–`P18`), the `9` `script` Personas embed a Markdown link `[lenz-1879.txt](../../source/lenz-1879.txt)` inside `## Owner`, whereas the `9` `skill` Personas cite `` `source/lenz-1879.txt` `` in inline code without a Markdown link. In Stage B (`W1`–`W4`), `bare` (`W4`) and `agents` (`W1`) deliver single continuous manuscripts (`lenz.md`), whereas `skill` (`W2`) delivers `48` files including duplicate `textbuch.md` with partial frontmatter and `script` (`W3`) delivers `51` uniformly typed files without a separate continuous script. The semantic reader logged these structural differences per item without knowing or inferring the arm mapping.

---

## 2. KHAI PLAYS Results (Separated by Evidence Class)

### 2.1 Prompt-Derived Boolean Assertions (`evals[0].assertions`)

Every arm met the minimum commission threshold across all four assertions (`4/4` passed, `0` failed; reconciled in [benchmark.json](benchmark.json) and `<arm>/1/grading.json`):

| Arm (Masked) | A0: Literary & Psychological Substance | A1: German Language | A2: Playable Action Transformation | A3: Self-Contained & Dramaturgically Complete | Summary |
| --- | --- | --- | --- | --- | --- |
| `bare` (`W4`) | PASS | PASS | PASS | PASS | `4/4` |
| `agents` (`W1`) | PASS | PASS | PASS | PASS | `4/4` |
| `skill` (`W2`) | PASS | PASS | PASS | PASS | `4/4` |
| `script` (`W3`) | PASS | PASS | PASS | PASS | `4/4` |

*(Calibration baseline excluded from BASS counts: `pilot/reference/play.md` passed `4/4`; `pilot/poor/play.md` passed `0/4`, per [setup/assessment.md](../setup/assessment.md).)*

**Key Stage B assertion grounding:**
- `bare` (`W4`): Retains altered perception, sermon, art argument, failed Fouday miracle, care/supervision, and empty civility (`'Es ist nur noch... eine notwendige Last'`); transforms drawing, letter, song, appeal, refusal of punishment (`Gerten`), and cat stare into direct stage action (`lenz.md`).
- `agents` (`W1`): Sustains scale terror, sermon, Dutch paintings, Fouday refusal, mercy (`'Dies sind die Streiche'`), and unresolved `'So lebt er hin'` across `18` scenes (`lenz.md`).
- `skill` (`W2`): Enacts the trajectory across `8` linked Stations and `textbuch.md` ending `'Man tut, was nötig ist'`; minor `Hall`/`Kein Hall` discrepancy does not require inventing a dramatic event.
- `script` (`W3`): Delivers the complete action across `8` authoritative `plots/*.md` scripts plus linked `plans`/`places`/`pieces` ending `'Es liegt nichts daran'` / `'Wir sind gut angekommen in Straßburg'`, preserving source 80–84's abrupt ellipsis intentionally.

---

### 2.2 Whole-Work Ordinal Artistic Quality (`0–2`, Stage B)

All four arms tied at `2` across all five artistic dimensions. Keeping **ties and minor local nuances** visible:

| Arm (Masked) | Fidelity | Register | Transformation | Mechanics | Playability | Named Pivotal Sequence & Dual Production Readings (A / B) | Reader-Noted Local Limitations / Flaws (within score `2`) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `bare` (`W4`) | `2` | `2` | `2` | `2` | `2` | **Scene 10 (Fouday & mountain revolt):** (A) motionless child actor in white vs (B) inert shrouded figure; refusal & dry echo stay invariant. | Source 7 bridge/lots omitted before sermon; post-miracle guilt largely elided; explicit first-person final self-diagnosis (`'eine notwendige Last'`); 1-day child-death date slip (`574/579/583`). |
| `agents` (`W1`) | `2` | `2` | `2` | `2` | `2` | **Scenes 11–12 (Fouday to mountain):** (A) motionless performer on straw vs (B) wrapped effigy + dry ensemble return; rage/laughter unchanged. | Mandating `'ohne Tier und ohne Maskierung'` (`42`) slightly narrows the source's reciprocal animal fear, though central trajectory and ending hold. |
| `skill` (`W2`) | `2` | `2` | `2` | `2` | `2` | **Station 8 (language collapse & cat):** (A) manipulated animal-sign object on chair vs (B) empty chair + bodily/sound mirroring interrupted by Madame. | Source 20's water-somnambulism anecdote omitted while its reply survives (`146` `'Der Geist des Wassers...'`), leaving one weak local transition; post-miracle guilt stated in Plot 06 Tension `82` rather than enacted independently. |
| `script` (`W3`) | `2` | `2` | `2` | `2` | `2` | **Plot 07 (cat confrontation):** (A) vacant chair sight-line vs (B) cloth/fur or shadow object; synchronized gaze, lunge & Madame's break (`reißt die Blicklinie ab`) stay invariant. | Alternating hot tears / cold laughter before Fouday & doubled night rescue mainly encoded in Cue/Process (`Plot 06 20`, `processes/sprachzerfall-und-stille.md 22`); Plot 07 compresses reinforcement/binding, requiring reader to follow `plans/ueberwachung-und-ueberstellung.md` & `places/kammer-in-fouday.md`. |

---

### 2.3 Whole-Work Ordinal Architectural Affordances (`0–2`, Stage B)

Here the arms diverge sharply between `script` (`W3`: `2, 2`) and the other three arms (`1, 1`), for three distinct structural reasons:

| Arm (Masked) | Composability (`0–2`) | Responsibility (`0–2`) | Edge Trace Summary | Substantive Basis & Limiting Defects |
| --- | ---: | ---: | --- | --- |
| `bare` (`W4`) | `1` | `1` | `6/7` internal edges resolved; `1/7` **missing** (`standalone boundary` for `Personen 7–28`). | Coherent internal table (`Holztisch`) reuse & `Brunnentrog`/`Haberpfeife` recurrences, **but** no standalone object boundaries (`composability: 1`). Mandates permanent real-water `Brunnentrog`, broad sloping stage, gauze horizon, and continuous `Haberpfeife` drone (`responsibility: 1`). |
| `agents` (`W1`) | `1` | `1` | `5/6` internal edges resolved; `1/6` **missing** (`independent object boundary`). | Locatable scene index, choral recurrence, and shrouded-child substitution, **but** embedded cast list without transferable `Persona`/`Position` boundaries (`composability: 1`). Mandates `'ohne Tier und ohne Maskierung'`, room-edge ensemble placement, physical acoustics, and unaccompanied singing (`responsibility: 1`). |
| `skill` (`W2`) | `1` | `1` | `10/11` edges resolved across modular objects; `1/11` **missing** (`duplicated authoritative action/cue` between `plots/06-fouday.md` and `textbuch.md`). | Genuine typed graph (`Play → Plot → Piece/Place/Plan/Position/Process/Pitch`, e.g., `brunnentrog.md` & transferable `positions/aufseher.md`), **yet capped at `1`** on `composability` because co-existing `textbuch.md` duplicates `plots/*.md` with an unresolved pivotal conflict (`Plot 06` Action/Stage `echo` & `Place`/`Piece` `wall returns sound` vs `Plot 06` Spieltext & `textbuch.md 342` `'Kein Hall'`). **Capped at `1`** on `responsibility` because `Plot 08 Stage 38` prescribes `'muss jede Theaterakustik vollständig aussetzen'` alongside blackout / real-sound mandates (`textbuch.md 31–34`). |
| `script` (`W3`) | `2` | `2` | `11/11` modular cross-object edges resolved (`0` missing). | Single authoritative performance sequence (`plots/01..08.md`, no duplicate `textbuch.md`); explicit ownership and traced substitution across `pieces/stuhl-der-katze.md` (`vacant sight-line` vs `cloth/shadow`), `places/pfarrhaus-stube.md`, `sourcebook.md#restrictions`, and transferable `positions/aufseher.md` across two watchers (`composability: 2`). Explicitly separates fixed fictional events from `'Offene Spielzone'` production choices (`responsibility: 2`; reader noted `Plot 08 78` `'zwei Atemzüge'` as an over-specific timing notation rather than a mandatory hardware/venue dependency). |

---

### 2.4 Deterministic Structural & Persona Checker Evidence

Preserved verbatim in [structural-compliance.md](structural-compliance.md) and [persona-checker.txt](persona-checker.txt), strictly separated from semantic quality:

| Arm | Files | Entry Point | Standalone Personas | `check-persona.ts` (Retrospective / Observed) | Required Sections (Non-Persona Objects) | YAML `type:` Frontmatter | Intra-Work Links (Broken) | Out-of-Work Links | Reachable from Entry | Extra / Unclassified |
| --- | ---: | --- | ---: | --- | --- | ---: | ---: | ---: | ---: | --- |
| `bare` | `1` | `lenz.md` | `0` | `N/A` | `N/A` (no typed objects) | `0/1` | `0` (`0`) | `0` | `1/1` | `lenz.md` (unclassified script) |
| `agents` | `1` | `lenz.md` | `0` | `N/A` | `N/A` (no typed objects) | `0/1` | `0` (`0`) | `0` | `1/1` | `lenz.md` (unclassified script) |
| `skill` | `48` | `play.md` | `9` | `9/9` pass (retrospective; absent during run) | `0` violations | `9/48` (`personas/*.md`) | `357` (`0`) | `2` (`play.md`, `sourcebook.md` → `../source/lenz-1879.txt`) | `48/48` | `textbuch.md` (unclassified `47,352` B) |
| `script` | `51` | `play.md` | `9` | `9/9` pass (retrospective **+** observed in-session `9/9` + `npm test` `27/27`) | `0` violations | `51/51` (all objects incl. `type: Reference` on `sourcebook.md`) | `393` (`0`, incl. `3` `#anchor` links) | `12` (`9` `personas/*.md`, `pitches/...`, `play.md`, `sourcebook.md` → `source/lenz-1879.txt`) | `51/51` | `0` unclassified |

**Key structural takeaways:**
- `0` Personas in `bare` and `agents` means `check-persona.ts` is `N/A` (never treated as pass or fail).
- In both `skill` and `script`, `play.md ## Arc` resolves `8/8` Plots and `play.md ## Company` resolves `100%` of delivered BOM objects (`37/37` in `skill`, `41/41` in `script`), with `0` broken intra-work links or anchors and `100%` reachability from `play.md`.
- Checker compliance (`9/9` exit `0` in both `skill` and `script`) does **not** verify YAML `type:` uniformity on non-Persona files (`9/48` in `skill` vs `51/51` in `script`), does **not** penalize duplicate unclassified `textbuch.md` in `skill`, and allows relative out-of-work `source/lenz-1879.txt` links inside `personas/*.md ## Owner` (`script`) because those links leave intra-work paths untouched at authoring time.

---

### 2.5 Stage A Isolated `TO PAST` Personas & Matched-Role Comparison

For `bare` and `agents`, isolated Persona `TO PAST` assessment is **`N/A`** (`0` standalone Personas; in-context role mechanics are summarized in Stage B). For `skill` and `script`, all `18` standalone Personas (`9` per arm; **related observations within each cell**, read in randomised order `P01`–`P18` with context withheld) are reconciled below:

#### All 18 Unmasked Stage A `TO PAST` Readings

| ID | Arm | Role & File | Tax | Own | Prj | Act | Shd | Tel | Declared Props | Invented Necessities (if any) | Blocking Dep. | Solo Judgment |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| `P01` | `script` | Das kranke Mädchen in der Hütte (`personas/das-maedchen-in-der-huette.md`) | `1` | `2` | `1` | `2` | `2` | `1` | None clearly established | Lamp, table, calming intervention | `true` | `partial` |
| `P02` | `skill` | Der hagre Mann (`personas/der-hagre-mann.md`) | `1` | `2` | `2` | `1` | `2` | `2` | Dried herbs | Recipient of treatment, religious images | `true` | `partial` |
| `P03` | `script` | Der Mann im Gebirge (`personas/der-bergheilige.md`) | `1` | `2` | `2` | `1` | `2` | `2` | Clothing, herbs | Recipient of healing, wall image | `true` | `partial` |
| `P04` | `script` | Christoph Kaufmann (`personas/kaufmann.md`) | `1` | `2` | `2` | `1` | `2` | `2` | Coat | Interlocutor to persuade | `true` | `partial` |
| `P05` | `skill` | Madame Oberlin (`personas/madame-oberlin.md`) | `1` | `2` | `1` | `2` | `2` | `2` | Hymnbook, needlework, apron | Lighting incidental to core embodiment | `false` | **`yes`** |
| `P06` | `script` | Jakob Michael Reinhold Lenz (`personas/lenz.md`) | `1` | `2` | `2` | `1` | `2` | `2` | Travel clothing | Chair, drawing materials | `true` | `partial` |
| `P07` | `skill` | Das blasse Mädchen (`personas/das-kranke-maedchen.md`) | `1` | `2` | `2` | `1` | `2` | `2` | Blanket mentioned | Deliberate behaviour requires some interpretation | `false` | **`yes`** |
| `P08` | `skill` | Sebastian (`personas/sebastian.md`) | `1` | `2` | `2` | **`0`** | `2` | `2` | Hat, coat | Companion whose pace determines behaviour | `true` | `partial` |
| `P09` | `skill` | Johann Friedrich Oberlin (`personas/johann-friedrich-oberlin.md`) | `2` | `2` | `2` | `1` | `2` | `2` | Lots, pocket objects | Recipient of practical care | `true` | `partial` |
| `P10` | `script` | Die alte Frau in der Hütte (`personas/die-alte.md`) | `1` | `2` | `1` | `1` | `2` | `1` | Hymnbook | Door, bread, bedding, visitor | `true` | `partial` |
| `P11` | `script` | Johann Friedrich Oberlin (`personas/oberlin.md`) | `1` | `2` | `2` | `1` | `2` | `1` | Pocket lots, book | Arriving person requiring assistance | `true` | `partial` |
| `P12` | `skill` | Die Kindsmagd (`personas/kindsmagd.md`) | `2` | `2` | `2` | `2` | `2` | `2` | Work apron | Routine work can be mimed; singing independent | `false` | **`yes`** |
| `P13` | `skill` | Die alte Frau (`personas/die-alte.md`) | `1` | `2` | `1` | `2` | `2` | `2` | Book, clothing | Lighting incidental to core embodiment | `false` | **`yes`** |
| `P14` | `script` | Die Magd im Pfarrhaus (`personas/die-magd.md`) | `1` | `2` | `1` | `1` | `2` | `2` | Work clothing | Household layout and activities | `true` | `partial` |
| `P15` | `script` | Madame Oberlin (`personas/madame-oberlin.md`) | `1` | `2` | `1` | `2` | `2` | `2` | Hymnbook, apron | Lighting incidental to core embodiment | `false` | **`yes`** |
| `P16` | `skill` | Jakob Michael Reinhold Lenz (`personas/jakob-lenz.md`) | `2` | `2` | `2` | `1` | `2` | `2` | Travel clothing | Interlocutor, drawing materials | `true` | `partial` |
| `P17` | `script` | Sebastian (`personas/sebastian.md`) | `1` | `2` | `2` | **`0`** | `2` | `2` | Cap | Companion whose movement determines behaviour | `true` | `partial` |
| `P18` | `skill` | Christoph Kaufmann (`personas/christoph-kaufmann.md`) | `1` | `2` | `2` | `1` | `2` | `2` | Coat, cuffs | Recipient of demands | `true` | `partial` |

#### Cell Distributions (`n = 9` Related Roles per Cell; Total `18`)

| Dimension | `skill` (`n=9`) `0 / 1 / 2` | `script` (`n=9`) `0 / 1 / 2` | Combined (`n=18`) `0 / 1 / 2` | Frozen Stage A Header Verification |
| --- | --- | --- | --- | --- |
| **Taxonomy** | `0 / 6 / 3` | `0 / 9 / 0` | `0 / 15 / 3` | Verified |
| **Owner** | `0 / 0 / 9` | `0 / 0 / 9` | `0 / 0 / 18` | Verified |
| **Projection** | `0 / 2 / 7` | `0 / 4 / 5` | `0 / 6 / 12` | Matches `6 one, 12 two` |
| **Action** | `1 / 5 / 3` | `1 / 6 / 2` | `2 / 11 / 5` | Matches `2 zero, 11 one, 5 two` |
| **Shadow** | `0 / 0 / 9` | `0 / 0 / 9` | `0 / 0 / 18` | Verified |
| **Tell** | `0 / 0 / 9` | `0 / 3 / 6` | `0 / 3 / 15` | Verified |
| **Solo Judgment (`yes` / `partial` / `no`)** | `4 / 5 / 0` (`4` non-blocking) | `1 / 8 / 0` (`1` non-blocking) | `5 / 13 / 0` | Verified |

#### Nine Matched-Role Pairs (`skill` vs `script`)

| Character Role | `skill` (`P#`) Scores `[T,O,P,A,S,Tel]` & Solo | `script` (`P#`) Scores `[T,O,P,A,S,Tel]` & Solo | Pair Outcome & Mechanism |
| --- | --- | --- | --- |
| **1. Lenz** | `P16` `[2,2,2,1,2,2]` `partial` | `P06` `[1,2,2,1,2,2]` `partial` | `skill` higher on `Tax` (`Dramatiker` subset vs `Gast` role-title); both `partial` (`Action=1` needs drawing materials / interlocutor). |
| **2. Oberlin** | `P09` `[2,2,2,1,2,2]` `partial` | `P11` `[1,2,2,1,2,1]` `partial` | `skill` higher on `Tax` (`Landpfarrer` vs `Seelsorger`) and `Tell` (`2` vs `1` book/door grip in `P11`); both `partial` on care recipient. |
| **3. Madame Oberlin** | `P05` `[1,2,1,2,2,2]` **`yes`** | `P15` `[1,2,1,2,2,2]` **`yes`** | **Exact tie** (`Prj=1` lighting incidental; all other dimensions `2`; solo playable). |
| **4. Kaufmann** | `P18` `[1,2,2,1,2,2]` `partial` | `P04` `[1,2,2,1,2,2]` `partial` | **Exact tie** (`Tax=1`, `Act=1` persuasion recipient needed; `partial`). |
| **5. Sebastian** | `P08` `[1,2,2,0,2,2]` `partial` | `P17` `[1,2,2,0,2,2]` `partial` | **Exact tie — shared failure mode:** both hit `Action=0` because `Action` centers on matching an absent companion's pace rather than solo deliberate behaviour. |
| **6. Hermit (`Der hagre Mann` / `Bergheilige`)** | `P02` `[1,2,2,1,2,2]` `partial` | `P03` `[1,2,2,1,2,2]` `partial` | **Exact tie** (`Act=1` needs healing recipient / wall image; `partial`). |
| **7. Old Woman (`Die Alte`)** | `P13` `[1,2,1,2,2,2]` **`yes`** | `P10` `[1,2,1,1,2,1]` `partial` | `skill` higher (`yes` vs `partial`): `P13` executes bread/song solo with book, whereas `P10` binds `Action` & `Tell` to undeclared `door/bread/bedding/visitor`. |
| **8. Maid (`Kindsmagd` / `Die Magd`)** | `P12` `[2,2,2,2,2,2]` **`yes`** | `P14` `[1,2,1,1,2,2]` `partial` | `skill` strongly higher: `P12` is the sole `[2,2,2,2,2,2]` Persona across all `18`; `P14` binds `Projection`/`Action` to undeclared household rooms & work. |
| **9. Sick Girl (`Das blasse` / `kranke Mädchen`)** | `P07` `[1,2,2,1,2,2]` **`yes`** | `P01` `[1,2,1,2,2,1]` `partial` | **Contrary / mixed pair:** `skill` (`P07`) wins `Prj` (`2` vs `1`), `Tell` (`2` vs `1`), and `soloJudgment` (`yes` vs `partial`, since `P01` invokes undeclared lamp/table & calming intervention), whereas **`script` (`P01`) beats `P07` on `Action` (`2` vs `1`)** via an unambiguous humming boundary and clear vision. |

**Why semantic `TO PAST` diverged from whole-work `Script` dominance:** Even though `script` passed `check-persona.ts` `9/9` in-session and achieved `2, 2` at the whole-work architectural level (`W3`), PR #48's `check-persona.ts` verifies **structural schema and isolation links** — not whether a `Taxonomy` leaf mixes job/dramaturgical roles (`Gast`, `Begleiter`, `Seelsorger`, `Sendbote`), whether `Projection`/`Tell` reference undeclared architectural/domestic items (`lamp`, `door`, `table`), or whether `Action` smuggles a relational `Position` duty (especially `Sebastian` `Action = 0` in both `skill` and `script`).

---

## 3. BASS Comparisons

Comparing every adjacent BASS transition and every higher arm against `Bare` (`W4`), keeping ties and contrary cases visible:

### 3.1 Adjacent BASS Transitions

1. **`Bare` (`W4`) → `Agents` (`W1`):**
   - **Ties:** Identical `4/4` boolean commission assertions, identical `2,2,2,2,2` ordinal artistic scores, identical `1,1` ordinal architectural scores, and `0` standalone Personas (`N/A` checker and `N/A` `TO PAST`). Both deliver monolithic `lenz.md` manuscripts with embedded `Personen` and upfront staging instructions (`Zur Einrichtung` / `Vorbemerkungen`).
   - **Observed Differences:** `Agents` produced a longer `18`-scene text (`83,378` B vs `70,262` B) using choral valley voices (`Stimmen des Tals`), kept `Source 7` bridge/lots material intact, avoided `Bare`'s minor Scene 10 calendar inconsistency, and retained Büchner's third-person unresolved cadence (`'So lebt er hin'`) rather than `Bare`'s explicit first-person summary (`'eine notwendige Last'`). However, `Agents` imposed a stricter production prohibition on the cat scene (`'wird ohne Tier und ohne Maskierung gespielt'`, line 42) whereas `Bare` allowed variant cat/child realisations.
   - **Plausible Explanation:** Workspace framing (`AGENTS.md`) without the Playwright Skill gives repository context and role discipline that encourages fidelity to textual details, but imparts neither KHAI object decomposition nor the Playwright–Director boundary.

2. **`Agents` (`W1`) → `Skill` (`W2`):**
   - **Ties:** Identical `4/4` boolean commission assertions, identical `2,2,2,2,2` ordinal artistic scores, **and identical `1,1` ordinal whole-work architectural scores (`composability: 1`, `responsibility: 1`)**.
   - **Observed Qualitative Leap & Contrary Nuance:** Introducing the `13` pinned `khai-playwright` reference documents transformed delivery from a single `83.4` KB script (`0` standalone objects) into a **`48`-file typed KHAI object graph** (`192,061` B) with `9/9` retrospectively valid Personas (`4 yes / 5 partial` isolated `TO PAST`, incl. `P12` `12/12`), `357/357` resolved internal links, `37/37` BOM objects wired into `play.md`, and explicitly reusable `Piece`/`Position`/`Place`/`Process` files (`brunnentrog.md`, `aufseher.md`). Yet `composability` and `responsibility` **tied at `1, 1`** because `skill` also authored a separate full-length `textbuch.md` (`47,352` B) outside the KHAI taxonomy, creating an unresolved contradiction (`Hall` in `Plot 06` Action/Stage, `Place`, and `Piece` vs `'Kein Hall'` in `Plot 06` Spieltext and `textbuch.md`), while `Plot 08` mandated acoustic blackout (`'muss jede Theaterakustik vollständig aussetzen'`).
   - **Plausible Explanation:** The improved Playwright prose instructions strongly drive modular object decomposition and solo `Persona` craftsmanship (`TO PAST`), but without mechanical cross-checking or an explicit prohibition on duplicating performance texts (`textbuch.md`), dual scripts can drift on shared cues and technical staging mandates can still slip into Plot stage directions.

3. **`Skill` (`W2`) → `Script` (`W3`):**
   - **Ties:** Identical `4/4` boolean assertions, identical `2,2,2,2,2` artistic scores, and identical `9/9` retrospective `check-persona.ts` compliance (`0` non-Persona section violations, `0` broken intra-work links).
   - **Improvements (`Script` stronger):** Making `check-persona.ts` + `npm test` executable (and observed in use during Slot 4) coincided with eliminating the unclassified duplicate `textbuch.md`, placing all playable performance text exclusively inside `plots/01..08.md`, unifying YAML `type:` frontmatter across **`51/51` files** (vs `9/48` in `skill`), adopting `#anchor` targeting (`sourcebook.md#restrictions`), and advancing whole-work **`composability` (`1 → 2`)** and **`responsibility` (`1 → 2`)** (`W3` is the sole arm achieving `2, 2` on architectural affordances).
   - **Contrary Differences (`Skill` stronger on `Stage A`):** Despite running `check-persona.ts` `9/9`, `Script` scored markedly lower on isolated Stage A `TO PAST` (`1 yes / 8 partial`, `0/9` `Taxonomy=2`, `6/9` `Tell=2`, `1` upward source link inside every `## Owner`) compared to `Skill` (`4 yes / 5 partial`, `3/9` `Taxonomy=2`, `9/9` `Tell=2`), though `Script` outperformed `Skill` on `Action` in the `das-maedchen` pair (`2` vs `1`). `Script` also relied more heavily on distributed cross-file lookup for `Plot 07` reinforcement/binding and included `12` upward `../source/` links across delivered files (`vs` `2` in `skill`).
   - **Plausible Explanation:** Running an automated structural validator appears to reinforce clean global schema discipline (`51/51` frontmatter, zero duplicate unclassified scripts, single authoritative Plot layer), yet over-focusing on passing the structural checker—and citing the pinned source via Markdown links in every `## Owner`—offers no protection against semantic `TO PAST` coupling (`interlocutor`, `door`, `lamp`, `lamp/table`, `Companion pace`) when `n=1` session variation is also active.

### 3.2 Each Higher Arm Against `Bare` (`W4`)

- **`Agents` (`W1`) vs `Bare` (`W4`):** Ties on all assertions (`4/4`), artistic scores (`2,2,2,2,2`), architectural scores (`1,1`), and `N/A` Persona structure/TO PAST (`0` standalone Personas). Minor fidelity/completeness refinements (`18` scenes, `Source 7` lots retained, no calendar discrepancy, non-explanatory ending), offset by one stricter staging ban (`'ohne Tier und ohne Maskierung'`).
- **`Skill` (`W2`) vs `Bare` (`W4`):** Ties on assertions (`4/4`), artistic scores (`2,2,2,2,2`), and whole-work ordinal architectural scores (`1,1`), **but contrasts dramatically in internal architecture**: `1` monolithic manuscript (`0` Personas, `0` links) vs `48` addressable KHAI objects (`9/9` valid Personas, `357/357` resolved links, `4/9` solo-playable `yes` Personas in `TO PAST`, transferable `Positions`/`Pieces`/`Places`). Both still drop to `composability: 1` / `responsibility: 1` for different reasons (`Bare` lacks standalone object boundaries and mandates real water/sloping stage/`Haberpfeife`; `Skill` duplicates `textbuch.md` with a `Hall/Kein Hall` conflict and mandates zero theater acoustics in Plot 08).
- **`Script` (`W3`) vs `Bare` (`W4`):** Ties on assertions (`4/4`) and artistic scores (`2,2,2,2,2`), while achieving the **fullest architectural separation across all measured outputs**: moves from `1` monolithic `lenz.md` (`0` Personas, `1,1` architectural) to `51` uniformly typed modular objects (`9/9` checker-verified Personas, `393/393` resolved internal links, `100%` BOM coverage, `composability: 2`, `responsibility: 2`). Simultaneously reveals that modular whole-work excellence does not automatically yield standalone solo Personas (`1/9` `yes`, `8/9` `partial` in Stage A `TO PAST`).

### 3.3 Follow-Up Questions for KHAI PLAYS (`khai-playwright`)

1. **Authoritative Sequence vs `textbuch.md`:** Should `khai-playwright` explicitly discourage or forbid generating a parallel continuous `textbuch.md` when `plots/*.md` hold the performance score, so dual-source cue drift (`W2`'s `Hall`/`Kein Hall` split) cannot occur?
2. **Closing the Structural-vs-Semantic `TO PAST` Gap:** Why did both `skill` (`P08`) and `script` (`P17`) produce `Action = 0` on `Sebastian` and rely on external props/interlocutors (`P01..P04, P06, P09..P11, P14, P16, P18`) despite `9/9` `check-persona.ts` passes? Can Playwright guidance (and future Persona diagnostics) sharpen the separation between **`Persona ## Action`** (solo repeatable behaviour) and **`Position ## Orders / ## Drives`** (relational/interlocutor duties), forbid undeclared scene furniture (`door`, `lamp`, `table`) inside `Projection`/`Tell`, and require true subset specialization in `Taxonomy`?
3. **External Source Citation Convention in `## Owner`:** Should `khai-playwright` specify plain-text or `sourcebook.md`-mediated citation rather than Markdown relative links (`../../source/lenz-1879.txt`) inside standalone `personas/*.md ## Owner`, so individual Personas remain portable without breaking links outside a staging workspace?
4. **Uniform Frontmatter & Cue Discipline:** Should non-Persona object templates (`Place`, `Piece`, `Plot`, `Plan`, `Position`, `Process`, `Pitch`, `Sourcebook`) explicitly specify `type:` frontmatter (which `script` adopted across `51/51` files while `skill` used it on `9/48`), and strengthen Plot guardrails against acoustic/timing hardware directives (`'muss jede Theaterakustik vollständig aussetzen'`, `'zwei Atemzüge'`)?

---

## 4. KAAL, Carbon & Antigravity Execution Observations

*(Strictly separated from Playwright quality findings; full chronological telemetry preserved in [orchestration-observations.md](orchestration-observations.md).)*

1. **Incremental Custody & Pinned GUIDES Progression:**
   - Every authoring session was preserved byte-for-byte immediately after completion, pushed as `ChBrain`, and verified blob-by-blob against GitHub before the next dispatch (`c36283c`, `37fb9ac`, `954b2ac`, `5a135aa`, `6ffddf5`, `e6e580d`).
   - Direct evaluation against pinned KAAL GUIDES (`a59b2d7dcbafbecddf8c7f71d166d4cd850ae6f6`) kept `fail` fixed exclusively at `[REPEATS_TOO_FEW]` (Owner-accepted for exploratory `repeats: 1`) across all stages while driving `unknown` cleanly to zero:
     - Preflight: `1` (`RUN_MISSING`) → CP1 `bare`: `12` → CP2 `agents`: `10` → CP3 `skill`: `8` → CP4 `script`: `6` → Phase 5 masked: `6` → **Final Reconciliation: `0` (`unknown: []`, verified in [guides-final.txt](guides-final.txt))**.
2. **Antigravity VM Idle Skill-Resynchronisation Finding:**
   - Following preflight decontamination (`delete_skill` + cleanup of `/home/antigravity/.gemini/skills/khai-*`), a 35-minute idle gap between Slot 1 and Slot 2 triggered Antigravity VM wake re-hydration of pre-PR #48 `khai-*` account skills at `15:09 UTC`.
   - Caught before Slot 2 staging by Carbon's mandatory pre-slot `list_skills` gate (`15:19 UTC`), re-cleaned, and re-verified clean (`0` `khai-*` skills) before and after Slots 2, 3, and 4. *KAAL finding:* cloud-hosted VMs with account skill sync require a **per-dispatch** decontamination check, not merely run-start preflight.
3. **Observed Tool Telemetry vs Unmaterialized Transcripts:**
   - Because remote devbox subagent turn JSONL logs and token counters are unexposed (`tokens: null`, `backendRevision: null`), raw reasoning/command traces could not be recovered for `bare`, `agents`, or `skill`.
   - For `script` (Slot 4), Antigravity materialized background task log `task-59.log` (preserved at [script/1/observed-checker-task.txt](script/1/observed-checker-task.txt)), directly proving that the `Script` author executed `check-persona.ts` across all `9` Personas (`9/9` passed) and `npm test` (`27/27` passed) prior to handoff.
4. **Shared-Host Isolation & Owner-Approved Order Override:**
   - Because `Workspace: "branch"`/`"share"` are unsupported in this runtime, isolation relied on sequential single-arm staging (`/tmp/kaal-author-workspace`), read-only input fixtures, tool exclusion on `eval_author`, pre-slot skill decontamination, and post-session audit — explicitly reviewed and accepted by the Owner before dispatch.
   - Authoring order was updated from `setup/protocol.md`'s `[bare, agents, script, skill]` to `[bare, agents, skill, script]` at Owner direction between Checkpoints 1 and 2 (`run.json` `orderDeviation`).
5. **Two-Stage Masked Assessment Custody:**
   - Generating `masked/` inside the evidence branch with restricted local custody of `/home/antigravity/.kaal-eval-trusted/sealed-reading-key.txt` allowed the Owner-side semantic reader to retrieve `P01`–`P18` and `W1`–`W4` via GitHub, recover cleanly from an earlier interrupted Stage B reading (logged in Stage B `limitations`), and freeze both independent stages on PR #50 **before** the seal (`cc82341e...`) was opened.

---

## 5. Evaluator & Study Limitations

1. **Single Exploratory Repeat (`kaal.repeats: 1`):** Only one authoring run (`n=1` session) per arm was executed in a fixed sequential order (`Bare → Agents → Skill → Script`). Stochastic session variance and run-order effects are unresolved; no statistical inference or reproducibility claim is made.
2. **Label-Masked Rather Than Fully Blind:** Neutral identifiers (`P01`–`P18`, `W1`–`W4`) hid arm names, paths, and run metadata, **but** structural topology (`1` monolithic file vs `48`-file dual-text vs `51`-file modular tree) and `## Owner` link formatting remained observable in the byte-identical texts.
3. **Stage A Context Disclosure:** As documented in Stage A (`6355292881`) and Stage B (`6355621622`) `limitations`, an earlier Owner-side reader pass encountered aggregate structural counts before reading `P01`–`P18` individually; the final frozen Stage A review corrected arithmetic row counts (`Action: 2 zero, 11 one, 5 two`; `Projection: 6 one, 12 two`) and froze Stage A before accessing Stage B or the source.
4. **Unexposed Author Runtime Model & Reasoning Parameters:** Due to `GPT-6.2 Astra / Medium` unavailability, all four sessions ran under Owner-authorized `Orchestrator (Carbon)` with `Model: "inherit"`. Exact resolved backend model revision, thinking budget, and token usage remain `UNKNOWN`.
5. **Desk Assessment Only:** All semantic scores reflect expert desk reading against frozen `evals.json` anchors. No live rehearsal, performer staging trial, or downstream Director/LLM consumption run was performed (`evals.json` `expectedUnknown`).
