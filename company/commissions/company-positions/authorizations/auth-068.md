---
title: "Authorization of the third session in the round of the Position Stage Manager, as a standing: in the chair, second visitor"
language: en
type: run-authorization
id: auth-068
guid: "e1c86e21-a408-4fcc-af94-7f8adaa22d3c"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "83fdcbcc63e518e9521d53bb21234b3e0b4339b1"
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
      - path: company/commissions/company-positions/text-stage-manager-standing.md
        sha256: "ca67080c27db9ceec1a8928b6b2dd791a29fc1bcd5fc710a459aa7fa6e369ba0"
      - path: company/commissions/company-positions/text-stage-manager-standing-visit-2.md
        sha256: "e24c2bc0e7d14e903d541ae18431cd977e7bd7e79e2276bb81b7cdd9103b945e"
      - path: company/commissions/company-positions/reading-position-in-the-chair.md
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

# Authorization of the third session in the round of the Position Stage Manager, as a standing: in the chair, second visitor

This authorization covers one session, the third of four in the round that `round-stage-manager-standing.md` describes, and falls under the one yes to that round. An Agent gets the Position *Stage Manager* as a standing, the second visit and the assignment, and answers from the chair. Nobody is cast or bound by this, and the Position isn't accepted by it.

The visit is laid down word for word from the answer to auth-066, without the aside, with a title above it. Its hash stands above, and the record of auth-066 holds the hash of the whole answer.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who invented the visit, that there are other versions of the Position, what anybody thinks of it, or that another session gets the other visit.

The answer is kept as it was given, and laid down whole as `text-stage-manager-standing-answer-2.md` for the marks at the end, which need an authorization of their own.

The round's dry run for this model passed before its first session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a binding, a change of the Position, or the round of any other Position.

Not a content approval.
