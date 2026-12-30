---
title: Authorization of the reading that draws the map of Jette
language: en
type: run-authorization
id: auth-014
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
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-1.md
        sha256: "<of text-jette-1.md>"
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-2.md
        sha256: "<of text-jette-2.md>"
      - path: playhouses/andersen/commissions/playhouses-andersen/reading-jette-map.md
        sha256: "bdc02f614d591704e2ec432b61276401396808cb6932443a148df45ff9f47d34"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - An unwelcome answer is never a reason to ask again.
cost_ceiling: null
---

# Authorization of the reading that draws the map of Jette

It covers the second session of the round that `round-jette.md` describes, and falls under the one yes to that page.

One reader gets both long versions and the question, answers once, and is told nothing else. The whole answer goes word for word into the brief of the next author, and so it becomes public.

Not a content approval.
