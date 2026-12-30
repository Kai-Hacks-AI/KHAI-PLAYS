---
title: Authorization of the reading of the Playwright's first answer
language: en
type: run-authorization
id: auth-002
guid: "df007b2f-dedc-44e6-9efc-e221707d0b42"
commission: khai-playwright-prose
unit: playmaking/opera/skills/khai-playwright
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "81d3059e3047ed87824b661c81140eb7b27e8dab"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "f13349c41a56af3337c085e8457ca68109d4b30e"
sessions:
  - id: R1
    role: reading
    model: gpt-6.2-astra
    effort: medium
    program: Codex 0.179.0
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    answers:
      of: [auth-001]
      under: ["The answer"]
    message:
      - path: playmaking/opera/skills/khai-playwright/commissions/khai-playwright-prose/text-ansel-dyke.md
        sha256: "421e448347e2130703fa68477177d956d3fae439f9cd1e1113b3dce9593f23db"
      - path: playmaking/opera/skills/khai-playwright/commissions/khai-playwright-prose/text-the-map.md
        sha256: "ea1064378525e70440fa975e1b3d4c1df3f014ff0ac3a4cfbb276cd93fa18c08"
      - path: playmaking/opera/skills/khai-playwright/commissions/khai-playwright-prose/text-letter.md
        sha256: "89a54ddee14d661f0036adf507f58d4e47a53e0652d96f142b0a6fa9d920218c"
      - path: playmaking/opera/skills/khai-playwright/commissions/khai-playwright-prose/reading-with-the-key.md
        sha256: "e7ce9bc3b3e72e6ddce58bbc44cf131d4d0eab600e8c06c4d145cbd31e5f59b0"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - An unwelcome mark is never a reason to read again.
cost_ceiling: null
---

# Authorization of the reading of the Playwright's first answer

This authorization covers one session. A reader gets the invented page, the map of what came of it in two scenes, and the letter, as `auth-001` had them, then the answer to that letter, then the key with its twelve questions and how to read with it, and answers once.

**The answer goes to the hosted model, and never to GitHub.** It lies in the room of `auth-001`, on the computer where it was given. The runner there reads it, checks it against the hash in its record, `308ad63262b1d3ccddf4ecd6decb7aebd7e10ce368982b33cddfc85da9ea8d22`, and sends it with the rest of the message to the hosted Codex model, as prompt input.

**What the reader says never goes to GitHub either.** It comes back from the hosted model and stays in this session's room on the same computer. The marks are looked at with the Owner in chat.

**What the repository's record contains:** which files were read, by path and hash, the hash of the earlier answer and of the reader's, the program, version, model, effort and times, and how the session ended. It contains no word of either answer and no mark.

The reader isn't told who wrote the answer, what anybody thinks of it, or what comes afterwards. The session is new, with one message, no tool, web, connector or memory. Its model isn't the one that wrote the answer, and not the one that wrote the key.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts or the key changes, this authorization no longer holds and a new one is needed.

It does not cover another reading of the same answer, the answer of another first session, a change of the key, a change of a Skill, or the next layer.

Not a content approval.
