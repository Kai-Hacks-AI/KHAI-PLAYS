---
title: Authorization of the Critic's reading of Andersens Teater
language: en
type: run-authorization
id: auth-006
guid: "e612274a-6d75-4cd2-9090-22d306d2d107"
commission: playhouses-andersen
unit: playhouses/andersen
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "04b6c053bc695b94a7030cf34a0bfe64fc193191"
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
      path: playhouses/andersen/commissions/playhouses-andersen/critic-opening.md
      sha256: "094c134c6e26da161a19940974871230370127df579e18468c34ead8f7268d97"
    layout: texts
    message:
      - path: playhouses/andersen/playhouse.md
        sha256: "ec1f26b03ee5cb6cadb18b3df45b6a80045610ef0ab04612b74c410aad31428c"
      - path: playhouses/andersen/commissions/playhouses-andersen/text-overview.md
        sha256: "5100b9150d155849cc9ad15aed950825ff50a9ed06507de35da20284633386e6"
      - path: playhouses/andersen/company/narrator.md
        sha256: "e4a1444d1c883b081afb607e7b6c8ef66c8a8de01bf900b7009530e85ee05ed0"
      - path: playhouses/andersen/company/process/eftertryk.md
        sha256: "8806dbcb3b76429c9bb24a594d7797ddc6b8fed3dce30a44f87269e22d2ab4b5"
      - path: playhouses/andersen/company/pitch/andersen.md
        sha256: "c0244aa70788e0cfb6c0de97a5c4e05a7769a6231b83da69c6a577bcd61d649d"
      - path: playhouses/andersen/commissions/playhouses-andersen/reading-critic.md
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

# Authorization of the Critic's reading of Andersens Teater

This authorization covers one session. The Critic meets the finished Company once, at the commit named above: the Place, the overview and every accepted text, whole and in Danish. Of the overview it gets a reading copy: the accepted words without the invitation to visitors at the end, because that asks a question of its own. It gets one question, which the Owner has set, and an opening text that says only that somebody reads. Both stand beside this authorization.

The session is new. It has no tool, no web, no connector and no memory, and it knows nothing of any other session. It isn't told that it is called the Critic. It gets no brief, checklist, acceptance, earlier reading, Sourcebook, Repertoire, authorization or other house.

The letter goes to the Owner unedited, whatever it says. It is no gate. It accepts and refuses no text, and a changed text doesn't start another reading.

Nothing is held in reserve. If the session fails, that is written down and the Owner is asked. If the program or the model can't be had, or another model answers, the Owner is asked too. If a text of the house or the opening text changes, this authorization no longer holds and a new one is needed.

It does not cover the two Danish readings, a second question to the Critic, a reading of another house, the Closing or the Opening.

Not a content approval.
