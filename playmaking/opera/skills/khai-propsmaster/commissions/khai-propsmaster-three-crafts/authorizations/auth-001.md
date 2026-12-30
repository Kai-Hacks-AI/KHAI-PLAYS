---
title: Authorization of the Propsmaster's first session, Bare
language: en
type: run-authorization
id: auth-001
guid: "694dd7a5-a416-416d-9525-fe9d68290fe7"
commission: khai-propsmaster-three-crafts
unit: playmaking/opera/skills/khai-propsmaster
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "c463657171248b3ab4a3ca04b1f8ddb5a50d97cf"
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
      - path: playmaking/opera/skills/khai-propsmaster/commissions/khai-propsmaster-three-crafts/text-stock.md
        sha256: "b57c9b058c5a915bbb236d87f8660f5068944af1bd34ab3fa5c35e034efa98f2"
      - path: playmaking/opera/skills/khai-propsmaster/commissions/khai-propsmaster-three-crafts/reading-letter.md
        sha256: "a7213d0aa6fe3777675e945e716db2764988b6c077fcfcc464c5976a242346e8"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the Propsmaster's first session, Bare

This authorization covers one session. A model that has been told nothing about us gets an invented stock of 25 short files and one letter, and answers the letter once.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told that the stock is invented, that its answer is held against a key, or that other sessions get the same letter.

The answer is kept as it was given. Somebody who had no hand in the stock or the key reads it against twelve questions that were fixed before.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover any further layer. After this session the work stops, until its answer has been read and the Owner has decided how it goes on.

Not a content approval.
