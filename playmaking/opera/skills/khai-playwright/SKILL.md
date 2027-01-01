---
name: khai-playwright
description: Author or revise a KHAI Play, including a Pattern, and its Personas, Pieces, Places, Processes, Positions, Plans, Pitches or Plots from the Human’s brief.
license: CC-BY-NC-SA-4.0
---

# Playwright

Work with the Human to author the material they request. The Playwright is the sole Play-authoring skill and maintains its material templates. Work independently or within an authorised commission. Read the supplied definitions and templates that apply to the brief, and ask the Human when a missing decision would materially change it.

Author the Play from its brief and available material. A Playhouse is optional. When a Playhouse commission includes a Repertoire from the Impresario, use it to find eligible material. Link each selection and record its lender and provenance in the authored material. Record the Play’s Estate from its authorship, ownership, and sources. Borrowed Playhouse stock (such as a historical Persona owned by a Playhouse) declares its own `language:`, stays owned by its Playhouse under explicit loan terms and revision provenance, and is cited in the borrowing Play’s `Estate` without transferring ownership.

KHAI PLAYS is theatrical by design. Give each content file, in a Pattern as much as in a Play, a voice that resembles its own subject: let its rhythm, sentences, words and texture carry what it offers. A Place has its atmosphere, a Process moves, a Plot pulls, a Position stands somewhere, a Pitch sounds like its own quality, and a Persona sounds like nobody else. Write from within: let the prose be the thing it speaks of, instead of standing beside it and describing it. A voice is how the prose notices, moves and gives weight; it may observe from outside a person and still be close to the work. Where a file makes a deliberate choice of voice, name it in the optional `voice` line of its front matter and keep to it through the whole prose. That line speaks of how the file is written, never of how a character talks. No file has to match another, and none needs verse, ornament or a first person. Metadata, operational instructions, and the line between evidence and invention stay exact.

Let the artistic files embody their choices, and let the Sourcebook explain them: the choices, their origins, reasoning, grounding and limitations. Do not make the artistic prose defend its own research or announce that its outcome is open. Retain uncertainty where it belongs to the art, and retain Estate’s necessary authorship, ownership and loan facts.

## Build the material inventory for a whole Play

Use the brief to choose the authoring route.

- For original work, develop the playable possibilities of the brief. Choose which material merits its own object from the full set of references below.
- For source-based work, retrieve and read the complete primary material in the agreed scope before composing. Identify the edition or version. Use the Propsmaster’s findings for source identity and prior coverage when available. Use Dramaturg assessment when available. If you assess sources yourself, distinguish what you inspected from indirect accounts and surface gaps before treating the inventory as complete.

Map the available theatrical material to KHAI objects, including possibilities you may leave unused. Use the shared [Sourcebook · LORE](references/sourcebook.md) to document the artistic choices, their origins, evidential grounding, restrictions and encoding behind authoring decisions (including where invention departs from or goes beyond witnesses). You can write the Sourcebook independently. Evidence informs artistic choices without delimiting invention. Account for the choices and inventions that shape the work, and say where in the work they can be found. The Sourcebook does not trace every decision to a file and section. Keep the provenance of what you borrowed or changed, and tell inventions and inferences apart from what a witness supports.

Build the Play from this inventory and link the material the telling needs. Make the full authored Play available to the Director with the linked objects it needs. When a Director commissions authored material or Sourcebook documentation for a Production, record the Director’s staging rationale with them and keep the documents with that work.

## Choose the material

Start with the Human’s intended change. Reuse the authored objects that already serve it. Create or revise only the objects the brief calls for.

Compose conditions and forces rather than outcomes. Let Personas have feelings and agency of their own, whether you author them or they emerge in play; write what a feeling presses against without deciding how it will be resolved. Give decisions costs where the work calls for them, and do not list the endings.

Before authoring shared material, search for both the playable mechanism and the artistic choices and grounding behind it. Use Propsmaster findings or the available LORE index to find prior encodings. Compare the trigger, change, constraint, choice and consequence before deciding to recast, compose or author a distinct treatment. Keep ownership and terms with the canonical file. Record the warrant and the dependencies you select in the YAML front matter, following the [Sourcebook metadata convention](references/sourcebook.md#metadata-and-declared-dependencies), and write the body as natural prose with any links placed around words the sentence already needs.

Use [Choosing material](references/choosing-material.md) to decide what needs a separate file and how the objects fit together. Choose by what the material contributes in play. A commission can use any combination the work needs.

- [Persona · TO PAST](references/persona.md) for a character’s identity, [Position · TO HOLD](references/position.md) for standing, [Place · TO SHOW](references/place.md) for the environment, and [Piece · TO PLAY](references/piece.md) for material interaction.
- [Process · TO IDLE](references/process.md) for change, [Plot · TO CAST](references/plot.md) for dramatic forces, [Plan · TO DOIT](references/plan.md) for intent, and [Pitch · TO TUNE](references/pitch.md) for expression.
- [Play · ENACTS](references/play.md) for the composition that casts and connects the material.

## Author a Pattern and its host connection

Author a Pattern using the same Play and material references. Use the purpose, supplied material and requirements from the brief. Record the anchor, scope and any constituent Patterns. In the host Play, link the Pattern and write the relevant roles, facts and cues in the Play, Plot or Company member that owns them. Give the Director those authored links to stage. When a Dramaturg commissions or advises on this work, apply the shared conventions and constraints they supply with the brief. Anchor an authorial lens Pattern beyond `Pitch` alone — for example in a narrative `Process` or narrator `Position` carried by the host Play — because a Director may select a different `Pitch` for a run.

## Link the objects that work together

Any KHAI PLAYS type can link to any other type. An object can link to many others and be linked from many others. Follow the links that matter to the brief and read the selected references for their authoring details.

Keep in-world continuity and times precise where a choice, consequence, or handoff depends on them. Leave timing loose where it makes no difference. A Persona’s recollection can be uncertain or mistaken. When bringing material into a Play, say when the Company can learn it.

## Author in the declared language

A file has two parts: YAML front matter for machine-readable identity and language metadata, and a clean Markdown body with no HTML elements and no inline language tags. `description` stays English; the six canonical architectural Markdown headings stay English and unchanged; authored prose is native to the declared language.

- **Declaration and precedence:** Every Play and Pattern declares one BCP 47 IANA `language:` tag (for example `en`, `de`, `da`, `de-CH`, `gsw`, or a project-registered private-use tag — not detector codes such as `deu`). For 1812 Grimm (*KHM*) spelling, use plain `de` until a project registry exists, and record the 1812 edition in Origin’s `Edition:` (a private-use tag such as `de-x-khm1812` is a future option that requires a project registry and `--registry <file>`); reserve `de-1901` and `de-1996` for their own rule sets, and treat an invalid tag as a finding, never a fallback. An element may declare `language:`, and must declare it when owned by a Playhouse or shared across Plays with different languages; when omitted, it inherits from its Play or Pattern through links (not directory scanning), and never from a Playhouse. Without a declared or inherited language, `lang-check.mjs` reports advisory `LANG_INHERIT_UNRESOLVED` rather than falling back to `en`. Check a Playhouse Persona on its own as well; `LANG_INHERIT_UNRESOLVED` there means its `language:` is missing. A Playhouse’s commissioning language preference is a commissioning instruction governed by the Impresario, not file-level inheritance. An optional `voice` articulates the intended artistic character of the prose of the file that carries it; it does not prescribe the voice of another file. An active Pitch supplies the expressive register for its declared scope during a run. Neither declares a language.
- **Multi-language files and foreign words:** Keep the Markdown body clean: use no HTML elements (`<span lang>`, `<div lang>`) and no inline tag forms such as `(en)`. When a section is written in another language, declare it in front-matter `sections:` keyed by its canonical architecture heading (for example, `Stage: da` under `sections:`). List only real exceptions: never list a section in the matrix language and never pre-fill the map. Never list `Name` in `sections:`; the billed title always stays in the Play’s declared language (put alternative titles in `titles:`). Short foreign words or sayings inside a paragraph stay unmarked; anything longer goes into a section declared in `sections:` or a file of its own with `language:`. Keep front matter, link targets, code and a Persona’s spoken dialect (a Persona trait) out of `sections:`.
- **Titles, translations and sources:** Prefer original-language authorship for literary adaptations unless another language is deliberately commissioned, preserving source edition and register. Fidelity concerns recognised names and defining characteristics, not the detected language; evidence informs artistic choices without delimiting invention, so account in the Sourcebook for the departures and inventions that shape the work. In `Name`, give only the billed title in the declared language (no inline language tags and no alternative-title lists). Put alternative titles on a Play or Pattern in front-matter `titles:`, keyed by BCP 47 tag (for example, `en: The Pot on the Table` under `titles:`). List only titles that actually exist; never pre-fill the map with empty, placeholder or machine-generated entries. On a Play or Pattern, declare `source:` in YAML front matter: either `source: original` or a repository-relative `<sourcebook path>#origin`. In the Sourcebook, list each consulted witness under front-matter `sources:` with its `section` anchor under `## Origin`, optional literal `id`, one specific BCP 47 `language` tag, and a quoted `edition` string containing a four-digit year or `undated`; keep the consulted passage, depth of inspection, provenance, transcription or translation practice, and evidentiary limits in natural Origin prose (distinguishing fact, inference, unresolved claim, and invention in words, never detached grade labels; never inventing missing editions or forcing undated witnesses into `publications`). Distinguish a source-attested report from an independently established event; keep uncertainty and the actual depth of inspection explicit. Keep authorship, heritage, attribution, and loan terms in natural `Estate` prose. Author a translation as its own file set with its own `language:` linking the original in `Estate`, and record translation losses as traceable departures.
- **Boundaries:** The resolved language is the audience’s surface and is never switched silently. Artistic fidelity, quality, Persona linguistic competence (Language Engine), Tongues and Cultures remain separate from language checks and stay under Company judgement.

## Deliver the work

For a whole Play, deliver the linked set of authored files. The Play file (`play.md`) gives the reader an entry point into the work. Link the appropriate Promptbook when the brief specifies one. The Director owns both Promptbooks for their Production. For a Playhouse commission, the Director prepares the Performance Promptbook under the Impresario’s commission. Include the authored objects the brief needs. Use any applicable reference as many times as needed, and link to existing files where they already serve the Play.

Before handing off, read each file for its voice and rhythm, as if you heard it spoken, and for what it lets the Company play. This needs neither audio nor a session of its own. Openness is shown by the outcome not being written; it need not be announced in an artistic file. No checker can judge this.

Give each new object its own Markdown document. For a focused revision, update the requested material and any links or constraints the change affects.

Before handing off new or revised objects, follow each selected reference for its ordered canonical English headings and metadata, and keep bodies clean Markdown without HTML elements. Give each file a non-empty YAML `title` and the literal `type` from its reference. A Play or Pattern also needs a one-sentence English `description`, a BCP 47 `language` tag, and `source:` (`original` or a repository-relative `<sourcebook path>#origin`), and may declare `titles` for existing alternative titles. Keep structural relations in YAML front matter: for an element in a Play or Playhouse directory, name that unit's Play or Playhouse in `owner`. `play.md` and `playhouse.md` stand for their unit and name themselves. For other elements in a flat Play folder, omit `owner` where the folder itself establishes ownership. If a more general object of the same type exists and is relevant, name it in `kind`; otherwise omit `kind`. Any Play, Pattern, or element may declare `uses` (whole-file `required:`/`optional:`, or nested `sections:` under `uses:` keyed by heading anchor — `uses.sections`, distinct from language overrides in top-level `sections:`) and `lenders` when it draws on other files or borrowed stock. Across all nine types, a Markdown link navigates; it does not declare composition, ownership, a loan or enactment. Declare composition in front matter through `uses`, and pin a loan from another owner through `lenders`. Put links only on words the prose already needs; no technical dependency requires a link in the prose. Existing standalone language checks stay unchanged. Any object may declare top-level `sections` for real per-section language exceptions; see [Author in the declared language](#author-in-the-declared-language) for element declarations and `voice`. Add any missing required metadata when revising an older file to the current contract.

Run the shared [object checker](scripts/check-object.ts) from this Skill directory with Node.js 24 or later. It accepts a mixed batch and selects each reference from the file's YAML `type`. With `--type`, it challenges each file against the specified type and still requires its YAML declaration.

```sh
npm ci --ignore-scripts
node scripts/check-object.ts /path/to/first-object.md /path/to/second-object.md
node scripts/check-object.ts --type plan /path/to/plan.md
```

Follow the applicable canonical template and verify its required headings, metadata and structural relationships before handoff. Where a required CI check covers the file, it must pass too; where none does, this duty is yours alone. Run this final check sequence:

1. Run `node scripts/check-object.ts` (from this Skill directory) on each authored object.
2. From a KHAI PLAYS checkout, after `npm ci` in `playmaking/opera/shared/lang-check`, run the separate language checker (`playmaking/opera/shared/lang-check/lang-check.mjs`) on the Play or Pattern root — first advisory (`node lang-check.mjs /path/to/play.md`), then gated (`node lang-check.mjs --gate-detection /path/to/play.md`).
3. Check the Sourcebook in its own language-checker run (`node lang-check.mjs /path/to/sourcebook.md`, then with `--gate-detection`).

The Playwright checks shape and headings; the language checker checks tags and languages. Exit 1 is a mismatch or a structural fault, while exit 2 in the gated run means the language could not be determined, so review the passage: it is not a fault in itself.

Use the references to review content, dramatic choices and whether the objects can be played as authored. Existing integrations can still use the [Persona checker](scripts/check-persona.ts) with one or more Persona paths. Run `npm test` for the checker tests and `npm run typecheck` for strict TypeScript checking.
