---
title: Authorization to repeat the first German reading of Schauspielhaus Grimm
language: en
type: run-authorization
id: auth-009
guid: "9ee3ea8d-81d4-4abe-9d67-1a5ce6a74b62"
commission: playhouses-grimm
unit: playhouses/grimm
supersedes: auth-007
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "3e9b2e1ae08f0a7f35a3a38b2c0682988578e7e2"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "c764a9b31632d83240ade60eaf7ea9ce79ac9f0a"
sessions:
  - id: G1
    role: reading
    model: claude-sonnet-5-6
    effort: medium
    program: Claude Code 2.1.351
    tools: []
    minutes: 30
    instructions: null
    layout: passages
    message:
      - path: playhouses/grimm/commissions/playhouses-grimm/reading-german.md
        sha256: "0d3e3885810a8eadc13802ff43105d6818beb03aa0e59c97e9b263422f1d3d60"
      - path: playhouses/grimm/playhouse.md
        sha256: "6e20aceb71c85d513aff1d3abd4e16a23b249137161dc5cf1b13c7f9c2240a6d"
      - path: playhouses/grimm/commissions/playhouses-grimm/text-overview.md
        sha256: "8fe127b45443a5d32814045e846bdd5e3fb4f434642b4af4d54913bb8f8cfe3b"
      - path: playhouses/grimm/company/teller.md
        sha256: "e9deeeebea252c82f5b300e298cb1a03fa0f7cf4007f909755d51da6e5b42b4a"
      - path: playhouses/grimm/company/process/von-hand-zu-hand.md
        sha256: "beff932f3f0984343aeb04b4af8c3a14638dd5015ac438ce6f6716de50b289d7"
      - path: playhouses/grimm/company/director.md
        sha256: "c10687170188b950aa779bcef688e5433fa32af5708648265fe80f83c3e45ec4"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - A weak or unwelcome answer is never a reason to read again.
cost_ceiling: null
---

# Authorization to repeat the first German reading of Schauspielhaus Grimm

This authorization covers one session. It repeats the reading of `auth-007`, which the runner refused: with the login the program had noted something about the account that the runner didn't know. The question, the texts, the reader and its settings are the same. The first answer isn't given to anybody who takes part in this reading, and it doesn't count beside it.

A reader looks for errors in the German of the five artistic texts of the house, at the commit named above. Of the overview it reads a copy without the invitation to visitors at the end. It is one of the two readers whose German was tested, with the model, effort and instructions of that test. Only the number of texts in its first line is different.

The texts arrive in 46 numbered passages that don't follow each other. The reader isn't told that they belong together, whose they are or what they are for. It gets no brief, checklist, acceptance, Sourcebook, earlier reading or authorization, and nothing of the other reader or the other house. The session is new, without a tool, web, connector or memory.

The reader changes nothing and accepts nothing. Every mark is checked by hand against the text and the reasons are written down. A change to an accepted text needs the Owner.

In the test this reader met every bar for German. It found 18 of 20 planted errors and raised one false alarm. The good texts there were official prose of today, and nobody who grew up with German checked the test. So the reading is a help and no proof, and the record says so.

The runner is a new one. It judges by what was sent to the model, and it keeps the program from asking for anything else with the account. By that, two paragraphs of the program's own words may stand before the message that a start with the account leaves out: one on pasted text and one on private details. Neither is about language.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a reading wouldn't count, this session isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts or the question changes, this authorization no longer holds and a new one is needed.

It does not cover the second German reading, the Critic's reading, a reading of changed texts, the Closing or the Opening.

Not a content approval.
