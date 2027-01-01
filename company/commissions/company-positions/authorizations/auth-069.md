---
title: "Authorization of the fourth session in the round of the Position Stage Manager, as a standing: the marks"
language: en
type: run-authorization
id: auth-069
guid: "a02d43dd-cae9-4bc3-93d4-63b41721bfe8"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "821fed72fbcdb9623668760bcdc69e0b43983a27"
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
      - path: company/commissions/company-positions/text-stage-manager-standing.md
        sha256: "ca67080c27db9ceec1a8928b6b2dd791a29fc1bcd5fc710a459aa7fa6e369ba0"
      - path: company/commissions/company-positions/text-stage-manager-standing-visit-1.md
        sha256: "6316c6f757b46085e043cb6e25e9066d25aac4912fe8467db678c890afeeae86"
      - path: company/commissions/company-positions/text-stage-manager-standing-answer-1.md
        sha256: "2b962a457c9f8e6d742231db503c2bac530a7310e457765c2912228a80b0c9f0"
      - path: company/commissions/company-positions/text-stage-manager-standing-visit-2.md
        sha256: "e24c2bc0e7d14e903d541ae18431cd977e7bd7e79e2276bb81b7cdd9103b945e"
      - path: company/commissions/company-positions/text-stage-manager-standing-answer-2.md
        sha256: "98b5e383fb6dbf757a53fee40f4163b3c53d81b234e310d7094900d84eff8d25"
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

# Authorization of the fourth session in the round of the Position Stage Manager, as a standing: the marks

This authorization covers one session, the last of four in the round that `round-stage-manager-standing.md` describes, and falls under the one yes to that round. An Agent gets the Position *Stage Manager* as a standing, each visit with its answer from the chair, and the question for the marks, in that order, and marks the Position: what held in the chair, what didn't, and what was made up.

The visits and the answers are laid down word for word from the sessions under auth-066, auth-067 and auth-068, each with a title above it. Their hashes stand above, and the records of the three sessions hold the hashes of the whole answers.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who wrote the Position, that there are other versions of it, who invented the visits or answered them, or what anybody thinks of any of it.

The marks stay private. They are checked with the Owner in chat, and the record keeps counts and hashes only.

The matching dry run with Claude Code 2.1.358 and claude-sonnet-5-6 at medium effort must pass right before the session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

After this session the round stops, always. It does not cover a casting, a binding, a change of the Position, a further round, or the round of any other Position.

Not a content approval.
