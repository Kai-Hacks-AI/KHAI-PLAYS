---
title: Authorization of the Critic's first session, Bare
language: en
type: run-authorization
id: auth-022
guid: "9f9196f3-56d6-4383-a2a9-e664e077c893"
commission: critic-first-look
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "c48507e0867fc7fdea500077c3a7c329d06fea1a"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: B1
    role: reading
    model: claude-fable-5-2
    effort: high
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions:
      path: company/commissions/critic-first-look/critic-opening.md
      sha256: "094c134c6e26da161a19940974871230370127df579e18468c34ead8f7268d97"
    layout: texts
    message:
      - path: company/commissions/critic-first-look/text-play.md
        sha256: "a87f8495f8b2f92edebb34ddc34e7e371bfdcc41b0a5edd764cde638a44c7309"
      - path: company/commissions/critic-first-look/text-lergaarden.md
        sha256: "7651847d33cf09b529f483b7e31d77bea2d0e820e4b7c22b1ec0c229b85c0801"
      - path: company/commissions/critic-first-look/text-tove.md
        sha256: "da9a6f77b165f363082b626d31b3aa68fad0efe85c4762f67edec80b383c6af1"
      - path: company/commissions/critic-first-look/text-doeren.md
        sha256: "f857ca9afffb27ed7845f10045d25035eacb5e9acf0ea3cb3cf71d100498f827"
      - path: company/commissions/critic-first-look/text-to-skridt.md
        sha256: "48e2c6686e056105a6c05d145cf3b5df088d486131da51311355226d778ed399"
      - path: company/commissions/critic-first-look/reading-critic.md
        sha256: "d06999774a670720081ad77cea08811121d9d777c7704da47992ae0463f18d4a"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak or unwelcome letter is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the Critic's first session, Bare

This authorization covers one session. A model that has been told nothing about us gets a small invented work of five texts, whole and in Danish, and one question. An opening text says only that somebody reads. Both stand beside this authorization.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told that it is called the Critic, that the work was written for it, or that there is a second one.

The letter goes to the Owner unedited, whatever it says. It is no gate and no judgement on a Playhouse. No house and no text of a house occurs in it.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover the other work, a second question, a further layer or the reading of a house. After this session the work stops, until the Owner has decided how it goes on.

Not a content approval.
