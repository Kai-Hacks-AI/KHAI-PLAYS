---
title: Authorization of the Playwright's first session, Bare
language: en
type: run-authorization
id: auth-001
guid: "ccee8a37-2064-4950-874c-444a1326d527"
commission: khai-playwright-prose
unit: playmaking/opera/skills/khai-playwright
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "7f7b3da8dfd5c44194e0bf7f6cba9d4e85217d23"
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
      - path: playmaking/opera/skills/khai-playwright/commissions/khai-playwright-prose/text-ansel-dyke.md
        sha256: "421e448347e2130703fa68477177d956d3fae439f9cd1e1113b3dce9593f23db"
      - path: playmaking/opera/skills/khai-playwright/commissions/khai-playwright-prose/text-the-map.md
        sha256: "ea1064378525e70440fa975e1b3d4c1df3f014ff0ac3a4cfbb276cd93fa18c08"
      - path: playmaking/opera/skills/khai-playwright/commissions/khai-playwright-prose/reading-letter.md
        sha256: "89a54ddee14d661f0036adf507f58d4e47a53e0652d96f142b0a6fa9d920218c"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the Playwright's first session, Bare

This authorization covers one session. A model that has been told nothing about us gets an invented page, a map of what came of it in two scenes, and one letter. It answers the letter once. It writes the page anew in two versions, and the four files that the map asks for, all in its answer.

The session is new, with one message and one answer. It has no tool, web, connector or memory. The letter says nothing about whether the page and the map are real. It isn't told that they and the letter were made for this exercise, that its answer is held against a key, or that other sessions get the same letter.

The answer is kept as it was given. Somebody who had no hand in the texts or the key reads it against twelve questions that were fixed before.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If several first sessions with the same three follow each other on one day, one dry run is enough for all of them. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover any further layer. After this session the work stops, until its answer has been read and the Owner has decided how it goes on.

Not a content approval.
