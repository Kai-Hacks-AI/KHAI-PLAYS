---
title: Authorization of the Critic's reading of Schauspielhaus Grimm
language: en
type: run-authorization
id: auth-006
guid: "297a2702-0b12-44a6-9646-8fb47e62323b"
commission: playhouses-grimm
unit: playhouses/grimm
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "fd5f82ce434f28e8b54441a2e9935c1aa81b0b9e"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "c764a9b31632d83240ade60eaf7ea9ce79ac9f0a"
sessions:
  - id: C1
    role: reading
    model: claude-fable-5-2
    effort: high
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions:
      path: playhouses/grimm/commissions/playhouses-grimm/critic-opening.md
      sha256: "094c134c6e26da161a19940974871230370127df579e18468c34ead8f7268d97"
    layout: texts
    message:
      - path: playhouses/grimm/playhouse.md
        sha256: "6e20aceb71c85d513aff1d3abd4e16a23b249137161dc5cf1b13c7f9c2240a6d"
      - path: playhouses/grimm/commissions/playhouses-grimm/text-overview.md
        sha256: "8fe127b45443a5d32814045e846bdd5e3fb4f434642b4af4d54913bb8f8cfe3b"
      - path: playhouses/grimm/company/teller.md
        sha256: "e9deeeebea252c82f5b300e298cb1a03fa0f7cf4007f909755d51da6e5b42b4a"
      - path: playhouses/grimm/company/process/von-hand-zu-hand.md
        sha256: "4405442210ef3fe5a9b85b86996dca7526c6fbac32c77fe1a4ac35b7a78044d5"
      - path: playhouses/grimm/company/director.md
        sha256: "c10687170188b950aa779bcef688e5433fa32af5708648265fe80f83c3e45ec4"
      - path: playhouses/grimm/commissions/playhouses-grimm/reading-critic.md
        sha256: "ba6fb3b847cd9807fbb707904a9645f8083c90769d7b83ed9ff697a6ab3b2610"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - A weak or unwelcome letter is never a reason to read again.
cost_ceiling: null
---

# Authorization of the Critic's reading of Schauspielhaus Grimm

This authorization covers one session. The Critic meets the finished Company once, at the commit named above: the Place, the overview and every accepted text, whole and in German. Of the overview it gets a reading copy: the accepted words without the invitation to visitors at the end, because that asks a question of its own. It gets one question, which the Owner has set, and an opening text that says only that somebody reads. Both stand beside this authorization.

The session is new. It has no tool, no web, no connector and no memory, and it knows nothing of any other session. It isn't told that it is called the Critic. It gets no brief, checklist, acceptance, earlier reading, Sourcebook, Repertoire, authorization or other house.

The letter goes to the Owner unedited, whatever it says. It is no gate. It accepts and refuses no text, and a changed text doesn't start another reading.

Nothing is held in reserve. If the session fails, that is written down and the Owner is asked. If the program or the model can't be had, or another model answers, the Owner is asked too. If a text of the house or the opening text changes, this authorization no longer holds and a new one is needed.

It does not cover a second question to the Critic, a reading of another house, the Closing or the Opening.

Not a content approval.
