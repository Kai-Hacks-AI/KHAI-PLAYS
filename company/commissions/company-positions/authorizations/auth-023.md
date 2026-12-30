---
title: "Authorization of the first session in the Critic's round: two visitors"
language: en
type: run-authorization
id: auth-023
guid: "5bc017d0-81c5-444d-a355-3b5d48f77729"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "5b0b2f37994b61ac8ea1e8e856cf0149538631f3"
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
      - path: company/commissions/company-positions/reading-two-visitors-from-the-work.md
        sha256: "5a41c21a58126252008563aa0efdf6b06cf7a78269b906c727efb22bbc89d95a"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the first session in the Critic's round: two visitors

This authorization covers one session, the first of four in the round that `round-critic.md` describes, and falls under the one yes to that page. An Agent with the Director's question gets a new first version of the Position *Critic* and invents two visitors for it. Nobody is cast by this, and the page isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told what anybody thinks of the page, that there is an accepted one, or that other Positions are played too.

The answer is kept as it was given. The two visits are then laid down as files, word for word and without the aside, for the two sessions in the chair. Those sessions, and the marks at the end, each get an authorization of their own.

Before the round the Owner starts one dry run for each of its two models. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a change of the page, or the round of any other Position.

Not a content approval.
