---
title: "Authorization of the fourth session in the round of the Position Intendant, as a standing: the marks"
language: en
type: run-authorization
id: auth-060
guid: "3a7cc27a-4260-4236-ab43-13d1486411ca"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "d02fc23f5abd321cdc798adb1ed90d0cfb4dc465"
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
      - path: company/commissions/company-positions/text-intendant-standing.md
        sha256: "e12b4709f9705a956154f1edf4eec24ddf3b7f5226b77a314dbad3fae74e34fa"
      - path: company/commissions/company-positions/text-intendant-standing-visit-1.md
        sha256: "0c857059bab2ad22859bfd4db001a53fa4742c1b8112e378df8ba742ecce66e2"
      - path: company/commissions/company-positions/text-intendant-standing-answer-1.md
        sha256: "e7c0f5629d115e7897df18eacf28952b42362e5d5ba3eeb7a47553fc55b3ec15"
      - path: company/commissions/company-positions/text-intendant-standing-visit-2.md
        sha256: "17638d4d50519bcf21eef82795439338bb70a8494ebd932ba3c2c96ccbe9dbf2"
      - path: company/commissions/company-positions/text-intendant-standing-answer-2.md
        sha256: "6bfb0bc0b12aa50b3c4fa7389da28c92023a1706c1fb4a728207f8bcefb143c7"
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

# Authorization of the fourth session in the round of the Position Intendant, as a standing: the marks

This authorization covers one session, the last of four in the round that `round-intendant-standing.md` describes, and falls under the one yes to that round. An Agent gets the Position *Intendant* as a standing, each visit with its answer from the chair, and the question for the marks, in that order, and marks the Position: what held in the chair, what didn't, and what was made up.

The visits and the answers are laid down word for word from the sessions under auth-057, auth-058 and auth-059, each with a title above it. Their hashes stand above, and the records of the three sessions hold the hashes of the whole answers.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who wrote the Position, that there are other versions of it, who invented the visits or answered them, or what anybody thinks of any of it.

The marks stay private. They are checked with the Owner in chat, and the record keeps counts and hashes only.

The matching dry run with Claude Code 2.1.358 and claude-sonnet-5-6 at medium effort must pass right before the session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

After this session the round stops, always. It does not cover a casting, a binding, a change of the Position, a further round, or the round of any other Position.

Not a content approval.
