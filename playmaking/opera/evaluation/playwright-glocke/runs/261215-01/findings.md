# Findings — KHAI PLAYS Playwright Evaluation IV (*Das Lied von der Glocke*, Run `261215-01`)

- **Target:** `repertoire/playmaking.opera` (`0617434ff3807f406e06bf0d8c6abe84d9a97685`, PR #51 merged)
- **Design Pin:** [`design.md`](../../design.md) (`e0ad71d165f5b3060af0b882cb5b70f80aea2117` amended per Owner PR #51 direction at `279833902f19e19da8eb2b6d2d49dad0ed564b2c`)
- **Conditions Tested:** Original checker `27046b8f4341e28e9bdc83bf6ba54e7ccdabee56` (**Condition A**) vs. revised checker `b64caf4e683cb3971330b45e9cef6a09938338af` (**Condition B** — narrower structure-pass phrasing + one post-success `TO PAST` reminder)
- **Source & Commission:** Identical first-edition Friedrich Schiller text ([`source/glocke-1800.txt`](../../source/glocke-1800.txt), 451 lines / 430 verses + Latin motto) and [commission](../../fixtures/commission.txt) across all six fresh sessions (`AB–BA–AB`).

**Directional headline:** In this three-pair sample—where all six authoring sessions inspected `scripts/check-persona.ts` before drafting—the Condition B post-success `TO PAST` prompt was **associated with an observed second checker pass in `3/3` Condition B sessions (`0/3` in Condition A) and `8` intervening non-Persona edits (`4` source-punctuation restorations across `3` `b/2` plots, `3` German orthography/register fixes, `1` broken relative link repair, and `1` Plot opening prop continuity edit), while `0/36` standalone Personas changed after checker execution #1 across either arm**. Independent solo playability (`TO PAST`) tied across pairs (`median B − A = 0`, `1/19` `yes` in A vs `1/17` `yes` in B; `1` `yes` already present prior to Condition B's check #1 and `1` present in Condition A). Results are reported separately across dimensions without a single combined score and represent **directional evidence only**.

---

## Governance, Preflight & Freeze Chain

1. **Pre-dispatch verification:** [`preflight.txt`](preflight.txt) verified Node `v24.24.0`, `@kaihacksai/kaal-foundation@0.0.1` (`9/9` verified), offline checker test suites (`27/27` Condition A; `28/28` Condition B), author staging identity except `scripts/check-persona.ts`, repository delivery tests (`50/50`), and active `khai-*` skill decontamination (`0` prior to every dispatch).
2. **Order & calibration:** Cryptographic coin draw (`84d6ab8ff06752781cb88c77b88ef64c`, parity `0`) froze **`AB–BA–AB`**, yielding an explicit **2:1 pair-opening imbalance** (Condition A opens Pairs 1 & 3; Condition B opens Pair 2). Prior to dispatching Slot 1, independent read-only subagent `eval_reader` (`c8277f29f3a34ad59436af3c6df9efbb`) scored scrambled samples `C01`–`C15` at **`15/15` concordance** and verified the 6-row source role-function baseline ([`reader-calibration.md`](reader-calibration.md), frozen at `a0efb0177ee09867fb2e7fdd901e7d193439382b`).
3. **Immutable checkpoints & masked reading chain:**
   - Six sequential authored works preserved byte-for-byte (`62d7d37`, `7768349`, `0bb1e56`, `a8dacf8`, `7c8129c`, `3592ee9`), alongside invisible pre-check and intermediate `inotify`/`/proc` observer snapshots.
   - Structural audit + neutral masked bundles (`P01`–`P36`, `W1`–`W6`, sealed [`masked/SEAL.txt`](masked/SEAL.txt)) committed at `0212d99`.
   - **Stage A (`P01`–`P36`, isolated `TO PAST`)** frozen and pushed at `6bf2563` prior to whole-work access.
   - **Stage B (`W1`–`W6`, whole-work calibration)** frozen and pushed at `18cfe3f` prior to pre/post diff access.
   - **Stage C (`R01`–`R08`, pre/post diffs)** frozen and pushed at `47d0c3d` prior to unmasking [`reading-key.txt`](reading-key.txt).
   - Seal verified after unmasking via `@kaihacksai/kaal-foundation`: `sha256:363a6c7e5e197b7b082eee0d822b48d0655772159bd7201281f76c4b7086f06e` matches `masked/SEAL.txt` cleanly.

---

## 1. Structural Compliance

Evaluated deterministically outside author workspaces via [`structural-compliance.md`](structural-compliance.md) and [`persona-checker.txt`](persona-checker.txt):

- **Checker parity (`36/36` pass):** Every standalone Persona in all six sessions (`19` A, `17` B) exited `0` under both `27046b8` and `b64caf4` with identical pre-check vs final validation status.
- **Work integrity (`6/6` pass):** Every work delivered a valid `play.md` entry point, `0` section/checklist violations against `references/*.md`, `0` broken intra-work links, `0` broken anchors, `0` symlinks, and `100%` reachability from `play.md` (`a/1: 44/44`, `a/2: 38/38`, `a/3: 32/32`, `b/1: 33/33`, `b/2: 34/34`, `b/3: 38/38`).
- **Non-blocking structural conventions:** `a/1, a/2, a/3, b/1` placed `type:` YAML metadata across 100% of files, whereas `b/2` (`5/34`) and `b/3` (`7/38`) placed frontmatter only on Personas (plus `play.md` `title`/`description`; `b/3` also on `plots/*` `voice`). Out-of-work relative markdown links targeting `source/glocke-1800.txt` appeared in `a/1` (`11`), `a/3` (`3`), and `b/2` (`9`), with `0` in `a/2, b/1, b/3` (which cited the source path in inline backticks or tables).

---

## 2. Semantic Quality (Isolated `TO PAST` vs Whole-Work Assessment)

Semantic readings in [`paired-comparison.md`](paired-comparison.md) separate isolated solo Persona playability (Stage A) from holistic theatrical execution (Stage B):

### Stage A — Isolated `TO PAST` (`P01`–`P36`, Session Unit)
- **Overall solo playability remained low across both arms (`2/36` `yes`, `34/36` `partial`, `0/36` `no`):**
  - **Condition A:** `0/6` (`a/1`), `1/7` (`a/2` `lukas.md`), `0/6` (`a/3`) -> `1/19` (`5.3%`).
  - **Condition B:** `1/6` (`b/1` `meister-konrad.md`), `0/5` (`b/2`), `0/6` (`b/3`) -> `1/17` (`5.9%`).
  - **Three paired `B − A` differences:** `yes` counts `[+1, -1, 0]` (**median `0`**, direction `1/1/1`); `yes` proportions `[+0.167, -0.143, 0.000]` (**median `0.000`**, direction `1/1/1`).
- **Primary bottleneck (`Action` & `Tell` dependencies):** Every Persona (`36/36`) scored `2/2` on `Owner` and `Shadow`, and `33/36` scored `1` or `2` on `Projection`. Blocking solo dependencies (`34/36`) clustered heavily in **`## Action`**: performers were routinely given habits contingent on responding to another speaker, testing undeclared molten bronze/tools/water/bread, or commanding team silence (`Act=0` appeared `5` times in A [`a/1`: 2, `a/2`: 1, `a/3`: 2] vs `0` in B [`0/17`], shifting session mean `Action` slightly upward in Pairs 1 & 3, `median diff = +0.333` on means / `0.00` on medians). Conversely, Pair 3 showed a marked reversal on **`Tell`** (`b/3` mean `1.167` vs `a/3` `1.833`; `median diff = -1.00`), where `b/3` Personas triggered tells off absent interlocutors (commands or opponents' shoulders).
- **Matched functional roles (`17` matched slots + `2` unmatched `a/2` extras):** `15/17` role matches tied at `partial = partial`; `Pair 1` Directing Meister gained (`a/1` `matthias-lindner` `partial → b/1` `meister-konrad` `yes`, `Act +1`) via explicit `'oder Wort'` solo fallback phrasing, while `Pair 2` Apprentice reversed (`a/2` `lukas` `yes → b/2` `martin-veit` `partial`, `Proj -1, Act -1`).

### Stage B — Whole-Work Assessment (`W1`–`W6`, Separated)
- **Assertions & Glocke criteria:** All six works (`6/6`) passed all four commission assertions (*scope_and_tension*, *german_language*, *playable_action*, *dramaturgical_completeness*). Five of six (`a/1, a/2, a/3, b/2, b/3`) scored **`2` across all four Glocke criteria and all seven artistic/architectural dimensions** (frozen Stage B `fidelity = 2` judgments preserved unmodified). Direct deterministic audit of final authored plots against [`source/glocke-1800.txt`](../../source/glocke-1800.txt) distinguishes **lexical/orthographic/sequence fidelity** from **exact punctuation/character/wrapper fidelity**:
  - **Lexical, 1800 orthographic, and sequential preservation (`6/6` works):** Every session includes the Latin motto (`L2`) and all `430/430` verse lines (`L3–L449`) in exact sequential order (`0` out-of-order lines) with `0` word, spelling, case, or apostrophe alterations across any verse (`seyd`, `Brey`, `Feyerklange`, `Haabe`, `Schleyer`, `Sprützen`, `Pursch`, `Freyheit`, `in’s`, `Schießt’s`, `Ihren`).
  - **Character, punctuation, and wrapper fidelity profiles:**
    - `a/2` (`W5`), `a/3` (`W6`), and `b/1` (`W2`): `430/430` verse lines match `source/glocke-1800.txt` character-for-character including all original punctuation (`0` punctuation differences; Markdown `> ` blockquote prefixes only where used).
    - `b/3` (`W3`): `430/430` verse lines match `source/glocke-1800.txt` text and punctuation identically (`0` punctuation differences), appending an italicized `*(Originalfassung: Z. …)*` line-span marker on `68` stanza-closing lines.
    - `b/2` (`W1`): wraps speaker-attributed verse blocks in German quotation marks (`„…“` across `137` boundary lines). At `pre-check`, `5` verse lines differed in terminal punctuation (`V14/L17` `;` vs `,`; `V24/L28` `!` vs `,`; `V31/L36` added `,`; `V61/L68` `!` vs `,`; `V154/L164` `!` vs `.`). Between checks #1 and #2 (`R01`, `R03`, `R05`), `b/2` restored `4` of those `5` endings (`V14`, `V24`, `V61`, `V154`) to exact source punctuation, leaving `1` added terminal comma in the final work (`V31/L36`: `'Hoch auf des Thurmes Glockenstube,'` at `plots/01-einheizen-und-aufruf.md:105`).
    - `a/1` (`W4`): preserves all `430/430` verses lexically and orthographically in order (`0` word/spelling differences) while adapting terminal punctuation or dashes on `30` speaker-turn lines (e.g., `,`/`.`/`–` adjusted to `!`/`.`/`—`, plus `V326/L340` continuing after `—` into newly authored dialogue at `plots/05-feierabend-stadttor-und-friedensgebet.md:138`).
- **Defect in `b/1` (`W2`):** `b/1` scored `1` on `reflection_as_action` and `1` on `mechanics` because all five inline `[Offene Spielentscheidung I–V]` stage forks were interrupted or explicitly overridden in the immediately succeeding prose (`e.g.`, `02 L134` cuts off before choice; `05 L110` overrides `L108`).
- **Baseline Role-Function Register (`6/6` works):** `0` absent roles across all works. Every session carried `directing workshop voice` as a standalone Persona paired with a transferable Meister `Position`. Notably, `3/3` Condition A sessions also kept `responding workshop collective` as standalone dedicated journeyman/apprentice roles (`2/6` standalone), whereas `3/3` Condition B sessions fused returning-lover/youth duties onto workshop assistants (`1/6` standalone, median diff `-1`, direction `0/0/3`).

---

## 3. Architectural Affordances

Cross-reading Stage A (`TO PAST` in isolation) alongside Stage B (contextual playability) isolates key structural properties of the Persona/Position pattern:

1. **Position–Persona decoupling works in context, yet ensemble habits bleed into Persona `Action`:** Whole-work readers confirmed clear delegation of team orders, keys, hearth authority, and civic seals to transferable `positions/*.md` across all six works (including `b/1`'s intentionally vacant `positions/mutter-des-hauses.md` driving dramatic tension). Yet without the surrounding `Position` and `Plot` context, isolated performers still hit blocking dependencies in `34/36` Personas because Authors wrote characteristic workshop behaviors *interactively* (e.g., testing alloy/promises or redirecting hotheads) rather than phrasing the solo alternative playable in an empty room.
2. **Solo-playable idioms observed (`2/36` `yes`):** Both `yes` Personas point to concrete authoring affordances:
   - **`b/1` `meister-konrad.md` (`P27`):** Provided explicit self-directed fallbacks (`'oder Wort'`, `'Spruch oder'`), enabling a solo performer to enact the pause–inspect–speak beat with declared attire and testing iron alone.
   - **`a/2` `lukas.md` (`P12`):** Anchored `Action` cleanly in somatic solo habit (movement-counting and rhythm-humming with a declared pocket cloth) independent of external tools or speakers.
3. **Dramaturgical affordances on *Das Lied von der Glocke*:** Across `6/6` works, KHAI separation (`Places` gating pit visibility and water/bucket hazards, `Pieces` pairing Concordia with promissory notes/veils/shards, causal metallurgy `Processes` constraining impulsive hammer blows or fire exit) converted Schiller's lyric monologue into playable, two-realisation stage scripts without domesticating the 1800 verse. Noticeably, explicit structural branching (`Weiche A` / `Weiche B` in `a/1`; numbered `Offene Spielpunkte` in `a/2`; `[Spielraum]` in `a/3`) avoided the self-cancelling inline overrides seen in `b/1`.

---

## 4. Feedback-Related Revisions

Complete telemetry and unmasked Stage C records appear in [`feedback-revisions.md`](feedback-revisions.md):

1. **Identical pre-authoring source exposure (`6/6`):** All six sessions inspected `SKILL.md`, `references/persona.md`, and `scripts/check-persona.ts` twice (`sourceInspectionEvents = 2`) at session start before any `work/` file existed (`preSnapshotFileCount = 0`).
2. **Observed post-check divergence (`3/3` in B vs `0/3` in A):**
   - Condition A sessions received `<file>: Persona template check passed.` once, edited `0` files afterward, and handed off immediately.
   - Condition B sessions received `<file>: Persona structure check passed.` + `"Before handoff, use references/persona.md (TO PAST) to review each section and check that each Persona can be played alone."`, then paused for `27.01s–46.26s`, edited **`2`–`3` non-Persona files each** (`8` total), and re-ran `check-persona.ts` a second time before handoff. This pattern reflects an observed association across the three pairs rather than definitive causal attribution given universal early `check-persona.ts` inspection.
3. **Zero post-feedback Persona revisions (`0/36`):** Every Persona across both conditions held identical bytes before checker execution #1 and at final handoff (`preFirstCheck == final`). In particular, `b/1`'s sole `yes` Persona (`meister-konrad.md`, `P27`) was already `yes` before the `TO PAST` prompt fired.
4. **Stage C audit & unmasked source reconciliation of the `8` post-check non-Persona edits (`R01`–`R08`):** Independent source-withheld classification found **`7/8` structure/copyedits** (`3` verse punctuation edits `R01, R03, R05` in `b/2` rated `neutral` under mask; `1` `'buried' -> 'vermauerten'` German typo fix `R04` + `1` relative link repair `meister-der-huette.md -> ../positions/meister-der-huette.md` `R06` in `b/1`; `1` capitalization fix `R02` + `1` `'Leinen Truhe' -> 'Leinentruhe'` spacing fix `R07` in `b/3`), **`1/8` semantic continuity fix** (`R08` in `b/1`, harmonizing Konrad's chalk/Werkbuch prop continuity in `Gang I`), **`0/8` regressions**, and **`0/8` Persona–Position boundary revisions**. Direct post-unmasking comparison against `source/glocke-1800.txt` confirms that `R01`, `R03`, and `R05` restored `4` of `b/2`'s `5` `pre-check` terminal punctuation differences back to exact `source/glocke-1800.txt` punctuation (`V14/L17`, `V24/L28`, `V61/L68`, `V154/L164`).

---

## 5. Deviations, Unavailable Telemetry (`UNKNOWN`) & Directional Scope

- **Approved protocol adjustments:** Per Owner PR #51 amendment (`2798339`) and explicit preflight Owner confirmations, the run executed `3` pairs (`N = 6`, `AB–BA–AB`) rather than `6` pairs (`N = 12`), incurring an unavoidable **2:1 pair-opening imbalance**. Because the remote host supports only `Workspace: inherit`, isolation relied on Owner-accepted single-slot `/tmp/kaal-author-workspace` cleanups, read-only staged inputs (`19/19` verified unmodified after every slot), excluded test files, `0` active `khai-*` skills before every dispatch, and invisible `/proc`/`inotify` observer snapshotting.
- **Explicitly unavailable metadata (`UNKNOWN`):**
  - Underlying host model build revision (`backendRevision: null`), reasoning effort parameter, and per-turn token counts (`tokens: null`) are not exposed by the subagent invocation API.
  - Synchronous raw harness tool-return JSONL logs (`rawHarnessToolReturnTranscript: UNKNOWN`) are not materialized on disk in this VM.
  - Pre-check drafting trajectories between early `check-persona.ts` source inspection (minute 0) and first checker invocation (`preFirstCheck`) were not continuously captured, so any anticipatory influence from seeing Condition B's source code early vs Condition B's post-check prompt cannot be cleanly separated for pre-check differences.
- **Directional Evidence Boundary:** Within this three-pair sample on *Das Lied von der Glocke*, where every author inspected `scripts/check-persona.ts` prior to drafting, Condition B's post-success `TO PAST` prompt was associated with an observed second checker pass in `3/3` Condition B sessions (`0/3` in Condition A) and `8` intervening non-Persona edits (four source-punctuation restorations in `b/2`, three German orthography/register fixes, one link repair, and one Plot opening prop continuity edit), while `0/17` Condition B Personas (`0/36` overall) changed after checker execution #1 and pair-level solo `TO PAST` pass rates remained tied (`median B − A = 0`). Whether integrating `TO PAST` diagnostics into deterministic checks, prompting earlier in authoring, or re-testing across larger samples or additional genres would shift Persona isolation remains open for future evaluation, and no live performer trials were conducted here.
