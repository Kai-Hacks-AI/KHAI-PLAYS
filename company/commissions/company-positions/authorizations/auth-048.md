---
title: "Authorization of the third session with one more visit for the Position Critic: the marks"
language: en
type: run-authorization
id: auth-048
guid: "efd8d18d-ba65-47e9-bff2-add5f78be054"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "12b89e50f042cc9535c0d699aaf8f96708b66f05"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: V1
    role: reading
    model: claude-sonnet-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    message:
      - path: company/commissions/company-positions/text-critic-standing.md
        sha256: "a409b02beac856b1f9406d5c74ddf7c2b7ffb9dc35b99c4ab9c569830fb16cc8"
      - path: company/commissions/company-positions/text-critic-standing-visit-3.md
        sha256: "3b71ef2c17f9bc9c76140a639f3129c63e3a73ce8596194225755da9f5cdf47f"
      - path: company/commissions/company-positions/text-critic-standing-answer-3.md
        sha256: "30f43d008e70a0d850d3a991aca4f7034fed83917dedd51412d4026855b6f1a1"
      - path: company/commissions/company-positions/reading-position-marks-one-visit.md
        sha256: "536b71ad9e52e9efa7e9dc7698de0ba5b1613c8065e8e2a105564ac53689ac28"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the third session with one more visit for the Position Critic: the marks

This authorization covers one session, the last of three in the round that `round-critic-one-more-visit.md` describes. An Agent gets the Position *Critic* as a standing, the third visit, the answer from the chair, and the question for the marks, in that order, and marks the Position: what held in the chair, what didn't, and what was made up.

**It differs from the description of the round in one point, so it needs a yes of its own.** The description names the question `reading-marks-one-visit.md`, which called a Position a page. That file was never used. `reading-position-marks-one-visit.md` takes its place. It calls the Position by its type, and nothing else in it has changed.

The visit and the answer are laid down word for word from the sessions under auth-046 and auth-047, each with a title above it. Their hashes stand above, and the records of the two sessions hold the hashes of the whole answers.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who wrote the Position, that it has been played before, who invented the visit or answered it, or what anybody thinks of any of it.

The marks stay private. They are checked with the Owner in chat, and the record keeps counts and hashes only.

The matching dry run with Claude Code 2.1.358 and claude-sonnet-5-6 at medium effort must pass right before the session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a binding, a change of the Position, or the round of any other Position.

Not a content approval.
