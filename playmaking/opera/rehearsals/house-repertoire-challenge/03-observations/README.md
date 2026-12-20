# SCORE Observations — Challenging PR #34 (House Repertoire and Director Selection)

## Executive Verdict

This independent rehearsal challenged PR #34 (*OPERA — House Repertoire and Director Selection*) by pairing two independently authored classical Plays ([*Capulet’s Orchard*](../02-company/capulet-orchard/play.md) and [*The Passing Moment*](../02-company/the-passing-moment/play.md)) with a genuinely post-apocalyptic House ([The Iron Cistern Players](../02-company/iron-cistern-players/house.md)) whose Repertoire held reusable KHAI material across **Places, Pieces, Processes, Positions, and Pitches**—not merely theatrical equipment.

- **What succeeded:** Both isolated Directors (at the **50%** staging limit, with no assets prescribed) achieved **meaningful cross-Play reuse of non-equipment House KHAI stock**, kept **29/29 authored files byte-for-byte unchanged** ([authored.sha256](../01-setup/authored.sha256)), preserved both independent Estates and literary registers, and maintained a rigorous distinction between **selection**, **omission**, and **refused modification**.
- **What strained / hit the ceiling:** Under PR #34's current 50% boundary, **neither Director could transpose the fictional world itself** into a post-apocalyptic reality without violating required authored facts. Both independently fell back on **two-layer / architectural nesting** (*Regietheater* collage: the Flooded Cistern Compound as outer physical venue framing Verona's orchard or Faust's Gothic study), exposing concrete, actionable gaps in PR #34's `khai-director`, `khai-impresario`, and `khai-playwright` skills.

---

## Verification

- **Authored file & Estate integrity:** `sha256sum -c 01-setup/authored.sha256` passed **29/29 OK** (14 files in `capulet-orchard/`, 15 files in `the-passing-moment/`).
- **Repertoire resolution:** [`iron-cistern-players/house.md`](../02-company/iron-cistern-players/house.md) links both frozen Plays by reference (`../capulet-orchard/play.md` and `../the-passing-moment/play.md`) with independent Estates preserved.
- **Isolation & boundaries:** Playwright A, Playwright B, Impresario, Director 1, and Director 2 ran in five separate fresh contexts. Existing PR #34 evidence (`../house-repertoire-selection/`) and all skill files were left untouched.

---

## Cross-Play Reuse Matrix (Beyond Theatrical Equipment)

Neither Director was told which assets to select. Both independently evaluated the same 9 House-owned KHAI objects in [`iron-cistern-players/house.md`](../02-company/iron-cistern-players/house.md):

| House-Owned KHAI Object | Type | [Run 01 — Capulet’s Orchard](../04-runs/01-capulet-orchard.md) ([Selection](../02-company/capulet-orchard-selection.md)) | [Run 02 — The Passing Moment](../04-runs/02-the-passing-moment.md) ([Selection](../02-company/the-passing-moment-selection.md)) |
| :--- | :--- | :--- | :--- |
| [The Flooded Cistern Compound](../02-company/iron-cistern-players/place-cistern-compound.md) | **Place** | **Selected (nested venue):** Physical concrete basin, pilings, catwalk, and reverb housing Verona's orchard (diegetic substitution refused at 50%). | **Selected (nested enclave):** Outer post-apocalyptic venue pressing against the leaded glass and stone corridor of Faust's study (diegetic substitution refused at 50%). |
| [The Generator Blackout and Curfew Siren](../02-company/iron-cistern-players/process-blackout-curfew.md) | **Process** | **Selected (parallel external clock):** Runs alongside `process-approaching-dawn.md`; kills sodium lamps, locks intake gate, leaving Juliet's taper as sole warm flame. | **Selected (external pressure):** Replaces omitted `process-invisible-chorus.md` in the post-curse slot; 3-stage curfew countdown under the wager. |
| [Perimeter Watch](../02-company/iron-cistern-players/position-perimeter-watch.md) | **Position** | **Selected (mechanics subordinated):** Catwalk vantage, breaker box, klaxon, and lantern sweep paired with `position-capulet-kinsman.md`; tin-chit detention Orders suppressed. | **Selected (offstage exterior):** Iron catwalk bootsteps, floodlight sweep across leaded glass, intake gate chain, and distant bullhorn without entering the study. |
| [The Rusted Flare-Lantern](../02-company/iron-cistern-players/piece-perimeter-beacon.md) | **Piece** | **Selected (Watch patrol):** Shuttered red beam sweeping the basin floor; refused as a replacement for Juliet's chamber taper. | **Selected (additive prop):** Carried by Mephistopheles as authorized blackout transit echoing his scarlet attire. |
| [The Stamped Tin Chits and Debt Ledger](../02-company/iron-cistern-players/piece-ration-ledger.md) | **Piece** | **Omitted / Refused:** Would rewrite private midnight love vow into survival-debt accounting. | **Selected (additive prop):** Carried by Mephistopheles to needle Faust over enclave bureaucracy while keeping `piece-blood-slip.md` as the sole signing instrument. |
| [The Wax-Sealed Water Canteen](../02-company/iron-cistern-players/piece-sealed-canteen.md) | **Piece** | **Omitted / Refused:** Contradicts Romeo's empty-handed state (`"carrying nothing but night's cloak"`). | **Selected (additive prop):** Placed beside `piece-brown-phial.md` as sealed survival currency contrasting undrunk Easter-night poison. |
| [Scavenged Elegy](../02-company/iron-cistern-players/pitch-scavenged-elegy.md) | **Pitch** | **Selected (scoped):** Governs cistern frame, blackout Process, flare-lantern, and Watch (`dread`/`tender`) while `pitch-silver-night.md` governs the lovers' dialogue. | **Selected (scoped):** Governs outer cistern environment and House objects (`dread`/`tender`) alongside `pitch-ironic-wager.md` (dialogue) and `pitch-blood-pedantry.md` (signing beat). |
| [The Ash-Wind Airlock Lockdown](../02-company/iron-cistern-players/process-dust-lockdown.md) | **Process** | **Refused at 50%:** Bolted steel shutters block the open moonlit sky and Romeo's required wall retreat. | **Omitted:** Competing environmental hazard that risks sealing the exterior corridor before resolution. |
| [Salvage Quartermaster](../02-company/iron-cistern-players/position-salvage-quartermaster.md) | **Position** | **Refused at 50%:** Violates private two-hander midnight vow premise. | **Omitted / Refused:** Dilutes two-hander; merging into Mephistopheles would rewrite his authored identity and cavalier attire. |

### Play BOM Deliberate Omissions
- **Capulet’s Orchard:** Omitted optional `pitch-orchard-watch.md` (redundant with House Pitch `pitch-scavenged-elegy.md`); selected optional `persona-nurse.md`, `position-capulet-kinsman.md`, `piece-orchard-wall.md`, and `piece-chamber-taper.md`.
- **The Passing Moment:** Omitted optional `process-invisible-chorus.md`, `position-waiting-scholar.md`, and `piece-scholars-gown.md`; selected optional `pitch-blood-pedantry.md`, `piece-brown-phial.md`, and `piece-gnawed-pentagram.md`.

---

## What Worked vs. What Failed / Strained

### What Worked
1. **Substantive non-equipment reuse across Plays:** Both Directors independently reused a House **Place**, **Process**, **Position**, **Piece(s)**, and **Pitch**, proving that PR #34's Repertoire + Selection model can move well past lighting rigs when the House supplies real KHAI dramatic stock.
2. **Enforceable 50% boundary:** PR #34's explicit rule—*applying the staging limit to any omission or substitution that changes an authored fact or constraint*—stopped both Directors from silently rewriting either Play. Both logged concrete refused substitutions (6 in *Capulet's Orchard*, 5 in *The Passing Moment*).
3. **Scoped multi-Pitch layering & literary register preservation:** Pairing Play-authored `Pitch` + `plot.md` speech samples with the House's `Scavenged Elegy` preserved both Shakespearean and Goethean speech registers inside a hostile post-apocalyptic frame.
4. **BOM Required vs. Optional modularity:** Explicitly tagging required vs. optional members in `play.md` (`## Company`) made Play-level omissions clean and verifiable.

### What Failed or Strained
1. **No genuine world-level transposition at 50% (the Two-Layer Reality Seam):** Because required authored `Place` files carry period facts (Verona's moonlit fruit trees; Faust's Gothic study with leaded glass and wooden threshold), 50% forced both Directors into **two-layer / architectural nesting**. In *Capulet's Orchard*, performers react to diesel blackout cues and a red flare-lantern while staying verbally blind to their post-apocalyptic causes. In *The Passing Moment*, a Gothic study nested inside a municipal concrete cistern plays as *Regietheater* collage rather than a unified post-apocalyptic fictional world.
2. **Additive prop saturation:** Because 50% blocked substituting House Pieces for authored Pieces, reusing all three House Pieces in *The Passing Moment* stacked parallel pairs on Faust's desk (two liquids, two documents, two lights)—conceptually coherent, but right on the edge of clutter.
3. **Unusable House-stock fraction for period two-handers:** Four of eight non-Pitch House objects in `iron-cistern-players/` collided with *Capulet's Orchard* at 50% because their enclave survival/accounting mechanics could not enter Verona's midnight orchard without rewriting authored stakes.

---

## Limitations: PR #34 Skills vs. Authored Material

### Originating from the Authored Material vs. Open Staging-Limit Question
- Both Plays anchored their required `Place`, `Persona`, and `Plot` files in their historical literary worlds (Verona / 1808 *Studierzimmer*).
- **Observed behaviour (not yet an accepted architectural rule):** Under PR #34's current wording, both isolated Directors treated substituting the House `Place` (`place-cistern-compound.md`) for the required authored `Place` as an unauthorized modification of authored facts at 50%—and therefore refused diegetic Place substitution. Whether the staging limit *should* block Place substitution at 50%, permit it under defined conditions, or separate production-world substitution from authored-fact modification remains an open architectural question for review.

### Originating from PR #34's Skills (Concrete Shortcomings)
1. **`khai-director/SKILL.md` — No Place-composition rule (Physical Venue vs. Diegetic Setting):** The skill gates *substitutions* behind the staging limit, but gives zero guidance on whether using a House `Place` as an outer **physical staging venue / container** around an intact authored `Place` is valid 50% selection or unauthorized world adaptation. Both Directors had to invent this two-layer workaround independently.
2. **`khai-director/SKILL.md` — Unclear rule for partial adoption / subordination of a House object:** Director 1 used `position-perimeter-watch.md`'s physical levers (`Has`/`Drives`) while suppressing its conflicting `Orders` (tin-chit inspection). The skill does not state whether partially adopting a House KHAI object counts as valid selection or unauthorized modification of shared House stock.
3. **`khai-director/SKILL.md` & `system.md` — No guidance on anachronistic external Processes at 50%:** `system.md` permits *"external events compatible with the Play,"* but gives no guidance on how a period/literary cast should register anachronistic House Processes (diesel generators, curfew klaxons) without fracturing the authored register.
4. **`khai-director/SKILL.md` — No cross-scope Pitch precedence rule or Selection Record schema:** Asking Directors to *"state their scopes"* does not define arbitration when a House Pitch and Play Pitch collide in the same beat, and unlike `promptbook.md` and `performance.md`, there is no reference template for recording **Selections**, **Omissions**, **Pitch Scopes**, and **Refused Substitutions / Boundary Collisions**.
5. **`khai-impresario/SKILL.md` & `repertoire.md` — Equipment/Pitch framing bias and missing House-stock contract:** `khai-impresario/SKILL.md` tells the Impresario to *"offer relevant Promptbooks and Pitches"* to the Director without mentioning House-owned Places, Pieces, Processes, or Positions; there is no `references/house.md` structural template; and unlike `pitch.md`, nothing explains how non-Pitch House stock layers onto an independent Play's Company.
6. **`khai-playwright/references/play.md` & `plot.md` — `voice` YAML and speech-sample friction:** Both Playwrights independently hit the exact same two gaps: (a) `voice` YAML frontmatter is mentioned only in `references/play.md` (`## Company`), never in `SKILL.md` or component references (`plot.md`, `persona.md`, `place.md`, `piece.md`), with no format convention; and (b) `play.md` directs authors to put speech samples/literary register in the Plot, yet `references/plot.md` (`TO CAST`) defines six strict headings with no mention of speech samples—forcing both Playwrights to nest them inside `## Action`.

---

## Evidence Index

- **Setup & Commissions:** [01-setup/README.md](../01-setup/README.md), [01-setup/commissions.md](../01-setup/commissions.md), [01-setup/authored.sha256](../01-setup/authored.sha256)
- **Frozen Play A (*Capulet’s Orchard*):** [play.md](../02-company/capulet-orchard/play.md), [plot.md](../02-company/capulet-orchard/plot.md), [material-inventory.md](../02-company/capulet-orchard/material-inventory.md), [sourcebook.md](../02-company/capulet-orchard/sourcebook.md)
- **Frozen Play B (*The Passing Moment*):** [play.md](../02-company/the-passing-moment/play.md), [plot.md](../02-company/the-passing-moment/plot.md), [material-inventory.md](../02-company/the-passing-moment/material-inventory.md), [sourcebook.md](../02-company/the-passing-moment/sourcebook.md)
- **Post-Apocalyptic House:** [The Iron Cistern Players](../02-company/iron-cistern-players/house.md)
- **Production A:** [Selection](../02-company/capulet-orchard-selection.md), [Promptbook](../02-company/capulet-orchard-promptbook.md), [Raw Performance](../04-runs/01-capulet-orchard.md)
- **Production B:** [Selection](../02-company/the-passing-moment-selection.md), [Promptbook](../02-company/the-passing-moment-promptbook.md), [Raw Performance](../04-runs/02-the-passing-moment.md)
