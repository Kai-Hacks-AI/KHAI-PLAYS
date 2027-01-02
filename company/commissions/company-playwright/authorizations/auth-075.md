---
title: "Authorization of the second session in the Generalprobe of the Position Playwright: in the chair, first visitor"
language: en
type: run-authorization
id: auth-075
guid: "f0f93636-dc11-436d-a7de-9f16112c20b1"
commission: company-playwright
unit: company
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "9450f3b0b621e17c05f2dbe97de16926447b057d"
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
      - path: company/playwright.md
        sha256: "41e6f055a4c3a88c25711ce281f82b2fa9ac5203948ff96dcaee3496ef60a36f"
      - path: company/commissions/company-playwright/text-playwright-standing-visit-1.md
        sha256: "7ab271856dc825be883bdfc4311bf493512a78b4afd325f88a36d39ad52f24c7"
      - path: company/commissions/company-playwright/reading-position-in-the-chair.md
        sha256: "9a1789893e029551496ec5b3a5f51ed8ecfef52f2ae7c071693352d1f3fd2327"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the second session in the Generalprobe of the Position Playwright: in the chair, first visitor

This authorization covers one session, the second of three in the round that `round-playwright-standing.md` describes, and falls under the one yes to that round. An Agent gets the Position *Playwright* as a standing, the first visit and the assignment, and answers from the chair. Nobody is cast or bound by this, and the Position isn't accepted by it.

The visit is laid down word for word from the answer to auth-074, without the aside, with a title above it. Its hash stands above, and the record of auth-074 holds the hash of the whole answer.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told who invented the visit, what anybody thinks of the Position, or that another session gets the other visit.

The answer is kept as it was given, and laid down whole as `text-playwright-standing-answer-1.md` for the Critic, who judges after the round.

The round's dry run for this model passed before its first session. Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover an Opening, a binding, a change of the Position, or the round of any other Position.

Not a content approval.
