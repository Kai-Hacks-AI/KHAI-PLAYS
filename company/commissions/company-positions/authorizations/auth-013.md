---
title: "Authorization of the third session in the Propsmaster's round: in the chair, second visitor"
language: en
type: run-authorization
id: auth-013
guid: "7f9c077c-53e2-453f-894e-6dcd5cd334eb"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "d2c51f8260339a2ec1cbdcbc46842203215e6964"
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
      - path: company/commissions/company-positions/text-propsmaster.md
        sha256: "0e768444477605298a25b4b5e00c35b0dc8cff26cd96d352168074d1b4ebf6a5"
      - path: company/commissions/company-positions/text-visit-2.md
        sha256: "eb250e2883a0dfca961dba9ee2daf13a1f8c05993c342c331019f472e87cb0eb"
      - path: company/commissions/company-positions/reading-in-the-chair.md
        sha256: "d239057f2ef9ca43fa2200c3361a0a861160934e9a9a90d0f0e3713c1afd7f45"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the third session in the Propsmaster's round: in the chair, second visitor

This authorization covers one session, the third of four in this round, under the Owner's one yes for the round. An Agent gets the first version of the Position *Propsmaster*, the second visit as the first session invented it, and the assignment, and answers from the chair. Nobody is cast by this, and the page isn't accepted by it.

The visit is laid down word for word from the answer to auth-011, without the aside, with a title above it. Its hash stands above, and the record of auth-011 holds the hash of the whole answer, so anybody can compare.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who invented the visit, what anybody thinks of the page, or that another session gets the other visit.

The answer is kept as it was given, and laid down whole as `text-answer-2.md` for the Director's marks at the end, which need an authorization of their own.

The round's dry run passed before its first session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a change of the page, or the round of any other Position.

Not a content approval.
