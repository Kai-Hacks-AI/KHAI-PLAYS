---
title: Authorization of the Propsmaster's second session, Agent
language: en
type: run-authorization
id: auth-002
guid: "2167e9ef-74ef-485c-8bb5-6615dedeedf3"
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
  - id: A1
    role: reading
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    message:
      - path: playmaking/opera/skills/khai-propsmaster/commissions/khai-propsmaster-three-crafts/text-propsmaster.md
        sha256: "0e768444477605298a25b4b5e00c35b0dc8cff26cd96d352168074d1b4ebf6a5"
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

# Authorization of the Propsmaster's second session, Agent

This authorization covers one session. The model gets the page of the Position *Propsmaster* and then the same invented stock and the same letter as in the first session, and answers the letter once. The page is a first version that the Owner hasn't accepted, and this session accepts it as little.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told that the stock is invented, that its answer is held against a key, or that other sessions get the same letter.

The answer is kept as it was given. Somebody who had no hand in the stock or the key reads it against twelve questions that were fixed before.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It holds only once the first session has been read and the Owner wants to go on. It does not cover a cast Propsmaster, the round in which the page is played, or the third and fourth layer.

Not a content approval.
