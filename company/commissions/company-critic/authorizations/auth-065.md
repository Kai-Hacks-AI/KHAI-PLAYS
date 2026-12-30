---
title: "Authorization of the Critic's final review of the Position Critic"
language: en
type: run-authorization
id: auth-065
guid: "4e764935-5698-4949-8692-0840eeec5e7e"
commission: company-critic
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "d5b376285ca715f416d4fb8facac8e2940b1e25b"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: V1
    role: reading
    model: claude-fable-5-2
    effort: high
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions:
      path: company/commissions/company-critic/critic-opening.md
      sha256: "094c134c6e26da161a19940974871230370127df579e18468c34ead8f7268d97"
    layout: texts
    message:
      - path: company/critic.md
        sha256: "c9da476a619e4250d192cd607c93965f3a62197c59fee373b77c36221ddcdbda"
      - path: company/commissions/company-critic/reading-critic.md
        sha256: "14c9970311e13f6d51b23008d2b25f137184d33f31643953c1b703d3a6738a23"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak or unwelcome letter is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the Critic's final review of the Position Critic

This authorization covers one session. The Critic's Position is read once as a finished text, before it opens into the Company. The Agent that reads is the one the Owner has named for the Critic, told nothing about us. It gets `company/critic.md`, byte for byte as it is to open, and one question. An opening text says only that somebody reads.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told that it is called the Critic, or that the Position is meant for it. It isn't told that the Position has been played, what was found, that anything was cut, or what anybody thinks of it. It gets no other text of the Company.

The letter goes to the Owner unedited, whatever it says, and to nobody else. It is no gate: the Owner reads it and decides about the Opening. The record holds its hash and none of its words.

Before this session the Owner starts one dry run with the same program, model and effort: Claude Code 2.1.358 and `claude-fable-5-2` at high effort. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a change of the Position, a second question, a casting, the reading of another Position or of a house, or the Opening itself.

Not a content approval.
