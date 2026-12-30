---
title: Authorization of the same telling with the new version of Jette
language: en
type: run-authorization
id: auth-021
guid: "<new>"
commission: playhouses-andersen
unit: playhouses/andersen
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "<the Casting with the chosen version>"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: T1
    role: reading
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions:
      path: playhouses/andersen/commissions/playhouses-andersen/telling-opening.md
      sha256: "95d256d424e29d703d55edc852904b7a3b3a4edd37e40ec4aa358dca430828d2"
    layout: texts
    message:
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-short-<its number>.md
        sha256: "<of the chosen version>"
      - path: playhouses/andersen/company/narrator.md
        sha256: "e4a1444d1c883b081afb607e7b6c8ef66c8a8de01bf900b7009530e85ee05ed0"
      - path: playhouses/andersen/commissions/playhouses-andersen/reading-telling.md
        sha256: "3d16519ca531d80d4ca6abd838ed6f974fae8f4f5f46e5ae832a04e8e75fb6c4"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the rehearsal doesn't count."
  - A weak or unwelcome telling is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the same telling with the new version of Jette

It covers the second session of `round-jette-compared.md`, and falls under the one yes to that page. It is `auth-012` with one file exchanged: in place of Jette's page of today stands the version that the Owner has chosen. Everything else is the same, down to the commit of the runner.

Whoever plays her gets that page whole and nothing beside what is listed, and isn't told that there is another version or another telling. What is said is private and goes to the Owner.

Nothing is held in reserve. It casts nobody, and the Position stays with whom it stands.

Not a content approval.
