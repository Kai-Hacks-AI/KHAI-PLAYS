---
title: Authorization of the reading that reviews the set around Jette
language: en
type: run-authorization
id: auth-016
guid: "<new>"
commission: playhouses-andersen
unit: playhouses/andersen
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "<the Casting with these files>"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "<the accepted runner that can rewrite>"
sessions:
  - id: R1
    role: reading
    model: claude-sonnet-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    message:
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-short-1.md
        sha256: "<of the file>"
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-short-2.md
        sha256: "<of the file>"
      - path: playhouses/andersen/commissions/playhouses-andersen/text-<name>.md
        sha256: "<of the file, one entry for each>"
      - path: playhouses/andersen/commissions/playhouses-andersen/reading-jette-set.md
        sha256: "896577d1ec53ce6f341a2f8c3592a79ad2f8177fcaaee9a5282fb83e4b4bcc95"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - An unwelcome answer is never a reason to ask again.
cost_ceiling: null
---

# Authorization of the reading that reviews the set around Jette

It covers the fourth session of the round that `round-jette.md` describes, and falls under the one yes to that page. The round ends with it.

One reader gets what the second author handed in, and the question, and answers once. The answer goes to the Owner and is private. It changes no text.

Not a content approval.
