---
title: "Authorization of the first session in the Generalprobe of Andersens Teater: two visitors come to the house"
language: en
type: run-authorization
id: auth-013
guid: "95f981db-1a0b-4036-9186-8c1c056e3a50"
commission: playhouses-andersen
unit: playhouses/andersen
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "60b9f7b10843039b387de2883cb5212f2254189f"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: H1
    role: reading
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    message:
      - path: playhouses/andersen/playhouse.md
        sha256: "ec1f26b03ee5cb6cadb18b3df45b6a80045610ef0ab04612b74c410aad31428c"
      - path: playhouses/andersen/company/README.md
        sha256: "58d4b2d59f31ef3084e0d87b0ecc87c0389e4be08ba38cc43b7101ceb8f0066a"
      - path: playhouses/andersen/company/author.md
        sha256: "f4a60ef264ad60f92f8630423efb954b0aea52f603eaca08dd17ac457da26c00"
      - path: playhouses/andersen/company/director.md
        sha256: "d725871239c39587dcddbacce620082da2a5710ae1d28b97e911177fdd9e923d"
      - path: playhouses/andersen/company/narrator.md
        sha256: "e4a1444d1c883b081afb607e7b6c8ef66c8a8de01bf900b7009530e85ee05ed0"
      - path: playhouses/andersen/company/pitch/andersen.md
        sha256: "c0244aa70788e0cfb6c0de97a5c4e05a7769a6231b83da69c6a577bcd61d649d"
      - path: playhouses/andersen/company/process/eftertryk.md
        sha256: "8806dbcb3b76429c9bb24a594d7797ddc6b8fed3dce30a44f87269e22d2ab4b5"
      - path: playhouses/andersen/personas/hans-christian-andersen.md
        sha256: "72482460a317e7d8b069cda1d8a448ea62e5fdba7bfc734a162f75941665b7c1"
      - path: playhouses/andersen/personas/henriette-wulff.md
        sha256: "f1476aba5d516859eb534606449bae1eeb405cd301ada7e6c10cfdcd074946ec"
      - path: playhouses/andersen/commissions/playhouses-andersen/reading-house-two-visitors.md
        sha256: "c2417b26bd8dd36a548d98dcf4929428cc1226dc2fa701b38fe722dbf91f4a71"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the first session in the Generalprobe of Andersens Teater: two visitors come to the house

This authorization covers one session, the first of three in the round that `round-house-generalprobe.md` describes, and falls under the Owner's one yes to that round. An Agent gets the house itself, its Place, the overview of its Company with who holds which chair, its three Positions, its pitch, its process and its two Personas, all in Danish, and invents two visitors who come to the house. Nobody is cast by this, and the house isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told what anybody thinks of the house, that it is about to open, or that another house is played too.

The answer is kept as it was given. The two visits are then laid down as `text-house-visit-1.md` and `text-house-visit-2.md`, word for word and without the part headed *Til protokollen*, for the two sessions in the house. Each of those sessions gets an authorization of its own.

Before the round one dry run is started for its model. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover an Opening, a casting, a change of any text of the house, or the round of the other house.

Not a content approval.
