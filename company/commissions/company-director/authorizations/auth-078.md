---
title: "Authorization of the second session in the Generalprobe of the Position Director: in the chair, first visitor"
language: en
type: run-authorization
id: auth-078
guid: "5c7ff715-2009-4191-8d7d-bf4401edde1b"
commission: company-director
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "3b154ce9a19d572207c030d85601213fbbe082f3"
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
      - path: company/commissions/company-director/text-director-standing-visit-1.md
        sha256: "2dc0ee44e56b042ef26b09fbd88add980f3bf3454bbeb0829bf86fa487e661eb"
      - path: company/commissions/company-director/reading-position-in-the-chair.md
        sha256: "9a1789893e029551496ec5b3a5f51ed8ecfef52f2ae7c071693352d1f3fd2327"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the second session in the Generalprobe of the Position Director: in the chair, first visitor

This authorization covers one session, the second of three in the round that `round-director-standing.md` describes, and falls under the one yes to that round. An Agent gets the Position *Director* as a standing, the first visit and the assignment, and answers from the chair. Nobody is cast or bound by this, and the Position isn't accepted by it.

The visit is laid down word for word from the answer to auth-077, without the aside, with a title above it. Its hash stands above, and the record of auth-077 holds the hash of the whole answer.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who invented the visit, what anybody thinks of the Position, or that another session gets the other visit.

The answer is kept as it was given, and laid down whole as `text-director-standing-answer-1.md` for the Critic, who judges after the round.

The round's dry run for this model passed before its first session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover an Opening, a binding, a change of the Position, or the round of any other Position.

Not a content approval.
