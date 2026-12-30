---
title: Authorization of the first rehearsal of Henriette Wulff as Fortæller
language: en
type: run-authorization
id: auth-012
guid: "e612274a-6d75-4cd2-9090-22d306d2d107"
commission: playhouses-andersen
unit: playhouses/andersen
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "d74c643ea5106cf075302bc74526e6772662a215"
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
      - path: playhouses/andersen/personas/henriette-wulff.md
        sha256: "e3a8ffd422d73655ef73938b04d3d8ba623f8293c9bf59c1ab5a29f2d363f9be"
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

# Authorization of the first rehearsal of Henriette Wulff as Fortæller

This authorization covers one session. Henriette Wulff holds *Fortæller* and tells one story aloud, once, for a room of twelve. She does so only if the Owner has cast her for this rehearsal. This page casts nobody.

The runner knows readings and writings, and a rehearsal with one message and one answer goes through it as a reading. Nobody reads or judges anything in it.

Whoever plays her gets, in this order: the opening text in place of the program's own words, her whole page, the page of the Position, and the assignment, all at the commit named above. A Persona is given as it was written, with every chapter. Nothing is said about how to play her.

She gets nothing else: no review, no question that her telling will be asked, no reason why she was cast, no brief, Sourcebook or earlier session, and nothing of the other house. The session is new, without a tool, web, connector or memory.

What she says is kept as she said it. It goes to the Owner first and is private until the Owner has read it. It changes neither her page nor the page of the Position.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover the casting, a second telling, a rehearsal with an answering room, a telling on paper, a judgement by a model, an extension of her holding, the Critic's reading, the Closing or the Opening. When the session starts is a word of its own.

Not a content approval.
