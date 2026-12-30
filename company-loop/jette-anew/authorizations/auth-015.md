---
title: Authorization of the reading that draws the map of Jette
language: en
type: run-authorization
id: auth-015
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
      # <with a second and a third version also auth-019 and auth-020, and their names: "The second long page, played", "The third long page, played">
      of: [auth-014]
      under: ["The long page, played"]
    message:
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-1.md
        sha256: "<of text-jette-1.md>"
      # <and one entry each for text-jette-2.md and text-jette-3.md, if they are there>
      - path: playhouses/andersen/commissions/playhouses-andersen/reading-jette-map.md
        sha256: "2b266aaf1f4736fab68b806697e78f3c027f3e20611a26bfe9bc2a5da2a8801b"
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

It covers the third session of the round that `round-jette.md` describes, and falls under the one yes to that page.

One reader gets every version that the first session made, one or up to three, the scene in which each was played, and the question, answers once, and is told nothing else. The runner takes the scenes from the computer where they were played. The whole answer goes word for word into the brief of the next author, and so it becomes public, with the lines that it quotes from the scenes.

Not a content approval.
