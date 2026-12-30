---
title: "Authorization of the first session in the Propsmaster's round: two visitors"
language: en
type: run-authorization
id: auth-011
guid: "d0253304-608f-4e03-bfca-d70cf7e2585a"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "af89a06c97c13d248a6c33b68d56faa591ea2ec0"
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
      - path: company/commissions/company-positions/reading-two-visitors.md
        sha256: "cf3c95342f065510ba5cb4254fc35799ac56f70840183ddb7bd7505f8a1e1fb6"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the first session in the Propsmaster's round: two visitors

This authorization covers one session, the first of four in this round. An Agent with the Director's question gets the first version of the Position *Propsmaster* and invents two visitors for it. Nobody is cast by this, and the page isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told what anybody thinks of the page.

The answer is kept as it was given. The two visits are then laid down as files, word for word and without the aside, for the two sessions in the chair. Those sessions, and the Director's marks at the end, each need an authorization of their own.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a change of the page, or the round of any other Position.

Not a content approval.
