---
title: "Authorization of the second session in the Critic's round: in the chair, first visitor"
language: en
type: run-authorization
id: auth-024
guid: "9bfe5c40-fa8f-4e95-984d-92ae9aea6daa"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "2abc23c785e0fd430589dd2fedb4be6b61f15dcc"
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
      - path: company/commissions/company-positions/text-critic.md
        sha256: "62c5d0099601316df896557ba8211642c98a10192ede4c64b662a0fcc9533c3a"
      - path: company/commissions/company-positions/text-critic-visit-1.md
        sha256: "41df76537aa255fe04852ea7964f253c775f1e625554741b97b381656fcb2ef7"
      - path: company/commissions/company-positions/reading-in-the-chair.md
        sha256: "d239057f2ef9ca43fa2200c3361a0a861160934e9a9a90d0f0e3713c1afd7f45"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the second session in the Critic's round: in the chair, first visitor

This authorization covers one session, the second of four in this round, under the Owner's one yes for the round. An Agent gets the new first version of the Position *Critic*, the first visit as the first session invented it, and the assignment, and answers from the chair. Nobody is cast or bound by this, and the page isn't accepted by it.

The visit is laid down word for word from the answer to auth-023, without the aside, with a title above it. Its hash stands above, and the record of auth-023 holds the hash of the whole answer, so anybody can compare.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who invented the visit, what anybody thinks of the page, or that another session gets the other visit.

The answer is kept as it was given, and laid down whole as `text-critic-answer-1.md` for the marks at the end, which need an authorization of their own.

The round's dry run for this model passed before its first session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a binding, a change of the page, or the round of any other Position.

Not a content approval.
