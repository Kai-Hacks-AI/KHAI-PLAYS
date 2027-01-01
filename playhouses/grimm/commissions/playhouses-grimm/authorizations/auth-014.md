---
title: "Authorization of the second session in the second Generalprobe of Schauspielhaus Grimm: the house, the first visitor"
language: en
type: run-authorization
id: auth-014
guid: "dd834ea2-49ff-493e-af2c-51666b52153f"
commission: playhouses-grimm
unit: playhouses/grimm
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "079b64bc2ebb49f595e558beb7a335af389b9af9"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: H2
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
        sha256: "8e42ca4b850772d8e525087162444e64a132d11ca8b6f5e24a8559594ed860a5"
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
      - path: playhouses/grimm/commissions/playhouses-grimm/text-house-2-visit-1.md
        sha256: "b0fb39d3e34cc06f4a7ce12a720012828bd5698de4bce562245e08e6311a4728"
      - path: playhouses/grimm/commissions/playhouses-grimm/reading-house-who-takes-it.md
        sha256: "c8bcd569e1a541d8bbf915c458d95675d32b3ce214f16584712033da3bff610f"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the second session in the second Generalprobe of Schauspielhaus Grimm: the house, the first visitor

This authorization covers one session, the second of three in the round that `round-house-2-generalprobe.md` describes, and falls under the Owner's one yes to that round. An Agent gets the house itself, then the first visit from the first session, word for word, and then the assignment. It decides from the texts alone who in the house takes the visit, writes that on the first line, and answers as that one; where a chair is held, it may answer as the one who holds it. If the visit falls to nobody, it writes *Niemand* and says so in the house. Nobody is cast by this, and the house isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It doesn't get the part of the first answer written for the record, the other visit, or anything of the other session in the house.

The answer is kept as it was given, whole, as `text-house-2-answer-1.md`.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover an Opening, a casting, a change of any text of the house, or the round of the other house.

Not a content approval.
