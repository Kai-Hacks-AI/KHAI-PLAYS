# Play — ENACTS

The staging of tales.

Bring independently defined material into one telling. Establish what the performers inherit and leave what follows in their hands.

Use these headings in order and begin with this front matter. Give the Play a one-sentence English description for discovery, a BCP 47 `language` tag for its prose, and `source:` (`original` or a repository-relative `<sourcebook path>#origin`). `play.md` stands for the Play, so `owner` names `play.md` itself. Elements selected through front-matter `uses:` inherit this language unless they declare their own; prose-only links are not followed for language checking on new-form files. List selected material in front-matter `uses:` (whole-file `required:`/`optional:`, or nested `sections:` under `uses:` keyed by heading anchor — `uses.sections`, distinct from language overrides in top-level `sections:`) and borrowed revisions in `lenders:`. Record the technical relation in YAML. A Play may select another Play in `uses` without acquiring its ownership or prescribing its enactment. Whether and how that Play enters the telling remains an artistic choice. Write any prose link around words the sentence already needs. An optional `voice` articulates the intended artistic character of this file's prose, not its language. An optional `titles` map lists only existing alternative titles (never pre-filled), and an optional `sections` map lists only real per-section language exceptions (never pre-filled).

```yaml
---
title: Der Topf
type: play
description: One sentence describing the Play.
language: de
source: original
owner: plays/example/play.md
titles:
  en: The Pot on the Table
uses:
  required:
    - plays/example/place/kitchen.md
---
```

## Estate

Write the Play's authorship, ownership or stewardship, and heritage in natural Estate sentences. Distinguish the Play's ownership or stewardship from that of its sources and borrowed objects, identifying lenders and noting provenance and loan terms here. Record each lender's pinned commit SHA in front-matter `lenders:` and declare `source:` (`original` or a repository-relative `<sourcebook path>#origin`) in front matter — do not add a bare `Source:` line to new files. Record each source's BCP 47 `language`, quoted `edition`, optional literal `id`, and `section` anchor in the Sourcebook's front-matter `sources:`, keeping consulted passage, inspection depth, provenance, and transcription or translation practice in natural Origin prose. Casting or reuse preserves ownership. For a translation, link the original as its own file set.

## Name

Give only the billed title in the Play's declared language (never list `Name` in `sections:`). Keep the body clean Markdown with no inline language tags or alternative-title lists; put any existing alternative titles in front-matter `titles:` instead.

```markdown
Der Topf
```

## Arc

Link the Plots and show the telling they make together. Say where their pressures enter in sequence, coexist, return or persist across Scenes.

## Company

Link the available Personas, Places, Pieces, Processes, Positions, Plans and Pitches. Say which concrete objects answer the requirements of each Plot and Plan and which material is required or optional. Name the default Pitch and the conditions for any alternative.

## Triggers

Set what is true and who knows it at the opening, including each Plan's inherited progress. Give the conditions that bring a Plot into play, bring it back or end its pressure. Carry forward what play changes.

## Stakes

Name what matters across the telling and what the performers' choices can change. Let competing Plans, unsettled targets and the consequences of earlier choices press on what comes next. Name the forces that meet, their costs and the end conditions; do not list the endings.

Estate and Name give the telling its identity. Company and Triggers put it in play. Arc and Stakes give it shape and pressure.
