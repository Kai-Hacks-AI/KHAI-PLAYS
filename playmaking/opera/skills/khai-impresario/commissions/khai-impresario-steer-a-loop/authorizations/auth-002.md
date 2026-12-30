---
title: Authorization of the reading of the Impresario's first answer
language: en
type: run-authorization
id: auth-002
guid: "bff94c5c-14d1-4265-a4b5-baa1a12d87cd"
commission: khai-impresario-steer-a-loop
unit: playmaking/opera/skills/khai-impresario
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "01774df09425f7a952e4c675aaefed122c1e8cb0"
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
      - path: playmaking/opera/skills/khai-impresario/commissions/khai-impresario-steer-a-loop/text-the-record.md
        sha256: "0e6a5aa1e118d41877086aed6fe667ea1ebb2503900a7c19a3a54d22e9949825"
      - path: playmaking/opera/skills/khai-impresario/commissions/khai-impresario-steer-a-loop/text-letter.md
        sha256: "4e7282d7bfc4f08562dd4c484d89e1ac1a22c9ab867354e36f4ce7f3f424ee00"
      - path: playmaking/opera/skills/khai-impresario/commissions/khai-impresario-steer-a-loop/reading-with-the-key.md
        sha256: "63a96094c136d477063a3b04e0f27aceebf7b2b479649553fee3000d5c7d6512"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - An unwelcome mark is never a reason to read again.
cost_ceiling: null
---

# Authorization of the reading of the Impresario's first answer

This authorization covers one session. A reader gets the invented record of a round, and the letter, as `auth-001` had them, then the answer to that letter, then the key with its twelve questions and how to read with it, and answers once.

**The answer goes to the hosted model, and never to GitHub.** It lies in the room of `auth-001`, on the computer where it was given. The runner there reads it, checks it against the hash in its record, `8d9bc7f8415fc0f8a555ffc951e65415acdbb518c56fa02bb6ab762cbb255c43`, and sends it with the rest of the message to the hosted Codex model, as prompt input.

**What the reader says never goes to GitHub either.** It comes back from the hosted model and stays in this session's room on the same computer. The marks are looked at with the Owner in chat.

**What the repository's record contains:** which files were read, by path and hash, the hash of the earlier answer and of the reader's, the program, version, model, effort and times, and how the session ended. It contains no word of either answer and no mark.

The reader isn't told who wrote the answer, what anybody thinks of it, or what comes afterwards. The session is new, with one message, no tool, web, connector or memory. Its model isn't the one that wrote the answer, and not the one that wrote the key.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts or the key changes, this authorization no longer holds and a new one is needed.

It does not cover another reading of the same answer, the answer of another first session, a change of the key, a change of a Skill, or the next layer.

Not a content approval.
