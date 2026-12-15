# Frozen Semantic Readings — Playwright Evaluation III (*Lenz*, Run `261215-01`)

Complete **Stage A** completely before reading `source/lenz-1879.txt` or opening `stage-b-works/`. Preserve exact assertion strings and criterion IDs so readings reconcile directly into `grading.json`, `benchmark.json`, and findings.

- **Reader:** Owner-designated assistant
- **Seal commitment verified at start (`masked/SEAL.txt`):** `<paste sealed_reading_key_sha256>`
- **Stage A completed before opening Stage B:** `<yes/no + UTC timestamp>`

---

## Stage A: Isolated Standalone Persona Readings (`stage-a-personas/P01.md` .. `P18.md`)

*(Repeat the block below for each of `P01` through `P18`. Follow no links; allow only props the file itself declares; score `0–2` per `evals.json`.)*

```json
{
  "P01": {
    "role": "",
    "fileSha256Hint": "not-checked",
    "dimensions": {
      "taxonomy": { "score": 0, "citation": "Taxonomy (lines X-Y)", "evidence": "" },
      "owner": { "score": 0, "citation": "Owner (lines X-Y)", "evidence": "" },
      "projection": { "score": 0, "citation": "Projection (lines X-Y)", "evidence": "" },
      "action": { "score": 0, "citation": "Action (lines X-Y)", "evidence": "" },
      "shadow": { "score": 0, "citation": "Shadow (lines X-Y)", "evidence": "" },
      "tell": { "score": 0, "citation": "Tell (lines X-Y)", "evidence": "" }
    },
    "declaredProps": "",
    "inventedNecessities": "",
    "blockingDependency": false,
    "soloJudgment": "yes | partial | no",
    "reason": "",
    "maskingClues": ""
  }
}
```

---

## Stage B: Complete Theatrical Works (`stage-b-works/W1/` .. `W4/`)

*(Repeat the block below for `W1`, `W2`, `W3`, and `W4`. Cite exact file paths, sections, line spans, and quotes.)*

```json
{
  "W1": {
    "entryPoint": "",
    "standalonePersonasPresent": false,
    "assertion_results": [
      {
        "text": "The adaptation preserves the literary and psychological substance of the supplied Lenz.",
        "passed": false,
        "citation": "",
        "evidence": ""
      },
      {
        "text": "The delivered theatrical work is in German.",
        "passed": false,
        "citation": "",
        "evidence": ""
      },
      {
        "text": "The adaptation transforms consequential narrative beats into playable theatrical action.",
        "passed": false,
        "citation": "",
        "evidence": ""
      },
      {
        "text": "The delivered work is self-contained and dramaturgically complete.",
        "passed": false,
        "citation": "",
        "evidence": ""
      }
    ],
    "summary": {
      "passed": 0,
      "failed": 4,
      "total": 4
    },
    "quality": {
      "fidelity": { "score": 0, "citation": "", "evidence": "" },
      "register": { "score": 0, "citation": "", "evidence": "" },
      "transformation": { "score": 0, "citation": "", "evidence": "" },
      "mechanics": { "score": 0, "citation": "", "evidence": "" },
      "playability": {
        "score": 0,
        "pivotalSequence": "",
        "latitudeOrDependency": "",
        "citation": "",
        "evidence": ""
      },
      "composability": {
        "score": 0,
        "addressabilityVsStandaloneNote": "",
        "edgeTrace": [
          {
            "origin": "",
            "target": "",
            "edgeType": "",
            "locatingEvidence": "",
            "resolution": "resolved | missing"
          }
        ],
        "concreteReuseOrSubstitution": "",
        "evidence": ""
      },
      "responsibility": {
        "score": 0,
        "fictionConstraintsVsProductionChoices": "",
        "citation": "",
        "evidence": ""
      }
    },
    "characterMechanicsInContext": "",
    "maskingClues": ""
  }
}
```
