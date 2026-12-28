# Plan — TO DOIT

The mapping of intent.

Give the Company enough to understand the undertaking and any authored starting progress from this file alone. The Play casts concrete Personas, Places and Pieces. Plans can coexist, compete or continue across Plots. Performers manage what happens after the opening.

For an element in a Play or Playhouse directory, name that unit's Play or Playhouse in `owner`. In a flat Play folder, omit `owner` where the folder itself establishes ownership. If a more general object of the same type exists and is relevant, name it in `kind`; otherwise omit `kind`. Record the technical relation in YAML (`owner`, optional `kind`, `uses`, `lenders`). Write any prose link around words the sentence already needs. Keep the body as clean natural prose with no keyword lines. Use these headings in order and begin with this front matter. This Plan may declare a BCP 47 `language` field, and must declare it when shared across Plays with different languages; keep the target verdict markers unchanged, keep the body clean Markdown without HTML, leave short foreign words unmarked, and declare longer passages in another language via front-matter `sections:` (listing only real exceptions) or a separate file.

```yaml
---
title: Plan name
type: plan
owner: plays/example/play.md
---
```

## Taxonomy

Classify the undertaking from general to specific by what it seeks to accomplish.

## Owner

Identify the work or project responsible for this interpretation. Distinguish that responsibility from original authorship and source provenance.

## Direction

Say what the undertaking seeks to achieve and why it matters.

## Orders

Name what each participant undertakes and who is responsible for each handoff. Express the commitments the cast inherits.

## Implementation

Set what the work depends on, including access, resources, permissions and limits. Give the conditions needed for the approach to work.

## Targets

Define each observable result and record any authored starting verdict. Use `[ ]` for open, `[x]` for achieved, `[F]` for failed, `[W]` for withdrawn and `[-]` for inapplicable. Ground settled verdicts in what has happened or been decided. Resolution means every target is settled. Success depends on the results achieved.

The Play can begin at any point in the undertaking. Its casting records the concrete progress and verdicts it inherits. Performers carry that progress forward against the same authored target definitions.
