# Delivering the files

This page is for whoever turns an author’s pages into finished files, checks them and delivers them. An author in a commissioned session doesn’t get it: they write [a page of prose](SKILL.md#write-a-page), and the runner does what stands here.

## From a page to a file

```sh
npm ci --ignore-scripts
node scripts/for-the-runner.ts compose < asked.json
node scripts/for-the-runner.ts check /path/to/first-object.md /path/to/second-object.md
```

`compose` puts the technical lines above the prose and changes nothing below them. It is asked with the type, the page and what is known, and answers with the finished file: `{"type": "persona", "page": "<text>", "known": {"language": "da", "owner": "playhouses/example/playhouse.md", "guid": "<UUID>"}}`. Which lines a type has, and where each comes from, stands in [runner.json](runner.json) and [templates](templates/element.json). An `owner` is left out only by `null`. A Play can’t be made this way yet, because which texts it draws on doesn’t stand on its page.

`check` says of each finding whether it is about the prose, which goes back to the author, or about the technical lines, which doesn’t.

## The technical lines

Before handing off new or revised objects, follow each selected reference for its ordered canonical English headings and metadata, and keep bodies clean Markdown without HTML elements. Give each file a non-empty YAML `title` and the literal `type` from its reference. A Play or Pattern also needs a one-sentence English `description`, a BCP 47 `language` tag, and `source:` (`original` or a repository-relative `<sourcebook path>#origin`; a Play created after a named work takes the origin path, not `original`), and may declare `titles` for existing alternative titles. Keep structural relations in YAML front matter: for an element in a Play or Playhouse directory, name that unit's Play or Playhouse in `owner`. `play.md` and `playhouse.md` stand for their unit and name themselves. For other elements in a flat Play folder, omit `owner` where the folder itself establishes ownership. If a more general object of the same type exists and is relevant, name it in `kind`; otherwise omit `kind`. Any Play, Pattern, or element may declare `uses` (whole-file `required:`/`optional:`, or nested `sections:` under `uses:` keyed by heading anchor — `uses.sections`, distinct from language overrides in top-level `sections:`) and `lenders` when it draws on other files or borrowed stock. Across all nine types, a Markdown link navigates; it does not declare composition, ownership, a loan or enactment. Declare composition in front matter through `uses`, and pin a loan from another owner through `lenders`. Put links only on words the prose already needs; no technical dependency requires a link in the prose. Existing standalone language checks stay unchanged. Any object may declare top-level `sections` for real per-section language exceptions; see [The declared language](#the-declared-language) for element declarations and `voice`. Add any missing required metadata when revising an older file to the current contract.

An element begins so, with its own type:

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

A Play begins so:

```yaml
---
title: Der Topf
type: play
description: One sentence describing the Play.
language: de
source: original
owner: plays/example/play.md
titles:
  en: The Pot on the Table
uses:
  required:
    - plays/example/place/kitchen.md
---
```

- **Any element:** Record the technical relation in YAML (`owner`, optional `kind`, `uses`, `lenders`). It may declare a BCP 47 `language` field, and must declare it when owned by a Playhouse or shared across Plays with different languages. Declare longer passages in another language via front-matter `sections:` (listing only real exceptions) or a separate file. File ownership and provenance belong in the front matter and records.
- **Persona:** Where language ability matters in play and the Pattern files exist, record the Persona’s channel widths, Tongue `Position`(s), and any Culture `Position`(s) in front-matter `uses:` (illustrative width paths are examples, not mandatory Persona competence). Otherwise the prose is enough. Spoken dialect is a Persona trait and no `sections:` override.
- **Play:** Give it a one-sentence English description for discovery, a BCP 47 `language` tag for its prose, and `source:` (`original` or a repository-relative `<sourcebook path>#origin`). `play.md` stands for the Play, so `owner` names `play.md` itself. Elements selected through front-matter `uses:` inherit this language unless they declare their own; prose-only links are not followed for language checking on new-form files. List selected material in front-matter `uses:` and borrowed revisions in `lenders:`, each with its pinned commit SHA. Do not add a bare `Source:` line to new files. Record each source’s BCP 47 `language`, quoted `edition`, optional literal `id`, and `section` anchor in the Sourcebook’s front-matter `sources:`.
- **What a choice rests on:** Record the warrant and the dependencies in the YAML front matter, following the [Sourcebook metadata convention](references/sourcebook.md#metadata-and-declared-dependencies).

## The declared language

A file has two parts: YAML front matter for machine-readable identity and language metadata, and a clean Markdown body with no HTML elements and no inline language tags. `description` stays English; the six canonical architectural Markdown headings stay English and unchanged; authored prose is native to the declared language.

- **Declaration and precedence:** Every Play and Pattern declares one BCP 47 IANA `language:` tag (for example `en`, `de`, `da`, `de-CH`, `gsw`, or a project-registered private-use tag — not detector codes such as `deu`). For 1812 Grimm (*KHM*) spelling, use plain `de` until a project registry exists, and record the 1812 edition in Origin’s `Edition:` (a private-use tag such as `de-x-khm1812` is a future option that requires a project registry and `--registry <file>`); reserve `de-1901` and `de-1996` for their own rule sets, and treat an invalid tag as a finding, never a fallback. An element may declare `language:`, and must declare it when owned by a Playhouse or shared across Plays with different languages; when omitted, it inherits from its Play or Pattern through links (not directory scanning), and never from a Playhouse. Without a declared or inherited language, `lang-check.mjs` reports advisory `LANG_INHERIT_UNRESOLVED` rather than falling back to `en`. Check a Playhouse Persona on its own as well; `LANG_INHERIT_UNRESOLVED` there means its `language:` is missing. A Playhouse’s commissioning language preference is a commissioning instruction governed by the Impresario, not file-level inheritance. An optional `voice` articulates the intended artistic character of the prose of the file that carries it; it does not prescribe the voice of another file. An active Pitch supplies the expressive register for its declared scope during a run. Neither declares a language.
- **Multi-language files and foreign words:** Keep the Markdown body clean: use no HTML elements (`<span lang>`, `<div lang>`) and no inline tag forms such as `(en)`. When a section is written in another language, declare it in front-matter `sections:` keyed by its canonical architecture heading (for example, `Stage: da` under `sections:`). List only real exceptions: never list a section in the matrix language and never pre-fill the map. Never list `Name` in `sections:`; the billed title always stays in the Play’s declared language (put alternative titles in `titles:`). Short foreign words or sayings inside a paragraph stay unmarked; anything longer goes into a section declared in `sections:` or a file of its own with `language:`. Keep front matter, link targets, code and a Persona’s spoken dialect (a Persona trait) out of `sections:`.
- **Titles, translations and sources:** Prefer original-language authorship for literary adaptations unless another language is deliberately commissioned, preserving source edition and register. Fidelity concerns recognised names and defining characteristics, not the detected language; evidence informs artistic choices without delimiting invention, so account in the Sourcebook for the departures and inventions that shape the work. In `Name`, give only the billed title in the declared language (no inline language tags and no alternative-title lists). Put alternative titles on a Play or Pattern in front-matter `titles:`, keyed by BCP 47 tag (for example, `en: The Pot on the Table` under `titles:`). List only titles that actually exist; never pre-fill the map with empty, placeholder or machine-generated entries. On a Play or Pattern, declare `source:` in YAML front matter: either `source: original` or a repository-relative `<sourcebook path>#origin`. In the Sourcebook, list each consulted witness under front-matter `sources:` with its `section` anchor under `## Origin`, optional literal `id`, one specific BCP 47 `language` tag, and a quoted `edition` string containing a four-digit year or `undated`; keep the consulted passage, depth of inspection, provenance, transcription or translation practice, and evidentiary limits in natural Origin prose (distinguishing fact, inference, unresolved claim, and invention in words, never detached grade labels; never inventing missing editions or forcing undated witnesses into `publications`). Distinguish a source-attested report from an independently established event; keep uncertainty and the actual depth of inspection explicit. Keep authorship, heritage, attribution, and loan terms in natural `Estate` prose. Author a translation as its own file set with its own `language:` linking the original in `Estate`, and record translation losses as traceable departures.
- **Boundaries:** The resolved language is the audience’s surface and is never switched silently. Artistic fidelity, quality, Persona linguistic competence (Language Engine), Tongues and Cultures remain separate from language checks and stay under Company judgement.

## The checks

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

Existing integrations can still use the [Persona checker](scripts/check-persona.ts) with one or more Persona paths. Run `npm test` for the checker tests and `npm run typecheck` for strict TypeScript checking.
