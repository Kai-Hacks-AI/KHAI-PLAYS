---
title: Authorization of the Critic's first session, Bare
language: en
type: run-authorization
id: auth-021
guid: "54894de7-235a-4a1d-902b-52569925dfc6"
commission: critic-first-look
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "40184d60d92f26ec5bac1eb4b60cb3c9d2da2b7c"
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
        sha256: "0e626e72172ab093b611904967b01d70113adc51e61b454ade0eff07934b0f62"
      - path: company/commissions/critic-first-look/text-transfer-bay.md
        sha256: "eeb1119e6c3ee6aa7fbf8b7a508ec9f8cced1a9b1aece85ff5121289d7b584ab"
      - path: company/commissions/critic-first-look/text-vale.md
        sha256: "5618d5d6483fc9eae1dce0c3494b50fd4f39a91fac5c71aadfc71daf622d23e3"
      - path: company/commissions/critic-first-look/text-cell.md
        sha256: "919c4aa6ec11d3de31815b88e7395b53444fd08e39b7eed81e0402bcd5c1d763"
      - path: company/commissions/critic-first-look/text-mark-or-heat.md
        sha256: "d8b7bf0ad990b3615fd4bae3d9809abac1e45eaaf8a64b6871dd1ad124de4caa"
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

This authorization covers one session. A model that has been told nothing about us gets a small invented work of five texts, whole and in English, and one question. An opening text says only that somebody reads. Both stand beside this authorization.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told that it is called the Critic, that the work was written for it, or that there is a second one.

The letter goes to the Owner unedited, whatever it says. It is no gate and no judgement on a Playhouse. No house and no text of a house occurs in it.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover the other work, a second question, a further layer or the reading of a house. After this session the work stops, until the Owner has decided how it goes on.

Not a content approval.
