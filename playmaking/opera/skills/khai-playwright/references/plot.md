# Plot — TO CAST

The casting of forces.

Give the Company enough to understand the dramatic forces from this file alone. A Plot can continue across Scenes and share a Scene with other Plots. The Play casts concrete Personas, Places and Pieces. Performers choose what to do and carry what follows.

For an element in a Play or Playhouse directory, name that unit's Play or Playhouse in `owner`. In a flat Play folder, omit `owner` where the folder itself establishes ownership. If a more general object of the same type exists and is relevant, name it in `kind`; otherwise omit `kind`. Record the technical relation in YAML (`owner`, optional `kind`, `uses`, `lenders`). Write any prose link around words the sentence already needs. Keep the body as clean natural prose with no keyword lines. Use these headings in order and begin with this front matter. This Plot may declare a BCP 47 `language` field, and must declare it when shared across Plays with different languages; keep the body clean Markdown without HTML, leave short foreign words unmarked, and declare longer passages in another language via front-matter `sections:` (for example, `Stage: da`, listing only real exceptions) or a separate file.

```yaml
---
title: Plot name
type: plot
owner: plays/example/play.md
---
```

## Taxonomy

Classify the dramatic situation from general to specific by the forces that shape it.

## Owner

Identify the work or project responsible for this interpretation. Distinguish that responsibility from original authorship and source provenance.

## Cue

Set what is already true when the Plot opens and what makes its pressure felt now.

## Aim

Name what each participant openly wants to achieve and where those intentions meet or collide.

## Stage

Set where participants are at the opening, how they can reach or affect one another, and what each can perceive or control. Include the spatial and material conditions the forces depend on, across Places where needed.

## Tension

Name who privately carries the knowledge, motive or resistance that complicates an Aim at the opening. Give that pressure something to act upon; do not write its resolution.

Cue and Stage establish the setup. Aim and Tension give the forces movement.
