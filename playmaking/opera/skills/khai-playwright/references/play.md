# Play — ENACTS

The staging of tales.

Bring independently defined material into one telling. Establish what the performers inherit and leave what follows in their hands.

Use these headings in order and begin with this front matter. Give the Play a one-sentence English description for discovery and a BCP 47 `language` tag for its prose. Linked elements inherit this language unless they declare their own. An optional `voice` governs register, not language. An optional `titles` map lists only existing alternative titles (never pre-filled), and an optional `sections` map lists only real per-section language exceptions (never pre-filled).

```yaml
---
title: Der Topf
type: play
description: One sentence describing the Play.
language: de
titles:
  en: The Pot on the Table
---
```

## Estate

Record the Play's authorship, ownership or stewardship, and heritage. Distinguish the Play's ownership or stewardship from that of its sources and borrowed objects. Link sources, identify lenders and note relevant provenance and terms. Casting or reuse preserves their ownership. For a translation, link the original as its own file set.

Include exactly one `Source:` line: either `Source: [title](<sourcebook path>#origin)` or `Source: original work`. Record the source's language (a BCP 47 tag), edition and transcription or translation practice in the Sourcebook's Origin, not in Estate.

```markdown
Source: [Kinder- und Hausmärchen](sourcebook.md#origin)
```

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

Name what matters across the telling and what the performers' choices can change. Let competing Plans, unsettled targets and the consequences of earlier choices press on what comes next.

Estate and Name give the telling its identity. Company and Triggers put it in play. Arc and Stakes give it shape and pressure.
