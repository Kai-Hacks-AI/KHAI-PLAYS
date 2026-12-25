# Sourcebook · LORE

Dramaturg owns this shared convention. A Playwright or Director can author a Sourcebook independently for a decision they make, using the evidence available to them. Use Propsmaster findings for discovery and Dramaturg assessment for evidential judgment when available. A finding that an asset exists establishes availability within the stated scope. Judge its fitness for the question separately.

Keep the record with the work or Production it documents. LORE is an evidential convention. Keep playable conditions in the authored material and accepted staging in the enactment packet, where the Company can act on them directly. The Sourcebook explains the basis for the decision. It supplies no additional authority, fictional facts or cue rules. The nine P-types keep their own contracts.

Declare the Sourcebook's own prose language with `language:` in its front matter; Origin's `Language:` names each source's language.

Use these four sections in order.

## Line of Work

State the question, purpose or decision under investigation. Name the kind of decision and scope it to the work or Production it affects.

## Origin

Identify the material inspected, its provenance and the passage or record relevant to the question. Give the edition, translation, revision or occasion where it affects the evidence. Distinguish direct inspection, indirect attribution, a lead and a proposed example. Link to what supports the claim. Cite the convention’s provenance only when that provenance is itself part of the investigation.

For each source an adaptation draws on, record `Language:` and `Edition:` (German `Sprache:` / `Ausgabe:` or Danish `Sprog:` / `Udgave:` are also accepted), plus transcription or translation practice where it affects the evidence. Origin may hold several sources, each with one `Language:` and one `Edition:`. Begin a line or list item with `Language:`, and put `Edition:` on the next one or after a semicolon, for example `Language: de; Edition: Göttingen, 1843.` Name the source in the sentence or heading before it. `Language:` takes one valid BCP 47 tag (`und`, `zxx`, `mul` and `mis` are refused); an invalid tag is a finding, never a fallback. These fields are checked when a Play or Pattern links this Origin. For 1812 Grimm (*KHM*) spelling, use plain `de` until a project registry exists, and record the edition in `Edition:`; use `de-1901` and `de-1996` only for their own rule sets. `Edition:` must contain a four-digit year or the fixed word `undated`.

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

In the authored section that owns a selection, declare it as a bullet beginning with `Uses (required)` or `Uses (optional)` followed by the relative Markdown link. Explain the host binding in that section. A bullet outside any heading applies to the whole file. For an external loan, name the lender and terms with the borrowing work. In Estate or Owner, or in Origin for a LORE dependency, declare the revision with a bullet of the form `- Lender: <name> at <full Git SHA>`. Use `lender:<name>/<path>#<fragment>` as the address and supply the matching immutable snapshot. The audit flags a missing or conflicting declaration or a supplied revision that differs. Other links remain readable navigation.

Search existing records before creating a foundation, claim or reusable authored object. Exact identities and incoming references reveal candidates for review. The Dramaturg assesses equivalence, and the Playwright evaluates the dramatic operation. A dramatic rule or metaphor belongs in the work and its Encoding. The evidence and its limits stay with the assessment that owns them.
