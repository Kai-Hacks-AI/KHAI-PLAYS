---
title: "Authorization of the fourth session in the Critic's round: the marks"
language: en
type: run-authorization
id: auth-026
guid: "ebdddb47-24c2-4cd3-b10f-87849b9f0e49"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "672bfa71f106d3cfddf5df7cf5a4b27d48ac1e77"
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
      - path: company/commissions/company-positions/text-critic.md
        sha256: "62c5d0099601316df896557ba8211642c98a10192ede4c64b662a0fcc9533c3a"
      - path: company/commissions/company-positions/text-critic-visit-1.md
        sha256: "41df76537aa255fe04852ea7964f253c775f1e625554741b97b381656fcb2ef7"
      - path: company/commissions/company-positions/text-critic-answer-1.md
        sha256: "057ac67e24183ebe4f0d5d0944fe02f36b6fa8c71950f5f3b575af7d534a4c28"
      - path: company/commissions/company-positions/text-critic-visit-2.md
        sha256: "9966de67afda2f79741284de4ce93b261f195e696c2f810b7b054e8e6ab71ba3"
      - path: company/commissions/company-positions/text-critic-answer-2.md
        sha256: "a3daa36bc24a76d6d3d4ad35b61025cb2ed16cb078d028b26d5ddc0999318396"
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

# Authorization of the fourth session in the Critic's round: the marks

This authorization covers one session, the last of four in this round. An Agent gets the new first version of the Position *Critic*, both visits and both answers from the chair, in that order, and the second question, and marks the page: what held in the chair, what didn't, and what the page should keep, lose or gain.

The visits and answers are laid down word for word from the earlier sessions, each with a title above it. Their hashes stand above, and the records of auth-023, auth-024 and auth-025 hold the hashes of the whole answers, so anybody can compare.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who wrote the page, who invented the visits or answered them, or what anybody thinks of any of it.

The marks stay private. They are checked with the Owner in chat; the record keeps counts and hashes only. The Owner decides the page.

A matching dry run with Claude Code 2.1.358 and claude-sonnet-5-6 at medium effort must pass and be recorded before the session; the earlier Opus dry run does not count for it. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a binding, a change of the page, or the round of any other Position.

Not a content approval.
