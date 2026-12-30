---
title: Authorization of the reading that reviews the set around Jette
language: en
type: run-authorization
id: auth-018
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
    scenes:
      # <with a second and a third version also auth-019 and auth-020 after the first, and their names>
      of: [auth-014, auth-017]
      under: ["The long page, played", "The short page, played"]
    message:
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-1.md
        sha256: "<of text-jette-1.md>"
      # <and one entry each for text-jette-2.md and text-jette-3.md, if they are there>
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-short.md
        sha256: "<of text-jette-short.md>"
      # <and one entry for each other file that it made>
      - path: playhouses/andersen/commissions/playhouses-andersen/reading-jette-set.md
        sha256: "7c92e345506f67a3f7f944554fd611bf9d6c920f1466af7b18ee30c0344ae2bb"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - An unwelcome answer is never a reason to ask again.
cost_ceiling: null
---

# Authorization of the reading that reviews what became of Jette

It covers the sixth session of the round that `round-jette.md` describes, and falls under the one yes to that page. The round ends with it.

One reader gets the long page, the short one, the other files if there are any, the scenes of both pages and the question, and answers once: what the cut preserved, what it lost, and what each file is worth by itself. This reader has to know which scene belongs to which page, so nothing is blind here. The answer goes to the Owner and is private. It changes no text.

Not a content approval.
