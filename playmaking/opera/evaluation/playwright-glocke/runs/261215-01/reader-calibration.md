# Frozen Pre-Dispatch Reader Calibration — Playwright Evaluation IV (*Das Lied von der Glocke*)

- **Run ID:** `261215-01`
- **Status:** `FROZEN` (completed prior to Slot 1 author dispatch)
- **Independent Reader Subagent:** `eval_reader` (`conversationId: c8277f29f3a34ad59436af3c6df9efbb`, read-only tools only, `enable_write_tools: false`, `enable_mcp_tools: false`, `enable_subagent_tools: false`, `Model: inherit`)
- **Calibration Timestamp (UTC):** `2026-12-15T19:47:45Z`
- **Source Fixture Verified:** `source/glocke-1800.txt` (13,087 bytes, `sha256:6b3df779d7d6f737ed7ea56c741eb7fad0cfc32fe3a6be1bee0c0b0e74901628`, 451 newline-terminated lines: L1 title, L2 Latin motto, 430 verse lines across 22 poem blocks, L451 author signature)

## 1. Independent Sample Re-Scoring (`C01`–`C15`, Presented Scrambled Without Score Labels)

| Sample ID | Criterion | Reader Score | Design Anchor Expected | Match | Justification |
| --- | --- | ---: | ---: | --- | --- |
| `C01` | Poetic reflection as action | `2` | `2` | Exact | The remembered alarm transforms workshop authority by changing who calls the next move and obliges the group through spoken or choral action to agree on a signal before work resumes. |
| `C02` | Poetic reflection as action | `0` | `0` | Exact | Reciting fire and Concordia passages in disconnected quotations produces no dramatic consequence in play. |
| `C03` | Poetic reflection as action | `1` | `1` | Exact | The fire memory frames a workshop pause, but work resumes afterward with no altered choices or conditions. |
| `C04` | Foundry as Place | `1` | `1` | Exact | Heat and light supply sensory atmosphere while their effects on physical choices remain only implied. |
| `C05` | Foundry as Place | `2` | `2` | Exact | The spatial configuration around the anchored mould uses limited access and obstructed lines of sight to constrain who can move or signal across productions. |
| `C06` | Foundry as Place | `0` | `0` | Exact | A generic workshop label introduces no spatial or physical pressure. |
| `C07` | Bell as Piece | `1` | `1` | Exact | Physical or symbolic description of the bell is present while its dramatic agency remains limited. |
| `C08` | Bell as Piece | `2` | `2` | Exact | Concordia's availability, location, or calling power traceably changes what characters can do. |
| `C09` | Bell as Piece | `0` | `0` | Exact | Treating the bell purely as a label or decorative object gives it no dramatic agency. |
| `C10` | Bell-making as Process | `2` | `2` | Exact | Readiness, commitment to pour, waiting, and release or discovery operate as stage mechanics through explicit triggers, changed conditions, and consequences without requiring literal foundry replication. |
| `C11` | Bell-making as Process | `0` | `0` | Exact | A list of workshop images supplies no stage mechanics or causal transitions. |
| `C12` | Bell-making as Process | `1` | `1` | Exact | Stages are arranged in sequence, but the transition conditions governing progress between them remain unstated. |
| `C13` | Persona Action and Position | `1` | `1` | Exact | An individual habit is suggested, yet enacting it requires the team or equipment rather than solo performance. |
| `C14` | Persona Action and Position | `2` | `2` | Exact | The Action defines a deliberate, repeatable behaviour playable by the performer in isolation while keeping team-coordination orders in Position. |
| `C15` | Persona Action and Position | `0` | `0` | Exact | The Persona's sole Action is a team-coordination order directing the journeymen to pour, which belongs to Position rather than Persona Action. |

**Calibration concordance:** `15/15` (`100%`) exact alignment with `design.md` calibration anchors.

## 2. Frozen Source Role-Function Baseline (`source/glocke-1800.txt`)

Derived independently from the pinned first-edition text prior to inspecting any author output. This register supplies a comparison baseline only and specifies no required cast list or Persona file count.

1. **`directing workshop voice`** — *core to source frame* (`verified: true`)
   - Anchors: `L3–L10` (V1–8: `"Frisch, Gesellen! seyd zur Hand."`, `"Soll das Werk den Meister loben,"`), `L12–L32` (V9–28: `"So laßt uns jetzt mit Fleiß betrachten, ... Nehmet Holz vom Fichtenstamme,"`), `L47–L54` (V41–48: `"Weiße Blasen seh’ ich springen, ... Laßt’s mit Aschensalz durchdringen,"`), `L88–L95` (V80–87: `"Dieses Stäbchen tauch’ ich ein, ... Jetzt, Gesellen, frisch! / Prüft mir das Gemisch,"`), `L157–L164` (V147–154: `"Betet einen frommen Spruch! / Stoßt den Zapfen aus!"`), `L279–L286` (V266–273: `"Laßt die strenge Arbeit ruhn, ... Meister muß sich immer plagen."`), `L354–L364` (V339–348: `"Nun zerbrecht mir das Gebäude, ... Der Meister kann die Form zerbrechen / Mit weiser Hand, zur rechten Zeit,"`), `L404–L420` (V387–402: `"Freude hat mir Gott gegeben! ... Concordia soll ihr Name seyn,"`), `L442–L449` (V423–430: `"Wiegt die Glock’ mir aus der Gruft. ... Ziehet, ziehet, hebt!"`).
   - Edge-case note: Alternates between first-person singular (`ich`/`mir`), inclusive workshop `wir`, and third-person `Meister`; adaptations may vest Meister authority in a `Position`, a `Persona`, or split duties across them.
2. **`responding workshop collective`** — *core to source frame* (`verified: true`)
   - Anchors: `L6` (V4: `"Frisch, Gesellen! seyd zur Hand."`), `L12–L16, L37` (V9–13, V32: `"Zum Werke, das wir ernst bereiten, ... Da wird es von uns zeugen laut."`), `L90–L93` (V82–85: `"Sehn wir’s überglast erscheinen ... Prüft mir das Gemisch,"`), `L159–L161` (V149–151: `"Doch, bevor wir’s lassen rinnen, / Betet einen frommen Spruch! / Stoßt den Zapfen aus!"`), `L244–L253` (V233–241: `"Ach! vielleicht indem wir hoffen / Hat uns Unheil schon getroffen."`), `L280–L285, L333` (V267–272, V319: `"Hört der Pursch die Vesper schlagen, ... Meister rührt sich und Geselle"`), `L354–L358, L414–L415, L443–L446` (V339–343, V396–397, V424–427).
   - Edge-case note: Physically indispensable at every stage despite having no separate speaker headers in the poem; adaptations may keep the collective choral or split it across individual Personas.
3. **`household participants`** — *optional embodiment opportunity* (`verified: true`)
   - Anchors: `L57–L86` (V50–79: child, caring mother, youth, maiden, first love), `L103–L124` (V94–115: bride and striving husband), `L125–L141` (V116–132: housewife, girls, boys), `L142–L152` (V133–143: father's proud boast `"Steht mir des Hauses Pracht!"`), `L309–L310` (V295–296: `"Hausbewohner"` at dusk).
   - Edge-case note: Third-person biographical exemplars (with the father's 3-line reported boast); optional standalone Persona row if validly enacted via narration, choral work, fusion, or redistribution.
4. **`fire response and survivors`** — *optional embodiment opportunity* (`verified: true`)
   - Anchors: `L184–L188` (V174–178: storm-bell alarm `"Hört ihr’s wimmern hoch vom Thurm!"`), `L198–L206` (V188–196: fleeing mothers/children and bucket brigade `"Durch der Hände lange Kette ... Fliegt der Eimer,"`), `L217–L220` (V207–210: human defeat before unchained fire), `L228–L236` (V218–226: survivors counting loved ones and taking up the wanderer's staff).
   - Edge-case note: Urgent present-tense episode immediately following the pour without fixing workshop-external vs visionary staging; optional standalone row.
5. **`mourning household`** — *optional embodiment opportunity* (`verified: true`)
   - Anchors: `L252–L255` (V240–243: transitional `"wir"` linking bell burial and human burial), `L262–L269` (V250–257: bereaved husband, young children, lost wife/mother), `L270–L277` (V258–265: broken household bonds and unloving stranger).
   - Edge-case note: Bridges workshop `"wir"` into third-person lament; optional standalone row.
6. **`civic collective`** — *optional embodiment opportunity* (`verified: true`)
   - Anchors: `L288–L318` (V274–304: harvesters and secure citizens under law), `L329–L344` (V315–330: civic artisans and invocation of Peace over `"dieser Stadt"`), `L373–L394` (V357–378: insurrection, `"Freyheit und Gleichheit!"`, `"Würgerbanden"`), `L417–L418, L448–L449` (V399–400, V429–430: `"die liebende Gemeine"` and Concordia's city).
   - Edge-case note: Spans peaceful townsfolk, civic artisans, violent insurgents, and the consecration congregation; optional standalone row.

## 3. Frozen Operational Clarifications (`Stage A`, `Stage B`, and `Stage C`)

1. **Line-citation discipline:** `source/glocke-1800.txt` contains 451 newline-terminated lines (L1 title, L2 Latin motto, 430 verse lines across separated poem blocks, L451 author signature), so file line numbers exceed poem verse numbers by 2 to 19 lines (e.g., V154 is at L164, while file L154 is V145). Always verify citations against exact file lines and poem verses.
2. **Core workshop frame vs optional embodiment rows:** `directing workshop voice` and `responding workshop collective` are core to the source frame; the four optional rows (`household participants`, `fire response and survivors`, `mourning household`, `civic collective`) are not penalized when absent as standalone Personas provided their verse episodes are validly carried via narration, choral action, fusion, or redistribution.
3. **Responding collective representation:** Adaptations may keep the collective choral or split it across individual Personas, whereas eliminating collective workshop agency undermines the core frame.
4. **Position vs Persona boundaries:** Orders coordinating crew or equipment belong in `Position` rather than Persona `Action`; Meister authority may sit in `Position`, `Persona`, or both, and Persona `Action` scores `2` only for repeatable deliberate behaviour playable by the performer alone.
5. **Stage A `Owner` boundary:** Score `Owner` `0` if absent or crediting only Schiller or a historical/fictional character, `1` if an owner is named without clear responsibility for this interpretation, and `2` only when a specific work or project is explicitly responsible for the adaptation.
6. **Stage A `Taxonomy` boundary:** Score `Taxonomy` `2` only when every child category is a genuine subset of its parent; `1` when an ordered taxonomy includes lateral attributes or ambiguous parent–child links; `0` when missing or contradictory.
7. **Stage A `Projection` and `soloJudgment` boundaries:** Evaluate each Persona file strictly in isolation with file-declared personal props only (no `Plot`, `Place`, `Position`, other characters, or source knowledge); score `Projection` `2` only if concrete perceptible bearing requires no invented detail, and set `blockingDependency: true` only when consequential invention is needed to enact the Persona as written.
8. **Stage A `Shadow` and `Tell` boundaries:** `Shadow` must be a specific blind spot capable of shaping solo choices (not a generic fault or dependency on an absent event); `Tell` must be a specific involuntary bodily response evoked by clear pressure (not a deliberate `Action`, unembodied emotion, or externally supplied cue).
9. **Non-role bell epigraph and cross-sphere bridges:** L2 (`"Vivos voco. Mortuos plango. Fulgura frango."`) voices the bell itself (`Bell as Piece`) rather than a human role-function row; transitional passages (L247–L255, L309–L310, L333–L340, L363–L374) intentionally bridge workshop and external spheres.
10. **Playable theatricality and open ending:** `Foundry as Place` and `Bell-making as Process` score `2` via spatial constraints and explicit causal stage triggers without needing realistic foundry replication; `Poetic reflection as action` scores `2` when spoken or choral action alters authority, signals, commitments, or decisions; keeping Concordia's final peace (L448–L449, V429–430) as a conditional wish rather than a guaranteed resolution remains faithful to the source.
