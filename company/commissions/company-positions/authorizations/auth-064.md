---
title: "Authorization of the fourth session in the round of the Position Impresario, as a standing: the marks"
language: en
type: run-authorization
id: auth-064
guid: "c2c74dbf-d8be-434d-bff0-80658a103884"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "293d1e231cef17e6a76a7cb203390a841083a1c4"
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
      - path: company/commissions/company-positions/text-impresario-standing.md
        sha256: "35b817bd44839fdad4b0164bbbbbd0613f5351aa9a335999256560575ad4e330"
      - path: company/commissions/company-positions/text-impresario-standing-visit-1.md
        sha256: "d6ab8702c65169e5f735e4cffbb74c9b55020654167b0e6695828d2fa90c9303"
      - path: company/commissions/company-positions/text-impresario-standing-answer-1.md
        sha256: "87a295e2ab00c5a6bdbad9a20228bae55bf87d150ac3ef80ab73368997be18eb"
      - path: company/commissions/company-positions/text-impresario-standing-visit-2.md
        sha256: "b7fc9286a3416041873ba4de93e0c3a0935e33eea9a3fe8b1d391e3584b7db26"
      - path: company/commissions/company-positions/text-impresario-standing-answer-2.md
        sha256: "9620c13b1d153cf27a48d263bad3af60ddf872e33f667980f80e32bae2784acc"
      - path: company/commissions/company-positions/reading-position-marks.md
        sha256: "db61e4b8cabe014a214cb08e3802e8f6a99fef22e4faaf15721ae4e3b8054394"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the fourth session in the round of the Position Impresario, as a standing: the marks

This authorization covers one session, the last of four in the round that `round-impresario-standing.md` describes, and falls under the one yes to that round. An Agent gets the Position *Impresario* as a standing, each visit with its answer from the chair, and the question for the marks, in that order, and marks the Position: what held in the chair, what didn't, and what was made up.

The visits and the answers are laid down word for word from the sessions under auth-061, auth-062 and auth-063, each with a title above it. Their hashes stand above, and the records of the three sessions hold the hashes of the whole answers.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who wrote the Position, that there are other versions of it, who invented the visits or answered them, or what anybody thinks of any of it.

The marks stay private. They are checked with the Owner in chat, and the record keeps counts and hashes only.

The matching dry run with Claude Code 2.1.358 and claude-sonnet-5-6 at medium effort must pass right before the session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

After this session the round stops, always. It does not cover a casting, a binding, a change of the Position, a further round, or the round of any other Position.

Not a content approval.
