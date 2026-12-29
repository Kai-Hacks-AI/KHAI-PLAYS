# Persona — TO PAST

The waking of awareness.

Give one performer enough to embody the Persona alone in an empty room, using this file and any props it defines. Link related objects for navigation. Leave the performer room to respond. Feelings may belong to the Persona at the opening or emerge in Performance. Write their pressure, not their compulsory resolution.

Use these headings in order and begin with this front matter. For an element in a Play or Playhouse directory, name that unit's Play or Playhouse in `owner`. In a flat Play folder, omit `owner` where the folder itself establishes ownership. If a more general object of the same type exists and is relevant, name it in `kind`; otherwise omit `kind`. Record the technical relation in YAML (`owner`, optional `kind`, `uses`, `lenders`). Write any prose link around words the sentence already needs. This Persona may declare a BCP 47 `language` field, and must declare it when owned by a Playhouse or shared across Plays with different languages; keep spoken dialect as a Persona trait, keep the body clean natural prose without HTML or keyword lines, leave short foreign words unmarked, and declare longer passages in another language via top-level front-matter `sections:` (listing only real exceptions) or a separate file. Check a Playhouse Persona on its own as well; `LANG_INHERIT_UNRESOLVED` there means its `language:` is missing.

```yaml
---
title: Persona name
type: persona
owner: playhouses/example/playhouse.md
uses:
  required:
    - patterns/language/process/speaking/mother-tongue.md
---
```

## Taxonomy

Classify from general to specific. Each category must be a specialisation of its parent.

## Owner

Let the Persona’s ties be perceptible in its own voice: whom or what this Persona belongs to, answers to or refuses to answer to. File ownership and provenance belong in the front matter and records.

## Projection

Show what others can perceive of the Persona, including bearing and speech. Make clear, in the Persona’s own prose, what others hear, read or perceive of the Persona’s languages so the file stays playable alone in an empty room, keeping the Persona’s language capability distinct from the Persona’s document language, the Play’s language, the audience language and the language of any Publication. Where language ability matters in play and the Pattern files exist, record the Persona’s channel widths, Tongue `Position`(s), and any Culture `Position`(s) in front-matter `uses:` (illustrative width paths are examples, not mandatory Persona competence). Otherwise the prose is enough. Record the technical relation in YAML. Write any prose link around words the sentence already needs. When a Persona works across several languages, you may gather those notes under an optional `### Language` subsection inside `Projection`. Keep spoken dialect as a Persona trait rather than a `sections:` override.

## Action

Define one characteristic, deliberate physical move.

## Shadow

Define what the Persona does not know about itself.

## Tell

Define one involuntary physical signal that emerges under pressure, distinct from Action.

Projection reaches the room. Shadow stays outside the Persona's awareness. Action is chosen. Tell escapes.
