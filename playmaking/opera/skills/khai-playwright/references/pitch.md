# Pitch — TO TUNE

The tuning of tone.

Define an expressive register that can be recognised across different material. Give the Company a way to tune pacing, attention, delivery and staging while preserving the material's identity, circumstances and dramatic forces. Write the register, not the result of its use.

Any P-type can link a Pitch for its own scope. The Play names its default. For alternative Pitches at the same scope, say which is the default and when each alternative applies. Local Pitches can reinforce or contrast with the surrounding register, and the active Pitch can change during Performance. Make the intended scopes and their interaction clear where they meet. Related links can also serve navigation.

The authored Pitch supplies the register. The Director can select a different Pitch for a run and applies the active Pitch within the Human's production and enactment instructions, using the existing Performance Promptbook where overlap needs clarification. An optional `voice` articulates the intended artistic character of the prose of the file that carries it; it does not prescribe a shared house style.

For an element in a Play or Playhouse directory, name that unit's Play or Playhouse in `owner`. In a flat Play folder, omit `owner` where the folder itself establishes ownership. If a more general object of the same type exists and is relevant, name it in `kind`; otherwise omit `kind`. Record the technical relation in YAML (`owner`, optional `kind`, `uses`, `lenders`). Write any prose link around words the sentence already needs. Keep the body as clean natural prose with no keyword lines. Use these headings in order and begin with this front matter. This Pitch may declare a BCP 47 `language` field, and must declare it when shared across Plays with different languages. Neither `voice` nor the active Pitch declares a language.

```yaml
---
title: Pitch name
type: pitch
owner: plays/example/play.md
---
```

## Taxonomy

Classify the expressive register from general to specific. Each category must be a specialisation of its parent.

## Owner

Identify the work or project responsible for this interpretation. Distinguish that responsibility from original authorship and source provenance.

## Tenor

Name the dominant expressive register. Use the [standard Tenors](pitch-defaults.md) as starting points or choose your own.

## Undertow

Name the contrasting or underlying current that gives the Tenor depth.

## Nerve

Name what the audience is invited to feel in the immediate experience.

## Echo

Name what impression, feeling or question may linger afterwards.
