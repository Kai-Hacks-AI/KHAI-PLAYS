# Position — TO HOLD

The holding of forms.

Define the standing that can be held, apart from the identity of its holder. Any entity that can bear the standing may hold it. A Position can be vacant, held by one holder exclusively, or held by several holders at the same time, as the standing and its casting allow. Concurrent holders can each hold it independently. One holder can hold several Positions, whose obligations can compete. Holding can begin, end or pass to another holder while the underlying entities retain their identities.

Link related objects for navigation. The casting establishes the opening holders or vacancy, the concrete remit and any counterparts or conditions that matter. Performers carry forward changes in holding and their consequences during Performance. The authored Position continues to define the same standing.

For an element in a Play or Playhouse directory, name that unit's Play or Playhouse in `owner`. In a flat Play folder, omit `owner` where the folder itself establishes ownership. If a more general object of the same type exists and is relevant, name it in `kind`; otherwise omit `kind`. Record the technical relation in YAML (`owner`, optional `kind`, `uses`, `lenders`). Write any prose link around words the sentence already needs. Keep the body as clean natural prose with no keyword lines. Use these headings in order and begin with this front matter. This Position may declare a BCP 47 `language` field, and must declare it when shared across Plays with different languages; standing does not imply linguistic competence or cultural belonging.

```yaml
---
title: Position name
type: position
owner: plays/example/play.md
---
```

## Taxonomy

Classify the standing from general to specific. Each category must be a specialisation of its parent.

## Owner

Identify the work or project responsible for this interpretation. Distinguish that responsibility from original authorship and source provenance.

## Has

Name the rights, powers, privileges or claims the standing confers. Give their scope where it matters.

## Obligations

State the obligations or conditions that apply while the Position is held. Express them so those who act through or recognise the holder can tell what is required.

## Loses

Name the options, privileges or claims that holding costs, limits or excludes.

## Drives

Name the direction of pressure created by what the Position grants, requires and costs. Give the holder competing pressures where they belong; show openness by leaving the conduct and its consequences unwritten.
