---
title: Authorization of the reading that reviews the set around Wilhelm
language: en
type: run-authorization
id: auth-018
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
    scenes:
      # <with a second and a third version also auth-019 and auth-020 after the first, and their names>
      of: [auth-014, auth-017]
      under: ["Die lange Seite, gespielt", "Die kurze Seite, gespielt"]
    message:
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/text-wilhelm-1.md
        sha256: "<of text-wilhelm-1.md>"
      # <and one entry each for text-wilhelm-2.md and text-wilhelm-3.md, if they are there>
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/text-wilhelm-kurz.md
        sha256: "<of text-wilhelm-kurz.md>"
      # <and one entry for each other file that it made>
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/reading-wilhelm-set.md
        sha256: "57f3455eef439f185352732f99f56997ae9605e87bc0224ef7bc9ebfc610cbc9"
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

It covers the sixth session of the round that `round-wilhelm.md` describes, and falls under the one yes to that page. The round ends with it.

One reader gets the long page, the short one, the other files if there are any, the scenes of both pages and the question, and answers once: what the cut preserved, what it lost, and what each file is worth by itself. This reader has to know which scene belongs to which page, so nothing is blind here. The answer goes to the Owner and is private. It changes no text.

Not a content approval.
