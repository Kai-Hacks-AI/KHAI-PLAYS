# Process — TO IDLE

The moving of conditions.

Define a change and the forces that shape it. Give the Company enough to recognise and carry the change without a particular Persona, Place or Piece. A Process may start or change through deliberate action, an unintended effect, or conditions that develop on their own. It can continue without intervention and interact with other Processes.

Link related objects for navigation. The casting supplies the concrete conditions and establishes the state and any effects already present at the opening. Performers carry these forward across Plots and Scenes. A Process may begin before the Play or remain active after it ends. The authored Process remains the account of how the change works.

For an element in a Play or Playhouse directory, name that unit's Play or Playhouse in `owner`. In a flat Play folder, omit `owner` where the folder itself establishes ownership. If a more general object of the same type exists and is relevant, name it in `kind`; otherwise omit `kind`. Record the technical relation in YAML (`owner`, optional `kind`, `uses`, `lenders`). Write any prose link around words the sentence already needs. Keep the body as clean natural prose with no keyword lines. Use these headings in order and begin with this front matter. This Process may declare a BCP 47 `language` field, and must declare it when shared across Plays with different languages; keep canonical anchors untranslated.

```yaml
---
title: Process name
type: process
owner: plays/example/play.md
---
```

## Taxonomy

Classify the change from general to specific. Each category must be a specialisation of its parent.

## Owner

Identify the work or project responsible for this interpretation. Distinguish that responsibility from original authorship and source provenance.

## Initiated by

Name what brings the change into operation and what makes its onset apparent. Distinguish the initiating condition from evidence that may arrive later.

## Direction

Describe how circumstances develop while the Process operates. Give any stages, cycles or branches that matter.

## Lever

Name what sustains, accelerates, inhibits or ends the change. Include relevant resistance, constraints or interactions, whether or not anyone intervenes.

## Effect

Describe the effects that can remain as the Process advances, pauses or ends. Give what a later Scene, Plot or Process can inherit, conditional on what has happened.
