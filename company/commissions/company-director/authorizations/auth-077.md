---
title: "Authorization of the first session in the round of the Position Director, as a standing: two visitors"
language: en
type: run-authorization
id: auth-077
guid: "89cb1a8d-a741-4b69-91ab-2d6e2aaded2c"
commission: company-director
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "df23dfe226d1e7941db1609ba93ff81cd7f7e436"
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
      - path: company/director.md
        sha256: "8e2100063db051ebd38f1f655e062a161da03078fa144310632331f41a54fa79"
      - path: company/commissions/company-director/reading-position-two-visitors.md
        sha256: "f59382991453fa346d711b49dde1acf9e0ec1597e030270ebc59e788fc47838e"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the first session in the round of the Position Director, as a standing: two visitors

This authorization covers one session, the first of three in the round that `round-director-standing.md` describes, and falls under the one yes to that round. An Agent gets the Position *Director* as a standing and invents two visitors for it. Nobody is cast by this, and the Position isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told what anybody thinks of the Position, that it is new, or that other Positions are played too.

The answer is kept as it was given. The two visits are then laid down as files, word for word and without the aside, for the two sessions in the chair. Each of those sessions gets an authorization of its own.

Before the round the Owner starts one dry run for its model. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover an Opening, a change of the Position, or the round of any other Position.

Not a content approval.
