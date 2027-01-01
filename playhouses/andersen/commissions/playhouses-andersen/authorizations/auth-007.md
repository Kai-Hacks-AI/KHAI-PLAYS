---
title: New authorization of the second Danish reading of Andersens Teater
language: en
type: run-authorization
id: auth-007
guid: "2b878a48-e152-4c1f-ae1c-082c16c84ed9"
commission: playhouses-andersen
unit: playhouses/andersen
supersedes: auth-005
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "62ac433882dfdb0e1715cd932a31ab751cba352a"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "c764a9b31632d83240ade60eaf7ea9ce79ac9f0a"
sessions:
  - id: D2
    role: reading
    model: claude-sonnet-5-6
    effort: medium
    program: Claude Code 2.1.351
    tools: []
    minutes: 30
    instructions: null
    layout: passages
    message:
      - path: playhouses/andersen/commissions/playhouses-andersen/reading-danish.md
        sha256: "70c36b5a70df4f4883a06fa7a15f3288e888102bec06cf3b0f5e8755c9fbb049"
      - path: playhouses/andersen/playhouse.md
        sha256: "53cc79dfc4e83b958c444524b551cee041d59f601df4856e87e4eee208e4158d"
      - path: playhouses/andersen/commissions/playhouses-andersen/text-overview.md
        sha256: "5100b9150d155849cc9ad15aed950825ff50a9ed06507de35da20284633386e6"
      - path: playhouses/andersen/company/narrator.md
        sha256: "e4a1444d1c883b081afb607e7b6c8ef66c8a8de01bf900b7009530e85ee05ed0"
      - path: playhouses/andersen/company/process/eftertryk.md
        sha256: "8806dbcb3b76429c9bb24a594d7797ddc6b8fed3dce30a44f87269e22d2ab4b5"
      - path: playhouses/andersen/company/pitch/andersen.md
        sha256: "c0244aa70788e0cfb6c0de97a5c4e05a7769a6231b83da69c6a577bcd61d649d"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - A weak or unwelcome answer is never a reason to read again.
cost_ceiling: null
---

# New authorization of the second Danish reading of Andersens Teater

This authorization covers one session. It takes the place of `auth-005`, which was never used and no longer counts. The question, the texts, the reader and its settings are the same. Only the order of the passages is another, because the runner draws it from the number of the authorization.

A reader looks for errors in the Danish of the five artistic texts of the house, at the commit named above. Of the overview it reads a copy without the invitation to visitors at the end. It is one of the two readers whose Danish was tested, with the model, effort and instructions of that test. Only the number of texts in its first line is different.

The texts arrive in 42 numbered passages that don't follow each other. The reader isn't told that they belong together, whose they are or what they are for. It gets no brief, checklist, acceptance, Sourcebook, earlier reading or authorization, and nothing of the other reader or the other house. The session is new, without a tool, web, connector or memory.

The reader changes nothing and accepts nothing. Every mark is checked by hand against the text and the reasons are written down. A change to an accepted text needs the Owner.

Neither reader has been shown to be a dependable finder of errors in Danish, and no native literary reader has read these texts. The record says both.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts or the question changes, this authorization no longer holds and a new one is needed.

The runner is a new one. It judges by what was sent to the model, and it keeps the program from asking for anything else with the account. By that, two paragraphs of the program's own words may stand before the message that a start with the account leaves out: one on pasted text and one on private details. Neither is about language.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a reading wouldn't count, this session isn't started.

It does not cover the first Danish reading, the Critic's reading, a reading of changed texts, the Closing or the Opening.

Not a content approval.
