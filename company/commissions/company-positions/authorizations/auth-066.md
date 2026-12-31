---
title: "Authorization of the first session in the round of the Position Stage Manager, as a standing: two visitors"
language: en
type: run-authorization
id: auth-066
guid: "22b89ee4-36a3-4a65-89b0-55beab04dadf"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "60f9f5104d133072f9530e4376382ab56fe02961"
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
      - path: company/commissions/company-positions/text-stage-manager-standing.md
        sha256: "d4446f50c872247e354b2b41fa0d177782228a13bf4c7fcbc2f0461c0e510c47"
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

# Authorization of the first session in the round of the Position Stage Manager, as a standing: two visitors

This authorization covers one session, the first of four in the round that `round-stage-manager-standing.md` describes, and falls under the one yes to that round. An Agent with the Director's question gets the Position *Stage Manager* as a standing and invents two visitors for it. Nobody is cast by this, and the Position isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told what anybody thinks of the Position, that it is new, or that other Positions are played too.

The answer is kept as it was given. The two visits are then laid down as files, word for word and without the aside, for the two sessions in the chair. Those sessions, and the marks at the end, each get an authorization of their own.

Before the round the Owner starts one dry run for each of its two models. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a change of the Position, or the round of any other Position.

Not a content approval.
