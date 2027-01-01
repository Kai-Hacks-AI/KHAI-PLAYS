---
title: "Authorization of the third session in the Generalprobe of the Position Flyman: in the chair, second visitor"
language: en
type: run-authorization
id: auth-072
guid: "ae165506-5d2f-48f0-b326-eed2b0cd1fb8"
commission: company-flyman
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "80eb22862d9a174f69eb69a2b9b6372d4848dbc8"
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
      - path: company/flyman.md
        sha256: "d6f06f0cc9281c8f7acd446b29c765bd96f3367b22fb90dc909eb967be1dcdd3"
      - path: company/commissions/company-flyman/text-flyman-standing-visit-2.md
        sha256: "ff9d3921dc55d5c3c3ab9a003b46f51ff1231631c4e7c81990a54b9785ff41d9"
      - path: company/commissions/company-flyman/reading-position-in-the-chair.md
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

# Authorization of the third session in the Generalprobe of the Position Flyman: in the chair, second visitor

This authorization covers one session, the third of three in the round that `round-flyman-standing.md` describes, and falls under the one yes to that round. An Agent gets the Position *Flyman* as a standing, the second visit and the assignment, and answers from the chair. Nobody is cast or bound by this, and the Position isn't accepted by it.

The visit is laid down word for word from the answer to auth-070, without the aside, with a title above it. Its hash stands above, and the record of auth-070 holds the hash of the whole answer.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who invented the visit, what anybody thinks of the Position, or that another session gets the other visit.

The answer is kept as it was given, and laid down whole as `text-flyman-standing-answer-2.md` for the Critic, who judges after the round.

The round's dry run for this model passed before its first session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover an Opening, a binding, a change of the Position, or the round of any other Position.

Not a content approval.
