# SCIENCE implementation proposal

**For Owner approval.** The architecture in [Rehearsal #156](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/156) defines distributed LORE and authored dependency links. Start implementation only after that architecture lands on `main` and the Owner approves this proposal. The first implementation covers guidance, two read-only scripts and bounded evaluation fixtures. Migration and new Plays are outside the commission.

## Metadata and ownership

Implement the accepted [LORE contract](scientific-provenance-and-poetic-ownership.md#minimal-lore-metadata-contract). Preserve the four prose sections, including the scope of source inspection, the limits of the warrant and the work's interpretation. Keep metadata with the LORE document that owns the assessment or decision. Keep **Uses** links in the authored section that owns a selection or host requirement.

| Declaration | Implementation check |
| --- | --- |
| `lore: 1` | Read one UTF-8 YAML frontmatter mapping with the declared version. Report invalid YAML, duplicate keys, unknown versions and malformed values at the declaring file and field. An existing Sourcebook with no metadata is a coverage gap. |
| `researchers` | Validate verified ORCID declarations and resolve local author references. Normalize ORCID form and check digits. Identify an unverified credit by publication key and one-based author position. Equal display names generate leads. |
| `publications` | Normalize DOI wrappers and ASCII case, and validate the ISBN-13 form. Preserve the cited stable-version URL for `url:` disambiguation. Always derive the ordered author/title/year fallback for discovery. Follow the architecture's NFC, locale-independent lowercasing and whitespace rules. Distinct verified versions stay distinct. Ambiguous fallback references are reported at their source. |
| `claims` | Derive the full ID from the LORE path and immutable local slug. Resolve publication evidence and upstream claim references. Check the matching Restrictions section and detect dependency cycles. A retired assessment retains its address and explains its disposition in prose. |
| `encodings` | Resolve each authored target and claim basis. Check the matching Encoding section. Multiple local decisions may point to the same target and stay separately traceable. |
| Authored **Uses** | Parse the required and optional bullets from the owning Markdown section. Normalize the relative target against the source path, verify the section where declared, and reject links that escape the supplied repository scope. Report missing targets, conflicting declarations and required-use cycles. |

Use the existing Markdown heading and fragment conventions demonstrated in the repository. Prove matching against real authored headings, duplicate headings and wrapped Markdown before fixing parser behavior. Resolve a section's declarations and any whole-file declarations that apply to it. A whole-file consumer inherits the section edges covered by its selection. Keep the scope of optional branches visible in results.

The Dramaturg owns the shared convention and assesses conceptual equivalence and evidential warrant. The Propsmaster reports source identities, exact matches, possible duplicates, available material and search gaps. The Playwright owns the authored representation, host binding and judgment of poetic distinctiveness. The Director retains responsibility for production decisions and their Sourcebooks. Each role can read LORE without an executable dependency.

## Two script entry points

Use Node.js 24 and TypeScript, following the existing OPERA script layout. Propose housing both entry points and their shared parser with the Dramaturg Skill, since it maintains the LORE convention. Reuse OPERA's existing YAML and Markdown parser packages and pin their dependencies in this implementation. Keep the command reference beside the scripts. The Playwright object checker continues to own P-type structure. These scripts check the separate identity and dependency contract.

| Entry point | Inputs and output |
| --- | --- |
| **Build and validate** | Take a local Git repository and immutable revision, an explicit scope when needed, and any supplied lender repositories pinned to revisions. Read tracked Markdown blobs, parse declarations and generate one reproducible JSON index. Report structured diagnostics with a code, identity, source location and target where applicable. |
| **Query** | Take that index and a researcher, publication, claim or authored address, or a proposed bibliographic record. Return exact identity matches, fallback leads, exact claim overlap, shared direct or transitive ancestry, and forward or reverse traces. Include affected authored sections and host Plays, paths through the graph, and coverage gaps. |

Default to first-party `playmaking/` and `plays/` authored holdings at the requested revision. Exclude historical evaluation, rehearsal and vendor copies from the default, with explicit fixture scopes for evaluation. Identify older Sourcebooks in scope as coverage gaps. Resolve cross-repository loans only against the declared lender revision and address. Report an unavailable lender separately from a missing target within a supplied snapshot.

The index contains normalized identities, declaring locations, typed edges, source revision and coverage. Sort deterministically by key, path and fragment, preserve all recorded edges and omit timestamps or machine-specific paths. Include exact persistent-ID matches alongside bibliographic leads. Keep repeated compatible citations as declarations of the same identity. A publication identity collision or unresolved reference is a validation finding. A shared citation supplies ancestry evidence for review.

Return index output on request so it can be regenerated after a revision changes. Keep it out of the committed repertoire. Avoid network lookups, writes to source documents, hooks, services and new CI gates in the first implementation. On validation findings, emit the usable graph and diagnostic list with a failing verdict for the affected snapshot. A query on that graph preserves unresolved branches and distinguishes definite use from possible exposure. Use visited addresses to bound traversal and retain every encountered edge so convergent paths remain explainable.

## Skill guidance

Update the Dramaturg's canonical LORE reference with the metadata contract, worked declarations and guidance for assessing or revising claims. Regenerate the Playwright and Director reference copies through the [existing distribution procedure](../skills/README.md) and compare their bytes.

Use short instructions at the existing Skill entry points. The Propsmaster checks the index and prose holdings before identifying candidates and reporting access. The Dramaturg checks for equivalent propositions before establishing a foundation or claim. The Playwright checks existing mechanics and obtains owner and lender details before reusing or authoring a distinct treatment. Keep play and production decisions in their current authored homes. Verify the prepared Skill packages under KAAL GUIDES after authoring the guidance.

## Validation and BASS

Use bounded fixture excerpts derived from the three approved architecture examples, under an explicit evaluation scope. Take expected identities, dependency edges and their absence from the reviewed example design. No fixture becomes repertoire material.

| Case | Expected evidence |
| --- | --- |
| **Moral Licensing** | Equivalent forms of the Monin and Miller DOI resolve to one publication with both citation locations. Separate claims may share a publication without merging. A proposed credit-spending Process is compared with the existing Engine and Misfit treatment. A hypothetical narrowing of the assessed claim reaches its Sourcebook decision, Process and consuming Plays, while the Playwright can retain a scene as a character's interpretation. |
| **The Commons** | An Ostrom bibliographic fallback appears as a lead against an identified record. Distinct evidenced versions stay distinct. A Play borrowing the governed Place reaches the self-governance claim. The separate overshoot Plot reaches the open-access claim. A change to the latter does not reach a host that only uses the governed Place. |
| **Clime** | Trace the host through the Run and its event-attribution assessment, as well as through the explicit Weather and Climate Uses edges. Reverse query from event attribution returns the Run, Clime and its hosts with all converging edges and optional exposure. A Weather-only host stays out unless its own graph reaches the claim. A misspelled claim and an unavailable lender produce distinct diagnostics. |

Also exercise normalized ORCID forms, ambiguous author names, fallbacks shared by distinct versions, a broken anchor, a claim cycle, a required-use cycle and a retained claim address after reassessment. Build twice from the same commit using different checkout locations and compare output bytes. Trace before and after a hypothetical evidence change. Reuse the same authored bytes in two fixture contexts with different host bindings. Include ordinary links near declared Uses to confirm they remain navigation.

Run the same discovery, provenance and change-impact commission through **Bare**, **Agents**, **Skill** and **Script**, following the [OPERA BASS protocol](playwright-lenz/setup/protocol.md) and the applicable GUIDES evaluation guidance. Keep the brief, holdings and comparison questions fixed. Add scoped instructions for Agents, the revised text guidance for Skill, and the two callable scripts for Script. Preserve each arm's inputs, findings, missed edges and scope. Judge exact identity and trace completeness against the fixture expectations. Have the Dramaturg and Playwright review conceptual and artistic decisions separately. Use the existing evaluation process rather than adding a harness.

## Delivery order

1. The Flyman coordinates SYNC and the SCIENCE architecture Opening with the Owner under [Delivery](../../../delivery/README.md#routes).
2. Obtain Owner approval of this implementation proposal. Once both gates are met, route the OPERA implementation through its own Workshop, Rehearsal and Opening. Keep this plan and future implementation changes separate from the architecture Opening.
3. Before implementation Opening, give the Owner the contract and script results, the BASS observations and the unresolved findings. Any repertoire migration, new Plays or wider adoption requires a separate commission.
