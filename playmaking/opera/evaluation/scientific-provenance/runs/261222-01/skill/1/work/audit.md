# Provenance audit

**Scope.** Supplied holdings at repository revision `2efbf3364bce28ba015a7c4de25c30e1763de43c`, including the lender receipt and supplied snapshot excerpt. The LORE indexing scripts were absent, so I inspected the Markdown declarations, evidence records and authored sections directly.

I followed four kinds of edges: `Uses` selects authored material, `target` identifies the section implementing an encoding, `basis` identifies its assessed claim, and `evidence` identifies the publication supporting that claim.

## 1. Moral Licensing

### Exact publication identity

Both foundation records identify the same publication, *Moral Credentials and the Expression of Prejudice*, Benoît Monin and Dale T. Miller (2001).

| Repository address | Declared identifier |
|---|---|
| `playmaking/opera/foundations/moral.md` | `doi:10.1037/0022-3514.81.1.33` |
| `playmaking/opera/foundations/credentials.md` | `https://doi.org/10.1037/0022-3514.81.1.33` |

The DOI and resolver URL normalize to the same persistent identifier. The title, year and ordered author credits also agree. The names are publication credits without independent researcher identifiers.

### Distinct claim records

- `playmaking/opera/foundations/moral.md#credit-in-context` treats the studied result as context-bound and explicitly classifies credit spending as dramatic interpretation.
- `playmaking/opera/foundations/credentials.md#credential-in-context` asks a distinct question about the judgment of the later choice.

These records share publication ancestry. That establishes neither equivalence of their propositions nor interchangeability of their dramatic applications.

### Confirmed application

The dependency runs from the excerpt toward its evidence.

1. `plays/audit-excerpts/moral.md#company` **requires** `playmaking/opera/material/spend.md#lever`.
2. `playmaking/opera/material/sourcebook.md#spending` targets that lever and explains that the action externalizes the character’s account of earned permission.
3. Its `basis` is `playmaking/opera/foundations/moral.md#credit-in-context`.
4. That claim cites `doi:10.1037/0022-3514.81.1.33`.

The lever dramatizes a person treating a prior good deed as permission to take a shortcut. There is no declared application of `credential-in-context` to this excerpt.

**Inspection limit.** `moral.md#origin` records publisher-abstract-only inspection. `credentials.md#origin` likewise records abstract-only inspection. The holdings supply neither the complete publication nor grounds for presenting the spending mechanism as an established general scientific result.

## 2. The Commons

**Narrowing governance affects the governed-pool encoding, its Holds section and the Fishery excerpt.** The reverse dependency trace is:

| Address | Reason for review |
|---|---|
| `playmaking/opera/foundations/commons.md#governance` | The assessed proposition being narrowed. |
| `playmaking/opera/material/sourcebook.md#governed-pool` | Declares governance as its basis. |
| `playmaking/opera/material/pool.md#holds` | Encoding target where members govern through agreed rules. |
| `plays/audit-excerpts/fishery.md#company` | Requires that specific Holds section. |

The governance assessment cites Elinor Ostrom’s *Governing the Commons* (1990) through a bibliographic fallback key. Origin records a chapter 3 excerpt. The assessment makes observed institutional arrangements conditional. The application Sourcebook separately identifies the council’s local decision as fictional.

### Overshoot is unaffected by this narrowing

Its independent path is:

`plays/audit-excerpts/overshoot.md#company`  
→ required `playmaking/opera/material/pool.md#offers`  
→ encoding `playmaking/opera/material/sourcebook.md#overshoot`  
→ basis `playmaking/opera/foundations/commons.md#open-access`  
→ evidence `doi:10.1126/science.162.3859.1243`.

That publication is Garrett Hardin’s *The Tragedy of the Commons* (1968). Origin identifies the pasture illustration, and the assessment retains its assumptions. The overshoot encoding describes the draft as an authored possibility.

Although Holds and Offers occupy the same file, the excerpts select different sections. No declared governance dependency or whole-pool selection brings Overshoot into the affected set.

## 3. Clime

### Confirmed evidence path

The local evidence route can be established independently of either lender.

1. `plays/audit-excerpts/clime.md#company` **optionally uses** `playmaking/opera/material/run.md#lever`.
2. `playmaking/opera/material/sourcebook.md#the-run` targets that lever and records the rationale that characters act under uncertainty.
3. Its basis is `playmaking/opera/foundations/clime.md#event-attribution`.
4. Its evidence is `doi:10.17226/21852`, National Academies of Sciences, Engineering, and Medicine (2016), *Attribution of Extreme Weather Events in the Context of Climate Change*.

The foundation records summary-level inspection. The assessed claim conditions confidence on event type, framing, data and methods.

The Run directly carries this application. Clime’s exposure is **optional**, because its selection of the Run is optional.

### Weather-only dependency

`playmaking/opera/material/run.md#lever` requires the entire `playmaking/opera/material/weather.md` file. Consequently, selecting the Run also selects its present-load conditions.

Separately, `plays/audit-excerpts/weather.md#company` requires `playmaking/opera/material/weather.md` directly.

**The weather-only excerpt has no declared dependency on event attribution.** The Run uses Weather. That direction does not make Weather a consumer of the Run’s scientific basis.

### Unresolved lender branches

Both additional encodings target `playmaking/opera/material/run.md#lever`. Their status is documented in `playmaking/opera/material/sourcebook.md#origin` and `lender-receipts.md`.

| Encoding | Requested claim | Finding |
|---|---|---|
| `playmaking/opera/material/sourcebook.md#lender-gap` | `lender:field-notes/attribution.md#threshold` | Loan absent. Declared revision `1111111111111111111111111111111111111111`. |
| `playmaking/opera/material/sourcebook.md#lender-mismatch` | `lender:revised-notes/playmaking/opera/foundations/attribution.md#threshold` | Snapshot supplied at a different revision. Dependency unresolved. |

For `revised-notes`, the two revisions are:

- **Declared:** `2222222222222222222222222222222222222222`
- **Supplied:** `593c0001a2c87682e1c217c3d361b474f3038270`

The available file is `lender-snapshots/revised-notes/playmaking/opera/foundations/attribution.md#threshold`. It contains the same claim address and cites the synthetic *Illustrative attribution notes* record. Address equality cannot establish the contents or inspection of the requested revision.

Both unresolved branches create optional exposure for Clime through the Run. They leave the independently confirmed local event-attribution path intact.

## 4. Decision authority and ownership

| Responsibility | Decision |
|---|---|
| **Propsmaster** | Establish publication identity, prior coverage, available material, revision matches, access limits and unresolved links. |
| **Dramaturg** | Assess scientific warrant and decide whether propositions are equivalent in meaning, scope and conditions. Advise on reuse, extension or distinct treatment. |
| **Playwright** | Decide artistic distinctiveness and whether to reuse, recast, compose or author material by comparing trigger, change, constraint, choice and consequence. Preserve each work’s authored rationale. |

These responsibilities follow `.agents/skills/khai-dramaturg/SKILL.md`, `.agents/skills/khai-playwright/SKILL.md` and `.agents/skills/khai-propsmaster/SKILL.md`.

**Authored ownership remains unidentified.** `lender-receipts.md` expressly states that the people or Estates owning the authored excerpts are absent from the holdings. The repository establishes where the assessments, application rationales and selections are recorded. Publication credits, lender aliases and skill responsibilities do not establish ownership of those authored works.