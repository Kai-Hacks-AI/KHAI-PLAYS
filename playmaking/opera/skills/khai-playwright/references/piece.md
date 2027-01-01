# Piece — TO PLAY

The bearing of history.

Give one performer enough to recognise the Piece, enact one concrete interaction, and understand what it changes from this file alone. Describe any fitting or stand-in they need. The performer chooses whether and how to use it. Link related objects for navigation.

For an element in a Play or Playhouse directory, name that unit's Play or Playhouse in `owner`. In a flat Play folder, omit `owner` where the folder itself establishes ownership. If a more general object of the same type exists and is relevant, name it in `kind`; otherwise omit `kind`. Record the technical relation in YAML (`owner`, optional `kind`, `uses`, `lenders`). Write any prose link around words the sentence already needs. Keep the body as clean natural prose with no keyword lines. Use these headings in order and begin with this front matter. This Piece may declare a BCP 47 `language` field, and must declare it when shared across Plays with different languages; keep the body clean Markdown without HTML, leave short foreign words or inscriptions unmarked, and declare longer passages in another language via front-matter `sections:` (listing only real exceptions) or a separate file.

```yaml
---
title: Piece name
type: piece
owner: plays/example/play.md
---
```

## Taxonomy

Classify from general to specific. Each category must be a specialisation of its parent.

## Owner

Identify the work or project responsible for this interpretation. Distinguish that responsibility from original authorship and source provenance.

## Place

Name where the Piece belongs by default. Link its Place if it has a file. That Place links back through Holds. The Play or Plot sets the Piece's actual location or holder at the opening.

## Load Bearing

Name what the Piece enables, what an interaction changes, and what fails or becomes harder without it.

## Apparent

Describe its perceptible form and available handling.

## Yearbook

Trace the moments that changed what people could do with the Piece or why they depended on it. Let those moments show how it came to carry its present weight.

Place and Yearbook locate the Piece in space and time. Apparent is what people encounter. Load Bearing is what they come to depend on.
