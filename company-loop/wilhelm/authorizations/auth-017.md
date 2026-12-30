---
title: Authorization of the play with the short page of Wilhelm
language: en
type: run-authorization
id: auth-017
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
  - id: P1
    role: playing
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 60
    turns: 6
    director:
      instructions: null
      message:
        - path: playhouses/grimm/commissions/playhouses-grimm-personas/director-wilhelm.md
          sha256: "598f57c01d5d402f9c8b5b4d2f0f134f482c76e08b3d607894f7a87e7aaf98a5"
    performers:
      - name: Wilhelm
        instructions: null
        message:
          - path: playhouses/grimm/commissions/playhouses-grimm-personas/text-wilhelm-kurz.md
            sha256: "<of text-wilhelm-kurz.md>"
          - path: playhouses/grimm/commissions/playhouses-grimm-personas/performer-wilhelm.md
            sha256: "dfac7e8ecf96c353c461e04afecdf28115fbf4513bea2dd0c03b5c3526070141"
reserve:
  playing: 1
ceiling: 2
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the play doesn't count."
  - A dull play is never a reason to play again.
cost_ceiling: null
---

# Authorization of the play with the short page of Wilhelm

It covers the fifth session of the round that `round-wilhelm.md` describes, and falls under the one yes to that page. It is `auth-014` with one file exchanged: in place of the whole version stands the short page.

The Director invents what happens and doesn't know the page. Whoever plays him gets the page whole, and after it only what to do. Neither is told that there is another version or another play. The first message of the Director is fixed, and it is the same in every play of this round.

The scene stays on the computer where it was played, and goes to the Owner and to the readers of this round. No word of it lies in the repository, except what the map quotes. One more play is held back for a technical failure only and needs the Owner's word.

It casts nobody and covers no other play.

Not a content approval.
