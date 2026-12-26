---
title: "Authorization of the session that writes the Grimm lens"
language: en
type: run-authorization
id: auth-001
guid: "7fdfb0f4-b967-5b32-b105-041fc4870c6d"
commission: patterns-grimm
unit: patterns/grimm
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: null
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: null
start:
  way: "by hand, with the checklist chosen in #469"
  checklist: "https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8100653800"
  receipt: manual-receipt.json
sessions:
  - id: W1
    role: writing
    model: claude-opus-5-6
    effort: medium
    program: "Claude Code 2.1.358"
    tools: [Read, Write, Edit, Skill]
    minutes: 120
    inputs:
      - path: patterns/grimm/commissions/patterns-grimm/author-brief.md
        sha256: e48c57b8cfb61c0eb29f3edd1f6cc89b990eab71844e14e1f88989eec2a7b98f
      - path: playmaking/opera/skills/khai-playwright/SKILL.md
        sha256: null
      - path: every file under playmaking/opera/skills/khai-playwright/references/
        sha256: null
reserve:
  writing: 1
ceiling: 2
stop_rules:
  - "The session has ended."
  - "Wrong model, tool list or program version, a file read outside the folder, or use of the network: stop at once."
  - "The author reports that something is missing: stop and ask the Owner."
  - "The time is used up, or the output of the checks would have to go back a fourth time."
  - "A weak text is never a reason to run again."
cost_ceiling: null
---

# Authorization of the session that writes the Grimm lens

This authorization covers one session, which writes the five files of the Pattern. One more is held back for a technical failure. A failure must be written down before anyone reads the output, and the failed session is kept.

The Impresario operates the session on one machine. It is new and starts in an empty folder outside any repository, without web, connectors, memory or sub-agents. It gets the author's brief and the Playwright Skill and nothing else, and nobody tells it what happens to the Pattern afterwards. It may get the output of the acceptance commands back up to three times in the same conversation. The checklist of #469 says how it is started, and its receipt has to pass before anyone uses the text.

**How the text is written is the author's choice.** The output of the commands goes back unchanged, and nobody adds a word about style.

The Skill is given as `SKILL.md` and its folder `references/`, with one hash for each file, and without its tests and evaluations.

If the program or the model can't be had, the session waits and the Owner is asked. No other model steps in. If the brief or any other fixed input changes, this authorization no longer holds and a new one is needed.

It covers no other session, no second version, no Performance and no Publication.

Not a content approval.
