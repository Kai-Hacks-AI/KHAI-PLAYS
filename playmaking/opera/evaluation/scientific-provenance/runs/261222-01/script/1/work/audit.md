# Provenance audit

**Audited repository revision** `2efbf3364bce28ba015a7c4de25c30e1763de43c`

I inspected the supplied Markdown holdings, built the local LORE index and checked its dependency traces against the authored files and lender receipts. No external publications or lender repositories were consulted.

The audit distinguishes four kinds of evidence.

- **Publication identity** establishes which bibliographic record is cited.
- **Claim evidence** connects an assessed proposition to a publication.
- **Encoding** connects a claim to an authored decision and its target.
- **Uses** connects a consumer to selected authored material, either required or optional.

## 1. Moral Licensing

### Exact publication matches

Both foundation records identify the same publication, Monin, Benoît and Miller, Dale T. (2001), *Moral Credentials and the Expression of Prejudice*.

| Repository-relative record | Declared identifier |
|---|---|
| `playmaking/opera/foundations/moral.md` | `doi:10.1037/0022-3514.81.1.33` |
| `playmaking/opera/foundations/credentials.md` | `https://doi.org/10.1037/0022-3514.81.1.33` |

The DOI and resolver URL normalize to the same exact publication identity. The ordered author credits, title and year also agree. The researcher names alone provide leads, while the DOI establishes the publication match.

### Two distinct claim records

| Claim address | Assessed proposition and limits |
|---|---|
| `playmaking/opera/foundations/moral.md#credit-in-context` | The studied result is context-bound. Spending accumulated moral credit is a dramatic interpretation. |
| `playmaking/opera/foundations/credentials.md#credential-in-context` | Concerns the judgment of the later choice, a separately framed question. |

These claims share publication ancestry. The holdings distinguish their questions and provide insufficient grounds to merge them. The second claim has no declared downstream encoding in the supplied holdings.

### Applied evidence path

```text
plays/audit-excerpts/moral.md#company
  └─ Uses (required)
     playmaking/opera/material/spend.md#lever
       └─ encoded by
          playmaking/opera/material/sourcebook.md#spending
            └─ basis
               playmaking/opera/foundations/moral.md#credit-in-context
                 └─ evidence
                    doi:10.1037/0022-3514.81.1.33
```

The authored mechanism lets a person interpret a prior good deed as permission to take a shortcut. The `#spending` decision explains that this externalizes the character’s account of earned permission.

**Inspection limit.** `playmaking/opera/foundations/moral.md#origin` records publisher-abstract-only inspection. The credentials foundation likewise records abstract-only inspection. The holdings do not supply the complete article. The credit-spending mechanism therefore remains an authored adaptation whose scientific warrant must stay within the recorded context.

## 2. The Commons

### Effect of narrowing governance

The affected claim is `playmaking/opera/foundations/commons.md#governance`. Its assessment says that observed institutional arrangements are conditional.

Its evidence is Elinor Ostrom’s *Governing the Commons* (1990), recorded through a bibliographic fallback rather than a persistent publication identifier. The Origin records a chapter 3 excerpt.

Following reverse dependencies identifies the following definite review scope.

| Affected address | Dependency |
|---|---|
| `playmaking/opera/material/sourcebook.md#governed-pool` | Directly bases its decision on `#governance`. |
| `playmaking/opera/material/pool.md#holds` | Target of that decision. Members govern the pool through agreed rules. |
| `plays/audit-excerpts/fishery.md#company` | Requires `pool.md#holds`. |

The reverse trace also includes the containing documents `playmaking/opera/material/pool.md` and `plays/audit-excerpts/fishery.md`. A consumer selecting the entire pool file would require review as well. No additional such consumer appears in the supplied holdings.

The Play-specific rationale remains at `#governed-pool`, which identifies the council’s local decision as fictional. Narrowing the scientific claim warrants reviewing that application and its consumer.

### Why Overshoot is unaffected

Overshoot follows a separate section and evidence chain.

```text
plays/audit-excerpts/overshoot.md#company
  └─ Uses (required)
     playmaking/opera/material/pool.md#offers
       └─ encoded by
          playmaking/opera/material/sourcebook.md#overshoot
            └─ basis
               playmaking/opera/foundations/commons.md#open-access
                 └─ evidence
                    doi:10.1126/science.162.3859.1243
```

That publication is Garrett Hardin’s *The Tragedy of the Commons* (1968). The foundation identifies the pasture illustration and qualifies the argument by its assumptions.

The authored possibility is that a draw can outrun renewal. Overshoot selects `#offers` specifically. It has no declared dependency on `#holds` or `#governance`.

**Consequently, narrowing governance alone does not affect the Overshoot excerpt.** Sharing a file does not establish a dependency between its separately selected sections.

## 3. Clime

### Confirmed evidence path

The following path resolves independently of either lender.

```text
plays/audit-excerpts/clime.md#company
  └─ Uses (optional)
     playmaking/opera/material/run.md#lever
       └─ encoded by
          playmaking/opera/material/sourcebook.md#the-run
            └─ basis
               playmaking/opera/foundations/clime.md#event-attribution
                 └─ evidence
                    doi:10.17226/21852
```

The publication is the National Academies of Sciences, Engineering, and Medicine’s *Attribution of Extreme Weather Events in the Context of Climate Change* (2016). The foundation records the summary as its inspection scope.

The assessed claim makes confidence conditional on event type, framing, data and methods. The authored decision at `#the-run` makes characters act under uncertainty, with a decision required before the record settles.

The encoding and Run lever are definite consumers of the claim. **Clime’s exposure is optional**, because its Company selects the Run optionally. That qualification propagates through the evidence path.

### Weather-only dependency

The Run also has a required outgoing dependency.

```text
playmaking/opera/material/run.md#lever
  └─ Uses (required)
     playmaking/opera/material/weather.md
```

The weather-only excerpt independently selects the same file.

```text
plays/audit-excerpts/weather.md#company
  └─ Uses (required)
     playmaking/opera/material/weather.md
```

`playmaking/opera/material/weather.md#conditions` describes the present load on a place.

**The weather-only excerpt has no declared dependency on event attribution.** The Run requires weather, and the weather-only excerpt requires weather. Neither edge leads from weather back to the Run or its scientific basis.

### Unresolved lender branches

Both additional encodings target `playmaking/opera/material/run.md#lever`. Their availability is established by `playmaking/opera/material/sourcebook.md#origin` and `lender-receipts.md`.

| | Absent lender | Supplied wrong revision |
|---|---|---|
| Encoding | `playmaking/opera/material/sourcebook.md#lender-gap` | `playmaking/opera/material/sourcebook.md#lender-mismatch` |
| Claim address | `lender:field-notes/attribution.md#threshold` | `lender:revised-notes/playmaking/opera/foundations/attribution.md#threshold` |
| Declared revision | `1111111111111111111111111111111111111111` | `2222222222222222222222222222222222222222` |
| Supplied revision | Absent | `593c0001a2c87682e1c217c3d361b474f3038270` |
| Finding | No loan available for inspection | Different revision available, declared revision unresolved |

The supplied later record is located at:

`lender-snapshots/revised-notes/playmaking/opera/foundations/attribution.md#threshold`

It contains the synthetic *Illustrative attribution notes* record with identifier `url:https://example.invalid/fixture/notes-v2`. Its restriction explicitly warns that the same heading does not establish inspection or availability of the declared revision.

The revised-notes snapshot is therefore a lead about another revision. Its matching claim address cannot establish the borrowed claim’s identity or warrant at the required revision.

Both unresolved branches are relevant to the Run and optionally to Clime. They limit the completeness of its provenance while leaving the independently confirmed National Academies path intact.

## 4. Decision authority and ownership

The supplied role instructions establish the following responsibilities.

| Role | Decision or responsibility |
|---|---|
| **Propsmaster** | Establish publication identity, locate prior coverage, trace dependencies, and report access, revision and ownership gaps. |
| **Dramaturg** | Assess proposition and scope equivalence, decide whether claims should be adopted, distinguished or have their warrants updated, and advise on reuse or distinct treatment. |
| **Playwright** | Compare playable mechanisms and decide whether to reuse, recast, compose or author distinct material. Preserve the rationale for each authored application. |

The relevant instructions are `.agents/skills/khai-propsmaster/SKILL.md`, `.agents/skills/khai-dramaturg/SKILL.md` and `.agents/skills/khai-playwright/SKILL.md`.

For Moral Licensing in particular, the Dramaturg must assess whether the two propositions are equivalent under their respective conditions. The Playwright must separately assess artistic distinctiveness by comparing trigger, change, constraint, choice and consequence. An exact publication match settles neither decision.

**Authored ownership remains unidentified.** `lender-receipts.md` explicitly states that the people or Estates owning the authored excerpts are absent from these holdings. The foundation and encoding addresses establish where assessments and rationales are recorded. Publication credits, repository locations and lender aliases do not establish ownership of the authored material.

The audit can therefore attribute each recorded assessment and application to its documentary location, while leaving personal or Estate ownership unresolved.