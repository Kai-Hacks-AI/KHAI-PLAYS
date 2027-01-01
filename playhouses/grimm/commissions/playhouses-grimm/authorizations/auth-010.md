---
title: "Authorization of the first session in the Generalprobe of Schauspielhaus Grimm: two visitors come to the house"
language: en
type: run-authorization
id: auth-010
guid: "d3de7913-8984-413c-bab1-948fad34d2ab"
commission: playhouses-grimm
unit: playhouses/grimm
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "c2f1b9188990695216218112ce90d7e80eca4f49"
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
      - path: playhouses/grimm/playhouse.md
        sha256: "6e20aceb71c85d513aff1d3abd4e16a23b249137161dc5cf1b13c7f9c2240a6d"
      - path: playhouses/grimm/company/README.md
        sha256: "2e123c4b093135e342418fd656e4066ef75d8a7e1c1d4b179f9a83ffc7a4b12b"
      - path: playhouses/grimm/company/director.md
        sha256: "c10687170188b950aa779bcef688e5433fa32af5708648265fe80f83c3e45ec4"
      - path: playhouses/grimm/company/storyteller.md
        sha256: "ef3800ee43582c4398cdd8526055de01cf3d438c316a15c30196e1a5213c3fa4"
      - path: playhouses/grimm/company/teller.md
        sha256: "e9deeeebea252c82f5b300e298cb1a03fa0f7cf4007f909755d51da6e5b42b4a"
      - path: playhouses/grimm/company/process/von-hand-zu-hand.md
        sha256: "4405442210ef3fe5a9b85b86996dca7526c6fbac32c77fe1a4ac35b7a78044d5"
      - path: playhouses/grimm/personas/jacob-grimm.md
        sha256: "c92b0d3a292a7bbd98c93b7eada6d40d235d44b94fd29213238a38498f434f06"
      - path: playhouses/grimm/personas/wilhelm-grimm.md
        sha256: "e6be59b7f5fa0a8b1aeb54ed7f0ad5ad559a122327e6e20f225f62b114b11f46"
      - path: playhouses/grimm/personas/ludwig-emil-grimm.md
        sha256: "3879e2521d2a045860d7b91e878b385ecff11e4b63488ed210d9e334a44b4cc8"
      - path: playhouses/grimm/commissions/playhouses-grimm/reading-house-two-visitors.md
        sha256: "58742070f99143846ed8257dbcb793d7d74cb00e4864da2866501cbe43117e6a"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the first session in the Generalprobe of Schauspielhaus Grimm: two visitors come to the house

This authorization covers one session, the first of three in the round that `round-house-generalprobe.md` describes, and falls under the Owner's one yes to that round. An Agent gets the house itself, its Place, the overview of its Company, its three Positions, its process and its three Personas, all in German, and invents two visitors who come to the house. Nobody is cast by this, and the house isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told what anybody thinks of the house, that it is about to open, or that another house is played too.

The answer is kept as it was given. The two visits are then laid down as files, word for word and without the part headed *Beiseite*, for the two sessions in the house. Each of those sessions gets an authorization of its own.

Before the round one dry run is started for its model. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover an Opening, a casting, a change of any text of the house, or the round of the other house.

Not a content approval.
