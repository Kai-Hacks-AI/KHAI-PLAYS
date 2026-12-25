# Persona — TO PAST

The waking of awareness.

Give one performer enough to embody the Persona alone in an empty room, using this file and any props it defines. Link related objects for navigation. Leave the performer room to respond.

Use these headings in order and begin with this front matter. This Persona may declare a BCP 47 `language` field, and must declare it when owned by a House or shared across Plays with different languages; keep spoken dialect as a Persona trait, keep the body clean Markdown without HTML, leave short foreign words unmarked, and declare longer passages in another language via front-matter `sections:` (listing only real exceptions) or a separate file. Check a House Persona on its own as well; `LANG_INHERIT_UNRESOLVED` there means its `language:` is missing.

```yaml
---
title: Persona name
type: persona
---
```

## Taxonomy

Classify from general to specific. Each category must be a specialisation of its parent.

## Owner

Identify the work or project responsible for this interpretation. Distinguish that responsibility from original authorship and source provenance.

## Projection

Show what others can perceive of the Persona, including bearing and speech. State in plain prose what others hear, read or perceive of the Persona’s languages so the file stays playable alone in an empty room, keeping the Persona’s language capability distinct from the Persona’s document language, the Play’s language, the audience language and the language of any Publication. Where language ability matters in play and the Pattern files exist, link the Persona’s channel widths, Tongue `Position`(s) and any Culture `Position`(s) with `- Uses (required)` or `- Uses (optional)`. Otherwise the prose is enough. When a Persona works across several languages, you may group those links and concise notes under an optional `### Language` subsection inside `Projection`. Keep spoken dialect as a Persona trait rather than a `sections:` override.

## Action

Define one characteristic, deliberate physical move.

## Shadow

Define what the Persona does not know about itself.

## Tell

Define one involuntary physical signal that emerges under pressure, distinct from Action.

Projection reaches the room. Shadow stays outside the Persona's awareness. Action is chosen. Tell escapes.
