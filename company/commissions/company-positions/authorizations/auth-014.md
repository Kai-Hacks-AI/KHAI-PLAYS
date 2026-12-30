---
title: "Authorization of the fourth session in the Propsmaster's round: the marks"
language: en
type: run-authorization
id: auth-014
guid: "b49697e4-7b32-42c4-82f0-5e4cc14f64e5"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "b70b92114b69ccbbe00e1af6c38ace7f5ab45024"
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
      - path: company/commissions/company-positions/text-propsmaster.md
        sha256: "0e768444477605298a25b4b5e00c35b0dc8cff26cd96d352168074d1b4ebf6a5"
      - path: company/commissions/company-positions/text-visit-1.md
        sha256: "e968e0094406109ecf4f9057584bd3fd62ed33145df68b79b0562f5ea6ae5ee7"
      - path: company/commissions/company-positions/text-answer-1.md
        sha256: "0e9e2c289b56756737801fa1f447e9bf2cfbf36c76c9b93945d8c2e942e137ca"
      - path: company/commissions/company-positions/text-visit-2.md
        sha256: "eb250e2883a0dfca961dba9ee2daf13a1f8c05993c342c331019f472e87cb0eb"
      - path: company/commissions/company-positions/text-answer-2.md
        sha256: "9a33ea82208fddbd2f15edec45750dac429f9bb103338d0842b2e8c9683a9b69"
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

# Authorization of the fourth session in the Propsmaster's round: the marks

This authorization covers one session, the last of four in this round, under the Owner's one yes for the round. An Agent with the Director's second question gets the first version of the Position *Propsmaster*, the two visits and the two answers from the chair, in that order, and says what the page did. Nobody is cast by this, and the page isn't accepted by it.

The visits are laid down word for word from the answer to auth-011, the answers word for word from the answers to auth-012 and auth-013, each with a title above it. Their hashes stand above, and the records of those sessions hold the hash of each whole answer, so anybody can compare.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It is told that somebody else sat in the chair each time. It isn't told who invented the visits, who answered, or what anybody thinks of the page.

The answer is kept as it was given, and the round then comes back to the Owner.

The round's dry run passed before its first session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a change of the page, or the round of any other Position.

Not a content approval.
