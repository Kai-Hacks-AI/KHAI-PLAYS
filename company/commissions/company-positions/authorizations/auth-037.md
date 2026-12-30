---
title: "Authorization of the marks with the Critic's new page"
language: en
type: run-authorization
id: auth-037
guid: "5ca7db11-58f2-472c-a4df-87056144cc88"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "4684935c663355ae8ae744c3084381088e3a22a5"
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
      - path: company/commissions/company-positions/text-critic-visit-1.md
        sha256: "41df76537aa255fe04852ea7964f253c775f1e625554741b97b381656fcb2ef7"
      - path: company/commissions/company-positions/text-critic-standing-answer-1.md
        sha256: "0520d0dc2275c58e21d2ebbd99fc4d26f313d90802a96dee9381e15177b33a32"
      - path: company/commissions/company-positions/text-critic-visit-2.md
        sha256: "9966de67afda2f79741284de4ce93b261f195e696c2f810b7b054e8e6ab71ba3"
      - path: company/commissions/company-positions/text-critic-standing-answer-2.md
        sha256: "40278ae0cbe0a574d8c9059065898bfdb9f119837eee821ed07a331bad83e807"
      - path: company/commissions/company-positions/reading-marks.md
        sha256: "12079eade1d61d69c7c3dc2d1c98f986c2648bfc32f21f77e7f82d8e5c2a390f"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the marks with the Critic's new page

This authorization covers one session, the last of the replay. An Agent gets the Critic's page as a standing, both visits and both answers from the chair, in that order, and the question for the marks, and marks the page: what held in the chair, what didn't, and what the page should keep, lose or gain.

The visits are those of the first round, unchanged. The answers are laid down word for word from auth-035 and auth-036, each with the same title as in the first round. Their hashes stand above, and the records of auth-035 and auth-036 hold the hashes of the whole answers, so anybody can compare.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who wrote the page, that there was an earlier page, who invented the visits or answered them, or what anybody thinks of any of it.

The marks stay private. They are checked with the Owner in chat beside the marks of the first round; the record keeps counts and hashes only. Acceptance and the Opening of the page are separate Owner decisions.

The matching dry run with Claude Code 2.1.358 and claude-sonnet-5-6 at medium effort must pass right before the session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a binding, a change of the page, or the round of any other Position.

Not a content approval.
