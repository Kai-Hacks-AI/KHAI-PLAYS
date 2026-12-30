---
title: Authorization of the reading that draws the map of Wilhelm
language: en
type: run-authorization
id: auth-014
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
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/text-wilhelm-1.md
        sha256: "<of text-wilhelm-1.md>"
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/text-wilhelm-2.md
        sha256: "<of text-wilhelm-2.md>"
      - path: playhouses/grimm/commissions/playhouses-grimm-personas/reading-wilhelm-map.md
        sha256: "f19c57e91bf2080e21c8558d5d4ce85075a3d13599e6255459a64d914824c304"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - An unwelcome answer is never a reason to ask again.
cost_ceiling: null
---

# Authorization of the reading that draws the map of Wilhelm

It covers the second session of the round that `round-wilhelm.md` describes, and falls under the one yes to that page.

One reader gets both long versions and the question, answers once, and is told nothing else. The whole answer goes word for word into the brief of the next author, and so it becomes public.

Not a content approval.
