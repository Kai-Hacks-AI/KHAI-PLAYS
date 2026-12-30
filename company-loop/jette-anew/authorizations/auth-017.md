---
title: Authorization of the play with the short page of Jette
language: en
type: run-authorization
id: auth-017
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
        - path: playhouses/andersen/commissions/playhouses-andersen/director-jette.md
          sha256: "f9ab4f03a14329ecba39f628a196c4309dcdf0f22752d6c1ec389aafdb1ccff6"
    performers:
      - name: Jette
        instructions: null
        message:
          - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-short.md
            sha256: "<of text-jette-short.md>"
          - path: playhouses/andersen/commissions/playhouses-andersen/performer-jette.md
            sha256: "df1376835f0b2870902acb47efcf7a5bca316d15c2a94c05ec0d5aff79134c0b"
reserve:
  playing: 1
ceiling: 2
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the play doesn't count."
  - A dull play is never a reason to play again.
cost_ceiling: null
---

# Authorization of the play with the short page of Jette

It covers the fifth session of the round that `round-jette.md` describes, and falls under the one yes to that page. It is `auth-014` with one file exchanged: in place of the whole version stands the short page.

The Director invents what happens and doesn't know the page. Whoever plays her gets the page whole, and after it only what to do. Neither is told that there is another version or another play. The first message of the Director is fixed, and it is the same in every play of this round.

The scene stays on the computer where it was played, and goes to the Owner and to the readers of this round. No word of it lies in the repository, except what the map quotes. One more play is held back for a technical failure only and needs the Owner's word.

It casts nobody and covers no other play.

Not a content approval.
