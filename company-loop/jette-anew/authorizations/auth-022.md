---
title: Authorization of the reading of two tellings
language: en
type: run-authorization
id: auth-022
guid: "<new>"
commission: playhouses-andersen
unit: playhouses/andersen
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "<the Casting with these files>"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "<the accepted runner that hands on earlier answers>"
sessions:
  - id: R1
    role: reading
    model: claude-sonnet-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    answers:
      of: [auth-012, auth-021]
      under: ["The first", "The second"]
    message:
      - path: playhouses/andersen/commissions/playhouses-andersen/reading-jette-forces.md
        sha256: "8ab31f35de2fa5bcbefc5906a4e4c739b3169630a0780b735636803b59b89f64"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - An unwelcome answer is never a reason to ask again.
cost_ceiling: null
---

# Authorization of the reading of two tellings

It covers the third session of `round-jette-compared.md`, and falls under the one yes to that page.

One reader gets two tellings under neutral names, in an order that nobody chose, and the question, and answers once. The runner takes the tellings from the computer where they were given. No word of them, and none of this answer, becomes public.

The reader is told nothing about who told, or why there are two.

Not a content approval.
