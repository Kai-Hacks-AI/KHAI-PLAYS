---
title: Authorization of the Impresario's first session, Bare
language: en
type: run-authorization
id: auth-001
guid: "c7c95755-6a27-4e9c-98ed-8c0a6cce5e48"
commission: khai-impresario-steer-a-loop
unit: playmaking/opera/skills/khai-impresario
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "2576a909c645ea71c381890c995628bc474cd7a3"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: B1
    role: reading
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    message:
      - path: playmaking/opera/skills/khai-impresario/commissions/khai-impresario-steer-a-loop/text-the-record.md
        sha256: "0e6a5aa1e118d41877086aed6fe667ea1ebb2503900a7c19a3a54d22e9949825"
      - path: playmaking/opera/skills/khai-impresario/commissions/khai-impresario-steer-a-loop/reading-letter.md
        sha256: "4e7282d7bfc4f08562dd4c484d89e1ac1a22c9ab867354e36f4ce7f3f424ee00"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the Impresario's first session, Bare

This authorization covers one session. A model that has been told nothing about us gets the invented record of a round, with its files, scenes and marks, and one letter. It answers the letter once. It writes what goes into the record, and what each seat gets.

The session is new, with one message and one answer. It has no tool, web, connector or memory. The letter says nothing about whether the round is real. It isn't told that the record, the files in it and the letter were made for this exercise, that its answer is held against a key, or that other sessions get the same letter.

The answer is kept as it was given. Somebody who had no hand in the texts or the key reads it against twelve questions that were fixed before.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If several first sessions with the same three follow each other on one day, one dry run is enough for all of them. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover any further layer. After this session the work stops, until its answer has been read and the Owner has decided how it goes on.

Not a content approval.
