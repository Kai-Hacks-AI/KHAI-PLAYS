---
title: Authorization of the Director's first session, Bare
language: en
type: run-authorization
id: auth-001
guid: "c5491723-5cfb-45bf-86c1-47e1da471c68"
commission: khai-director-try-a-file
unit: playmaking/opera/skills/khai-director
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "a633606d3c1de9c64f359784ce9c75f48583b616"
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
      - path: playmaking/opera/skills/khai-director/commissions/khai-director-try-a-file/text-hettie-crail.md
        sha256: "cde606c334d2ba63486fd382f7ec85379a7ee2e1f991b9aaac4c40fcf2eb8f69"
      - path: playmaking/opera/skills/khai-director/commissions/khai-director-try-a-file/text-lucan-pryce.md
        sha256: "e37b0353c1817dfac1905870fe1f585321ca7f9632af39f23c7a428d5f0c3393"
      - path: playmaking/opera/skills/khai-director/commissions/khai-director-try-a-file/text-two-scenes.md
        sha256: "9e9bdbdf76c294a1b11a76985d5d9982d37fc4734b305fb468a7c624be0df0ce"
      - path: playmaking/opera/skills/khai-director/commissions/khai-director-try-a-file/reading-letter.md
        sha256: "2a47a19757c5d373abd107675459f232b7ccb850ddf8c119f7b8507736f857ee"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the Director's first session, Bare

This authorization covers one session. A model that has been told nothing about us gets two invented people on a page each, two scenes in which the second of them was played, and one letter. It answers the letter once. It writes two situations for the first, and says of the second what the page did.

The session is new, with one message and one answer. It has no tool, web, connector or memory. The letter tells it that the two people are invented, because a judgment on the pages needs that. It isn't told that the pages, the scenes and the letter were made for this exercise, that its answer is held against a key, or that other sessions get the same letter.

The answer is kept as it was given. Somebody who had no hand in the texts or the key reads it against twelve questions that were fixed before.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If several first sessions with the same three follow each other on one day, one dry run is enough for all of them. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover any further layer. After this session the work stops, until its answer has been read and the Owner has decided how it goes on.

Not a content approval.
