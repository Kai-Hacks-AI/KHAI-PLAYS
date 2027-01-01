---
title: "Authorization of the first session with one more visit for the Critic's page"
language: en
type: run-authorization
id: auth-046
guid: "c8b77c92-bee5-4b37-9acb-b1bce680ead0"
commission: company-positions
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "469eecf8aed5c431c57818f18bd4ff15f9e8b246"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: V1
    role: reading
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    message:
      - path: company/commissions/company-positions/text-critic-standing.md
        sha256: "a409b02beac856b1f9406d5c74ddf7c2b7ffb9dc35b99c4ab9c569830fb16cc8"
      - path: company/commissions/company-positions/reading-one-visit-with-a-sentence.md
        sha256: "ebbe75aafae7c22639cacf31f2c66650027f130e2ee56bdc11dfe1548c478313"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the first session with one more visit for the Critic's page

This authorization covers one session, the first of three in the round that `round-critic-one-more-visit.md` describes, and falls under the one yes to that page. An Agent gets the page of the Position *Critic* as a standing and one question, and invents one visit for it. Nobody is cast by this, and the page isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told that the page has been played before, what was found, what anybody thinks of it, or that there are other versions of it.

The answer is kept as it was given. The visit is then laid down as a file, word for word and without the aside, for the session in the chair. That session, and the marks at the end, each get an authorization of their own.

Before the round the Owner starts one dry run for each of its two models. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover a casting, a change of the page, or the round of any other Position.

Not a content approval.
