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
      # <one entry for each page of him that the third session made, in their order: text-wilhelm-kurz-1.md, text-wilhelm-kurz-2.md, text-wilhelm-kurz-3.md>
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/text-wilhelm-kurz-1.md
        sha256: "<of text-wilhelm-kurz-1.md>"
      # <and one entry for each other file that it made>
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/reading-wilhelm-set.md
        sha256: "3e9b1e261be7446adf27f55f640e87a6bdfba2c3183f7a55cb7240213a5ed6e4"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - An unwelcome answer is never a reason to ask again.
cost_ceiling: null
---

# Authorization of the reading that reviews what became of Wilhelm

It covers the fourth session of the round that `round-wilhelm.md` describes, and falls under the one yes to that page. The round ends with it.

One reader gets what the second author handed in, be it one page or several files, and the question, and answers once. Each file is judged for itself. The answer goes to the Owner and is private. It changes no text.

Not a content approval.
