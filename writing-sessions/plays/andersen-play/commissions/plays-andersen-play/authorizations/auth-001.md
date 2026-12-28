---
title: Authorization of the writing session for the Andersen Play
language: en
type: run-authorization
id: auth-001
guid: "4165305d-a637-51dc-b9fa-60e66c1224f2"
commission: plays-andersen-play
unit: plays/andersen-play
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: null
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: null
sessions:
  - id: W1
    role: writing
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools:
      - Read
      - Write
      - Edit
      - Skill
    minutes: 180
    inputs:
      - path: plays/andersen-play/commissions/plays-andersen-play/author-brief.md
        sha256: null
      - path: patterns/andersen/play.md
        sha256: null
      - path: patterns/andersen/position/narrator.md
        sha256: null
      - path: patterns/andersen/process/telling.md
        sha256: null
      - path: patterns/andersen/pitch/andersen.md
        sha256: null
      - path: tale/page-1.jpg
        sha256: null
      - path: tale/page-2.jpg
        sha256: null
      - path: tale/page-3.jpg
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/SKILL.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/choosing-material.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/persona.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/piece.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/pitch-defaults.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/pitch.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/place.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/plan.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/play.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/plot.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/position.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/process.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/sourcebook.md
        sha256: null
reserve:
  writing: 1
ceiling: 2
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file read outside the folder, or use of the network: stop at once."
  - A weak text is never a reason to run again.
cost_ceiling: null
---

# Authorization of the writing session for the Andersen Play

This authorization covers one session, which writes the Play. One more is held back for a technical failure. A failure must be written down before anyone reads the output, and the failed session is kept.

The Impresario operates the session on one machine. It is new and starts in an empty folder outside any repository, without web, connectors, memory or sub-agents. It may get the output of the format checks back up to three times in the same conversation.

The three page images show only the tale. Page 42 is cut above the title, because the last two lines of another tale stand there. The hash above is that of the cut image.

If the program or the model can't be had, the session waits and the Owner is asked. No other model steps in. If the brief or any other fixed input changes, this authorization no longer holds and a new one is needed.

It does not cover a reading or a judgement of the finished Play, a second version, a Performance or a Publication. Those need an authorization of their own.

Not a content approval.
