# Scientific provenance and poetic ownership

**Architecture proposal for Owner review** · OPERA contracts reviewed at `59d9052`

Keep assessed scientific claims in the LORE documents that own the assessments. Shared OPERA foundations can serve many works, and local Sourcebooks can carry an assessment specific to their Play or Production. Keep playable interpretations in canonical Playwright-authored objects or Patterns. Use YAML frontmatter on LORE documents to declare scientific identity and provenance edges, and authored links to declare what a Play actually uses. Generate the discovery index from those records at a named revision. The proposal is the sole change submitted for Owner review.

## What OPERA already establishes

The [Dramaturg](../skills/khai-dramaturg/SKILL.md) assesses evidence and governs shared conventions and Pattern use. The [Propsmaster](../skills/khai-propsmaster/SKILL.md) searches holdings and reports identity, provenance, coverage and access. The [Playwright](../skills/khai-playwright/SKILL.md) authors Plays, Patterns and their objects, maintains their templates and writes host connections. A [Pattern](../skills/khai-dramaturg/references/dramaturgy.md) is already a Play with an anchor, offers and scoped host requirements. It can compose other Patterns. The [Play contract](../skills/khai-playwright/references/play.md) already distinguishes authorship, ownership and lending in Estate and puts playable decisions in the body.

[LORE](../skills/khai-dramaturg/references/sourcebook.md) already distinguishes purpose, sources, restrictions and encoding. The Dramaturg maintains the convention, and Playwrights and Directors can independently author Sourcebooks about their own decisions. The [distributed Skill copies](../skills/README.md) keep that guidance available offline. [The Last Tölt Sourcebook](../../../plays/the-last-tolt/sourcebook.md) distinguishes evidence about horse behaviour from fictional individuals and links decisions to authored sections. The proposal keeps those four sections and adds a machine-readable identity and dependency contract on the same documents.

## Ownership and location

| Canonical record | Proposed location | Responsibility |
| --- | --- | --- |
| Scientific foundation | `playmaking/opera/foundations/<topic>.md` | Dramaturg stewards the assessment under the Human’s authority. Credit each researcher and distinguish the research from OPERA’s synthesis. |
| Reusable authored material | `playmaking/opera/material/<work>/` | Playwright authors the ordinary P-type objects and, where several objects need a reusable host contract, an ordinary Pattern with `play.md`. The named Estate or object owner holds stewardship and terms. Dramaturg governs Pattern purpose, discoverability and use. |
| Work-specific material and rationale | `plays/<play>/` or the originating shared work’s directory | Playwright owns the authored connection and can write its LORE record. Director owns production interpretation, prompts and staging rationale under the existing convention. |

These are homes for new work after acceptance. An existing portable object can remain at its established address, with its owner’s terms and a link from consumers. Promote a standalone object when its reuse warrants it. Use a Pattern when the host needs an explicit anchor, scoped requirements or a composed offer. Author the concrete role, fact, resource or cue in the host section responsible for it. A borrowing Play’s Estate identifies the lender and terms. Bringing a file into a distribution preserves its authorship and source identity.

A foundation uses LORE with a topic and search aliases in **Line of Work**, publication identity and inspection depth in **Origin**, and a stable subsection for each assessed claim in **Restrictions**. Each claim states the finding or hypothesis, relevant conditions and limits, current assessment and assessment date, and identifies the Origin passages that support or qualify it. Origin credits the researchers, identifies the exact edition or version and reports whether the full passage, abstract or an indirect account was inspected. A foundation's **Encoding** records the scope of any assessment decisions there. When work elsewhere uses a claim, its own LORE describes the interpretation and the index finds the incoming links.

The work’s Sourcebook keeps all four LORE sections. Its **Origin** links the shared claims actually applied and credits any firsthand sources used locally. Its **Restrictions** identifies limits material to that interpretation. Its **Encoding** links the exact authored sections and records the move from evidence to inference, metaphor or fictional rule. These prose links are for reading. The corresponding frontmatter declares the graph. A Sourcebook can explain a fictional causal rule or a character’s argument without giving either scientific authority. Playable facts and cues belong in the authored material or accepted enactment packet so performers can act without the research dossier.

## Minimal LORE metadata contract

Every LORE document adopting this contract begins with YAML frontmatter and `lore: 1`. The four collections below are optional when empty. Use string identifiers, integer publication years and explicit lists. A document can cite shared claim IDs without redeclaring their evidence. Headings, cited passages, reasoning, qualifications, ownership and staging details stay in the Markdown body.

| Field | Declares | Minimum fields when present |
| --- | --- | --- |
| `researchers` | Identified researchers credited in this document | `orcid` and `name`. Unidentified credits are in the publication's ordered author list. |
| `publications` | Bibliographic identity of the cited work or version | `title`, `year`, ordered `authors`, each with either `researcher` referencing a local ORCID declaration or `name` for an unverified credit. Include `id` for a known persistent identifier. The derived fallback identifies records without one. |
| `claims` | Assessment owned by this LORE document | Local `id` and `evidence` containing publication keys. Add `depends_on` for other assessed claims this claim actually relies on. An assessment needs at least one evidence or claim dependency. |
| `encodings` | Scientific basis applied to an authored decision | Local `id`, exact authored `target` and non-empty `basis` of claim IDs. Each entry has a matching heading under Encoding. Give each separately addressed decision its own entry. |

Use the full repository-relative path and fragment for claim IDs outside their declaration. For example, the shared scenario might have this LORE frontmatter:

```yaml
---
lore: 1
publications:
  - id: "doi:10.1037/0022-3514.81.1.33"
    title: "Moral Credentials and the Expression of Prejudice"
    year: 2001
    authors:
      - name: "Monin, Benoît"
      - name: "Miller, Dale T."
claims:
  - id: "credentials-in-studied-settings"
    evidence: ["doi:10.1037/0022-3514.81.1.33"]
---
```

In this example, the claim has a matching `credentials-in-studied-settings` heading under Restrictions. A separate hypothetical Sourcebook might declare the following under its own frontmatter and explain the choice in prose under Encoding:

```yaml
---
lore: 1
encodings:
  - id: "the-pass"
    target: "playmaking/opera/material/credentialing/process-the-pass.md#lever"
    basis:
      - "playmaking/opera/foundations/moral-self-licensing.md#credentials-in-studied-settings"
---
```

### Canonical identity

- **Researchers.** The exact key is `orcid:<identifier>` when an ORCID is verified against the credited author. Accept the bare or ORCID URL form as input, store the hyphenated identifier with uppercase final `X` if applicable, and validate its checksum. List each credited ORCID once in the document’s `researchers` and use the exact key in `publications.authors.researcher`. A credit without an ORCID derives its key from the canonical publication key and one-based author position, which also supplies a consistent locator for tracing that credit when an ORCID is found later. Equal names across publications are leads. A checksum verifies form. The evidence in Origin establishes the person's connection to the work. [ORCID identifier structure](https://support.orcid.org/hc/en-us/articles/360006897674-Structure-of-the-ORCID-Identifier)
- **Publications.** Prefer `doi:<name>`. Strip a recognized resolver wrapper, decode its URL path once and fold ASCII A–Z only. Preserve suffix punctuation and non-ASCII characters. A recognized alternative uses its own namespace and rules, such as a validated `isbn:<13 digits>` for a particular book edition and format. Keep preprints, editions, translations and versions distinct when they have distinct identities. For other material, compute a fallback `bib:` key followed by compact JSON `[orderedAuthorNames,title,year]`. Apply Unicode NFC, locale-independent lowercasing and whitespace trimming and collapsing to names and title, preserving punctuation, diacritics and author order. Record personal names consistently as family name followed by given names where appropriate and retain credited institutions. For two versions that still yield the same fallback, report the collision and require a verified persistent identifier or a dated stable source URL identifying each version before treating them as resolved. Use `url:<stable-version-url>` for that disambiguation, preserving the cited URL. Record the version and passage in Origin. Matching fallback keys are review candidates, including matches between a fallback record and a persistent-ID record. Distinct persistent IDs stay distinct. [DOI Handbook](https://www.doi.org/doi-handbook/DOI_Handbook_Final.pdf#page=45) · [International ISBN Agency assignment rules](https://www.isbn-international.org/node/88)
- **Claims.** The ID is the LORE document’s repository-relative path plus `#` and a locally unique lowercase kebab-case slug. Mint the slug once for the assessed proposition and keep it through wording or confidence changes. Split or replace a proposition by issuing new IDs and retaining the old address with a prose disposition and links to successors. Preserve the address on moves by keeping the declaration at its canonical home. Two files using the same slug have distinct claim IDs. Shared citations or dependency ancestry make them candidates for Dramaturg review.
- **Evidence identity changes.** If a fallback later acquires a verified persistent identifier, update the affected references in the owning work as Delivery permits. Until aligned, report the fallback and persistent matches together as candidates and preserve their separate edges. No implicit alias rewrites a previously unresolved reference. A claim ID continues to identify its assessment even when its evidence changes.

## Traversal and script scope

An authored Play, Pattern or object declares each **Uses** edge in the section that owns the selection or requirement. Use a relative Markdown link with the target path and optional fragment, in a bullet starting with `Uses (required)` or `Uses (optional)`. Author the host binding in that section. The resource audience can follow these links without tooling. Only these Uses bullets and the following LORE fields carry graph edges.

| Edge | Source of truth |
| --- | --- |
| Authored material → authored dependency | **Uses** in Play, Pattern or object |
| Authored section → LORE decision → applied claim | Invert `encodings.target` to find the decision, then follow `basis` |
| Claim → upstream claim or cited publication | `claims.depends_on` and `claims.evidence` |
| Publication → credited researcher | Ordered author credits, with ORCID when verified |

Propose two read-only script entry points, with names and implementation to be decided after acceptance.

1. **Build and validate the index.** Read tracked Markdown at one named Git revision, plus any explicitly supplied lender snapshots pinned to immutable revisions. Parse YAML and declared Uses links, resolve anchors and build forward and reverse edges. Group exact ORCID and persistent publication keys, show all declaration locations and surface conflicting assertions or fallback collisions. Group by normalized bibliographic fallback to surface leads even when one record has a persistent ID. Flag duplicate local IDs, malformed metadata, missing or ambiguous targets, contradictory selection declarations and required-use or claim dependency cycles. List documents outside the adopted contract and inaccessible lenders as coverage gaps. Preserve the index as reproducible output on demand. Stable sorting by canonical key, path and fragment gives identical output for identical inputs. Owners edit the originating LORE or authored files.
2. **Query the index.** Accept a researcher, publication, claim or authored address, or a proposed record to compare before authoring. Report exact matches, possible duplicate publications, works sharing a claim ID, and distinct claims with shared direct or transitive scientific ancestry. Forward and reverse traces preserve routes, including convergence, and carry required or optional exposure and unresolved edges. Visit each node once per query and retain all encountered edges so cycles or repeated routes cannot make traversal unbounded. For authored section queries, include declarations scoped to that section and those explicitly made for the whole file. File consumers inherit the section edges their selection covers. Return the snapshot and coverage with each result. A shared citation establishes shared ancestry. Dramaturg determines conceptual equivalence.

Malformed metadata, ambiguity and broken references are validation findings. Shared ancestry and fallback matches are discovery results for human or agent review. Legacy and inaccessible holdings make traces incomplete within the stated scope. The scripts do not assert source correctness, judge scientific limitations, police artistic choices, fetch remote sources or rewrite files. The generated index is disposable and rebuildable. The authoritative records are the distributed LORE files and authored Uses declarations.

Use the repository revision as the common snapshot for historical attribution. For an authorized external loan, declare the lender repository, immutable revision, original path and terms in Estate or Owner. Scope its repository-relative addresses to that lender snapshot. In portable distributions, carry the required authored closure from the selected snapshot in its relative layout, or supply it alongside the host at the declared locations. Record the revision with the handoff. The scientific audit also needs the linked Sourcebooks, foundation files and source references, with access limits declared. The authored material remains usable with those dependencies and host bindings even when the generated index is absent.

## Discovery before adding a foundation, claim or authored material

1. **Search before writing a scientific record.** Frame the proposition and its conditions. Query the index by known researcher identifiers, DOI or normalized bibliography, and claim IDs where available. Inspect claims that share publications or reach the same upstream claim. Search LORE prose and authorized legacy holdings by topic, aliases and alternative concepts for claims with different source histories. The Propsmaster reports confirmed records, leads and access gaps. The Dramaturg compares proposition, scope and evidential warrant. Reuse the existing claim when equivalent, extend its assessment when the evidence changes, or give a distinct claim its own stable ID and state how its scope differs. Establish a new foundation when the question has no suitable existing home.
2. **Search before writing poetic material.** Describe the initiating condition, what changes or is withheld, what choices it creates and what the host can supply. Search the assigned House Repertoire when present, then the authorized shared holdings, committed Plays and relevant legacy holdings. Query from the candidate science to prior encodings and also search for the playable effect, including material without a science dependency. For Moral Licensing, try “earned permission”, “moral credit”, “cashing” and the underlying paper. The Propsmaster follows candidates to the owners and reports the exact material, revision, lender, terms and availability.
3. **Apply the Playwright’s test for distinctiveness.** Compare trigger, change, constraint, player choice and consequence. Recast the same mechanism when only the names, venue, expression or circumstances change. Compose the existing mechanism when the work adds an interaction. Author a distinct treatment when the dramatic operation differs in a way existing material cannot express, and record the reason in the brief or review. Distinct treatments can use the same claim and arrive at different outcomes.
4. **Refresh against the review revision and visible parallel proposals.** Resolve overlap with the responsible owner before accepting another canonical assessment or representation. Report the scope of the search and any holdings still unavailable.

At thousands of Plays, build the index by scanning the declared holdings once per snapshot, then query the keyed records and only the relevant edges. Topic and aliases stay with the assessment or material, and Play descriptions and Estate or Owner fields remain useful search surfaces. Semantic discovery depends on the vocabulary and access. Exact dependency traversal is reproducible within the declared and validated snapshot.

## Worked cases

The addresses below are proposed examples. The legacy files and sources are the evidence inspected for this proposal. Decisions about reuse, terms and any future changes belong to the relevant owners.

### Moral Licensing

The legacy Engine’s Process describes regulation around a moral balance. The Misfit already stages banking and cashing that balance, including the distinction between an earned rest and a lapse. Its `Cashing` Process overlaps the Engine’s indulgence direction. Put the portable operation of spending felt moral credit on a still-questionable act in one Playwright-authored Process. Preserve the Misfit’s particular pass, reward and tension around legitimate rest in its own telling. A credentialing treatment in which the past deed changes how an ambiguous act is judged would be a distinct candidate. Search for that treatment before commissioning it. [Engine reference](https://github.com/ChBrain/khai/blob/c8c56c7e843eac2eb33709d06ad1d7aca4dd8c00/packages/engines/moral-licensing/REFERENCES.md) · [Misfit reference](https://github.com/ChBrain/khai-misfits/blob/47fa13fdf5629b3bbe4114821b0d488f06b6034a/misfits/moral_licensing/REFERENCE.md) · [Cashing](https://github.com/ChBrain/khai-misfits/blob/47fa13fdf5629b3bbe4114821b0d488f06b6034a/misfits/moral_licensing/process_cashing.md)

In `foundations/moral-self-licensing.md`, a `#licensing-in-studied-settings` claim can record the manipulations and outcomes reported by the experimental authors and the aggregate result and limits of the later meta-analysis. The reviews distinguish credits and credentials as explanatory accounts. A measurable personal balance, a fixed threshold and inevitable cashing are fictional choices for this treatment. Physical cleansing deserves its own claim and replication assessment if anyone relies on it. The example uses the publisher abstracts and the replication paper, so a shared assessment for production use would still need the relevant study details. [Monin and Miller, 2001](https://pubmed.ncbi.nlm.nih.gov/11474723/) · [Sachdeva, Iliev and Medin, 2009](https://journals.sagepub.com/doi/10.1111/j.1467-9280.2009.02326.x) · [Credits and credentials review](https://compass.onlinelibrary.wiley.com/doi/10.1111/j.1751-9004.2010.00263.x) · [Blanken et al. meta-analysis](https://doi.org/10.1177/0146167215572134) · [Earp et al. cleansing replication](https://doi.org/10.1080/01973533.2013.856792)

**Trace.** Moral Licensing Play’s Company → **Uses** `material/moral-credit/process-spending-credit.md` → **Rationale** its Sourcebook’s credit-spending decision → **Basis** `moral-self-licensing.md#licensing-in-studied-settings` → **Evidence** the study and synthesis entries. A separate scene about handwashing can remain expressive without creating an evidence dependency on a claim that washing repairs moral self-image.

### The Commons

The Commons Engine supplies a finite resource and its rules of access, monitoring and sanction as a Place. The Misfit dramatizes how individually reasonable draws can outrun renewal and makes self-governance a consequential choice. Keep the reusable affordances in an authored Place, with its pool, access and enforcement explicit. The host can supply pasture and herd, or a fishery and an agreed catch. Keep the Misfit’s pressure of “one more”, the local draw and renewal conditions and its choices in its own Plot and material. A separate depletion Process merits extraction only if its movement of conditions must be reused independently of how the Place offers access. [Engine reference](https://github.com/ChBrain/khai/blob/c8c56c7e843eac2eb33709d06ad1d7aca4dd8c00/packages/engines/commons/REFERENCES.md) · [Misfit reference](https://github.com/ChBrain/khai-misfits/blob/47fa13fdf5629b3bbe4114821b0d488f06b6034a/misfits/the_commons/REFERENCE.md)

Use two claims in `foundations/common-pool-governance.md`. `#open-access-incentives` records Hardin’s stylized pasture argument and its assumptions. `#self-governance-in-observed-cases` records Ostrom’s comparative institutional evidence, including boundaries, monitoring and graduated sanctions in long-enduring cases. The observed cases demonstrate that users can maintain such institutions. They do not give a guarantee of persistence or a unique remedy. Treat pasture collapse and the cost of the Play’s particular remedy as authored possibilities. [Hardin, pasture example](https://math.uchicago.edu/~shmuel/Modeling/Hardin%2C%20Tragedy%20of%20the%20Commons.pdf) · [Ostrom, chapter 3](https://faculty.econ.ucsb.edu/~tedb/Courses/UCSBpf/readings/OstromCommons.pdf)

**Trace.** The Commons Play → **Uses** the governed Place → its **Rationale** → **Basis** `#self-governance-in-observed-cases`. Its overshoot Plot has a separate **Rationale** → **Basis** `#open-access-incentives`. A Play borrowing only the governed Place inherits only the branch relevant to that Place.

### Clime

The former Composite explicitly delegates the present load to Weather and the standing regime to Climate. It adds the theatrical relation between the Day, the Terms and the Run. Represent that composition as a Pattern if the three need a shared host contract. Its anchor can be the Process that connects experienced conditions to a decision about a possible change in regime. Declare **Uses** edges to the canonical weather and climate material. The host supplies a place, the conditions people experience, and a pending choice whose stakes change if their working climate assumptions change. Clime owns that interaction and can leave the company to act before the record settles. [Legacy Clime reference](https://github.com/ChBrain/khai/blob/c8c56c7e843eac2eb33709d06ad1d7aca4dd8c00/packages/composites/clime/REFERENCES.md) · [OPERA Clime rehearsal comparison](../rehearsals/dramaturgy/04-runs/00-variant-diffs.md)

**Trace.** A host Play → **Uses** Clime. Clime’s Company declares **Uses** edges to Weather, Climate and the Run. Weather and Climate have their own scientific rationale where applicable. Clime’s Run → **Rationale** Clime Sourcebook → **Basis** `foundations/weather-and-climate.md#event-attribution` → **Evidence** the National Academies summary. This direct claim supports the interaction’s treatment of uncertain attribution. An event can be studied using observations and models, with confidence sensitive to event type, framing, data and methods. The host’s characters can argue from one striking day or take its storm as a symbol. Their claims and symbolism are authored. [National Academies, summary](https://www.nationalacademies.org/read/21852/chapter/2) · [IPCC AR6 WG1, chapter 11](https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_Chapter11.pdf)

## Reverse trace and scientific change

Start at a publication key or affected claim ID in the index for the same snapshot used for forward tracing. Follow incoming evidence and claim dependencies, then the encodings that rely on those claims and the Uses edges that select the encoded material. Include consumers of a whole file when it covers an affected section. Preserve the paths that explain each result and distinguish definite use from possible exposure. Report unresolved edges and the limits of the searched holdings with the results.

When a finding is narrowed, challenged or withdrawn, Dramaturg records the changed assessment and evidence on the existing claim. If a distinct claim replaces it, keep the old address with its revised status and a link to the successor so existing references remain actionable. Preserve earlier wording in Git. For a split or retirement, search the old and new addresses and inspect the relevant previous snapshot as well. Attach the reverse trace and its scope to the review of the change, with each affected canonical object, host Play, and selected or possible exposure. Re-evaluate the exact proposition each work relies on.

For example, a hypothetical narrowing of the evidence for moral licensing would reach the credit-spending Sourcebook decision, its Process and every declaring Play or Pattern using that Process. If a scene still works as one character’s self-justification, its Playwright can retain the scene and revise the warrant. If the Process or a Play purports to teach a general causal law, revise the claim made by the work or revise the mechanics under its owner’s authority. A Commons-only Play has no dependency on that change. A change to event attribution would reach Clime and its hosts through the Run’s own dependency without marking every Weather user for revision. Historical editions remain traceable at their release revision. Current work gets a reviewed disposition, with rationale corrections and authorized authored changes traveling through their respective folders.

## Proposed validation examples

| Input | Expected result |
| --- | --- |
| Two Sourcebooks cite the Monin and Miller paper as a DOI URL and a `doi:` key, respectively | One exact publication identity with both declarations. Each claim and its inspection depth remains distinct. |
| An Ostrom entry without a persistent identifier has the same normalized author, title and year as an identified entry | A fallback match for review. Different verified editions remain distinct. |
| The same verified ORCID appears under different display names, and a third credit with an identical name has no ORCID | Resolve the two ORCID credits to one researcher. Keep the unverified credit as a separate occurrence with a matching-name lead. |
| Two assessments cite the same paper, and two Plays also encode the same claim independently | Report shared publication ancestry for the assessments and an exact claim overlap for the Plays. The Dramaturg interprets the first result and the Playwright examines what each Play actually makes playable. |
| An encoding references a misspelled Clime claim ID and another points at an unavailable lender | Report distinct missing-target and unavailable-snapshot diagnostics with the originating locations. Continue reporting resolvable branches. |
| The event-attribution assessment narrows and Clime reaches it by two routes, including an optional branch in one host | Reverse trace lists the Run decision, Clime and its consuming Plays once each, retaining both routes and the optional exposure. A host using Weather alone appears only if its own declared dependencies reach the claim. |
| A second host supplies the same required files and bindings from the pinned snapshot | The same canonical material bytes remain usable. Forward trace recovers the evidential claim and the host’s own fictional choices. |

## Delivery and acceptance

- **Current review.** PR #151 was opened against the legacy OPERA collector after the cutover freeze. Preserve the revised proposal on its Workshop head and hold it for Owner review. The Flyman coordinates parking or re-raising it under the [approved cutover](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/39fb1ec0ea733fff344f410a2b8162defbaf29fb/delivery/plan-independent-collectors.md#cutover). Before activation, the Flyman verifies that no open PR still targets a two-segment collector. Any later commission collector can carry work once its ruleset protection and the new route checker are verified.
- **BASS after acceptance.** Start with the same discovery and impact questions using the brief and holdings alone (**Bare**). Repeat with scoped repository guidance (**Agents**), then with existing Skills and the revised text convention (**Skill**). Compare the retrieved material, trace accuracy and visible gaps. Exercise the proposed deterministic operations in **Script** only after approval and implementation. Preserve each arm’s observations separately as in the [OPERA BASS protocol](playwright-lenz/setup/protocol.md). A structural pass establishes that the metadata and edges resolve for the tested snapshot. Dramaturg and Playwright review scientific warrant and poetic distinctiveness.
- **Folder scope.** Owner approval of this proposal is the gate for any Skill guidance, scripts or migration. The Flyman routes later changes through the applicable [Delivery contract](../../../delivery/README.md#routes), with shared OPERA work and any affected Plays traveling through their own folders in dependency order. Neither the graph nor a Delivery check authorizes a change to an owner's work.
