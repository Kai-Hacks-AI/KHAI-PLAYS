---
title: "Authorization of the second session with the Critic's new page: in the chair, second visitor"
language: en
type: run-authorization
id: auth-036
guid: "bd6e7080-0bf8-4879-b285-52a9d41b8288"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "49a9195cb4210c258705c2ce6bc6f6ca82050dac"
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
      - path: company/commissions/company-positions/text-critic-standing.md
        sha256: "a409b02beac856b1f9406d5c74ddf7c2b7ffb9dc35b99c4ab9c569830fb16cc8"
      - path: company/commissions/company-positions/text-critic-visit-2.md
        sha256: "9966de67afda2f79741284de4ce93b261f195e696c2f810b7b054e8e6ab71ba3"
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

# Authorization of the second session with the Critic's new page: in the chair, second visitor

This authorization covers one session, the second of three that `round-critic-standing.md` describes, and falls under the one yes to that page. An Agent gets the new page of the Position *Critic*, the second visit of the earlier round, and the assignment, and answers from the chair. Nobody is cast or bound by this, and the page isn't accepted by it.

The visit and the assignment are the files of the earlier round, unchanged. Their hashes stand above and are the same as in `auth-025`.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who invented the visit, that there was an earlier page, what anybody thinks of either, or that another session gets the other visit.

The answer is kept as it was given, and laid down whole as `text-critic-standing-answer-2.md` for the marks at the end, which need an authorization of their own.

Before the first of these sessions the Owner starts one dry run for each of the two models. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a binding, a change of the page, or the round of any other Position.

Not a content approval.
