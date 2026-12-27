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
        sha256: "074cd22e64c99615e81b157e2673198af55085279c4c5d1b31a542ea87f048ba"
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
        sha256: "b6e45f30ca3e5395d27cea8ffa1142442bba36fb5e6a64442bf96825cfeff592"
      - path: playmaking/opera/skills/khai-playwright/references/choosing-material.md
        sha256: "4dde29d8baedb42828c7f406eee52489192035a766d661d11f36b3dde2ffc075"
      - path: playmaking/opera/skills/khai-playwright/references/persona.md
        sha256: "5e882bbc69cbcadf2d76182c8eaf031fd42955dcda0c94f797420fd96a665c33"
      - path: playmaking/opera/skills/khai-playwright/references/piece.md
        sha256: "0df7fc69efc844078d072d5e958ee4f76708507744b9865d9c2d44632b74e82c"
      - path: playmaking/opera/skills/khai-playwright/references/pitch-defaults.md
        sha256: "51da0b465d101573bb13646b93fb95dc02e89f3d4b967a8a409a2391980d1a84"
      - path: playmaking/opera/skills/khai-playwright/references/pitch.md
        sha256: "4fff7182e49d3e968b1eaadb4dcd2811429b804659ecdf19fb51e0dafc557aeb"
      - path: playmaking/opera/skills/khai-playwright/references/place.md
        sha256: "dbddf5ecdce8c235cd43eee8beb15456cd9ed9226fe8295bcbf53b2b3a170d48"
      - path: playmaking/opera/skills/khai-playwright/references/plan.md
        sha256: "a81cee4bab2634effdb2a890c64a0cc65a7c25f577cd0319853edba4985feefc"
      - path: playmaking/opera/skills/khai-playwright/references/play.md
        sha256: "c5364a24c8b3d4f92cc38ceb5f895e460ffef134d364c4a3801e181c0bc364bc"
      - path: playmaking/opera/skills/khai-playwright/references/plot.md
        sha256: "4cc940879c9a6d19cb39a37c1130075bd302e84333d23e4365955555eeda04fe"
      - path: playmaking/opera/skills/khai-playwright/references/position.md
        sha256: "191d4df99b1f718874c5ca7fac0a65e8c809295ca6f4efcf6ed19c4f1606bcaa"
      - path: playmaking/opera/skills/khai-playwright/references/process.md
        sha256: "4686c21b496f34315bd060751a54fde56293e5c1988cf72a9b185fe51e5c3e25"
      - path: playmaking/opera/skills/khai-playwright/references/sourcebook.md
        sha256: "6de765109ce9d0bf215c4ba3e7524e4d82653699579ca3d4709938198ac1f91c"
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

If the program or the model can't be had, the session waits and the Owner is asked. No other model steps in. If the brief or any other fixed input changes, this authorization no longer holds and a new one is needed.

It does not cover a reading or a judgement of the finished Play, a second version, a Performance or a Publication. Those need an authorization of their own.

Not a content approval.
