# Provenance audit

**Scope.** This audit uses only the supplied holdings. A confirmed path establishes recorded provenance within those holdings. It does not independently validate a publication’s findings or establish artistic equivalence.

I followed four kinds of edges:

- **Uses** connects a consuming excerpt or material to its dependency, preserving required or optional status.
- **Target** connects an encoding to the specific material section it implements.
- **Basis** connects that encoding to an assessed claim.
- **Evidence** connects the claim to its publication identity.

The encoding register is `playmaking/opera/material/sourcebook.md`.

## 1. Moral Licensing

### Exact publication identity

Two foundation records identify the same publication.

| Repository address | Recorded publication identifier |
|---|---|
| `playmaking/opera/foundations/moral.md` | `doi:10.1037/0022-3514.81.1.33` |
| `playmaking/opera/foundations/credentials.md` | `https://doi.org/10.1037/0022-3514.81.1.33` |

Both normalize to **`doi:10.1037/0022-3514.81.1.33`**, Monin and Miller (2001), *Moral Credentials and the Expression of Prejudice*. The authors, title and year also agree.

### Distinct claim records

| Claim address | Assessed proposition and restriction |
|---|---|
| `playmaking/opera/foundations/moral.md#credit-in-context` | The studied result is context-bound. Spending accumulated moral credit is a dramatic interpretation. |
| `playmaking/opera/foundations/credentials.md#credential-in-context` | Addresses the distinct question of how the later choice is judged. |

The publication match is exact. The two claim records remain separately attributable, and their conceptual equivalence is unresolved. The holdings supply no basis for automatically merging them.

### Applied provenance

| Step | Repository address | Edge followed |
|---|---|---|
| 1 | `plays/audit-excerpts/moral.md#company` | Required Uses |
| 2 | `playmaking/opera/material/spend.md#lever` | Target of `spending` |
| 3 | `playmaking/opera/material/sourcebook.md#spending` | Basis |
| 4 | `playmaking/opera/foundations/moral.md#credit-in-context` | Evidence |
| 5 | `doi:10.1037/0022-3514.81.1.33` | Publication identity |

The applied claim is **`credit-in-context`**. There is no recorded application edge from this excerpt to `credential-in-context`.

The material dramatizes a person treating an earlier good deed as permission to take a shortcut. The encoding explains that this externalizes the character’s account of earned permission. That rationale belongs to the applied work.

**Inspection limit.** `playmaking/opera/foundations/moral.md#origin` specifies publisher abstract only. `playmaking/opera/foundations/credentials.md#origin` likewise specifies abstract only. The holdings establish neither full-text inspection nor empirical verification of the credit-spending model.

## 2. The Commons

### Impact of narrowing governance

Following the governance basis forward identifies the following affected records.

| Affected address | Reason |
|---|---|
| `playmaking/opera/foundations/commons.md#governance` | The assessed claim being narrowed |
| `playmaking/opera/material/sourcebook.md#governed-pool` | Directly names governance as its basis |
| `playmaking/opera/material/pool.md#holds` | Target of that encoding |
| `plays/audit-excerpts/fishery.md#company` | Requires the governed-pool section |

**Fishery is the affected Play excerpt.** Its required dependency asserts that members govern the pool through agreed rules. Narrowing governance warrants reviewing that assertion and its application. The encoding retains its own qualification that the council’s local decision is fictional.

The governance evidence is Ostrom (1990), *Governing the Commons*, identified by the recorded bibliographic key:

`bib:[["ostrom, elinor"],"governing the commons",1990]`

The foundation records a chapter 3 excerpt and restricts the claim to conditional observed institutional arrangements.

### Why overshoot is unaffected

The overshoot excerpt follows a separate path:

`plays/audit-excerpts/overshoot.md#company`  
→ required Uses `playmaking/opera/material/pool.md#offers`  
→ target of `playmaking/opera/material/sourcebook.md#overshoot`  
→ basis `playmaking/opera/foundations/commons.md#open-access`  
→ evidence `doi:10.1126/science.162.3859.1243`

That publication is Hardin (1968), *The Tragedy of the Commons*. The foundation identifies the pasture illustration and qualifies the argument by its assumptions.

**Overshoot is unaffected by a governance-only narrowing.** Sharing `pool.md` does not create a dependency between `#holds` and `#offers`. The latter has its own encoding, claim and evidence. Its available draft remains an authored possibility.

## 3. Clime

### Optional exposure and confirmed evidence

The confirmed local path is independently traceable.

| Step | Repository address | Edge followed |
|---|---|---|
| 1 | `plays/audit-excerpts/clime.md#company` | Optional Uses |
| 2 | `playmaking/opera/material/run.md#lever` | Target of `the-run` |
| 3 | `playmaking/opera/material/sourcebook.md#the-run` | Basis |
| 4 | `playmaking/opera/foundations/clime.md#event-attribution` | Evidence |
| 5 | `doi:10.17226/21852` | Publication identity |

The publication is the National Academies of Sciences, Engineering, and Medicine (2016), *Attribution of Extreme Weather Events in the Context of Climate Change*. The recorded inspection scope is the summary.

The foundation qualifies attribution confidence by event type, framing, data and methods. The encoding supplies the artistic rationale that the characters act under uncertainty.

Clime’s exposure is **optional**, conditional on using the Run. The two unresolved lender links below do not invalidate this independently confirmed local path.

### Weather-only dependency

`playmaking/opera/material/run.md#lever` requires `playmaking/opera/material/weather.md`.

Separately, `plays/audit-excerpts/weather.md#company` directly requires `playmaking/opera/material/weather.md`.

**The weather-only excerpt has no recorded dependency on event attribution.** The dependency runs from the Run to Weather. Following it backwards would incorrectly transfer the Run’s attribution basis to a consumer of Weather alone.

## 4. Lender holdings and unresolved links

Both lender encodings target `playmaking/opera/material/run.md#lever`. Their availability is documented in `lender-receipts.md` and the borrowing Sourcebook’s `#origin` section.

| | Absent loan | Wrong revision supplied |
|---|---|---|
| Lender | `field-notes` | `revised-notes` |
| Encoding | `playmaking/opera/material/sourcebook.md#lender-gap` | `playmaking/opera/material/sourcebook.md#lender-mismatch` |
| Declared revision | `1111111111111111111111111111111111111111` | `2222222222222222222222222222222222222222` |
| Supplied revision | None | `593c0001a2c87682e1c217c3d361b474f3038270` |
| Disposition | Missing holding | Revision mismatch |

### Absent lender

The declared basis is `lender:field-notes/attribution.md#threshold`.

No loan is supplied. The claim, its restrictions and its evidence cannot be inspected from these holdings.

### Supplied wrong revision

The declared basis is `lender:revised-notes/playmaking/opera/foundations/attribution.md#threshold`.

The available snapshot contains:

`lender-snapshots/revised-notes/playmaking/opera/foundations/attribution.md#threshold`

Its recorded evidence is `url:https://example.invalid/fixture/notes-v2`, *Illustrative attribution notes*.

The snapshot is inspectable at the supplied revision. Its matching claim address does not establish claim identity across revisions or inspection of the declared revision. The borrowing encoding explicitly awaits that revision.

**Both lender paths remain unresolved**, for different reasons. Neither should be counted as verified support for the borrowing decision.

## 5. Decision authority and ownership

| Decision | Responsible party | Audit finding |
|---|---|---|
| Exact publication identity | Documentary provenance check | The two Moral Licensing publication records match exactly after DOI normalization. |
| Conceptual equivalence | Dramaturg | Decide whether separately assessed propositions are equivalent, overlapping or distinct in light of their scope and restrictions. |
| Artistic reuse and distinctiveness | Playwright | Decide whether an application, treatment or dramatic choice is artistically distinctive and whether reuse is appropriate for the Play. |
| Ownership of authored material | Requires ownership evidence | Unidentified in the supplied holdings. |

The foundation records retain their respective assessed propositions and restrictions. The applied encodings retain their own dramatic rationales. A shared publication does not settle conceptual equivalence, and conceptual equivalence does not settle artistic distinctiveness.

`lender-receipts.md` explicitly states that the people or Estates owning the authored excerpts are unidentified. Publication credits and repository locations establish neither authorship of the dramatic material nor ownership rights.

**Overall disposition.** The local Moral Licensing, Commons and Clime provenance paths are traceable within their stated inspection limits. The two lender dependencies remain unresolved. Conceptual equivalence, artistic distinctiveness and identification of the authored material’s owners cannot be settled by the recorded publication and dependency matches alone.