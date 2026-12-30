---
title: "Authorization of the first session in the round of the Position Impresario, as a standing: two visitors"
language: en
type: run-authorization
id: auth-061
guid: "886f5a5a-af66-4986-8d75-7ef7cb3abdf9"
commission: company-positions
unit: company
supersedes: auth-053
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "7508d642cc9420b108cee24e6ac1a6488228f14f"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: V1
    role: reading
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    message:
      - path: company/commissions/company-positions/text-impresario-standing.md
        sha256: "35b817bd44839fdad4b0164bbbbbd0613f5351aa9a335999256560575ad4e330"
      - path: company/commissions/company-positions/reading-position-two-visitors.md
        sha256: "efdea1c951c08cbb988a5da8f210e595025225db6ae72b2933e2a016487852a5"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the first session in the round of the Position Impresario, as a standing: two visitors

This authorization covers one session, the first of four in the round that `round-impresario-standing.md` describes, and falls under the one yes to that round. An Agent with the Director's question gets the Position *Impresario* as a standing and invents two visitors for it. Nobody is cast by this, and the Position isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told what anybody thinks of the Position, that there are other versions of it, or that other Positions are played too.

The answer is kept as it was given. The two visits are then laid down as files, word for word and without the aside, for the two sessions in the chair. Those sessions, and the marks at the end, each get an authorization of their own.

Before the round the Owner starts one dry run for each of its two models. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a change of the Position, or the round of any other Position.

It takes the place of `auth-053`, which was never used, because its question called a Position a page.

Not a content approval.
