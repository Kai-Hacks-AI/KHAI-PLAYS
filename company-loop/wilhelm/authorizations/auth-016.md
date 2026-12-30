---
title: Authorization of the reading that reviews the set around Wilhelm
language: en
type: run-authorization
id: auth-016
guid: "<new>"
commission: playhouses-grimm-personas
unit: playhouses/grimm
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
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/text-wilhelm-kurz-1.md
        sha256: "<of the file>"
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/text-wilhelm-kurz-2.md
        sha256: "<of the file>"
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/text-<name>.md
        sha256: "<of the file, one entry for each>"
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/reading-wilhelm-set.md
        sha256: "0c2c88a160bf73feedc0ed539f8b7382e5546ab718e27298115e17c43810644e"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - An unwelcome answer is never a reason to ask again.
cost_ceiling: null
---

# Authorization of the reading that reviews the set around Wilhelm

It covers the fourth session of the round that `round-wilhelm.md` describes, and falls under the one yes to that page. The round ends with it.

One reader gets what the second author handed in, and the question, and answers once. The answer goes to the Owner and is private. It changes no text.

Not a content approval.
