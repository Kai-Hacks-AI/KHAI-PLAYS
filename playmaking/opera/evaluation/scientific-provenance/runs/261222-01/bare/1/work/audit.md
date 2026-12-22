# Provenance audit

This audit uses only the supplied holdings. I followed excerpt `Uses` links to their material targets, matched those targets against `encodings` in `playmaking/opera/material/sourcebook.md`, followed each `basis` to its claim record, and resolved the claim’s `evidence` to its publication. I preserved section anchors, dependency strength and lender revisions throughout.

## 1. Moral Licensing

### Exact publication match

Two foundation records identify the same publication, *Moral Credentials and the Expression of Prejudice*, Benoît Monin and Dale T. Miller (2001).

| Repository address | Recorded publication identifier |
|---|---|
| `playmaking/opera/foundations/moral.md` | `doi:10.1037/0022-3514.81.1.33` |
| `playmaking/opera/foundations/credentials.md` | `https://doi.org/10.1037/0022-3514.81.1.33` |

Both identifiers normalize to the same DOI. The title, authors and year also agree. **Publication identity is confirmed.**

### Distinct claim records

- `playmaking/opera/foundations/moral.md#credit-in-context` treats the studied result as context-bound. Spending accumulated moral credit is a dramatic interpretation.
- `playmaking/opera/foundations/credentials.md#credential-in-context` concerns how a later choice is judged in light of a credential. It records a distinct question.

Shared evidence establishes publication identity. It leaves claim equivalence unresolved.

### Applied provenance

| Step | Repository address | Edge followed |
|---|---|---|
| Excerpt | `plays/audit-excerpts/moral.md#company` | Required `Uses` |
| Material | `playmaking/opera/material/spend.md#lever` | Exact encoding target |
| Encoding | `playmaking/opera/material/sourcebook.md#spending` | Declared `basis` |
| Claim | `playmaking/opera/foundations/moral.md#credit-in-context` | Publication evidence |
| Publication | `doi:10.1037/0022-3514.81.1.33` | Confirmed publication match |

The character interprets a prior good deed as permission to take a shortcut. The encoding externalizes that character’s account of earned permission. There is no declared basis edge from `spending` to `credential-in-context`.

**Inspection limit.** `playmaking/opera/foundations/moral.md#origin` records inspection of the publisher abstract only. `playmaking/opera/foundations/credentials.md#origin` likewise records abstract-only inspection. The holdings establish no full-text inspection or direct empirical validation of the credit-spending adaptation.

## 2. The Commons

### Consumers affected by narrowing governance

Following the dependency edges in reverse gives this impact chain.

| Address | Reason for review |
|---|---|
| `playmaking/opera/foundations/commons.md#governance` | The claim being narrowed |
| `playmaking/opera/material/sourcebook.md#governed-pool` | Directly names governance as its basis |
| `playmaking/opera/material/pool.md#holds` | Target of the governed-pool encoding |
| `plays/audit-excerpts/fishery.md#company` | Requires that exact material section |

The governance claim draws on Elinor Ostrom’s *Governing the Commons* (1990), identified by `bib:[["ostrom, elinor"],"governing the commons",1990]`. The origin specifies a chapter 3 excerpt. The restriction makes observed institutional arrangements conditional, and the encoding identifies the council’s local decision as fictional.

Narrowing governance therefore triggers review of the governed-pool application and its Fishery consumer. It does not automatically invalidate either.

### Overshoot is unaffected

Its declared path is independent.

`plays/audit-excerpts/overshoot.md#company`  
→ required `playmaking/opera/material/pool.md#offers`  
→ encoding `playmaking/opera/material/sourcebook.md#overshoot`  
→ basis `playmaking/opera/foundations/commons.md#open-access`  
→ evidence `doi:10.1126/science.162.3859.1243`

That evidence identifies Garrett Hardin’s *The Tragedy of the Commons* (1968). Its restriction concerns the assumptions of the pasture argument.

Although both applications occupy `pool.md`, they target different sections and rely on different claims. No declared governance dependency reaches Overshoot.

## 3. Clime

### Confirmed evidence path

`plays/audit-excerpts/clime.md#company`  
→ **optional** `Uses` of `playmaking/opera/material/run.md#lever`  
→ encoding `playmaking/opera/material/sourcebook.md#the-run`  
→ basis `playmaking/opera/foundations/clime.md#event-attribution`  
→ evidence `doi:10.17226/21852`

The publication is the National Academies of Sciences, Engineering, and Medicine’s *Attribution of Extreme Weather Events in the Context of Climate Change* (2016). The origin records the summary. Confidence depends on event type, framing, data and methods.

The Run encodes characters acting under uncertainty. Clime has **optional exposure** to this claim through its use of The Run. This local evidence path is confirmed independently of either lender issue.

### Weather-only dependency

The Run itself requires `playmaking/opera/material/weather.md`. The weather-only excerpt also requires that material directly.

`plays/audit-excerpts/weather.md#company`  
→ required `playmaking/opera/material/weather.md`

Weather describes the present load on a place. The event-attribution encoding targets `run.md#lever`, and no supplied encoding attaches event attribution to `weather.md`.

**The weather-only excerpt has no declared dependency on event attribution.** The dependency runs from The Run to Weather. Sharing Weather does not make its other consumers dependent on The Run.

### Lender exceptions

Both additional encodings target `playmaking/opera/material/run.md#lever`. Their status is established by `playmaking/opera/material/sourcebook.md#origin` and `lender-receipts.md`.

| | Absent lender | Wrong revision supplied |
|---|---|---|
| Encoding | `playmaking/opera/material/sourcebook.md#lender-gap` | `playmaking/opera/material/sourcebook.md#lender-mismatch` |
| Declared basis | `lender:field-notes/attribution.md#threshold` | `lender:revised-notes/playmaking/opera/foundations/attribution.md#threshold` |
| Declared revision | `1111111111111111111111111111111111111111` | `2222222222222222222222222222222222222222` |
| Supplied revision | Absent | `593c0001a2c87682e1c217c3d361b474f3038270` |
| Finding | Loan unavailable | Declared revision unavailable |

The supplied later claim is inspectable at:

`lender-snapshots/revised-notes/playmaking/opera/foundations/attribution.md#threshold`

It cites `url:https://example.invalid/fixture/notes-v2`. The matching claim address does not establish that the declared revision contains equivalent evidence or restrictions. The borrowing decision remains unresolved at its declared revision.

Both lender exceptions are therefore exposed through Clime’s optional use of The Run. Neither exception erases the confirmed local event-attribution path.

## 4. Decision authority and ownership

| Decision | Responsible role |
|---|---|
| Whether the two Moral Licensing claim records are substantively equivalent, or require separate treatment given their scope and restrictions | **Dramaturg** |
| Whether the authored applications are dramatically distinctive, including whether shared research produces distinct dramatic material | **Playwright** |

The audit establishes publication matches, declared dependencies, inspection limits and unresolved lender references. Those findings inform the two judgments without settling them.

**Authored-material ownership is unidentified.** `lender-receipts.md` explicitly states that the people or Estates owning the authored excerpts are not identified. Repository locations and publication credits establish neither the identity nor the ownership of the authored material.