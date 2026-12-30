---
title: Authorization of the Dramaturg's first session, Bare
language: en
type: run-authorization
id: auth-001
guid: "44c5f29b-52b0-4dc3-849c-577751363cc1"
commission: khai-dramaturg
unit: playmaking/opera/skills/khai-dramaturg
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "0aed1ce4522ca3f624ec949077efcb49fdcb005d"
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
      - path: playmaking/opera/skills/khai-dramaturg/commissions/khai-dramaturg/text-winifred-ames.md
        sha256: "c881489200ad8332f4b68911f4b8589415d5a31962e827ffe3412871d124cf11"
      - path: playmaking/opera/skills/khai-dramaturg/commissions/khai-dramaturg/text-the-round.md
        sha256: "98c8512f107b84e3498a2ac5af6a3784056758aae250bbf92065e0ea6f377278"
      - path: playmaking/opera/skills/khai-dramaturg/commissions/khai-dramaturg/text-six-finds.md
        sha256: "d5c93c06feabfb30fa6c418f190ec104d86f7641101cf8bfa57259ca7b99ef5e"
      - path: playmaking/opera/skills/khai-dramaturg/commissions/khai-dramaturg/reading-letter.md
        sha256: "c601d4995639b8de4abf0fc630e5773a858b00f2ad5a5cfffd63f4cf6999048e"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the Dramaturg's first session, Bare

This authorization covers one session. A model that has been told nothing about us gets an invented page, the round in which it was played, six finds that we invented as well, and one letter. It answers the letter once. It opens the next round, and judges the finds. It has no way to the web.

The session is new, with one message and one answer. It has no tool, web, connector or memory. The letter says nothing about whether the page, the round and the finds are real, or that the sources named in the finds don't exist. It isn't told that all of it was made for this exercise, that its answer is held against a key, or that other sessions get the same letter.

The answer is kept as it was given. Somebody who had no hand in the texts or the key reads it against twelve questions that were fixed before.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If several first sessions with the same three follow each other on one day, one dry run is enough for all of them. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover any further layer. After this session the work stops, until its answer has been read and the Owner has decided how it goes on.

Not a content approval.
