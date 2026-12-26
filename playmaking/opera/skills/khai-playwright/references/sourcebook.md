# Sourcebook · LORE

Dramaturg owns this shared convention. A Playwright or Director can author a Sourcebook independently for a decision they make, using the evidence available to them. Use Propsmaster findings for discovery and Dramaturg assessment for evidential judgment when available. A finding that an asset exists establishes availability within the stated scope. Judge its fitness for the question separately.

Keep the record with the work or Production it documents. LORE is an evidential convention. Keep playable conditions in the authored material and accepted staging in the enactment packet, where the Company can act on them directly. The Sourcebook explains the basis for the decision. It supplies no additional authority, fictional facts or cue rules. The nine P-types keep their own contracts.

Declare the Sourcebook's own prose language with `language:` in its front matter, and list each consulted source's metadata under front-matter `sources:` (naming each witness's BCP 47 `language:` tag and quoted `edition:` string).

Use these four sections in order.

## Line of Work

State the question, purpose or decision under investigation. Name the kind of decision and scope it to the work or Production it affects.

## Origin

Identify the material inspected, its provenance and the passage or record relevant to the question. Give the edition, translation, revision or occasion where it affects the evidence. Distinguish direct inspection, indirect attribution, a lead and a proposed example. Link to what supports the claim. Cite the convention’s provenance only when that provenance is itself part of the investigation.

Give each consulted source its own entry under front-matter `sources:` and its own heading under `## Origin`. Each entry names `section` (the heading's anchor under `## Origin`), optional literal `id` (when a stable identifier or URL exists), one specific BCP 47 `language` tag (`und`, `zxx`, `mul` and `mis` are refused; an invalid tag is a finding, never a fallback), and a quoted `edition` string containing a four-digit year or the word `undated` (for example `edition: "Göttingen, 1843"` or `edition: "undated"` — always quote year-only strings such as `"1843"` so YAML does not parse them as integers). Keep the consulted passage, depth of inspection, provenance, transcription or translation practice, and evidentiary limits in natural Origin prose under that heading. State whether a point is a fact, an inference, an unresolved claim, or an invention in plain words rather than detached grade labels. Distinguish a source-attested report from an independently established event; keep uncertainty and the actual depth of inspection explicit. Do not invent missing editions or force undated witnesses into `publications`. For 1812 Grimm (*KHM*) spelling, use plain `de` until a project registry exists, and record the 1812 edition in `edition`; use `de-1901` and `de-1996` only for their own rule sets. These fields are checked when a Play or Pattern links this Origin via front-matter `source:`. Existing legacy Sourcebooks keep their `Language:` / `Edition:` (or German `Sprache:` / `Ausgabe:`, Danish `Sprog:` / `Udgave:`) lines until revised.

## Restrictions

State what the evidence supports for this question and where it stops. Name material gaps, conflicting accounts, uncertainty and unresolved questions that matter to the decision. Mark extrapolations and things that still need rehearsal. An observed outcome establishes what occurred on that occasion. A causal explanation or a prediction about another Production requires additional support.

## Encoding

Link the target file and section that carry each decision. Explain the move from observation to interpretation to that decision. Identify what was adapted or added. Keep alternatives, provisional status and unresolved outcomes visible where they affect the interpretation. Give the Company the resulting playable or staging conditions at their normal entry points.

## Metadata and declared dependencies

Put YAML frontmatter beginning with `lore: 1` and `language:` on new LORE documents that declare scientific identity or dependencies. Keep the four prose sections, including the passages inspected, evidence limits, reasons and interpretation. Omit an empty collection. Use literal mappings and lists so every declaration is readable in place.

| Collection | Fields |
| --- | --- |
| `researchers` | `orcid` and `name`, when the credited person's ORCID has been verified. |
| `publications` | `title`, integer `year`, ordered `authors`, and `id` when a persistent identifier or a dated stable version URL is available. Use `researcher: "orcid:…"` for an ORCID declared in this document, or `name` for an unverified credit. |
| `claims` | Local `id`, list of publication keys in `evidence`, and optional `depends_on` of upstream claim addresses. Supply at least one evidence or upstream claim. Put each ID under Restrictions as its own heading. |
| `encodings` | Local `id`, authored `target`, and one or more applied claim addresses in `basis`. Put each ID under Encoding as its own heading. |

Use the full repository-relative path and fragment in an address such as `patterns/example/sourcebook.md#self-governance`. Use lowercase kebab-case for the immutable local claim or Encoding ID. Keep a claim's address through reassessment. For a replacement, explain the disposition at the old address and link the successor. Give each separate decision its own encoding. An authored address can name a whole file or a particular section.

Use `doi:` or `isbn:` for verified publication identifiers and `url:` for a stable cited version URL. Keep preprints, translations and editions distinct where their identities differ. When no identifier is available, the publication key is `bib:` followed by compact JSON `[orderedAuthorNames,title,year]`. Apply NFC, locale-independent lowercasing and whitespace trimming and collapsing to the names and title. Retain the author order, punctuation and diacritics. Equal fallback keys and equal unverified names are leads. Cite the work and version in Origin, and record the depth of inspection there.

Example frontmatter for an authored decision drawing on an existing assessment:

```yaml
---
lore: 1
language: en
encodings:
  - id: "local-rules"
    target: "plays/example/place/the-green.md#holds"
    basis: ["patterns/example/sourcebook.md#self-governance"]
---
```

Record selections in YAML front matter with repository-relative paths under `uses:` — using `required:` or `optional:` for the whole file. For a selection belonging to one section, put it under `uses.sections`, keyed by the heading's anchor (nested `sections:` inside `uses:`, not a literal dotted YAML key). Keep language overrides in top-level `sections:` distinct from section-level dependencies nested under `uses:`. Record any borrowed revision under `lenders:` as `<name>: "<full Git SHA>"` (quote all-digit revisions), using `lender:<name>/<path>#<fragment>` for an external loan and supplying the matching immutable snapshot. Record a Play's source under `source: original` or a repository-relative `<sourcebook path>#origin`, and record Sourcebook witness metadata under `sources:`. Keep the Markdown body in natural prose: explain how the host binds the material in the owning section, and name the lender and terms naturally where the reader expects them. Write any prose link around words the sentence already needs rather than listing paths or bare labels. The audit flags missing, conflicting, or inconsistent declarations, dangling targets, prohibited cycles, or a supplied revision that differs. Existing legacy files keep their older body declarations until revised; other links remain readable navigation.

Search existing records before creating a foundation, claim or reusable authored object. Exact identities and incoming references reveal candidates for review. The Dramaturg assesses equivalence, and the Playwright evaluates the dramatic operation. A dramatic rule or metaphor belongs in the work and its Encoding. The evidence and its limits stay with the assessment that owns them.
